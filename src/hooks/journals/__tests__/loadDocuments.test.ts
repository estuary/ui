import type { JournalClient } from 'data-plane-gateway';

import { loadDocuments } from 'src/hooks/journals/shared';
import * as services from 'src/services/shared';

// Odd, so that chunks split the two-byte characters of records.
const CHUNK = 999;

const encode = (text: string) => new TextEncoder().encode(text);

// A record of exactly `size` bytes, including its newline.
const record = (id: string, size: number, flags = '8001') => {
    const uuid = `d2659611-f267-11f0-${flags}-4336974cbbe3`;
    const line = (pad: string) =>
        `${JSON.stringify({ _meta: { uuid }, id, pad })}\n`;
    const pad = size - encode(line('')).length;

    return line('é'.repeat(pad / 2) + 'x'.repeat(pad % 2));
};

// Serves reads of a journal which holds `content`, as a broker's gateway does:
// in chunks that ignore the bounds of records and characters.
// Content before `oldest` has expired, and reads of it are moved forward. Reads
// stop early at `available`.
const journalOf = (
    content: string,
    { oldest = 0, available = Infinity } = {}
) => {
    const bytes = encode(content);
    const reads: [number, number][] = [];

    const read = async (request: any) => {
        const responses: any[] = [
            {
                status: 'OK',
                offset: `${Math.max(oldest, +(request.offset ?? 0))}`,
                writeHead: `${bytes.length}`,
            },
        ];

        if (!request.metadataOnly) {
            const [start, end] = [+request.offset, +request.endOffset];
            reads.push([start, end]);

            const stop = Math.min(end, available);

            for (
                let offset = Math.max(oldest, start);
                offset < stop;
                offset += CHUNK
            ) {
                const chunk = bytes.subarray(
                    offset,
                    Math.min(offset + CHUNK, stop)
                );

                responses.push({
                    offset: `${offset}`,
                    content: btoa(String.fromCharCode(...chunk)),
                });
            }
        }

        return {
            err: () => false,
            unwrap: () =>
                new ReadableStream({
                    start(controller) {
                        responses.forEach((response) =>
                            controller.enqueue(response)
                        );
                        controller.close();
                    },
                }),
        };
    };

    return { client: { read } as unknown as JournalClient, reads };
};

const load = (client: JournalClient, offsets?: [number, number]) =>
    loadDocuments({
        client,
        journalName: 'ops/logs',
        maxBytes: 10_000,
        offsets: offsets && { offset: offsets[0], endOffset: offsets[1] },
    });

// Pages from the end of the journal to its start, as the logs table does.
const loadAll = async (client: JournalClient) => {
    const pages: any[][] = [];
    let end = -1;

    do {
        const { documents, meta } = await load(client, [-1, end]);

        pages.unshift(documents);
        end = meta?.range[0] ?? 0;
    } while (end > 0);

    return pages.flat();
};

beforeEach(() => {
    vi.spyOn(services, 'logRocketConsole').mockImplementation(() => {});
});

test.each([
    { name: 'small records', sizes: Array(100).fill(300) },
    { name: 'records of half a window', sizes: Array(9).fill(5_100) },
    { name: 'a record larger than a window', sizes: [300, 45_000, 300, 300] },
    { name: 'a record that fills a window', sizes: [4_000, 10_000] },
    { name: 'only records larger than a window', sizes: [25_000, 45_000] },
])('paging shows every record once: $name', async ({ sizes }) => {
    const records = sizes.map((size, index) => record(`${index}`, size));
    const { client } = journalOf(records.join(''));

    expect(await loadAll(client)).toEqual(
        records.map((line) => JSON.parse(line))
    );
});

test('a window of acknowledgements is widened', async () => {
    const { client, reads } = journalOf(
        record('log', 300) + record('ack', 300, '8002').repeat(50)
    );

    expect((await load(client)).documents.map(({ id }) => id)).toEqual(['log']);
    expect(reads.length).toBe(2);
});

test('newer records are read from the end of the prior read', async () => {
    const [older, ack, newer] = [
        record('older', 300),
        record('ack', 300, '8002'),
        record('newer', 300),
    ];
    const offset = 300;

    const { documents } = await load(journalOf(older + ack + newer).client, [
        offset,
        -1,
    ]);
    expect(documents.map(({ id }) => id)).toEqual(['newer']);

    // An acknowledgement alone doesn't cause older records to be read again.
    const { client, reads } = journalOf(older + ack);
    const { documents: none, meta } = await load(client, [offset, -1]);

    expect(none).toEqual([]);
    expect(meta?.range[0]).toBe(offset);
    expect(reads.length).toBe(1);

    // Nor is anything read if nothing was written.
    const unchanged = journalOf(older);
    await load(unchanged.client, [offset, -1]);
    expect(unchanged.reads).toEqual([]);
});

test('paging stops at the oldest record that has not expired', async () => {
    const records = ['a', 'b', 'c'].map((id) => record(id, 6_000));
    const { client, reads } = journalOf(
        ' '.repeat(40_000_000) + records.join(''),
        { oldest: 40_000_000 }
    );

    expect((await loadAll(client)).map(({ id }) => id)).toEqual([
        'a',
        'b',
        'c',
    ]);
    expect(reads.length).toBeLessThanOrEqual(3);
});

test('a read that is cut short does not skip records', async () => {
    const content = ['a', 'b', 'c'].map((id) => record(id, 300)).join('');
    const { client } = journalOf(content, { available: 700 });

    const newer = await load(client, [300, -1]);
    expect(newer.documents.map(({ id }) => id)).toEqual(['b']);
    expect(newer.meta?.range).toEqual([300, 600]);

    const initial = await load(client);
    expect(initial.meta?.range).toEqual([0, 600]);

    const older = await load(
        journalOf(content, { available: 500 }).client,
        [-1, 600]
    );
    expect(older.documents).toEqual([]);
    expect(older.meta?.range).toEqual([600, 600]);
});

test('older records which expired since they were due are finished', async () => {
    const { client, reads } = journalOf(record('a', 300), { oldest: 300 });
    const { documents, meta } = await load(client, [-1, 200]);

    expect(documents).toEqual([]);
    expect(meta?.range).toEqual([0, 200]);
    expect(reads).toEqual([]);
});
