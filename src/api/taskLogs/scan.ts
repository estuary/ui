import type { WindowCache } from 'src/api/taskLogs/journal';
import type { Cursor, LogBatch, LogRecord, Scan } from 'src/api/taskLogs/types';

import { JournalClient } from 'data-plane-gateway';

import { chunks, Gap, open } from 'src/api/taskLogs/journal';
import { matcher } from 'src/api/taskLogs/match';
import { LogReadError } from 'src/api/taskLogs/types';

// Frame bytes before decoding UTF-8. History visits ranges newest first,
// but the broker always returns bytes in ascending order within a range.
class Lines {
    private parts: Uint8Array[] = [];
    private length = 0;
    private first = true;

    *feed(block: Uint8Array, reverse: boolean, atFloor: boolean) {
        if (this.first && reverse) {
            if (block.at(-1) !== 10) throw new Gap();
            block = block.subarray(0, -1);
        }
        this.first = false;

        for (;;) {
            const lf = reverse ? block.lastIndexOf(10) : block.indexOf(10);
            const part =
                lf < 0
                    ? block
                    : reverse
                      ? block.subarray(lf + 1)
                      : block.subarray(0, lf);
            this.length += part.length;
            const oversized = this.length >= 16 * 1024 * 1024;
            if (lf < 0 && !atFloor) {
                if (part.length && !oversized) this.parts.push(part);
                return;
            }

            let bytes = part;
            if (this.parts.length && !oversized) {
                this.parts.push(part);
                if (reverse) this.parts.reverse();
                bytes = new Uint8Array(this.length);
                let at = 0;
                for (const piece of this.parts) {
                    bytes.set(piece, at);
                    at += piece.length;
                }
            }
            yield {
                bytes: oversized ? undefined : bytes,
                length: this.length + 1,
            };
            this.parts.length = this.length = 0;
            if (lf < 0) return;
            block = reverse ? block.subarray(0, lf) : block.subarray(lf + 1);
        }
    }
}

export async function scan(
    input: Scan,
    cache: WindowCache,
    emit: (batch: LogBatch) => void
) {
    const {
        opsLogsJournal: journal,
        brokerAddress,
        brokerToken,
        filter,
        limit,
    } = input;
    const history = input.read === 'HISTORY';
    const client = new JournalClient(new URL(brokerAddress), brokerToken);
    const head = await open(client, input);
    const cursor: Cursor = { ...(input.cursor ?? head) };
    if (cursor.source !== head.source) throw new LogReadError('INVALID_CURSOR');
    if (cursor.next > head.next) throw new LogReadError('UNAVAILABLE');
    const initial = cursor.next;
    const match = matcher(filter, (ts) => {
        cursor.reached = ts;
    });
    const lines = new Lines();
    const previous = cursor.page;
    let results = previous?.matches ?? 0;
    let liveBytes = 0;
    let scanned = 0;
    let rows: LogRecord[] = [];
    let flush: ReturnType<typeof setTimeout> | undefined;

    let nextProgress = 0;
    function send(
        stoppedBy?: LogBatch['stoppedBy'],
        followCursor?: Cursor,
        partial = 0
    ) {
        const bytesRead = (previous?.bytesRead ?? 0) + scanned + partial;
        if (history) {
            cursor.page = stoppedBy
                ? undefined
                : { matches: results, bytesRead };
        }
        nextProgress = performance.now() + 150;
        clearTimeout(flush);
        flush = undefined;
        const final =
            stoppedBy === 'EXHAUSTED' ||
            stoppedBy === 'GAP' ||
            stoppedBy === 'STALLED';
        emit({
            rows: history ? rows : rows.reverse(),
            bytesRead,
            cursor: final ? undefined : { ...cursor },
            followCursor,
            skippedRecords: cursor.skipped,
            stoppedBy,
        });
        rows = [];
    }

    if (cursor.next < head.floor || (history && cursor.floor < head.floor))
        return send('GAP');
    send(
        undefined,
        history && !input.cursor && !filter.until ? head : undefined
    );

    // Renew a blocking read even on a quiet journal. Let history finish
    // each bounded range so slow connections can keep the bytes they paid for.
    const timer = history
        ? undefined
        : setTimeout(() => {
              const stalled = cursor.next === initial && initial < head.next;
              send(stalled ? 'STALLED' : 'TIME');
          }, 30000);

    try {
        const blocks = history
            ? cache.history(client, journal, cursor, (partial) => {
                  // History scans each range backwards. Report incoming bytes
                  // while it fills, keeping the cursor at the last whole line.
                  if (performance.now() >= nextProgress) {
                      send(undefined, undefined, partial);
                  }
              })
            : chunks(client, journal, initial);
        for await (const block of blocks) {
            scanned += block.length;
            const atFloor =
                history && initial - BigInt(scanned) === cursor.floor;
            for (const line of lines.feed(block, history, atFloor)) {
                const n = BigInt(line.length);
                const position = history ? cursor.next - n : cursor.next;
                const record = line.bytes ? match(line.bytes, position) : null;
                if (record) {
                    rows.push(record);
                    results++;
                    if (!history)
                        liveBytes += record.truncated ? 8192 : line.length;
                } else if (record === null) {
                    cursor.skipped++;
                }
                cursor.next += history ? -n : n;
                if (history && cursor.next === cursor.floor)
                    return send('EXHAUSTED');
                if (results >= limit) return send('LIMIT');
                if (liveBytes >= 2 * 1024 * 1024) return send('BYTES');
            }
            // History is paged by matches. Only a live connection needs
            // periodic renewal when a busy stream has few matching records.
            if (!history && scanned >= 8 * 1024 * 1024)
                return send(cursor.next === initial ? 'STALLED' : 'BYTES');
            // A busy journal may send many tiny frames per second, even
            // when a live filter matches nothing. Coalesce UI checkpoints.
            if (history) send();
            else flush ??= setTimeout(send, rows.length ? 100 : 500);
        }
        send(history ? 'EXHAUSTED' : 'TIME');
    } catch (error) {
        if (error instanceof Gap) return send('GAP');
        throw error;
    } finally {
        clearTimeout(timer);
        clearTimeout(flush);
    }
}
