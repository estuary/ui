import { act, renderHook } from '@testing-library/react';

import { useOauthHandler } from 'src/forms/renderers/OAuth/useOauthHandler';
import { useOAuth2 } from 'src/hooks/forks/react-use-oauth2/components';
import { invokeSupabase } from 'src/services/supabase';

vi.mock('src/services/supabase', () => ({
    FUNCTIONS: { OAUTH: 'oauth' },
    invokeSupabase: vi.fn(),
}));
vi.mock('src/hooks/forks/react-use-oauth2/components', () => ({
    useOAuth2: vi.fn(() => ({ loading: false, getAuth: vi.fn() })),
}));
vi.mock('src/services/shared', () => ({ logRocketEvent: vi.fn() }));
vi.mock('src/stores/DetailsForm/Store', () => ({
    useDetailsFormStore: vi.fn(() => 'connector-id'),
}));
vi.mock('src/stores/EndpointConfig/hooks', () => ({
    useEndpointConfigStore_endpointConfig_data: vi.fn(() => ({
        credentials: {},
    })),
}));

const tokenResponse = { data: { refresh_token: 'token' } };

// Runs the handler's success callback the way the popup listener would.
const succeedWith = async (
    provider: string,
    payload: Record<string, string | undefined>
) => {
    const successHandler = vi.fn();
    const { result } = renderHook(() =>
        useOauthHandler(provider, successHandler)
    );

    const { onSuccess } = vi.mocked(useOAuth2).mock.lastCall![0];
    await act(async () => {
        await onSuccess(payload as any, 'verifier');
    });

    return { result, successHandler };
};

// What the edge function would receive
const sentRequests = () =>
    vi
        .mocked(invokeSupabase)
        .mock.calls.map(([fn, body]) => [fn, JSON.parse(JSON.stringify(body))]);

describe('useOauthHandler', () => {
    beforeEach(() => {
        vi.mocked(invokeSupabase).mockReset();
        vi.mocked(invokeSupabase).mockResolvedValue(tokenResponse as any);
    });

    test.each([
        ['google', { state: 'state', code: 'the-code' }],
        [
            'amazon',
            {
                state: 'state',
                selling_partner_id: 'seller',
                spapi_oauth_code: 'the-code',
            },
        ],
    ])('requests a token with the code from %s', async (provider, payload) => {
        const { successHandler } = await succeedWith(provider, payload);

        expect(sentRequests()).toEqual([
            [
                'oauth',
                {
                    operation: 'access-token',
                    redirect_uri: `${window.location.origin}/oauth`,
                    state: 'state',
                    code: 'the-code',
                    code_verifier: 'verifier',
                    config: {
                        credentials: {
                            client_id: '_injectedDuringEncryption_',
                            client_secret: '_injectedDuringEncryption_',
                        },
                    },
                },
            ],
        ]);
        expect(successHandler).toHaveBeenCalledTimes(1);
        expect(successHandler).toHaveBeenCalledWith(tokenResponse);
    });

    test.each([{ state: 'state' }, { state: 'state', code: '' }])(
        'shows an error instead of requesting a token without a code: %o',
        async (payload) => {
            const { result, successHandler } = await succeedWith(
                'google',
                payload
            );

            expect(invokeSupabase).not.toHaveBeenCalled();
            expect(successHandler).not.toHaveBeenCalled();
            expect(result.current.errorMessage).toContain(
                'did not get an authorization code'
            );
        }
    );
});
