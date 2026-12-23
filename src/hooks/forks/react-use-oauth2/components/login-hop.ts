import { authenticatedRoutes } from 'src/app/routes';

// Amazon Selling Partner API sends the popup to our /oauth page (its "Login
//  URI") before it issues a code. That request carries a callback URL and
//  Amazon's own state, but not ours. We send the popup on to the callback with
//  our state added, and Amazon then redirects back to /oauth as usual.
//  https://developer-docs.amazon.com/sp-api/docs/website-authorization-workflow

// Exact matches, so the popup can only ever be sent to a known Amazon page.
//  sellercentral.amazon.com is US Seller Central, and Amazon's docs use
//  amazon.com in their examples.
const CALLBACK_HOSTS = ['sellercentral.amazon.com', 'amazon.com'];
const CALLBACK_PATH = /^\/apps\/authorize\/confirm\/[A-Za-z0-9._-]+$/;

// Params we set on the callback ourselves, so they must not already be there
const RESERVED_PARAMS = ['state', 'redirect_uri'];

// `host` is the callback's host only, since the full URL may hold secrets
type LoginHop =
    | { host: string; redirect: string }
    | {
          host: string | null;
          refused:
              | 'saved_state_missing'
              | 'provider_state_missing'
              | 'callback_not_allowed';
      };

const parseUrl = (raw: string) => {
    try {
        return new URL(raw);
    } catch {
        return null;
    }
};

const isAllowedCallback = (url: URL) =>
    url.protocol === 'https:' &&
    url.username === '' &&
    url.password === '' &&
    url.port === '' &&
    url.hash === '' &&
    CALLBACK_HOSTS.includes(url.hostname) &&
    CALLBACK_PATH.test(url.pathname) &&
    ![...url.searchParams.keys()].some((key) =>
        RESERVED_PARAMS.includes(key.toLowerCase())
    );

// Returns null when this is not a login hop (every standard redirect)
export const getLoginHop = (
    params: Record<string, string>,
    savedState: string | null,
    origin: string
): LoginHop | null => {
    if (!('amazon_callback_uri' in params)) {
        return null;
    }

    const { amazon_callback_uri, amazon_state, version } = params;
    const url = parseUrl(amazon_callback_uri);
    const host = url?.hostname ?? null;

    if (!savedState) {
        return { refused: 'saved_state_missing', host };
    }

    if (!amazon_state) {
        return { refused: 'provider_state_missing', host };
    }

    if (!url || !isAllowedCallback(url)) {
        return { refused: 'callback_not_allowed', host };
    }

    url.searchParams.set('amazon_state', amazon_state);
    url.searchParams.set('state', savedState);
    url.searchParams.set(
        'redirect_uri',
        `${origin}${authenticatedRoutes.oauth.path}`
    );

    // Draft apps need version=beta. Amazon sends it on this request when the
    //  consent URL asked for it, so pass it along rather than deciding here.
    //  Only that one value is allowed through.
    url.searchParams.delete('version');
    if (version === 'beta') {
        url.searchParams.set('version', 'beta');
    }

    return { host: url.hostname, redirect: url.toString() };
};
