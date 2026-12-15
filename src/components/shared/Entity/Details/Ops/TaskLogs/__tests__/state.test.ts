import type { LogBatch, LogReadError } from 'src/api/taskLogs';
import type { ViewerState } from 'src/components/shared/Entity/Details/Ops/TaskLogs/state';

import { describe, expect, test } from 'vitest';

import { line, open } from 'src/api/__tests__/taskLogFixtures';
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
        batch: { ...open, followCursor: null, ...changes },
    });

describe('the task log buffer', () => {
    test('resumes at committed misses, ignores a stale request and renews at the last live cursor', () => {
        let state = batch(initialState(true), open);
        state = batch(state, {
            phase: 'STOP',
            stoppedBy: 'LIMIT',
            cursor: 'old',
            rows: [row('9007199254740992')],
        });
        const previous = state.request!;
        expect(previous).toMatchObject({ read: 'FOLLOW', cursor: 'head' });
        state = batch(state, { phase: 'OPEN', cursor: 'head' });
        state = batch(state, { phase: 'PROGRESS', cursor: 'after-miss' });
        state = reduceViewer(state, { type: 'pause' });
        state = reduceViewer(state, { type: 'start', read: 'FOLLOW' });
        expect(state.request?.cursor).toBe('after-miss');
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
                phase: 'RESULTS',
                rows: [row('9007199254740993'), row('9007199254740992')],
                cursor: 'result',
            },
            true
        );
        state = batch(state, {
            phase: 'STOP',
            stoppedBy: 'TIME',
            rows: [row('9007199254740994')],
            cursor: 'renew',
        });
        expect(state.rows).toHaveLength(1);
        expect(state.pending).toHaveLength(2);
        expect(state.request?.cursor).toBe('renew');
        expect(state.history?.cursor).toBe('old');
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
            expect(state.request).toMatchObject({ retry, cursor: 'history' });
        }
        fail('UNAVAILABLE');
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
        const history = batch(initialState(false), { phase: 'RESULTS', rows });
        expect(history.droppedNewer).toBe(1);
        expect(history.rows.at(-1)?.position).toBe('0');
        const live = reduceViewer(batch(initialState(false), open), {
            type: 'start',
            read: 'FOLLOW',
        });
        const followed = batch(live, { phase: 'RESULTS', rows });
        expect(followed.droppedOlder).toBe(1);
        expect(followed.rows[0].position).toBe('1000');
        const held = batch(
            live,
            { phase: 'RESULTS', rows: rows.slice(0, 200), cursor: 'hold' },
            true
        );
        expect(held).toMatchObject({
            pausedForReview: true,
            request: undefined,
            followCursor: 'hold',
        });
        const revealed = reduceViewer(held, { type: 'reveal' });
        expect(revealed.request).toMatchObject({
            read: 'FOLLOW',
            cursor: 'hold',
        });
        expect(revealed.rows).toHaveLength(200);
        const long = rows
            .slice(0, 100)
            .map((r) => ({ ...r, message: '🌞'.repeat(25000) }));
        const limited = batch(live, { phase: 'RESULTS', rows: long });
        expect(limited.rows.length).toBeLessThan(84);
        expect(limited.droppedOlder).toBe(100 - limited.rows.length);
    });
});
