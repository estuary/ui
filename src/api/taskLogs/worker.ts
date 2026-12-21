import type { Scan, WorkerMessage } from 'src/api/taskLogs/types';

import { WindowCache } from 'src/api/taskLogs/journal';
import { scan } from 'src/api/taskLogs/scan';
import { LogReadError } from 'src/api/taskLogs/types';

// This cache belongs to one mounted task viewer. No journal bytes are persisted.
const cache = new WindowCache();
self.onmessage = ({ data }: MessageEvent<Scan>) => {
    void scan(data, cache, (batch) => self.postMessage(batch)).catch(
        (error) => {
            self.postMessage({
                error:
                    error instanceof LogReadError ? error.code : 'UNAVAILABLE',
            } satisfies WorkerMessage);
        }
    );
};
