import type {
    LogBatch,
    LogRequest,
    Scan,
    WorkerMessage,
} from 'src/api/taskLogs/types';

import { LogReadError } from 'src/api/taskLogs/types';
import { useUserStore } from 'src/context/User/useUserContextStore';
import { authorizeTask } from 'src/utils/dataPlane-utils';

export type { LogBatch, LogRecord } from 'src/api/taskLogs/types';
export { LogReadError };

// Only an idle worker can be reused for the next filter or history page.
// Termination cancels Gazette even when a blocking read has no headers yet.
export class TaskLogReader {
    private idle?: Worker;

    close() {
        this.idle?.terminate();
        this.idle = undefined;
    }

    async read(
        { task, ...request }: LogRequest,
        signal: AbortSignal,
        emit: (batch: LogBatch) => void
    ) {
        const accessToken = useUserStore.getState().session?.access_token;
        if (!accessToken) throw new LogReadError('FORBIDDEN');

        const { brokerAddress, brokerToken, opsLogsJournal, shardIdPrefix } =
            await authorizeTask(accessToken, task).catch(() => {
                throw new LogReadError('FORBIDDEN');
            });
        signal.throwIfAborted();
        // Live reads block until the next append. Keep the history cache
        // available across pause, resume, and changes to live filters.
        const history = request.read === 'HISTORY';
        const worker =
            (history ? this.idle : undefined) ??
            new Worker(new URL('./worker.ts', import.meta.url), {
                type: 'module',
            });
        if (history) this.idle = undefined;

        return new Promise<void>((resolve, reject) => {
            const fail = (reason: unknown) => {
                signal.removeEventListener('abort', cancel);
                worker.terminate();
                reject(reason);
            };
            const cancel = () => fail(signal.reason);
            signal.addEventListener('abort', cancel, { once: true });
            worker.onerror = () => fail(new LogReadError('UNAVAILABLE'));
            worker.onmessage = ({ data }: MessageEvent<WorkerMessage>) => {
                if (signal.aborted) return;
                if ('error' in data) {
                    fail(new LogReadError(data.error));
                    return;
                }
                if (data.stoppedBy) {
                    signal.removeEventListener('abort', cancel);
                    worker.onmessage = worker.onerror = null;
                    if (history) this.idle = worker;
                    else worker.terminate();
                    resolve();
                }
                emit(data);
            };
            worker.postMessage({
                ...request,
                brokerAddress,
                brokerToken,
                opsLogsJournal,
                shardIdPrefix,
            } satisfies Scan);
        });
    }
}
