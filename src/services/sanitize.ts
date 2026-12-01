import { isPlainObject } from 'lodash';

export const MASKED = '**MASKED**';

// Query params removed from recorded URLs
const strippedParams = ['code', 'grantToken', 'request', 'state', 'token'];

// Keys whose values are never recorded, at any depth. Compared case-insensitively.
const maskedKeys = new Set(
    [
        'access_token',
        'accessToken',
        'brokerToken',
        'client_secret',
        'clientSecret',
        'password',
        'provider_refresh_token',
        'provider_token',
        'reactorToken',
        'refresh_token',
        'refreshToken',
        'secret',
        'token',
    ].map((key) => key.toLowerCase())
);

const absoluteUrlPattern = /^https?:\/\//i;

// Removes the fragment and the stripped params. Returns the input unchanged
//  when there is nothing to remove or it does not parse as a URL.
export const sanitizeUrl = (url: string): string => {
    let parsed: URL;
    try {
        parsed = new URL(url);
    } catch {
        return url;
    }

    const params = strippedParams.filter((param) =>
        parsed.searchParams.has(param)
    );

    if (!parsed.hash && params.length === 0) {
        return url;
    }

    parsed.hash = '';
    params.forEach((param) => parsed.searchParams.delete(param));

    return parsed.toString();
};

// Like sanitizeUrl but also handles paths ("/a?b=c"), bare queries ("?b=c") and
//  bare fragments holding params ("#b=c"). Any other string is returned unchanged.
const sanitizeUrlLike = (value: string): string => {
    if (absoluteUrlPattern.test(value)) {
        return sanitizeUrl(value);
    }

    if (value.startsWith('#')) {
        return value.includes('=') ? '' : value;
    }

    if (!value.startsWith('/') && !value.startsWith('?')) {
        return value;
    }

    const hashIndex = value.indexOf('#');
    const withoutHash = hashIndex === -1 ? value : value.slice(0, hashIndex);

    const queryIndex = withoutHash.indexOf('?');
    if (queryIndex === -1) {
        return withoutHash;
    }

    const params = new URLSearchParams(withoutHash.slice(queryIndex + 1));
    const present = strippedParams.filter((param) => params.has(param));

    if (present.length === 0) {
        return withoutHash;
    }

    present.forEach((param) => params.delete(param));

    const path = withoutHash.slice(0, queryIndex);
    const query = params.toString();

    return query ? `${path}?${query}` : path;
};

const isMaskedEntry = (key: string | null, el: unknown) =>
    key !== null &&
    maskedKeys.has(key.toLowerCase()) &&
    (typeof el === 'string' || typeof el === 'number');

// Walks arrays and plain objects, returning the same reference for anything
//  the visitor did not change.
const walk = (
    value: unknown,
    visit: (key: string | null, el: unknown) => unknown
): unknown => {
    if (Array.isArray(value)) {
        let changed = false;
        const next = value.map((el) => {
            const updated = visit(null, el);
            if (updated !== el) changed = true;
            return updated;
        });
        return changed ? next : value;
    }

    if (isPlainObject(value)) {
        let changed = false;
        const next: Record<string, unknown> = {};
        Object.entries(value as Record<string, unknown>).forEach(
            ([key, el]) => {
                const updated = visit(key, el);
                if (updated !== el) changed = true;
                next[key] = updated;
            }
        );
        return changed ? next : value;
    }

    return value;
};

// Replaces the value of every masked key with `mask`
export const maskKeys = <T>(value: T, mask: string): T => {
    const visit = (key: string | null, el: unknown): unknown =>
        isMaskedEntry(key, el) ? mask : walk(el, visit);

    return visit(null, value) as T;
};

// For values passed to console and event logging: masks keys like maskKeys and
//  cleans every URL-like string and URL object like sanitizeUrl.
export const sanitizeLogValue = <T>(value: T): T => {
    const visit = (key: string | null, el: unknown): unknown => {
        if (isMaskedEntry(key, el)) {
            return MASKED;
        }

        if (typeof el === 'string') {
            return sanitizeUrlLike(el);
        }

        if (el instanceof URL) {
            return sanitizeUrl(el.href);
        }

        return walk(el, visit);
    };

    return visit(null, value) as T;
};
