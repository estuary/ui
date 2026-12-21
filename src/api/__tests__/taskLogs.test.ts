import type { LogBatch } from 'src/api/taskLogs';

import { describe, expect, test, vi } from 'vitest';

import {
    stop as exhausted,
    line,
    open,
    progress,
} from 'src/api/__tests__/taskLogFixtures';
import { readTaskLogs } from 'src/api/taskLogs';
import { authedFetch } from 'src/services/gql';
import { getGqlUrl } from 'src/utils/env-utils';

vi.mock(import('src/services/gql'), async (original) => ({
    ...(await original()),
    authedFetch: vi.fn(),
}));

const input = { task: 'acmeCo/example', filter: { text: '  needle  ' } };
const signal = new AbortController().signal;
const headers = { 'Content-Type': 'text/event-stream; charset=utf-8' };

const fetcher = vi.mocked(authedFetch);
const respond = (body: BodyInit) =>
    fetcher.mockResolvedValueOnce(new Response(body, { headers }));
const next = (payload: unknown) =>
    `event: next\ndata: ${JSON.stringify(payload)}\n\n`;
const frame = (taskLogs: LogBatch) => next({ data: { taskLogs } });
const start = frame(open);
const stop = frame(exhausted);
const complete = 'event: complete\ndata: \n\n';

describe('GraphQL log subscription', () => {
    test('decodes arbitrary UTF-8 boundaries, heartbeats and multi-line events', async () => {
        const row = { ...line, message: 'very warm 🌞', fields: { id: 0 } };
        const result = frame({
            ...progress,
            cursor: 'later',
            rows: [row],
        }).replace('"id":0', '"id":9007199254740993');
        const source =
            start +
            ': heartbeat\n\n' +
            frame(progress) +
            result.replace('{"data":', '{"data":\ndata: ') +
            stop +
            complete;
        const bytes = new TextEncoder().encode(source.replaceAll('\n', '\r\n'));
        const body = new ReadableStream({
            start(controller) {
                for (const byte of bytes) {
                    controller.enqueue(new Uint8Array([byte]));
                }
                controller.close();
            },
        });
        respond(body);
        const batches: LogBatch[] = [];
        await readTaskLogs(input, signal, (batch) => batches.push(batch));
        expect(batches.map((batch) => batch.cursor)).toEqual([
            'history',
            'progress',
            'later',
            null,
        ]);
        const { rows } = batches[2];
        expect(rows).toEqual([{ ...row, fields: expect.anything() }]);
        expect(JSON.stringify(rows[0].fields)).toBe('{"id":9007199254740993}');
        const [url, init] = fetcher.mock.calls[0];
        expect(url).toBe(getGqlUrl() + '/stream');
        expect(init).toMatchObject({
            method: 'POST',
            headers: { Accept: 'text/event-stream' },
            signal,
            cache: 'no-store',
        });
        expect(JSON.parse(String(init?.body))).toMatchObject({
            query: expect.stringContaining('subscription ReadTaskLogs'),
            variables: { input },
        });
    });

    test.each([
        start + stop,
        start + complete,
        stop + complete,
        start + start + stop + complete,
        frame({ ...open, rows: [line] }) + stop + complete,
        start + frame({ ...progress, cursor: null }) + stop + complete,
        'event: next\ndata: private-broken-input\n\n',
    ])('never commits an incomplete response %#', async (source) => {
        respond(source);
        const batch = vi.fn();
        await expect(readTaskLogs(input, signal, batch)).rejects.toMatchObject({
            message: 'UNAVAILABLE',
        });
        expect(batch).not.toHaveBeenCalledWith(
            expect.objectContaining({ stoppedBy: 'EXHAUSTED' })
        );
    });

    test.each([
        'FORBIDDEN',
        'INVALID_INPUT',
        'INVALID_CURSOR',
        'RATE_LIMITED',
        'UNAVAILABLE',
    ])('exposes only the safe error code %s', async (code) => {
        const errors = [{ message: 'private detail', extensions: { code } }];
        respond(start + next({ errors }) + complete);
        await expect(
            readTaskLogs(input, signal, vi.fn())
        ).rejects.toMatchObject({ code, message: code });
    });

    test('cancels the reader and ignores already queued frames on pause', async () => {
        const abort = new AbortController();
        const cancel = vi.fn();
        const body = new ReadableStream({
            start(controller) {
                controller.enqueue(
                    new TextEncoder().encode(start + stop + complete)
                );
            },
            cancel,
        });
        respond(body);
        const callback = vi.fn(() => abort.abort());
        await expect(
            readTaskLogs(input, abort.signal, callback)
        ).rejects.toMatchObject({ name: 'AbortError' });
        expect(callback).toHaveBeenCalledOnce();
        expect(cancel).toHaveBeenCalledOnce();
    });
});
