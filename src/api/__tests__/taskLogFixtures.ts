import type { LogBatch } from 'src/api/taskLogs';

export function cursor(next: number) {
    return { source: 'test', floor: BigInt(0), next: BigInt(next), skipped: 0 };
}
export const progress: LogBatch = {
    bytesRead: 50,
    cursor: cursor(50),
    rows: [],
    skippedRecords: 0,
};
export const open: LogBatch = {
    ...progress,
    bytesRead: 0,
    cursor: cursor(100),
    followCursor: cursor(100),
};
export const stop: LogBatch = {
    bytesRead: 100,
    rows: [],
    skippedRecords: 0,
    stoppedBy: 'EXHAUSTED',
};
export const line = {
    position: '9007199254740993',
    message: '',
    level: 'WARN' as const,
    ts: '2026-12-02T04:32:07.211369220Z',
    truncated: false,
    fields: {
        error: 'invalid document\n  "value": "Éxample <b>value</b>"\n  more data',
    },
};
