import type * as EnvUtils from 'src/utils/env-utils';

import { StrictMode } from 'react';

import { act, fireEvent, render, screen } from '@testing-library/react';
import { BrowserRouter, Link } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import {
    PageViewTracker,
    SemanticTreeProvider,
} from 'src/context/SemanticTree';
import { useUserStore } from 'src/context/User/useUserContextStore';
import { captureAnonymousId, clearAnonymousId } from 'src/services/anonymousId';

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
    useUserStore.setState({ user: null });
    clearAnonymousId();
    window.history.replaceState(null, '', '/login?grantToken=secret#token');
});

afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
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

    act(() =>
        useUserStore.setState({
            user: { id: 'user-123' } as NonNullable<
                ReturnType<typeof useUserStore.getState>['user']
            >,
        })
    );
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
                branches: ['Estuary'],
                event_id: expect.any(String),
                timestamp: expect.any(String),
            },
            expect.objectContaining({
                eventType: '$pageview',
                pathname: '/admin',
                user_id: 'user-123',
            }),
            expect.objectContaining({
                eventType: '$pageview',
                pathname: '/login',
                user_id: 'user-123',
            }),
        ])
    );
    expect(new Set(events.map((event) => event.event_id)).size).toBe(3);
    expect(JSON.stringify(events)).not.toMatch(
        /grantToken|secret|private|#token/
    );
    unmount();
});

it('waits for login before sending the handoff, without requiring navigation', () => {
    const anonymousId = 'marketing-visitor-123';
    window.history.replaceState(null, '', `/login#anon_id=${anonymousId}`);
    captureAnonymousId();

    const { unmount } = render(
        <StrictMode>
            <SemanticTreeProvider>
                <BrowserRouter>
                    <PageViewTracker />
                    <Navigation />
                </BrowserRouter>
            </SemanticTreeProvider>
        </StrictMode>
    );

    act(() => vi.runOnlyPendingTimers());
    expect(
        getPostedEvents().filter((event) => event.event_type === 'identiify')
    ).toEqual([]);
    expect(getPostedEvents().every((event) => !('anon_id' in event))).toBe(
        true
    );

    act(() =>
        useUserStore.setState({
            user: { id: 'user-123', email: 'user@example.com' } as NonNullable<
                ReturnType<typeof useUserStore.getState>['user']
            >,
        })
    );
    act(() => vi.runOnlyPendingTimers());
    expect(
        getPostedEvents().filter((event) => event.event_type === 'identiify')
    ).toEqual([
        expect.objectContaining({
            user_id: 'user-123',
            anon_id: anonymousId,
            email: 'user@example.com',
        }),
    ]);

    fireEvent.click(screen.getByText('Admin'));
    fireEvent.click(screen.getByText('Query'));

    act(() => vi.runOnlyPendingTimers());
    const events = getPostedEvents();
    expect(
        events.filter((event) => event.event_type === 'identiify')
    ).toHaveLength(1);
    const pageViews = events.filter((event) => event.eventType === '$pageview');
    expect(pageViews).toHaveLength(2);
    for (const event of pageViews) {
        expect(event).not.toHaveProperty('anon_id');
        expect(event).not.toHaveProperty('email');
    }
    unmount();
});

it('identifies a restored handoff for an existing user and stops after sign-out', () => {
    window.history.replaceState(
        null,
        '',
        '/register#anon_id=returning-visitor'
    );
    captureAnonymousId();
    window.history.replaceState(null, '', '/auth');
    captureAnonymousId();
    useUserStore.setState({
        user: { id: 'user-123' } as NonNullable<
            ReturnType<typeof useUserStore.getState>['user']
        >,
    });

    const { rerender, unmount } = render(
        <SemanticTreeProvider>Dashboard</SemanticTreeProvider>
    );
    rerender(<SemanticTreeProvider>Updated dashboard</SemanticTreeProvider>);
    act(() => vi.runOnlyPendingTimers());
    expect(getPostedEvents()).toEqual([
        expect.objectContaining({
            event_type: 'identiify',
            anon_id: 'returning-visitor',
            user_id: 'user-123',
            email: null,
            pathname: '/auth',
        }),
    ]);

    act(() => {
        useUserStore.setState({ user: null });
        clearAnonymousId();
    });
    act(() => vi.runOnlyPendingTimers());
    expect(getPostedEvents()).toHaveLength(1);
    unmount();
});

it('waits for email and emits only once until the app is loaded again', () => {
    useUserStore.setState({
        user: { id: 'user-123' } as NonNullable<
            ReturnType<typeof useUserStore.getState>['user']
        >,
    });
    const { unmount } = render(
        <SemanticTreeProvider>Dashboard</SemanticTreeProvider>
    );
    act(() => vi.runOnlyPendingTimers());
    expect(fetchMock).not.toHaveBeenCalled();

    act(() =>
        useUserStore.setState({
            user: {
                ...useUserStore.getState().user!,
                email: 'user@example.com',
            },
        })
    );
    act(() => vi.runOnlyPendingTimers());
    expect(getPostedEvents()).toHaveLength(1);

    act(() =>
        useUserStore.setState({
            user: {
                ...useUserStore.getState().user!,
                email: 'updated@example.com',
            },
        })
    );
    act(() => vi.runOnlyPendingTimers());
    expect(getPostedEvents()).toHaveLength(1);
    unmount();

    // A new app mount has no persisted "already sent" flag.
    const nextLoad = render(
        <SemanticTreeProvider>Dashboard</SemanticTreeProvider>
    );
    act(() => vi.runOnlyPendingTimers());
    expect(getPostedEvents()).toHaveLength(2);
    expect(getPostedEvents()[1]).toMatchObject({
        event_type: 'identiify',
        user_id: 'user-123',
        anon_id: null,
        email: 'updated@example.com',
    });
    nextLoad.unmount();
});
