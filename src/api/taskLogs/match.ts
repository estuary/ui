import type {
    LogRecord,
    TaskLogFilter,
    TaskLogLevel,
} from 'src/api/taskLogs/types';

import { levels } from 'src/api/taskLogs/types';
import { hasAckTxnFlag } from 'src/hooks/journals/ack';

// The display also uses these bounds. Folding can expand one character to
// several, so indices in the folded string are not always usable directly.
export function findText(value: string, needle: string) {
    const lower = value.toLowerCase();
    const at = lower.indexOf(needle);
    if (at < 0) return;
    if (lower.length === value.length) return [at, at + needle.length];
    let start = 0;
    let end = 0;
    let folded = 0;
    for (const ch of value) {
        if (folded <= at) start = end;
        end += ch.length;
        folded += ch.toLowerCase().length;
        if (folded >= at + needle.length) break;
    }
    return [start, end];
}

type Hit = Pick<LogRecord, 'matchPath' | 'matchExcerpt'>;

function search(
    value: unknown,
    needle: string,
    path: string,
    depth = 0
): Hit | undefined {
    if (depth > 64) throw new RangeError();
    if (value !== null && typeof value === 'object') {
        const array = Array.isArray(value);
        for (const key of Object.keys(value)) {
            const child =
                path + '/' + key.replaceAll('~', '~0').replaceAll('/', '~1');
            const hit =
                (!array && search(key, needle, child, depth + 1)) ||
                search(
                    (value as Record<string, unknown>)[key],
                    needle,
                    child,
                    depth + 1
                );
            if (hit) return hit;
        }
        return;
    }
    const text = String(value);
    const bounds = findText(text, needle);
    if (!bounds) return;
    return {
        matchPath: path.length <= 512 ? path : undefined,
        matchExcerpt: text.slice(Math.max(0, bounds[0] - 80), bounds[1] + 80),
    };
}

// Keep the original digits of large IDs. A JSON.rawJSON object cannot
// cross the structured-clone boundary between a worker and the viewer.
function preserveDigits(
    _key: string,
    value: unknown,
    context?: { source?: string }
) {
    return typeof value === 'number' &&
        context?.source &&
        String(value) !== context.source
        ? context.source
        : value;
}

const decoder = new TextDecoder('utf-8', { fatal: true });

// Gazette timestamps can differ by nanoseconds within one JS millisecond.
export function compareTime(left: string, right: string) {
    const delta = Date.parse(left) - Date.parse(right);
    if (delta !== 0) return delta;
    const nanos = (ts: string) =>
        Number(ts.match(/\.\d{3}(\d{1,6})/)?.[1]?.padEnd(6, '0') ?? 0);
    return nanos(left) - nanos(right);
}

export function matcher(filter: TaskLogFilter, onRecord: (ts: string) => void) {
    const { since, until } = filter;
    const needle = filter.text?.toLowerCase();

    // An unreadable line (null) counts against coverage. A nonmatch
    // (undefined) advances the offset without changing the skip count.
    return (
        bytes: Uint8Array,
        position: bigint
    ): LogRecord | undefined | null => {
        try {
            const text = decoder.decode(bytes);
            const doc = JSON.parse(
                text,
                /\d{16}/.test(text) ? preserveDigits : undefined
            );
            const uuid = doc._meta?.uuid;
            if (uuid != null && typeof uuid !== 'string') return null;
            if (doc._meta?.ack || (uuid && hasAckTxnFlag(uuid))) return;
            const ts = doc.ts;
            const level = doc.level?.toUpperCase() as TaskLogLevel;
            const message = doc.message ?? '';
            if (
                typeof ts !== 'string' ||
                !/T.*(Z|[+-]\d\d:\d\d)$/.test(ts) ||
                !Number.isFinite(Date.parse(ts)) ||
                !levels.includes(level) ||
                typeof message !== 'string'
            )
                return null;
            onRecord(ts);
            if (
                (since && compareTime(ts, since) < 0) ||
                (until && compareTime(ts, until) >= 0) ||
                (filter.levels.length && !filter.levels.includes(level))
            )
                return;

            let hit: Hit | undefined;
            if (needle) {
                hit =
                    search(message, needle, '/message') ??
                    (doc.fields == null
                        ? undefined
                        : search(doc.fields, needle, '/fields'));
                if (!hit) return;
            }

            const truncated = bytes.length > 120 * 1024;
            return {
                position: position.toString(),
                ts,
                level,
                uuid,
                message: truncated ? message.slice(0, 1024) : message,
                fields: truncated ? undefined : doc.fields,
                shard: truncated ? undefined : doc.shard,
                truncated,
                ...hit,
            };
        } catch {
            return null;
        }
    };
}
