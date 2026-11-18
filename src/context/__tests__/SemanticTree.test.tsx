import type * as EnvUtils from 'src/utils/env-utils';

import { StrictMode } from 'react';

import { act, fireEvent, render, screen } from '@testing-library/react';
import { BrowserRouter, Link } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import {
    PageViewTracker,
    SemanticTreeProvider,
} from 'src/context/SemanticTree';
import { captureAnonymousId, clearAnonymousId } from 'src/services/anonymousId';

const { userState } = vi.hoisted(() => ({
    userState: { user: null as { id: string } | null },
}));

vi.mock('src/context/User/useUserContextStore', () => ({
    useUserStore: { getState: () => userState },
}));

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
    userState.user = null;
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

    userState.user = { id: 'user-123' };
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
                anonymous_id: null,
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

it('keeps the marketing handoff ID on page views after login', () => {
    const anonymousId = 'marketing-visitor-123';
    window.history.replaceState(null, '', `/login#distinct_id=${anonymousId}`);
    captureAnonymousId();

    const { unmount } = render(
        <SemanticTreeProvider>
            <BrowserRouter>
                <PageViewTracker />
                <Navigation />
            </BrowserRouter>
        </SemanticTreeProvider>
    );

    userState.user = { id: 'user-123' };
    fireEvent.click(screen.getByText('Admin'));

    act(() => vi.runOnlyPendingTimers());
    expect(getPostedEvents()).toEqual([
        expect.objectContaining({
            pathname: '/login',
            user_id: null,
            anonymous_id: anonymousId,
        }),
        expect.objectContaining({
            pathname: '/admin',
            user_id: 'user-123',
            anonymous_id: anonymousId,
        }),
    ]);
    unmount();
});
