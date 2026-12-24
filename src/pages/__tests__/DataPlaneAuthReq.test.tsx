import { render, screen, waitFor } from '@testing-library/react';
import { get } from 'lodash';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

import useReactorToken from 'src/hooks/gatewayAuth/useReactorToken';
import DataPlaneAuthReq from 'src/pages/DataPlaneAuthReq';
import { http, HttpResponse, server } from 'src/test/server/test-server';
import { SUPABASE_URL } from 'src/test/shared';

import '@testing-library/jest-dom/vitest';

vi.mock('src/hooks/gatewayAuth/useReactorToken', () => ({ default: vi.fn() }));
vi.mock('src/hooks/usePageTitle', () => ({ default: vi.fn() }));
vi.mock('src/components/shared/Error', () => ({
    default: ({ error }: { error: { message: string } }) => (
        <div role="alert">{error.message}</div>
    ),
}));

const TASK = 'acmeCo/anvils';
const ORIG_URL = 'https://abc123-8080.reactor.example.com/app';

const shardTemplate = {
    labels: {
        labels: [
            { name: 'estuary.dev/task-name', value: TASK },
            { name: 'estuary.dev/hostname', value: 'abc123' },
        ],
    },
};
const CAPTURE = { shardTemplate };
const DERIVATION = { derivation: { shardTemplate } };
const COLLECTION = { derivation: null };

const replace = vi.fn();

// Serve `builtSpec` as PostgREST does: each selected column is an
// `alias:column->path`, and is null if the path doesn't exist.
const renderWith = (builtSpec: object, origUrl = ORIG_URL) => {
    server.use(
        http.get(`${SUPABASE_URL}/rest/v1/live_specs_ext`, ({ request }) => {
            const select = new URL(request.url).searchParams.get('select')!;
            const columns = select.split(',').map((column) => {
                const [alias, path] = column.split(':');
                const value = get({ built_spec: builtSpec }, path.split('->'));
                return [alias, value ?? null];
            });

            return HttpResponse.json([Object.fromEntries(columns)]);
        })
    );

    const params = new URLSearchParams({ prefix: TASK, orig_url: origUrl });

    render(
        <MemoryRouter initialEntries={[`/data-plane-auth-req?${params}`]}>
            <DataPlaneAuthReq />
        </MemoryRouter>
    );
};

describe('DataPlaneAuthReq', () => {
    beforeEach(() => {
        replace.mockReset();
        vi.stubGlobal('location', { ...window.location, replace });

        // Return the same URL from every render, as a new one re-runs the page's effect.
        const token = {
            reactorToken: 'a-token',
            reactorUrl: new URL('https://reactor.example.com'),
            error: undefined,
        };
        vi.mocked(useReactorToken).mockReturnValue(token);
    });

    afterEach(() => {
        vi.unstubAllGlobals();
    });

    test.each([
        ['a capture', CAPTURE],
        ['a derivation', DERIVATION],
    ])('should send the token to %s', async (_name, builtSpec) => {
        renderWith(builtSpec);

        await waitFor(() => expect(replace).toHaveBeenCalledTimes(1));

        const target = new URL(replace.mock.calls[0][0]);
        expect(target.origin).toBe('https://abc123-8080.reactor.example.com');
        expect(target.pathname).toBe('/auth-redirect');
        expect(target.searchParams.get('token')).toBe('a-token');
        expect(target.searchParams.get('orig_url')).toBe(ORIG_URL);
    });

    test.each([
        ['another task', 'https://def456-8080.reactor.example.com/app'],
        ['another domain', 'https://abc123-8080.reactor.attacker.example/app'],
    ])('should not send the token to %s', async (_name, origUrl) => {
        renderWith(DERIVATION, origUrl);

        expect(await screen.findByRole('alert')).toHaveTextContent(
            'invalid hostname'
        );
        expect(replace).not.toHaveBeenCalled();
    });

    test('should show an error if there are no shard labels', async () => {
        renderWith(COLLECTION);

        expect(await screen.findByRole('alert')).toHaveTextContent(
            `Authorization to access ${TASK} failed`
        );
        expect(replace).not.toHaveBeenCalled();
    });
});
