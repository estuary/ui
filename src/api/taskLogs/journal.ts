import type { broker, JournalClient } from 'data-plane-gateway';
import type { Cursor, Scan } from 'src/api/taskLogs/types';

import { JournalSelector } from 'data-plane-gateway';

import { LogReadError } from 'src/api/taskLogs/types';
import { shouldRefreshToken } from 'src/hooks/gatewayAuth/shouldRefreshToken';

export const scanBytes = 8 * 1024 * 1024;
export class Gap extends Error {}

// The gateway package predates suspension. Empty journals resume at the
// offset in the spec, which can be nonzero after retention.
type Frame = Omit<broker.ProtocolReadResponse, 'status'> & {
    status?: broker.ProtocolStatus | 'SUSPENDED';
};

async function* frames(
    client: JournalClient,
    request: broker.ProtocolReadRequest
) {
    const result = await client.read(request);
    if (result.err()) {
        const { response, body } = result.unwrap_err();
        // Expired credentials are retried with a fresh task grant.
        if (response.status === 403 && !shouldRefreshToken(body.message))
            throw new LogReadError('FORBIDDEN');
        if (response.status === 429) throw new LogReadError('RATE_LIMITED');
        throw new LogReadError('UNAVAILABLE');
    }
    const reader = result.unwrap().getReader();
    try {
        while (true) {
            const { done, value } = await reader.read();
            if (done) return;
            if (value?.status === 'NOT_ALLOWED')
                throw new LogReadError('FORBIDDEN');
            if (!value?.status) throw new LogReadError('UNAVAILABLE');
            yield value as Frame;
        }
    } finally {
        await reader.cancel().catch(() => undefined);
    }
}

export async function open(
    client: JournalClient,
    input: Scan
): Promise<Cursor> {
    const { opsLogsJournal: journal, brokerAddress, shardIdPrefix } = input;
    const source = JSON.stringify([brokerAddress, journal, shardIdPrefix]);
    for await (const meta of frames(client, { journal, metadataOnly: true })) {
        let floor = BigInt(meta.offset ?? 0);
        let head = BigInt(meta.writeHead ?? 0);
        if (
            meta.status === 'SUSPENDED' ||
            meta.status === 'OFFSET_NOT_YET_AVAILABLE'
        ) {
            const list = await client.list(new JournalSelector().name(journal));
            if (list.err()) throw new LogReadError('UNAVAILABLE');
            const spec = list
                .unwrap()
                .journals?.find((j) => j.spec?.name === journal)?.spec as
                | { suspend?: { offset: string } }
                | undefined;
            if (!spec) throw new LogReadError('UNAVAILABLE');
            floor = BigInt(spec.suspend?.offset ?? 0);
            if (!head) head = floor;
        } else if (meta.status !== 'OK' || !meta.writeHead) {
            throw new LogReadError('UNAVAILABLE');
        }
        if (head < floor || floor < 0) throw new LogReadError('UNAVAILABLE');
        return { source, floor, next: head, skipped: 0 };
    }
    throw new LogReadError('UNAVAILABLE');
}

function decode(content: string) {
    if (
        'fromBase64' in Uint8Array &&
        typeof Uint8Array.fromBase64 === 'function'
    ) {
        return Uint8Array.fromBase64(content) as Uint8Array;
    }
    const binary = atob(content);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < bytes.length; ++i) bytes[i] = binary.charCodeAt(i);
    return bytes;
}

// Validate the offset of every metadata and content frame. The broker
// can jump forward over a range that is no longer retained.
export async function* chunks(
    client: JournalClient,
    journal: string,
    start: bigint,
    end?: bigint
) {
    let next = start;
    for await (const frame of frames(client, {
        journal,
        offset: String(start),
        endOffset: end?.toString(),
        block: end === undefined,
    })) {
        if (frame.status === 'SUSPENDED' && end === undefined) {
            await new Promise((resolve) => setTimeout(resolve, 5000));
            return;
        }
        if (frame.status !== 'OK' || frame.offset == null)
            throw new LogReadError('UNAVAILABLE');
        if (BigInt(frame.offset) !== next) throw new Gap();
        if (frame.content) {
            const bytes = decode(frame.content);
            next += BigInt(bytes.length);
            if (end !== undefined && next > end) throw new Gap();
            yield bytes;
        }
    }
    if (next !== end) throw new LogReadError('UNAVAILABLE');
}

interface Block {
    start: bigint;
    end: bigint;
    bytes: Uint8Array;
}

// Gazette ranges are immutable. Pin a fresh head on each search and read
// only the missing ranges, including any new bytes at the head.
export class WindowCache {
    private source?: string;
    private blocks: Block[] = [];

    async *history(
        client: JournalClient,
        journal: string,
        cursor: Cursor,
        onProgress: (partial: number) => void
    ) {
        const { source, floor } = cursor;
        if (source !== this.source) {
            this.blocks = [];
            this.source = source;
        }
        let end = cursor.next;
        let remaining = scanBytes;
        let size = 64 * 1024;
        while (end > floor && remaining) {
            let start = end - BigInt(Math.min(size, remaining));
            if (start < floor) start = floor;
            const block = this.blocks.find(
                (b) => b.start < end && b.end >= end
            );
            if (block) {
                if (start < block.start) start = block.start;
                yield block.bytes.subarray(
                    Number(start - block.start),
                    Number(end - block.start)
                );
            } else {
                for (const b of this.blocks) {
                    if (b.end < end && b.end > start) start = b.end;
                }
                const bytes = new Uint8Array(Number(end - start));
                let offset = 0;
                for await (const part of chunks(client, journal, start, end)) {
                    bytes.set(part, offset);
                    offset += part.length;
                    if (offset < bytes.length) onProgress(offset);
                }
                // Keep the newest ranges. A small append must not evict the
                // preceding tail and trigger a full download on each filter.
                this.blocks.push({ start, end, bytes });
                this.blocks.sort((a, b) => Number(b.end - a.end));
                let kept = 0;
                this.blocks = this.blocks.filter(
                    (b, i) => i < 64 && (kept += b.bytes.length) <= scanBytes
                );
                yield bytes;
            }
            const length = Number(end - start);
            remaining -= length;
            end = start;
            // A small append between searches can split a window at the cache
            // boundary. Grow only after reading a full window.
            if (length === size) size = Math.min(size * 4, 1024 * 1024);
        }
    }
}
