const MAX_EVENTS = 20;
const FLUSH_INTERVAL_MS = 1000;

export function createAnalyticsClient(endpoint: string) {
    let queue: string[] = [];
    let timer: ReturnType<typeof setTimeout> | undefined;

    const post = async (body: string) => {
        const response = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'omit',
            referrerPolicy: 'no-referrer',
            keepalive: true,
            body,
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
    };

    // Send immediately. False means disabled; failures reject the promise.
    const send = async (event: Record<string, unknown>): Promise<boolean> => {
        if (!endpoint) return false;
        await post(JSON.stringify([event]));
        return true;
    };

    const flush = () => {
        clearTimeout(timer);
        timer = undefined;
        document.removeEventListener('visibilitychange', onVisibilityChange);
        window.removeEventListener('pagehide', flush);
        if (!queue.length) return;

        const body = `[${queue.join(',')}]`;
        queue = [];

        // No automatic retries: generated webhook IDs don't deduplicate them.
        void post(body).catch((error) => {
            console.warn('Could not send analytics events', error);
        });
    };

    const onVisibilityChange = () => {
        if (document.visibilityState === 'hidden') flush();
    };

    const enqueue = (event: Record<string, unknown>) => {
        if (!endpoint) return;

        let serialized: string;
        try {
            // Snapshot metadata now, before navigation or auth state can change.
            serialized = JSON.stringify(event);
        } catch (error) {
            console.warn('Could not serialize analytics event', error);
            return;
        }
        queue.push(serialized);
        if (
            queue.length >= MAX_EVENTS ||
            document.visibilityState === 'hidden'
        ) {
            flush();
        } else if (timer === undefined) {
            // Listen only while there are queued events to send.
            document.addEventListener('visibilitychange', onVisibilityChange);
            window.addEventListener('pagehide', flush);
            timer = setTimeout(flush, FLUSH_INTERVAL_MS);
        }
    };

    return { enqueue, send };
}
