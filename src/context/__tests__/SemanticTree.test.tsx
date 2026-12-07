import type { Session, User } from '@supabase/supabase-js';
import type * as EnvUtils from 'src/utils/env-utils';

import { StrictMode } from 'react';

import { act, fireEvent, render, screen } from '@testing-library/react';
import { UnsecuredJWT } from 'jose';
import { BrowserRouter, Link } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import {
    PageViewTracker,
    SemanticTreeProvider,
} from 'src/context/SemanticTree';
import { useUserStore } from 'src/context/User/useUserContextStore';
import {
    captureAnonymousId,
    clearAnonymousId,
    getAnonymousId,
} from 'src/services/anonymousId';

vi.mock('src/context/User/useUserContextStore', async () => {
    const { create } = await import('zustand');
    return {
        useUserStore: create(() => ({ user: null })),
    };
});

vi.mock('src/utils/env-utils', async (importOriginal) => ({
    ...(await importOriginal<typeof EnvUtils>()),
    getAnalyticsEndpoint: () => '/events',
    isProduction: true,
}));

const fetchMock = vi.fn();
const accessToken = new UnsecuredJWT({ session_id: 'session-123' }).encode();
const setUser = (user: Pick<User, 'id' | 'email'>) =>
    act(() =>
        useUserStore.setState({
            user: user as User,
            session: {
                access_token: accessToken,
                user: user as User,
            } as Session,
        })
    );

function getPostedEvents(): Record<string, unknown>[] {
    expect(fetchMock).toHaveBeenCalled();
    return fetchMock.mock.calls.flatMap(([endpoint, options]) => {
        expect(endpoint).toBe('/events');
        expect(options.method).toBe('POST');
        return JSON.parse(options.body);
    });
}

beforeEach(() => {
    vi.useFakeTimers();
    fetchMock.mockReset().mockResolvedValue({ ok: true });
    vi.stubGlobal('fetch', fetchMock);
    useUserStore.setState({ user: null, session: null });
    clearAnonymousId();
    window.history.replaceState(null, '', '/login?grantToken=secret#token');
});

afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
});

function Navigation() {
    return (
        <>
            <Link to="/admin">Admin</Link>
            <Link to="/admin?grantToken=other#private">Query</Link>
            <Link to="/login">Login</Link>
        </>
    );
}

it('posts page views to the webhook with user snapshots and no duplicate views', () => {
    const { rerender, unmount } = render(
        <SemanticTreeProvider>
            <BrowserRouter>
                <StrictMode>
                    <PageViewTracker />
                </StrictMode>
                <Navigation />
            </BrowserRouter>
        </SemanticTreeProvider>
    );

    setUser({ id: 'user-123' });
    fireEvent.click(screen.getByText('Admin'));
    fireEvent.click(screen.getByText('Query'));
    fireEvent.click(screen.getByText('Login'));

    // A normal rerender must not add another page view either.
    rerender(
        <SemanticTreeProvider>
            <BrowserRouter>
                <StrictMode>
                    <PageViewTracker />
                </StrictMode>
                <Navigation />
            </BrowserRouter>
        </SemanticTreeProvider>
    );

    act(() => vi.runOnlyPendingTimers());
    const events = getPostedEvents();
    expect(events).toHaveLength(3);
    expect(events).toEqual(
        expect.arrayContaining([
            {
                eventType: '$pageview',
                origin: window.location.origin,
                pathname: '/login',
                user_id: null,
                session_id: null,
                branches: ['Estuary'],
                event_id: expect.any(String),
                timestamp: expect.any(String),
            },
            expect.objectContaining({
                eventType: '$pageview',
                pathname: '/admin',
                user_id: 'user-123',
                session_id: 'session-123',
            }),
            expect.objectContaining({
                eventType: '$pageview',
                pathname: '/login',
                user_id: 'user-123',
                session_id: 'session-123',
            }),
        ])
    );
    expect(new Set(events.map((event) => event.event_id)).size).toBe(3);
    expect(JSON.stringify(events)).not.toContain(accessToken);
    expect(JSON.stringify(events)).not.toMatch(
        /grantToken|secret|private|#token/
    );
    unmount();
});

it('retains the handoff on failure, clears it on success, and identifies on reload', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    fetchMock
        .mockResolvedValueOnce({ ok: false, status: 503 })
        .mockRejectedValueOnce(new TypeError('Failed to fetch'));
    window.history.replaceState(null, '', '/login#anon_id=visitor-123');
    captureAnonymousId();
    const app = (
        <StrictMode>
            <SemanticTreeProvider>Dashboard</SemanticTreeProvider>
        </StrictMode>
    );
    const view = render(app);
    act(() => vi.runOnlyPendingTimers());
    expect(fetchMock).not.toHaveBeenCalled();

    await act(async () => {
        setUser({ id: 'user-123', email: 'user@example.com' });
    });
    expect(getAnonymousId()).toBe('visitor-123');
    expect(getPostedEvents()).toEqual([
        expect.objectContaining({
            event_type: 'identify',
            user_id: 'user-123',
            session_id: 'session-123',
            anon_id: 'visitor-123',
            email: 'user@example.com',
        }),
    ]);

    view.rerender(app);
    setUser({ id: 'user-123', email: 'updated@example.com' });
    expect(getPostedEvents()).toHaveLength(1);
    await act(async () => vi.advanceTimersByTimeAsync(1000));
    expect(getPostedEvents()).toHaveLength(2);
    expect(getAnonymousId()).toBe('visitor-123');
    await act(async () => vi.advanceTimersByTimeAsync(1999));
    expect(getPostedEvents()).toHaveLength(2);
    await act(async () => vi.advanceTimersByTimeAsync(1));
    const [first, second, third] = getPostedEvents();
    expect(getPostedEvents()).toHaveLength(3);
    expect(second).toEqual(first);
    expect(third).toEqual(first);
    expect(getAnonymousId()).toBeNull();
    expect(sessionStorage.getItem('estuary.anon_id')).toBeNull();
    view.unmount();

    const nextLoad = render(app);
    await act(async () => {});
    expect(getPostedEvents()).toHaveLength(4);
    expect(getPostedEvents()[3]).toMatchObject({
        event_type: 'identify',
        user_id: 'user-123',
        anon_id: null,
        email: 'updated@example.com',
    });
    nextLoad.unmount();
});
