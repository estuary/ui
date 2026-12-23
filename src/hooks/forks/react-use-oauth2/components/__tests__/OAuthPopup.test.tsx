import { cleanup, render } from '@testing-library/react';

import {
    OAUTH_RESPONSE,
    OAUTH_STATE_KEY,
} from 'src/hooks/forks/react-use-oauth2/components/constants';
import OAuthPopup from 'src/hooks/forks/react-use-oauth2/components/OAuthPopup';
import { logRocketEvent } from 'src/services/shared';

vi.mock('src/services/shared', () => ({ logRocketEvent: vi.fn() }));
vi.mock('src/components/shared/ErrorDialog/OauthWindowOpenerMissing', () => ({
    default: () => null,
}));

const ORIGIN = 'https://dashboard.estuary.dev';
const SAVED_STATE = 'our-state-9f1c';
const CALLBACK =
    'https://sellercentral.amazon.com/apps/authorize/confirm/amzn1.sp.solution.abc-123';

const replace = vi.fn();
const postMessage = vi.fn();

const originalLocation = Object.getOwnPropertyDescriptor(window, 'location')!;

// jsdom will not navigate, so location is swapped for a stand-in that records
// where the popup was sent.
const loadPopup = (search: string, opener: any = { postMessage }) => {
    Object.defineProperty(window, 'location', {
        configurable: true,
        value: { search, hash: '', origin: ORIGIN, replace },
    });
    vi.stubGlobal('opener', opener);

    render(<OAuthPopup Component={<div />} />);
};

const expectOneMessage = (message: any, origin: string) => {
    expect(postMessage).toHaveBeenCalledTimes(1);
    expect(postMessage).toHaveBeenCalledWith(message, origin);
};

describe('OAuthPopup', () => {
    beforeEach(() => {
        replace.mockReset();
        postMessage.mockReset();
        vi.mocked(logRocketEvent).mockReset();
        sessionStorage.setItem(OAUTH_STATE_KEY, SAVED_STATE);
    });

    afterEach(() => {
        Object.defineProperty(window, 'location', originalLocation);
        vi.unstubAllGlobals();
        sessionStorage.clear();
    });

    test('posts a standard redirect to the opener as before', () => {
        loadPopup(`?state=${SAVED_STATE}&code=code`);

        expect(replace).not.toHaveBeenCalled();
        expectOneMessage(
            {
                payload: { state: SAVED_STATE, code: 'code' },
                type: OAUTH_RESPONSE,
            },
            ORIGIN
        );
    });

    test('sends a login hop on to the provider callback', () => {
        loadPopup(
            `?amazon_callback_uri=${encodeURIComponent(CALLBACK)}&amazon_state=amazon-state&version=beta`
        );

        expect(postMessage).not.toHaveBeenCalled();
        expect(replace).toHaveBeenCalledTimes(1);

        const url = new URL(replace.mock.calls[0][0]);
        expect(`${url.origin}${url.pathname}`).toBe(CALLBACK);
        expect(Object.fromEntries(url.searchParams)).toEqual({
            amazon_state: 'amazon-state',
            state: SAVED_STATE,
            redirect_uri: `${ORIGIN}/oauth`,
            version: 'beta',
        });

        // The full URL holds both states, so only the host is logged
        expect(vi.mocked(logRocketEvent).mock.calls).toEqual([
            ['OAuthLoginHop', { host: 'sellercentral.amazon.com' }],
        ]);
    });

    test('reads the whole query when the callback is not encoded', () => {
        loadPopup(
            `?amazon_callback_uri=${CALLBACK}?locale=en&amazon_state=amazon-state`
        );

        expect(replace).toHaveBeenCalledTimes(1);
        expect(
            new URL(replace.mock.calls[0][0]).searchParams.get('amazon_state')
        ).toBe('amazon-state');
    });

    // Storage is seeded once, so this fails if the first load loses our state
    test('posts the provider code after the login hop', () => {
        loadPopup(
            `?amazon_callback_uri=${encodeURIComponent(CALLBACK)}&amazon_state=amazon-state`
        );
        const sentState = new URL(replace.mock.calls[0][0]).searchParams.get(
            'state'
        );
        expect(postMessage).not.toHaveBeenCalled();

        cleanup();
        loadPopup(
            `?state=${sentState}&selling_partner_id=seller&spapi_oauth_code=code`
        );

        expect(replace).toHaveBeenCalledTimes(1);
        expectOneMessage(
            {
                payload: {
                    state: SAVED_STATE,
                    selling_partner_id: 'seller',
                    spapi_oauth_code: 'code',
                },
                type: OAUTH_RESPONSE,
            },
            ORIGIN
        );
    });

    test.each([
        ['?error=100%25', '100%'],
        ['?error=Retry?progress=100%25', 'Retry?progress=100%'],
        ['?error=User+cancelled', 'User cancelled'],
    ])('posts the error from %s', (search, error) => {
        loadPopup(search);

        expectOneMessage({ error, type: OAUTH_RESPONSE }, ORIGIN);
    });

    test('does not follow a login hop that carries an error', () => {
        loadPopup(
            `?amazon_callback_uri=${encodeURIComponent(CALLBACK)}&amazon_state=amazon-state&error=denied`
        );

        expect(replace).not.toHaveBeenCalled();
        expectOneMessage({ error: 'denied', type: OAUTH_RESPONSE }, ORIGIN);
    });

    test('reports a callback that is not allowed', () => {
        loadPopup(
            `?amazon_callback_uri=${encodeURIComponent('https://evil.example/apps/authorize/confirm/x')}&amazon_state=amazon-state`
        );

        expect(replace).not.toHaveBeenCalled();
        expectOneMessage(
            {
                error: 'OAuth error: The sign-in was sent to an address that is not allowed.',
                type: OAUTH_RESPONSE,
            },
            ORIGIN
        );
    });

    test('reports a login hop without the provider state', () => {
        loadPopup(`?amazon_callback_uri=${encodeURIComponent(CALLBACK)}`);

        expect(replace).not.toHaveBeenCalled();
        expectOneMessage(
            {
                error: 'OAuth error: The sign-in request was incomplete. Please try again.',
                type: OAUTH_RESPONSE,
            },
            ORIGIN
        );
        expect(vi.mocked(logRocketEvent).mock.calls).toEqual([
            [
                'OAuthLoginHop',
                {
                    host: 'sellercentral.amazon.com',
                    refused: 'provider_state_missing',
                },
            ],
        ]);
    });

    test('reports a login hop without our saved state as a mismatch', () => {
        sessionStorage.clear();
        loadPopup(
            `?amazon_callback_uri=${encodeURIComponent(CALLBACK)}&amazon_state=amazon-state`
        );

        expect(replace).not.toHaveBeenCalled();
        expectOneMessage(
            { error: 'OAuth error: State mismatch.', type: OAUTH_RESPONSE },
            ORIGIN
        );
    });

    test('does not follow a callback on a redirect that carries our state', () => {
        loadPopup(
            `?state=${SAVED_STATE}&code=code&amazon_callback_uri=${encodeURIComponent(CALLBACK)}&amazon_state=amazon-state`
        );

        expect(replace).not.toHaveBeenCalled();
        expectOneMessage(
            expect.objectContaining({
                payload: expect.objectContaining({ code: 'code' }),
            }),
            ORIGIN
        );
    });

    test('does not follow a login hop without an opener', () => {
        loadPopup(
            `?amazon_callback_uri=${encodeURIComponent(CALLBACK)}&amazon_state=amazon-state`,
            null
        );

        expect(replace).not.toHaveBeenCalled();
    });
});
