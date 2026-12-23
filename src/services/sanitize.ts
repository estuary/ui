import { isPlainObject } from 'lodash';

export const MASKED = '**MASKED**';

// Query params removed from recorded URLs
const strippedParams = [
    'amazon_state',
    'code',
    'grantToken',
    'request',
    'selling_partner_id',
    'spapi_oauth_code',
    'state',
    'token',
];

// How many levels of URLs nested inside param values are cleaned
const maxUrlDepth = 3;

const absoluteUrlPattern = /^https?:\/\//i;
const jwtPattern = /eyJ[\w-]*\.eyJ[\w-]*\.[\w-]*/g;

// Keys are compared lowercased with "_" and "-" removed, so "logs_token",
//  "refreshToken" and "client_secret" all match.
const isMaskedKey = (key: string) => {
    const normalized = key.toLowerCase().replace(/[_-]/g, '');

    return (
        normalized.endsWith('token') ||
        normalized.endsWith('secret') ||
        normalized.includes('password')
    );
};

const isUrlLike = (value: string) =>
    absoluteUrlPattern.test(value) ||
    value.startsWith('/') ||
    value.startsWith('?');

// Returns the cleaned query string, or null when nothing changed
const cleanSearch = (search: string, depth: number): string | null => {
    const params = new URLSearchParams(search);
    const next = new URLSearchParams();
    let changed = false;

    params.forEach((value, key) => {
        if (strippedParams.includes(key)) {
            changed = true;
            return;
        }

        const cleaned =
            depth < maxUrlDepth && isUrlLike(value)
                ? cleanUrlLike(value, depth + 1)
                : value;

        if (cleaned !== value) changed = true;
        next.append(key, cleaned);
    });

    return changed ? next.toString() : null;
};

// Removes fragments and stripped params from absolute URLs, paths ("/a?b=c"),
//  bare queries ("?b=c") and bare fragments holding params ("#b=c"), including
//  URLs nested in param values. Any other string is returned unchanged.
function cleanUrlLike(value: string, depth = 0): string {
    if (absoluteUrlPattern.test(value)) {
        let parsed: URL;
        try {
            parsed = new URL(value);
        } catch {
            return value;
        }

        const search = cleanSearch(parsed.search, depth);

        if (!parsed.hash && search === null) {
            return value;
        }

        parsed.hash = '';
        if (search !== null) {
            parsed.search = search;
        }

        return parsed.toString();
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

    const search = cleanSearch(withoutHash.slice(queryIndex + 1), depth);
    if (search === null) {
        return withoutHash;
    }

    const path = withoutHash.slice(0, queryIndex);

    return search ? `${path}?${search}` : path;
}

const cleanString = (value: string) =>
    cleanUrlLike(value.replace(jwtPattern, MASKED));

export const sanitizeUrl = (url: string): string => cleanString(url);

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

// For anything handed to the recorder (network bodies, console and event
//  values): masks the values of matching keys, masks JWT-shaped values in
//  every string, and cleans every URL-like string and URL object.
export const sanitizeRecordedValue = <T>(value: T): T => {
    const visit = (key: string | null, el: unknown): unknown => {
        if (
            key !== null &&
            isMaskedKey(key) &&
            (typeof el === 'string' || typeof el === 'number')
        ) {
            return MASKED;
        }

        if (typeof el === 'string') {
            return cleanString(el);
        }

        if (el instanceof URL) {
            return cleanString(el.href);
        }

        return walk(el, visit);
    };

    return visit(null, value) as T;
};
