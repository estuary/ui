import type { LogBatch } from 'src/api/taskLogs';

export const progress: LogBatch = {
    cursor: 'progress',
    followCursor: null,
    rows: [],
    skippedRecords: '0',
    stoppedBy: null,
};
export const open: LogBatch = {
    ...progress,
    cursor: 'history',
    followCursor: 'head',
};
export const stop: LogBatch = {
    ...progress,
    cursor: null,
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
