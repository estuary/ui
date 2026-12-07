import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { createAnalyticsClient } from 'src/services/analyticsClient';

const fetchMock = vi.fn();

beforeEach(() => {
    vi.useFakeTimers();
    fetchMock.mockReset().mockResolvedValue({ ok: true });
    vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
});

describe('analytics client', () => {
    it('allows single-event retries to be disabled', async () => {
        fetchMock.mockResolvedValue({ ok: false, status: 503 });
        const client = createAnalyticsClient('/events');

        await expect(
            client.send({ event_type: 'identify' }, false)
        ).rejects.toThrow('HTTP 503');
        await vi.runAllTimersAsync();
        expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it('does not serialize, queue, or send events without an endpoint', async () => {
        const client = createAnalyticsClient('');
        const toJSON = vi.fn(() => ({ path: 'disabled' }));
        for (let i = 0; i < 25; i++) client.enqueue({ toJSON });

        expect(await client.send({ toJSON })).toBe(false);
        expect(toJSON).not.toHaveBeenCalled();
        expect(vi.getTimerCount()).toBe(0);
        window.dispatchEvent(new Event('pagehide'));
        vi.advanceTimersByTime(1000);
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it('snapshots events and sends one array after a second', () => {
        const client = createAnalyticsClient('/events');
        const event = { metadata: { page: '/first' } };
        client.enqueue(event);
        event.metadata.page = '/second';
        client.enqueue({ path: 'second' });
        vi.advanceTimersByTime(999);
        expect(fetchMock).not.toHaveBeenCalled();
        vi.advanceTimersByTime(1);
        expect(fetchMock).toHaveBeenCalledTimes(1);
        expect(fetchMock.mock.calls[0][0]).toBe('/events');
        expect(fetchMock.mock.calls[0][1].keepalive).toBe(true);
        expect(fetchMock.mock.calls[0][1].referrerPolicy).toBe('no-referrer');
        expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual([
            { metadata: { page: '/first' } },
            { path: 'second' },
        ]);
    });

    it('flushes at 20 events without a duplicate timer flush', () => {
        fetchMock.mockImplementation(() => new Promise(() => {}));
        const client = createAnalyticsClient('/events');
        for (let i = 0; i < 40; i++) {
            client.enqueue({ i, text: '🙂'.repeat(1000) });
        }
        expect(fetchMock).toHaveBeenCalledTimes(2);
        for (const [, options] of fetchMock.mock.calls) {
            expect(JSON.parse(options.body)).toHaveLength(20);
            expect(options.keepalive).toBe(true);
        }
        vi.advanceTimersByTime(1000);
        expect(fetchMock).toHaveBeenCalledTimes(2);
    });

    it('sends queued events when hidden or leaving, without duplicate flushes', () => {
        const client = createAnalyticsClient('/events');
        client.enqueue({ path: 'close' });
        vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');
        document.dispatchEvent(new Event('visibilitychange'));
        window.dispatchEvent(new Event('pagehide'));
        vi.advanceTimersByTime(1000);
        expect(fetchMock).toHaveBeenCalledTimes(1);
        expect(fetchMock.mock.calls[0][1].keepalive).toBe(true);

        client.enqueue({ path: 'next' });
        expect(fetchMock).toHaveBeenCalledTimes(2);
        window.dispatchEvent(new Event('pagehide'));
        vi.advanceTimersByTime(1000);
        expect(fetchMock).toHaveBeenCalledTimes(2);
    });

    it('isolates unserializable events', () => {
        vi.spyOn(console, 'warn').mockImplementation(() => {});
        const client = createAnalyticsClient('/events');
        const cyclic: Record<string, unknown> = {};
        cyclic.self = cyclic;
        client.enqueue(cyclic);
        client.enqueue({ path: 'valid' });
        vi.advanceTimersByTime(1000);
        expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual([
            { path: 'valid' },
        ]);
    });
});
