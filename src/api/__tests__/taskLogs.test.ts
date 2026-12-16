import type { broker } from 'data-plane-gateway';
import type { LogBatch, Scan } from 'src/api/taskLogs/types';

import { afterEach, expect, test, vi } from 'vitest';

import { WindowCache } from 'src/api/taskLogs/journal';
import { scan } from 'src/api/taskLogs/scan';

const input: Scan = {
    read: 'HISTORY',
    filter: { levels: [] },
    limit: 100,
    brokerAddress: 'https://broker.invalid',
    brokerToken: 'test',
    opsLogsJournal: 'ops/demo',
    shardIdPrefix: 'test/',
};
const ts = '2026-11-02T12:00:00.003Z';
const frame = (result: object) => JSON.stringify({ result }) + '\n';
const reply = (result: object) => new Response(frame(result));
const row = (message: string, fields = {}) =>
    JSON.stringify({ ts, message, fields, level: 'warn' }) + '\n';
const floor = BigInt('9007199254740993');
const bytes = (s: string) => BigInt(Buffer.byteLength(s));

// Exercise the packaged Gazette client and split both the HTTP frames and
// the journal independently of UTF-8 and record boundaries.
function journal(initial: string, step = 8191) {
    let contents = Buffer.from(initial);
    let sent = 0;
    const cache = new WindowCache();
    const fetcher = vi.fn(async (_url: string, init: RequestInit) => {
        const { offset, endOffset, metadataOnly }: broker.ProtocolReadRequest =
            JSON.parse(String(init.body));
        const start = BigInt(offset ?? floor);
        const head = floor + BigInt(contents.length);
        const end = BigInt(endOffset ?? head);
        let response = frame({
            status: 'OK',
            offset: String(start),
            writeHead: String(head),
        });
        if (!metadataOnly) {
            for (let at = start; at < end; at += BigInt(step)) {
                const part = contents.subarray(
                    Number(at - floor),
                    Math.min(Number(end - floor), Number(at - floor) + step)
                );
                sent += part.length;
                response += frame({
                    status: 'OK',
                    offset: String(at),
                    content: part.toString('base64'),
                });
            }
        }
        return new Response(
            new ReadableStream({
                start(controller) {
                    const body = new TextEncoder().encode(response);
                    controller.enqueue(body.subarray(0, 12));
                    controller.enqueue(body.subarray(12));
                    controller.close();
                },
            })
        );
    });
    vi.stubGlobal('fetch', fetcher);
    return {
        fetcher,
        sent: () => sent,
        append(more: string) {
            contents = Buffer.concat([contents, Buffer.from(more)]);
        },
        async read(overrides: Partial<Scan> = {}) {
            const batches: LogBatch[] = [];
            await scan({ ...input, ...overrides }, cache, (b) =>
                batches.push(b)
            );
            return {
                batches,
                open: batches[0],
                last: batches.at(-1)!,
                rows: batches.flatMap((b) => b.rows),
            };
        },
    };
}

afterEach(() => {
    vi.unstubAllGlobals();
});

test('searches decoded fields, retains exact offsets, ignores acknowledgements and counts malformed records', async () => {
    const field = row('', { 'a~/': [{ reason: 'İÉ🌞rror', id: 0 }] })
        .replace('"id":0', '"id":9007199254740993')
        .replace('É', '\\u00c9');
    const source =
        row('prior') +
        field +
        'bad\n' +
        row('hidden').replace(
            '{',
            '{"_meta":{"uuid":"d2659611-f267-11f0-8002-4336974cbbe3"},'
        ) +
        '{"_meta":{"ack":true}}\n';
    const log = journal(source, 2);
    const filtered = await log.read({
        filter: { levels: ['WARN'], text: 'é🌞', since: ts },
    });
    expect(filtered.rows).toMatchObject([
        {
            position: String(floor + bytes(row('prior'))),
            matchPath: '/fields/a~0~1/0/reason',
            matchExcerpt: 'İÉ🌞rror',
        },
    ]);
    expect(filtered.last).toMatchObject({
        stoppedBy: 'EXHAUSTED',
        skippedRecords: 1,
    });
    for (const text of ['9007199254740993', 'a~/', 'prior']) {
        expect(
            (await log.read({ filter: { levels: [], text } })).rows
        ).toHaveLength(1);
    }
    expect(
        (await log.read({ filter: { levels: [], until: ts } })).rows
    ).toHaveLength(0);
    expect(
        (await log.read({ filter: { levels: ['ERROR'] } })).rows
    ).toHaveLength(0);
    expect((await log.read()).rows).toHaveLength(2);
    expect(log.sent()).toBe(Number(bytes(source)));
    expect(
        log.fetcher.mock.calls.every(
            ([, init]) => !String(init.body).includes('filter')
        )
    ).toBe(true);
});

test('reports partial reads without moving the cursor and counts cached bytes once', async () => {
    const data = row('☀️');
    const log = journal(data, 32);
    let now = 0;
    const clock = vi
        .spyOn(performance, 'now')
        .mockImplementation(() => (now += 200));
    const { batches, open, last } = await log.read();
    clock.mockRestore();
    expect(batches[1]).toMatchObject({
        bytesRead: 32,
        cursor: { next: open.cursor?.next },
        rows: [],
    });
    expect(last.bytesRead).toBe(Buffer.byteLength(data));
    expect((await log.read()).last.bytesRead).toBe(last.bytesRead);
    expect(log.sent()).toBe(last.bytesRead);
});

test('a small append keeps the next history read small', async () => {
    const pad = row('x'.repeat(8192));
    const log = journal(pad.repeat(128) + row('match') + pad.repeat(10));
    await log.read({ limit: 1 });
    log.append(row('new'));
    const result = await log.read({
        filter: { levels: [], text: 'match' },
        limit: 1,
    });
    expect(result.rows[0].message).toBe('match');
    expect(log.sent()).toBe((64 + 256) * 1024 + row('new').length);
});

test('paginates across ranges, reuses bytes after appends, and follows from the original head', async () => {
    const large = row('x'.repeat(405000) + 'Tail hit');
    const initial = row('one') + large + row('two') + row('two');
    const log = journal(initial);
    const first = await log.read({ limit: 2 });
    expect(first.rows.map((r) => r.message)).toEqual(['two', 'two']);
    expect(new Set(first.rows.map((r) => r.position)).size).toBe(2);
    expect(first.last.stoppedBy).toBe('LIMIT');
    log.append(row('three🌞') + row('four'));
    const second = await log.read({ cursor: first.last.cursor });
    expect(second.rows).toMatchObject([
        { truncated: true, position: String(floor + bytes(row('one'))) },
        { message: 'one' },
    ]);
    expect(second.last).toMatchObject({
        stoppedBy: 'EXHAUSTED',
        skippedRecords: 0,
    });
    const hit = await log.read({ filter: { levels: [], text: 'tail HIT' } });
    expect(hit.rows[0].matchExcerpt).toContain('Tail hit');
    expect(log.sent()).toBe(
        Number(bytes(initial + row('three🌞') + row('four')))
    );
    const follow = await log.read({
        read: 'FOLLOW',
        cursor: first.open.followCursor,
        limit: 1,
    });
    expect(follow.rows[0].message).toBe('three🌞');
    expect(
        (
            await log.read({
                read: 'FOLLOW',
                cursor: follow.last.cursor,
                limit: 1,
            })
        ).rows[0].message
    ).toBe('four');
    await expect(
        log.read({ cursor: first.last.cursor, shardIdPrefix: 'other/' })
    ).rejects.toMatchObject({ code: 'INVALID_CURSOR' });
});

test('rejects a short read and reports a skipped byte range without claiming completion', async () => {
    const log = journal(row('record'));
    const response = (offset: bigint) =>
        reply({
            status: 'OK',
            offset: String(offset),
            writeHead: String(floor + bytes(row('record'))),
        });
    log.fetcher
        .mockResolvedValueOnce(response(floor))
        .mockResolvedValueOnce(response(floor));
    await expect(log.read()).rejects.toMatchObject({ code: 'UNAVAILABLE' });
    log.fetcher
        .mockResolvedValueOnce(response(floor))
        .mockResolvedValueOnce(response(floor + BigInt(1)));
    expect((await log.read()).last).toMatchObject({
        stoppedBy: 'GAP',
        cursor: undefined,
    });
});

test('keeps out-of-order events between inclusive and exclusive nanosecond bounds', async () => {
    const event = (digits: number) =>
        row(String(digits)).replace('.003Z', '.00300000' + digits + 'Z');
    const log = journal(event(2) + event(1) + event(3));
    const { rows } = await log.read({
        filter: {
            levels: [],
            since: '2026-11-02T13:00:00.003000002+01:00',
            until: '2026-11-02T12:00:00.003000003Z',
        },
    });
    expect(rows.map((r) => r.message)).toEqual(['2']);
});

test('fills a page across a long gap and resumes at the next older hit', async () => {
    const old = row('old hit');
    const pad = row('x'.repeat(8192)).repeat(1024);
    const source =
        old + row('far hit') + pad + row('hit'.repeat(9000)).repeat(99);
    const log = journal(source);
    const filter = { levels: [], text: 'hit' };
    const page = await log.read({ filter });
    expect(page.rows).toHaveLength(100);
    expect(page.rows.at(-1)?.message).toBe('far hit');
    expect(page.last).toMatchObject({
        stoppedBy: 'LIMIT',
        cursor: { next: floor + bytes(old) },
        skippedRecords: 0,
    });
    expect(page.last.bytesRead).toBe(log.sent());
    expect(page.last.bytesRead).toBeGreaterThan(8 * 1024 * 1024);
    const partial = page.batches.find((b) => b.rows.length)!;
    const resumed = await log.read({ filter, cursor: partial.cursor });
    expect(resumed.open.bytesRead).toBe(partial.bytesRead);
    expect(resumed.open.cursor?.reached).toBe(partial.cursor?.reached);
    expect(resumed.rows).toHaveLength(100 - partial.rows.length);
    expect(resumed.last.cursor).toEqual(page.last.cursor);
    const next = await log.read({ filter, cursor: page.last.cursor });
    expect(next.rows).toMatchObject([
        { message: 'old hit', position: String(floor) },
    ]);
    expect(next.last.stoppedBy).toBe('EXHAUSTED');
    const miss = await log.read({ filter: { levels: ['ERROR'] } });
    expect(miss.rows).toHaveLength(0);
    expect(miss.last).toMatchObject({
        stoppedBy: 'EXHAUSTED',
        bytesRead: source.length,
    });
    const sent = log.sent();
    log.append(row('new hit'));
    expect((await log.read({ filter, limit: 1 })).rows[0].message).toBe(
        'new hit'
    );
    expect(log.sent() - sent).toBe(row('new hit').length);
});

test('uses the suspended offset for an empty journal and distinguishes token expiry from denial', async () => {
    const log = journal('');
    log.fetcher
        .mockResolvedValueOnce(reply({ status: 'SUSPENDED' }))
        .mockResolvedValueOnce(
            reply({
                journals: [
                    {
                        spec: {
                            name: input.opsLogsJournal,
                            suspend: { offset: String(floor) },
                        },
                    },
                ],
            })
        );
    const page = await log.read();
    expect(page.open.followCursor?.next).toBe(floor);
    expect(page.last.stoppedBy).toBe('EXHAUSTED');
    for (const [message, code] of [
        ['token is expired', 'UNAVAILABLE'],
        ['denied', 'FORBIDDEN'],
    ]) {
        log.fetcher.mockResolvedValueOnce(
            new Response(JSON.stringify({ error: { message } }), {
                status: 403,
            })
        );
        await expect(log.read()).rejects.toMatchObject({ code });
    }
});

test('reports the time of the last record scanned when nothing matches', async () => {
    const at = (hour: string) => row('miss').replace('T12', 'T' + hour);
    // Larger than the first 64 KiB read, so the scan takes two steps back.
    const log = journal(
        at('08') + at('09') + row('x'.repeat(70_000)) + at('13')
    );
    const { open, batches } = await log.read({
        filter: { levels: [], text: 'absent' },
    });
    expect(open.cursor?.reached).toBeUndefined();
    expect(batches.map((b) => b.cursor?.reached?.slice(11, 13))).toContain(
        '13'
    );
    const stopped = await log.read({ limit: 3 });
    expect(stopped.last.cursor?.reached).toBe(ts.replace('T12', 'T09'));
});
