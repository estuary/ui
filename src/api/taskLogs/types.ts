import type { TaskAuthorizationResponse } from 'src/utils/dataPlane-utils';

export const levels = ['ERROR', 'WARN', 'INFO', 'DEBUG', 'TRACE'] as const;
export type TaskLogLevel = (typeof levels)[number];
export type TaskLogRead = 'HISTORY' | 'FOLLOW';

export interface TaskLogFilter {
    levels: TaskLogLevel[];
    text?: string;
    since?: string;
    until?: string;
}

export interface LogRecord {
    position: string;
    ts: string;
    level: TaskLogLevel;
    message: string;
    fields?: Record<string, unknown>;
    shard?: Record<string, unknown>;
    uuid?: string;
    matchPath?: string;
    matchExcerpt?: string;
    truncated: boolean;
}

// Offsets cross the worker boundary as BigInts. Only displayed positions
// are converted to decimal strings.
export interface Cursor {
    source: string;
    floor: bigint;
    next: bigint;
    skipped: number;
    // Event time of the last record scanned, whether or not it matched.
    reached?: string;
    // Only an interrupted history page needs to carry its progress forward.
    page?: { matches: number; bytesRead: number };
}

export interface LogRequest {
    task: string;
    filter: TaskLogFilter;
    read: TaskLogRead;
    cursor?: Cursor;
    limit: number;
}

export type Scan = Omit<LogRequest, 'task'> &
    Pick<
        TaskAuthorizationResponse,
        'brokerAddress' | 'brokerToken' | 'opsLogsJournal' | 'shardIdPrefix'
    >;

export interface LogBatch {
    rows: LogRecord[];
    // Journal bytes read for this page or live connection, including ranges served from cache.
    bytesRead: number;
    cursor?: Cursor;
    followCursor?: Cursor;
    skippedRecords: number;
    stoppedBy?: 'EXHAUSTED' | 'LIMIT' | 'BYTES' | 'TIME' | 'GAP' | 'STALLED';
}

export class LogReadError extends Error {
    constructor(
        public readonly code:
            | 'FORBIDDEN'
            | 'INVALID_CURSOR'
            | 'RATE_LIMITED'
            | 'UNAVAILABLE'
    ) {
        super(code);
    }
}

export type WorkerMessage = LogBatch | { error: LogReadError['code'] };
