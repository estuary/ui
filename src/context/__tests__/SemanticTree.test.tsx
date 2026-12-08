import type { Session } from '@supabase/supabase-js';
import type * as EnvUtils from 'src/utils/env-utils';

import { StrictMode } from 'react';

import {
    act,
    cleanup,
    fireEvent,
    render,
    screen,
} from '@testing-library/react';
import { UnsecuredJWT } from 'jose';
import { BrowserRouter, Link } from 'react-router-dom';
import { useLeaf } from 'react-semantic-tree';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

// Exercise the real user store; authentication is supplied at the same boundary
// where UserStoreProvider receives a session from Supabase.
vi.unmock('zustand');

const settings = vi.hoisted(() => ({ endpoint: '/events' }));
vi.mock('src/utils/env-utils', async (importOriginal) => ({
    ...(await importOriginal<typeof EnvUtils>()),
    getAnalyticsEndpoint: () => settings.endpoint,
    isProduction: true,
}));

const session: Session = {
    access_token: new UnsecuredJWT({ session_id: 'session-123' }).encode(),
    refresh_token: 'private-refresh-token',
    token_type: 'bearer',
    expires_in: 3600,
    user: {
        id: 'user-123',
        email: 'user@example.com',
        aud: 'authenticated',
        created_at: '2026-01-01T00:00:00Z',
        app_metadata: {},
        user_metadata: {},
    },
};
const identity = {
    event_type: 'identify',
    user_id: session.user.id,
    email: session.user.email,
    session_id: 'session-123',
};
const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
    vi.useFakeTimers();
    settings.endpoint = '/events';
    sessionStorage.clear();
    fetchMock.mockReset().mockImplementation(async () => new Response());
    vi.stubGlobal('fetch', fetchMock);
});

afterEach(async () => {
    cleanup();
    await vi.runAllTimersAsync();
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
});

function Navigation() {
    const { ref } = useLeaf<HTMLButtonElement>(
        'Refresh',
        {},
        { visible: false }
    );
    return (
        <>
            <Link to="/admin">Admin</Link>
            <Link to="/admin?grantToken=secret#private">Query</Link>
            <Link to="/login">Login</Link>
            <button ref={ref}>Refresh</button>
        </>
    );
}

async function loadApp(url: string, signedIn = false) {
    cleanup();
    // A redirect/reload loses module memory but retains this tab's storage.
    // Import through the provider: never call capture or clear helpers ourselves,
    // since their wiring is part of the behavior under test.
    vi.resetModules();
    window.history.replaceState(null, '', url);
    const { SemanticTreeProvider, PageViewTracker } = await import(
        'src/context/SemanticTree'
    );
    const { useUserStore } = await import(
        'src/context/User/useUserContextStore'
    );
    const signIn = () =>
        act(() => {
            useUserStore.getState().setSession(session);
            useUserStore.getState().setUser(session.user);
        });
    if (signedIn) signIn();

    render(
        <StrictMode>
            <SemanticTreeProvider>
                <BrowserRouter>
                    <PageViewTracker />
                    <Navigation />
                </BrowserRouter>
            </SemanticTreeProvider>
        </StrictMode>
    );
    return { signIn };
}

const deliverPendingEvents = () => act(() => vi.runAllTimersAsync());

function postedEvents(): Record<string, unknown>[] {
    return fetchMock.mock.calls.flatMap(([endpoint, options]) => {
        expect(endpoint).toBe('/events');
        expect(options).toMatchObject({
            method: 'POST',
            credentials: 'omit',
            referrerPolicy: 'no-referrer',
        });
        return JSON.parse(options?.body as string);
    });
}

const identifications = () =>
    postedEvents().filter((event) => event.event_type === 'identify');

it('carries a marketing handoff through an auth redirect and consumes it after delivery', async () => {
    await loadApp(
        '/register?plan=free#access_token=a%2Bb&anon_id=visitor-123&type=signup'
    );
    expect(
        window.location.pathname + window.location.search + window.location.hash
    ).toBe('/register?plan=free#access_token=a%2Bb&type=signup');
    await deliverPendingEvents();
    expect(identifications()).toEqual([]);

    const app = await loadApp('/auth#access_token=a%2Bb&type=signup');
    app.signIn();
    await deliverPendingEvents();
    expect(identifications()).toEqual([
        expect.objectContaining({ ...identity, anon_id: 'visitor-123' }),
    ]);
    const payload = JSON.stringify(postedEvents());
    expect(payload).not.toMatch(/access_token|a%2Bb|type=signup|plan=free/);
    expect(payload).not.toContain(session.access_token);
    expect(payload).not.toContain(session.refresh_token);

    fetchMock.mockClear();
    await loadApp('/dashboard', true);
    await deliverPendingEvents();
    expect(identifications()).toEqual([
        expect.objectContaining({ ...identity, anon_id: null }),
    ]);
});

it('recovers an undelivered handoff after reload, including a transient network failure', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    fetchMock.mockImplementation(
        async () => new Response(null, { status: 503 })
    );
    await loadApp('/login#anon_id=visitor-123', true);
    await deliverPendingEvents();
    expect(identifications().length).toBeGreaterThan(0);

    fetchMock.mockClear();
    fetchMock
        .mockImplementation(async () => new Response())
        .mockRejectedValueOnce(new TypeError('Failed to fetch'));
    await loadApp('/dashboard', true);
    await deliverPendingEvents();
    const attempts = identifications();
    expect(attempts.length).toBeGreaterThan(1);
    for (const event of attempts) {
        expect(event).toMatchObject({ ...identity, anon_id: 'visitor-123' });
        expect(event.event_id).toBe(attempts[0].event_id);
    }

    fetchMock.mockClear();
    await loadApp('/dashboard', true);
    await deliverPendingEvents();
    expect(identifications()).toEqual([
        expect.objectContaining({ ...identity, anon_id: null }),
    ]);
});

it('reports navigation and clicks with the identity at the time, without duplicate views or URL secrets', async () => {
    const app = await loadApp('/login?grantToken=secret#private');
    fireEvent.click(screen.getByRole('button', { name: 'Refresh' }));
    app.signIn();
    fireEvent.click(screen.getByRole('link', { name: 'Admin' }));
    fireEvent.click(screen.getByRole('link', { name: 'Query' }));
    fireEvent.click(screen.getByRole('button', { name: 'Refresh' }));
    fireEvent.click(screen.getByRole('link', { name: 'Login' }));
    await deliverPendingEvents();

    const events = postedEvents();
    expect(
        events.filter((event) => event.eventType === '$pageview')
    ).toMatchObject([
        { pathname: '/login', user_id: null, session_id: null },
        { pathname: '/admin', user_id: 'user-123', session_id: 'session-123' },
        { pathname: '/login', user_id: 'user-123', session_id: 'session-123' },
    ]);
    expect(events.filter((event) => event.eventType === 'click')).toMatchObject(
        [
            {
                branches: ['Estuary', 'Refresh'],
                pathname: '/login',
                user_id: null,
            },
            {
                branches: ['Estuary', 'Refresh'],
                pathname: '/admin',
                user_id: 'user-123',
            },
        ]
    );
    expect(new Set(events.map((event) => event.event_id)).size).toBe(
        events.length
    );
    expect(JSON.stringify(events)).not.toMatch(/grantToken|secret|private/);
    expect(JSON.stringify(events)).not.toContain(session.access_token);
});

it.each(['visibilitychange', 'pagehide'])(
    'delivers pending events on %s without waiting for a timer or sending twice',
    async (eventName) => {
        await loadApp('/login');
        fireEvent.click(screen.getByRole('button', { name: 'Refresh' }));
        if (eventName === 'visibilitychange') {
            vi.spyOn(document, 'visibilityState', 'get').mockReturnValue(
                'hidden'
            );
            fireEvent(document, new Event(eventName));
        } else {
            fireEvent(window, new Event(eventName));
        }

        const events = postedEvents();
        expect(events).toMatchObject([
            { eventType: '$pageview', pathname: '/login' },
            { eventType: 'click', branches: ['Estuary', 'Refresh'] },
        ]);
        for (const [, options] of fetchMock.mock.calls) {
            expect(options?.keepalive).toBe(true);
        }
        await deliverPendingEvents();
        expect(postedEvents()).toEqual(events);
    }
);

it('sends nothing when analytics has no endpoint', async () => {
    settings.endpoint = '';
    await loadApp('/login#anon_id=visitor-123', true);
    fireEvent.click(screen.getByRole('button', { name: 'Refresh' }));
    fireEvent.click(screen.getByRole('link', { name: 'Admin' }));
    fireEvent(window, new Event('pagehide'));
    await deliverPendingEvents();
    expect(fetchMock).not.toHaveBeenCalled();
});
