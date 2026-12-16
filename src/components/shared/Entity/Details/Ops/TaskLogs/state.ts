import type { LogBatch, LogReadError, LogRecord } from 'src/api/taskLogs';
import type { Cursor, TaskLogRead } from 'src/api/taskLogs/types';

export const historyPageSize = 100;

interface Request {
    read: TaskLogRead;
    cursor?: Cursor;
    retry: number;
}

export interface ViewerState {
    request?: Request;
    connected: boolean;
    paused?: TaskLogRead;
    history?: Omit<LogBatch, 'rows'>;
    follow?: Omit<LogBatch, 'rows'>;
    followCursor?: Cursor;
    startLive: boolean;
    rows: LogRecord[];
    pending: LogRecord[];
    droppedOlder: number;
    droppedNewer: number;
    pausedForReview: boolean;
    error?: { read: TaskLogRead; code: LogReadError['code'] };
}

type Action =
    | { type: 'reset'; startLive: boolean }
    | { type: 'followLatest' }
    | { type: 'batch'; request: Request; batch: LogBatch; hold: boolean }
    | { type: 'error'; request: Request; code: LogReadError['code'] }
    | { type: 'start'; read: TaskLogRead }
    | { type: 'pause' }
    | { type: 'reveal' };

export function initialState(startLive: boolean): ViewerState {
    return {
        request: { read: 'HISTORY', retry: 0 },
        connected: false,
        startLive,
        rows: [],
        pending: [],
        droppedOlder: 0,
        droppedNewer: 0,
        pausedForReview: false,
    };
}

const sizes = new WeakMap<LogRecord, number>();
const encoder = new TextEncoder();

function byteSize(row: LogRecord) {
    let value = sizes.get(row);
    if (value === undefined) {
        value = encoder.encode(JSON.stringify(row)).byteLength;
        sizes.set(row, value);
    }
    return value;
}

// Each batch is already newest first. Journal positions are decimal UInt64s,
// so never use a JS number, timestamp or document UUID as the row identity.
function merge(
    state: ViewerState,
    rows: LogRecord[],
    live: boolean,
    hold: boolean
) {
    if (!rows.length) {
        return state;
    }
    const seen = new Set(
        [...state.rows, ...state.pending].map((row) => row.position)
    );
    const fresh = rows.filter((row) => {
        if (seen.has(row.position)) {
            return false;
        }
        seen.add(row.position);
        return true;
    });
    if (live && (hold || state.pending.length)) {
        const pending = [...fresh, ...state.pending];
        // Stop on a committed checkpoint before queued appends displace the
        // record being inspected. Resume can catch up from that checkpoint.
        if (
            pending.length >= 200 ||
            pending.reduce((n, row) => n + byteSize(row), 0) >= 2 * 1024 * 1024
        ) {
            return {
                ...state,
                pending,
                request: undefined,
                pausedForReview: true,
            };
        }
        return { ...state, pending };
    }

    const joined = live ? [...fresh, ...state.rows] : [...state.rows, ...fresh];
    let bytes = 0;
    let keep = 0;
    while (keep < Math.min(joined.length, 1000)) {
        bytes += byteSize(joined[live ? keep : joined.length - keep - 1]);
        // History keeps the page being loaded, even when its combined
        // previews exceed the usual buffer. Individual previews are capped.
        if (bytes > 8 * 1024 * 1024 && (live || keep >= historyPageSize)) {
            break;
        }
        keep++;
    }
    const dropped = joined.length - keep;
    return {
        ...state,
        rows: live ? joined.slice(0, keep) : joined.slice(dropped),
        droppedOlder: state.droppedOlder + (live ? dropped : 0),
        droppedNewer: state.droppedNewer + (live ? 0 : dropped),
    };
}

function start(state: ViewerState, read: TaskLogRead, retry = 0): ViewerState {
    const cursor =
        read === 'FOLLOW'
            ? state.followCursor
            : (state.history?.cursor ?? undefined);
    return {
        ...state,
        error: undefined,
        pausedForReview: false,
        paused: undefined,
        connected: false,
        request: { read, cursor, retry },
    };
}

export function reduceViewer(state: ViewerState, action: Action): ViewerState {
    switch (action.type) {
        case 'reset':
            return initialState(action.startLive);
        case 'followLatest':
            // Wait for the route to clear the upper bound. Only the new
            // history can give us a cursor for following.
            return { ...state, request: undefined, startLive: true };
        case 'start':
            return start(state, action.read);
        case 'pause':
            return {
                ...state,
                startLive: false,
                paused: state.request?.read,
                request: undefined,
            };
        case 'reveal': {
            const visible = merge(
                { ...state, pending: [], pausedForReview: false },
                state.pending,
                true,
                false
            );
            return state.pausedForReview && state.followCursor
                ? start(visible, 'FOLLOW')
                : visible;
        }
    }

    // A response already queued when the user paused must not advance a
    // checkpoint belonging to a subsequent resume.
    const { request } = action;
    if (state.request !== request) {
        return state;
    }

    const { read, retry } = request;
    if (action.type === 'error') {
        const { code } = action;
        // A deep scan may outlast multiple grants. Only count consecutive
        // failures at the same checkpoint against the retry budget.
        const advanced =
            read === 'HISTORY' &&
            request.cursor?.next !== state.history?.cursor?.next;
        const attempt = advanced ? 1 : retry + 1;
        if (
            attempt <= 3 &&
            (code === 'RATE_LIMITED' || code === 'UNAVAILABLE')
        ) {
            return start(state, read, attempt);
        }
        return { ...state, request: undefined, error: { read, code } };
    }

    const { rows, ...batch } = action.batch;
    const live = read === 'FOLLOW';
    let next: ViewerState = {
        ...state,
        connected: true,
        history: live ? state.history : batch,
        follow: live ? batch : state.follow,
        followCursor: live
            ? (batch.cursor ?? undefined)
            : (batch.followCursor ?? state.followCursor),
    };
    if (batch.stoppedBy) {
        next.request = undefined;
        if ((live || state.startLive) && next.followCursor) {
            next = start({ ...next, startLive: false }, 'FOLLOW');
        }
    }
    return merge(next, rows, live, action.hold);
}
