import type { ExecutionResult } from 'graphql';
import type {
    ReadTaskLogsSubscription,
    ReadTaskLogsSubscriptionVariables,
} from 'src/gql-types/graphql';

import { print } from 'graphql';

import { READ_TASK_LOGS } from 'src/api/gql/taskLogs';
import { authedFetch } from 'src/services/gql';
import { getGqlUrl } from 'src/utils/env-utils';

export type LogBatch = ReadTaskLogsSubscription['taskLogs'];
export type LogRecord = LogBatch['rows'][number];
export type LogRequest = ReadTaskLogsSubscriptionVariables['input'];

type FailureCode =
    | 'FORBIDDEN'
    | 'INVALID_INPUT'
    | 'INVALID_CURSOR'
    | 'RATE_LIMITED'
    | 'UNAVAILABLE';

export class LogReadError extends Error {
    constructor(public readonly code: FailureCode) {
        super(code);
    }
}

// A connector can put a 64-bit identifier in fields. Keep its JSON digits
// when the JavaScript number would render a different value.
function preserveNumber(
    _key: string,
    value: unknown,
    context?: { source?: string }
) {
    if (
        typeof value !== 'number' ||
        !context?.source ||
        String(value) === context.source
    ) {
        return value;
    }
    return 'rawJSON' in JSON && typeof JSON.rawJSON === 'function'
        ? JSON.rawJSON(context.source)
        : context.source;
}

function parseBatch(data: string): LogBatch {
    let result: ExecutionResult<ReadTaskLogsSubscription>;
    try {
        result = JSON.parse(data, preserveNumber);
    } catch {
        // A JSON parser error can include part of the original log line.
        throw new LogReadError('UNAVAILABLE');
    }
    const code = result.errors?.[0]?.extensions?.code;
    if (
        code === 'FORBIDDEN' ||
        code === 'INVALID_INPUT' ||
        code === 'INVALID_CURSOR' ||
        code === 'RATE_LIMITED'
    ) {
        throw new LogReadError(code);
    }

    const batch = result.data?.taskLogs;
    if (
        result.errors?.length ||
        !batch ||
        !Array.isArray(batch.rows) ||
        (batch.phase !== 'STOP' && !batch.cursor)
    ) {
        throw new LogReadError('UNAVAILABLE');
    }
    return batch;
}

// EventSource can't send an authenticated POST. Decode incrementally so a
// split UTF-8 character or event boundary never changes the filter results.
async function* events(body: ReadableStream<Uint8Array>) {
    const reader = body.getReader();
    const decoder = new TextDecoder('utf-8', { fatal: true });
    let pending = '';
    try {
        while (true) {
            const { done, value } = await reader.read();
            if (done) {
                return;
            }
            pending += decoder.decode(value, { stream: true });
            const frames = pending.split(/\r?\n\r?\n/);
            pending = frames.pop()!;
            for (const frame of frames) {
                let event = '';
                const data: string[] = [];
                for (const line of frame.split(/\r?\n/)) {
                    if (line.startsWith('event:')) {
                        event = line.slice(6).trim();
                    } else if (line.startsWith('data:')) {
                        data.push(line.slice(5).replace(/^ /, ''));
                    }
                }
                if (event) {
                    yield { event, data: data.join('\n') };
                }
            }
        }
    } finally {
        await reader.cancel().catch(() => undefined);
        reader.releaseLock();
    }
}

// Keep records and search terms out of graphcache. A STOP may contain rows.
// Commit it only on complete, so a disconnected stream can replay that batch.
export async function readTaskLogs(
    input: LogRequest,
    signal: AbortSignal,
    onBatch: (batch: LogBatch) => void
): Promise<LogBatch> {
    const response = await authedFetch(`${getGqlUrl()}/stream`, {
        method: 'POST',
        signal,
        cache: 'no-store',
        headers: {
            'Accept': 'text/event-stream',
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            query: print(READ_TASK_LOGS),
            variables: { input },
        }),
    });

    if (
        !response.ok ||
        !response.body ||
        !response.headers.get('content-type')?.startsWith('text/event-stream')
    ) {
        await response.body?.cancel();
        if (response.status === 401 || response.status === 403) {
            throw new LogReadError('FORBIDDEN');
        }
        throw new LogReadError(
            response.status === 429 ? 'RATE_LIMITED' : 'UNAVAILABLE'
        );
    }

    let opened = false;
    let stop: LogBatch | undefined;
    for await (const { event, data } of events(response.body)) {
        signal.throwIfAborted();
        if (event === 'complete' && stop) {
            onBatch(stop);
            return stop;
        }
        if (event !== 'next' || stop) {
            break;
        }
        const batch = parseBatch(data);
        if (opened === (batch.phase === 'OPEN')) {
            break;
        }
        opened = true;
        if (batch.phase === 'STOP') {
            if (!batch.stoppedBy) {
                break;
            }
            stop = batch;
        } else {
            onBatch(batch);
        }
    }
    throw new LogReadError('UNAVAILABLE');
}
