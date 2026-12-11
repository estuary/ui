const MAX_EVENTS = 20;
const FLUSH_INTERVAL_MS = 1000;

export function createAnalyticsClient(endpoint: string) {
    let queue: string[] = [];
    let timer: ReturnType<typeof setTimeout> | undefined;

    // Send immediately, then retry up to numRetries times after 1s, 2s, etc.
    const send = async (body: string, numRetries: number): Promise<boolean> => {
        if (!endpoint) return false;
        for (let attempt = 0; ; attempt++) {
            try {
                const response = await fetch(endpoint, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    credentials: 'omit',
                    referrerPolicy: 'no-referrer',
                    keepalive: true,
                    body,
                });
                if (!response.ok) throw new Error(`HTTP ${response.status}`);
                return true;
            } catch (error) {
                if (attempt >= numRetries) throw error;
                await new Promise((resolve) =>
                    setTimeout(resolve, (attempt + 1) * 1000)
                );
            }
        }
    };

    const sendEvent = async (
        event: Record<string, unknown>,
        numRetries = 2
    ) => {
        if (!endpoint) return false;
        return send(JSON.stringify([event]), numRetries);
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
        void send(body, 0).catch((error) => {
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

    return { enqueue, send: sendEvent };
}
