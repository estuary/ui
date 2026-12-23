import { describe, expect, it } from 'vitest';

import {
    MASKED,
    sanitizeRecordedValue,
    sanitizeUrl,
} from 'src/services/sanitize';

// Shaped like a JWT: three dot-separated segments, the first two starting "eyJ"
const JWT = 'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIn0.c2lnbmF0dXJl';

describe('sanitizeUrl', () => {
    it('removes the fragment', () => {
        expect(sanitizeUrl('https://example.com/welcome#a=1&b=2')).toBe(
            'https://example.com/welcome'
        );
    });

    it('removes stripped params and keeps the rest', () => {
        expect(
            sanitizeUrl(
                'https://example.com/login?grantToken=abc&keep=1&code=x&state=y&request=z&token=t'
            )
        ).toBe('https://example.com/login?keep=1');
    });

    it("removes Amazon's OAuth params", () => {
        expect(
            sanitizeUrl(
                'https://example.com/oauth?state=s&selling_partner_id=p&spapi_oauth_code=c&amazon_state=a&keep=1'
            )
        ).toBe('https://example.com/oauth?keep=1');
    });

    it('cleans URLs nested in param values', () => {
        const nested = `https://example.com/auth?redirect_to=${encodeURIComponent(
            '/home?grantToken=abc&tab=2'
        )}&keep=1`;

        expect(sanitizeUrl(nested)).toBe(
            `https://example.com/auth?redirect_to=${encodeURIComponent(
                '/home?tab=2'
            )}&keep=1`
        );
    });

    it('cleans a param appended after a nested redirect', () => {
        // A literal "?" inside a query value belongs to that value
        expect(
            sanitizeUrl(
                'https://example.com/auth?redirect_to=%2Fhome?grantToken=abc'
            )
        ).toBe(
            `https://example.com/auth?redirect_to=${encodeURIComponent('/home')}`
        );
    });

    it('cleans several levels of nesting', () => {
        const inner = `https://example.com/auth?redirect_to=${encodeURIComponent(
            '/home?grantToken=abc'
        )}`;
        const outer = `https://api.example.com/otp?redirect_to=${encodeURIComponent(
            inner
        )}`;

        expect(sanitizeUrl(outer)).not.toContain('grantToken');
        expect(decodeURIComponent(sanitizeUrl(outer))).not.toContain('abc');
    });

    it('masks JWT-shaped values', () => {
        expect(sanitizeUrl(`https://example.com/x?other=${JWT}`)).toBe(
            `https://example.com/x?other=${MASKED}`
        );
    });

    it('returns the input unchanged when there is nothing to remove', () => {
        const url = 'https://example.com/path?keep=a%20b';
        expect(sanitizeUrl(url)).toBe(url);
    });

    it('returns input that is not a URL unchanged', () => {
        expect(sanitizeUrl('not a url')).toBe('not a url');
    });
});

describe('sanitizeRecordedValue', () => {
    it('masks keys by name pattern at any depth', () => {
        const input = {
            data: {
                items: {
                    edges: [{ node: { token: 'abc', detail: 'kept' } }],
                },
                result: {
                    ClientSecret: 'xyz',
                    client_secret: 'xyz',
                    logs_token: 'uuid',
                    refreshToken: 'r',
                    password: 'p',
                    id: 7,
                },
            },
        };

        expect(sanitizeRecordedValue(input)).toEqual({
            data: {
                items: {
                    edges: [{ node: { token: MASKED, detail: 'kept' } }],
                },
                result: {
                    ClientSecret: MASKED,
                    client_secret: MASKED,
                    logs_token: MASKED,
                    refreshToken: MASKED,
                    password: MASKED,
                    id: 7,
                },
            },
        });
    });

    it('walks into objects under a matching key instead of replacing them', () => {
        const input = { secret: { catalogName: 'a/b', secretId: '1' } };
        expect(sanitizeRecordedValue(input)).toBe(input);
    });

    it('masks JWT-shaped values inside strings and array elements', () => {
        const swrKey = `@"acmeCo/","${JWT}",`;

        expect(sanitizeRecordedValue({ key: swrKey })).toEqual({
            key: `@"acmeCo/","${MASKED}",`,
        });
        expect(sanitizeRecordedValue(['acmeCo/', JWT])).toEqual([
            'acmeCo/',
            MASKED,
        ]);
    });

    it('cleans relative paths and keeps other params', () => {
        expect(
            sanitizeRecordedValue({ to: '/?grantToken=abc&keep=1' })
        ).toEqual({ to: '/?keep=1' });
        expect(sanitizeRecordedValue({ to: '/home?grantToken=abc' })).toEqual({
            to: '/home',
        });
    });

    it('cleans redirect values in bodies', () => {
        expect(
            sanitizeRecordedValue({
                redirect_to:
                    'https://example.com/auth?redirect_to=%2Fhome?grantToken=abc',
            })
        ).toEqual({
            redirect_to: `https://example.com/auth?redirect_to=${encodeURIComponent(
                '/home'
            )}`,
        });
    });

    it('cleans location-shaped objects at any depth', () => {
        const location = {
            pathname: '/home',
            search: '?grantToken=abc',
            hash: '#a=1&b=2',
            state: { from: { pathname: '/x', search: '?token=t&tab=2' } },
        };

        expect(sanitizeRecordedValue([{ from: location }])).toEqual([
            {
                from: {
                    pathname: '/home',
                    search: '',
                    hash: '',
                    state: { from: { pathname: '/x', search: '?tab=2' } },
                },
            },
        ]);
    });

    it('converts URL objects to cleaned strings', () => {
        const url = new URL('https://example.com/next?token=abc&orig=1');
        expect(sanitizeRecordedValue({ url })).toEqual({
            url: 'https://example.com/next?orig=1',
        });
    });

    it('leaves plain text and pointer-style fragments alone', () => {
        const input = {
            message: 'Something failed?',
            pointer: '#/properties/name',
            path: '/properties/name',
            secretId: 'kept',
            hasToken: true,
        };
        expect(sanitizeRecordedValue(input)).toBe(input);
    });

    it('does not modify the input', () => {
        const input = { token: 'abc' };
        sanitizeRecordedValue(input);
        expect(input.token).toBe('abc');
    });

    it('handles undefined and null', () => {
        expect(sanitizeRecordedValue(undefined)).toBeUndefined();
        expect(sanitizeRecordedValue(null)).toBeNull();
    });
});
