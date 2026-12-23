import { getAuthorizationCode } from 'src/forms/renderers/OAuth/shared';

describe('getAuthorizationCode', () => {
    test('uses code when present', () => {
        expect(
            getAuthorizationCode({ code: 'code', spapi_oauth_code: 'other' })
        ).toBe('code');
    });

    test('falls back to spapi_oauth_code', () => {
        expect(getAuthorizationCode({ spapi_oauth_code: 'other' })).toBe(
            'other'
        );
    });

    test('falls back when code is empty', () => {
        expect(
            getAuthorizationCode({ code: '', spapi_oauth_code: 'other' })
        ).toBe('other');
    });

    test.each([{}, { code: '' }, { code: '', spapi_oauth_code: '' }])(
        'is undefined when there is no code: %o',
        (payload) => {
            expect(getAuthorizationCode(payload)).toBeUndefined();
        }
    );
});
