import { afterEach, expect, test, vi } from 'vitest';

afterEach(() => {
    vi.doUnmock('logrocket');
    vi.unstubAllEnvs();
    vi.resetModules();
});

test('session replay discards both sides of a log subscription including a redirected POST', async () => {
    vi.resetModules();
    vi.stubEnv('VITE_LOGROCKET_ENABLED', 'true');
    vi.stubEnv('VITE_LOGROCKET_APP_ID', 'test');
    const init = vi.fn();
    vi.doMock('logrocket', () => ({ default: { init } }));
    const { initLogRocket } = await import('src/services/logrocket');
    initLogRocket();
    const { network } = init.mock.calls[0][1];
    for (const suffix of ['', '?started=123']) {
        const url = 'https://api.example.com/api/graphql/stream' + suffix;
        expect(
            network.requestSanitizer({ url, body: 'private query' })
        ).toBeNull();
        expect(
            network.responseSanitizer({ url, body: 'private result' })
        ).toBeNull();
    }
});
