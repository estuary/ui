import type { LogBatch } from 'src/api/taskLogs';

export const open: LogBatch = {
    phase: 'OPEN',
    cursor: 'history',
    followCursor: 'head',
    coverage: 'PARTIAL',
    rows: [],
    skippedRecords: '0',
};
export const stop: LogBatch = {
    ...open,
    phase: 'STOP',
    cursor: null,
    followCursor: null,
    coverage: 'COMPLETE',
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
