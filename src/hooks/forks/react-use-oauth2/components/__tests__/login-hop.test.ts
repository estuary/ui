import { getLoginHop } from 'src/hooks/forks/react-use-oauth2/components/login-hop';

const ORIGIN = 'https://dashboard.estuary.dev';
const SAVED_STATE = 'our-state-9f1c';
const CALLBACK =
    'https://sellercentral.amazon.com/apps/authorize/confirm/amzn1.sp.solution.abc-123';

const hop = (
    params: Record<string, string>,
    savedState: string | null = SAVED_STATE
) => getLoginHop(params, savedState, ORIGIN);

const redirectUrl = (params: Record<string, string>) => {
    const result = hop(params);
    if (!result || !('redirect' in result)) {
        throw new Error(`expected a redirect, got ${JSON.stringify(result)}`);
    }
    return new URL(result.redirect);
};

describe('getLoginHop', () => {
    test('sends an allowed callback on with our state added', () => {
        const url = redirectUrl({
            amazon_callback_uri: CALLBACK,
            amazon_state: 'amazon-state',
            selling_partner_id: 'seller',
            version: 'beta',
        });

        expect(`${url.origin}${url.pathname}`).toBe(CALLBACK);
        expect(Object.fromEntries(url.searchParams)).toEqual({
            amazon_state: 'amazon-state',
            state: SAVED_STATE,
            redirect_uri: `${ORIGIN}/oauth`,
            version: 'beta',
        });
    });

    test('only adds version when the provider sent it', () => {
        const url = redirectUrl({
            amazon_callback_uri: CALLBACK,
            amazon_state: 'amazon-state',
        });

        expect(url.searchParams.has('version')).toBe(false);
    });

    test("allows the host in Amazon's examples", () => {
        const callback = 'https://amazon.com/apps/authorize/confirm/x';
        const url = redirectUrl({
            amazon_callback_uri: callback,
            amazon_state: 'amazon-state',
        });

        expect(`${url.origin}${url.pathname}`).toBe(callback);
    });

    test('replaces an amazon_state already on the callback', () => {
        const url = redirectUrl({
            amazon_callback_uri: `${CALLBACK}?amazon_state=old`,
            amazon_state: 'amazon-state',
        });

        expect(url.searchParams.getAll('amazon_state')).toEqual([
            'amazon-state',
        ]);
    });

    test.each([
        ['saved_state_missing', CALLBACK, 'amazon-state', null],
        ['provider_state_missing', CALLBACK, '', SAVED_STATE],
        [
            'callback_not_allowed',
            `${CALLBACK}?state=attacker`,
            'amazon-state',
            SAVED_STATE,
        ],
    ])('says why it refused: %s', (refused, callback, providerState, saved) => {
        expect(
            hop(
                { amazon_callback_uri: callback, amazon_state: providerState },
                saved
            )
        ).toEqual({ refused, host: 'sellercentral.amazon.com' });
    });

    test('only passes version through when it is beta', () => {
        const url = redirectUrl({
            amazon_callback_uri: CALLBACK,
            amazon_state: 'amazon-state',
            version: 'preview',
        });

        expect(url.searchParams.has('version')).toBe(false);
    });

    test('drops a version already on the callback', () => {
        const url = redirectUrl({
            amazon_callback_uri: `${CALLBACK}?version=beta`,
            amazon_state: 'amazon-state',
        });

        expect(url.searchParams.has('version')).toBe(false);
    });

    test('ignores a standard redirect', () => {
        expect(hop({ state: SAVED_STATE, code: 'code' })).toBeNull();
    });

    test.each([
        ['http', 'http://sellercentral.amazon.com/apps/authorize/confirm/x'],
        ['another host', 'https://evil.example/apps/authorize/confirm/x'],
        [
            'a lookalike host',
            'https://sellercentral.amazon.com.evil.example/apps/authorize/confirm/x',
        ],
        [
            'a subdomain',
            'https://evil.sellercentral.amazon.com/apps/authorize/confirm/x',
        ],
        [
            'a port',
            'https://sellercentral.amazon.com:8443/apps/authorize/confirm/x',
        ],
        [
            'user info',
            'https://evil.example@sellercentral.amazon.com/apps/authorize/confirm/x',
        ],
        [
            'a password only',
            'https://:pw@sellercentral.amazon.com/apps/authorize/confirm/x',
        ],
        [
            'a backslash',
            'https://sellercentral.amazon.com\\@evil.example/apps/authorize/confirm/x',
        ],
        ['another path', 'https://sellercentral.amazon.com/other'],
        [
            'a path before the expected one',
            'https://sellercentral.amazon.com/evil/apps/authorize/confirm/x',
        ],
        [
            'an extra path segment',
            'https://sellercentral.amazon.com/apps/authorize/confirm/x/y',
        ],
        [
            'dot segments',
            'https://sellercentral.amazon.com/apps/authorize/confirm/../../evil',
        ],
        ['a preset state', `${CALLBACK}?state=attacker`],
        ['a preset State', `${CALLBACK}?State=attacker`],
        [
            'a preset Redirect_Uri',
            `${CALLBACK}?Redirect_Uri=https://evil.example`,
        ],
        [
            'a preset redirect_uri',
            `${CALLBACK}?redirect_uri=https://evil.example`,
        ],
        ['a hash', `${CALLBACK}#x`],
        ['a javascript URL', 'javascript:alert(1)'],
        ['text that is not a URL', 'not a url'],
    ])('refuses a callback with %s', (_, callback) => {
        expect(
            hop({ amazon_callback_uri: callback, amazon_state: 'amazon-state' })
        ).toMatchObject({ refused: 'callback_not_allowed' });
    });
});
