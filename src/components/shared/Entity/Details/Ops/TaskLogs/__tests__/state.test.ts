import type { LogBatch, LogReadError } from 'src/api/taskLogs';
import type { ViewerState } from 'src/components/shared/Entity/Details/Ops/TaskLogs/state';

import { describe, expect, test } from 'vitest';

import {
    cursor,
    line,
    open,
    progress,
} from 'src/api/__tests__/taskLogFixtures';
import {
    initialState,
    reduceViewer,
} from 'src/components/shared/Entity/Details/Ops/TaskLogs/state';

const row = (position: string) => ({ ...line, position });

const batch = (state: ViewerState, changes: Partial<LogBatch>, hold = false) =>
    reduceViewer(state, {
        type: 'batch',
        request: state.request!,
        hold,
        batch: { ...progress, ...changes },
    });

describe('the task log buffer', () => {
    test('resumes at committed misses, ignores a stale request and renews at the last live cursor', () => {
        let state = batch(initialState(true), open);
        state = batch(state, {
            stoppedBy: 'LIMIT',
            cursor: cursor(10),
            rows: [row('9007199254740992')],
        });
        const previous = state.request!;
        expect(previous).toMatchObject({ read: 'FOLLOW', cursor: cursor(100) });
        state = batch(state, { cursor: cursor(100) });
        state = batch(state, { cursor: cursor(101) });
        state = reduceViewer(state, { type: 'pause' });
        state = reduceViewer(state, { type: 'start', read: 'FOLLOW' });
        expect(state.request?.cursor).toEqual(cursor(101));
        expect(
            reduceViewer(state, {
                type: 'batch',
                request: previous,
                batch: open,
                hold: false,
            })
        ).toBe(state);
        state = batch(
            state,
            {
                rows: [row('9007199254740993'), row('9007199254740992')],
                cursor: cursor(102),
            },
            true
        );
        state = batch(state, {
            stoppedBy: 'TIME',
            rows: [row('9007199254740994')],
            cursor: cursor(104),
        });
        expect(state.rows).toHaveLength(1);
        expect(state.pending).toHaveLength(2);
        expect(state.request?.cursor).toEqual(cursor(104));
        expect(state.history?.cursor).toEqual(cursor(10));
        state = reduceViewer(state, { type: 'reveal' });
        expect(state.rows.map((r) => r.position)).toEqual([
            '9007199254740994',
            '9007199254740993',
            '9007199254740992',
        ]);
        expect(state.pending).toHaveLength(0);
    });

    test('backs off only for transient failures and never restarts an expired cursor', () => {
        let state = batch(initialState(false), open);
        const fail = (code: LogReadError['code']) => {
            state = reduceViewer(state, {
                type: 'error',
                code,
                request: state.request!,
            });
        };
        for (let retry = 1; retry <= 3; retry++) {
            fail(retry === 2 ? 'UNAVAILABLE' : 'RATE_LIMITED');
            expect(state.request).toMatchObject({ retry, cursor: cursor(100) });
        }
        state = batch(state, { cursor: cursor(50) });
        fail('UNAVAILABLE');
        expect(state.request).toMatchObject({ retry: 1, cursor: cursor(50) });
        for (let i = 0; i < 3; i++) fail('UNAVAILABLE');
        expect(state.request).toBeUndefined();
        expect(state.error?.code).toBe('UNAVAILABLE');
        state = reduceViewer(state, { type: 'start', read: 'HISTORY' });
        fail('INVALID_CURSOR');
        expect(state.request).toBeUndefined();
    });

    test('bounds line count and encoded bytes in both directions and pauses during inspection', () => {
        const rows = Array.from({ length: 1001 }, (_, i) =>
            row(String(1000 - i))
        );
        const history = batch(initialState(false), { rows });
        expect(history.droppedNewer).toBe(1);
        expect(history.rows.at(-1)?.position).toBe('0');
        const live = reduceViewer(batch(initialState(false), open), {
            type: 'start',
            read: 'FOLLOW',
        });
        const followed = batch(live, { rows });
        expect(followed.droppedOlder).toBe(1);
        expect(followed.rows[0].position).toBe('1000');
        const held = batch(
            live,
            { rows: rows.slice(0, 200), cursor: cursor(105) },
            true
        );
        expect(held).toMatchObject({
            pausedForReview: true,
            request: undefined,
            followCursor: cursor(105),
        });
        const revealed = reduceViewer(held, { type: 'reveal' });
        expect(revealed.request).toMatchObject({
            read: 'FOLLOW',
            cursor: cursor(105),
        });
        expect(revealed.rows).toHaveLength(200);
        const long = rows
            .slice(0, 100)
            .map((r) => ({ ...r, message: '🌞'.repeat(25000) }));
        expect(batch(initialState(false), { rows: long }).rows).toHaveLength(
            100
        );
        const limited = batch(live, { rows: long });
        expect(limited.rows.length).toBeLessThan(84);
        expect(limited.droppedOlder).toBe(100 - limited.rows.length);
    });
});
