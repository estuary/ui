import type { PropsWithChildren } from 'react';
import type { useTableState } from 'src/stores/Tables/hooks';

import { renderHook } from '@testing-library/react';
import { cacheExchange, Client, fetchExchange, Provider } from 'urql';
import { beforeEach, describe, expect, test } from 'vitest';

import { useEntityTableQuery } from 'src/components/tables/hooks/useEntityTableQuery';
import invariableStores from 'src/context/Zustand/invariableStores';
import { SelectTableStoreNames } from 'src/stores/names';
import {
    graphql,
    http,
    HttpResponse,
    server,
} from 'src/test/server/test-server';
import { dropFetchSignals, SUPABASE_URL } from 'src/test/shared';
import { getGqlUrl } from 'src/utils/env-utils';

const api = graphql.link(getGqlUrl());
const store = invariableStores[SelectTableStoreNames.CAPTURE];

const STATE = {
    columnToSort: 'bytes_written_by_me',
    pagination: { from: 0, to: 1 },
    searchQuery: 'acme',
    sortDirection: 'desc',
    statsFilter: 'allTime',
} as ReturnType<typeof useTableState>;

let ranked: string[];
let rankings: Record<string, unknown>[];
let rowRequests: URLSearchParams[];

const row = (catalog_name: string) => ({ id: catalog_name, catalog_name });

// Runs the table's query through its store, as `TableHydrator` does
const load = async (
    fetcher: ReturnType<typeof useEntityTableQuery> | undefined
) => {
    if (fetcher) {
        store.getState().setQuery(fetcher);
    }
    await store.getState().hydrate();

    const { count, error, response } = store.getState().query;
    return {
        count,
        error: error?.message,
        names: response?.map((r: { catalog_name: string }) => r.catalog_name),
    };
};

const renderQuery = () => {
    const client = new Client({
        url: getGqlUrl(),
        exchanges: [cacheExchange, fetchExchange],
    });

    return renderHook(
        (patch: Partial<typeof STATE>) =>
            useEntityTableQuery('capture', { ...STATE, ...patch }),
        {
            initialProps: {},
            wrapper: ({ children }: PropsWithChildren) => (
                <Provider value={client}>{children}</Provider>
            ),
        }
    );
};

describe('useEntityTableQuery', () => {
    beforeEach(() => {
        dropFetchSignals();
        ranked = ['acmeCo/c', 'acmeCo/a', 'acmeCo/b'];
        rankings = [];
        rowRequests = [];

        server.use(
            api.query('LiveSpecsByStat', ({ variables }) => {
                rankings.push(variables);
                return HttpResponse.json({ data: { liveSpecsByStat: ranked } });
            }),
            // Answers in name order, whatever order the names are asked for in
            http.get(
                `${SUPABASE_URL}/rest/v1/live_specs_ext`,
                ({ request }) => {
                    const params = new URL(request.url).searchParams;
                    rowRequests.push(params);

                    return HttpResponse.json(
                        ['acmeCo/a', 'acmeCo/b', 'acmeCo/c']
                            .filter(
                                (name) =>
                                    params
                                        .get('catalog_name')
                                        ?.includes(name) ?? true
                            )
                            .map(row),
                        { headers: { 'Content-Range': '0-2/40' } }
                    );
                }
            )
        );
    });

    test('pages through the order of a stat', async () => {
        const { result, rerender } = renderQuery();
        expect(await load(result.current)).toEqual({
            count: 3,
            error: undefined,
            names: ['acmeCo/c', 'acmeCo/a'],
        });
        expect(rankings).toEqual([
            {
                catalogType: 'capture',
                search: 'acme',
                stat: 'BYTES_WRITTEN_BY_ME',
                descending: true,
                grain: 'MONTHLY',
                start: '2020-01-01T00:00:00.000Z',
                end: expect.any(String),
            },
        ]);

        // Pages keep one order, even once a newer one would differ
        ranked = ['acmeCo/b', 'acmeCo/c', 'acmeCo/a'];
        rerender({ pagination: { from: 2, to: 3 } });
        expect((await load(result.current)).names).toEqual(['acmeCo/b']);
        expect(rankings).toHaveLength(1);

        // A row action reloads the table after deleting a name
        ranked = ['acmeCo/c', 'acmeCo/a'];
        expect(await load(undefined)).toMatchObject({ count: 2, names: [] });
    });

    test('shows the latest rows when the order fails to load', async () => {
        server.use(
            api.query('LiveSpecsByStat', () =>
                HttpResponse.json({
                    errors: [{ message: 'more than 5000 match' }],
                })
            )
        );

        const { result, rerender } = renderQuery();
        expect(await load(result.current)).toEqual({
            count: 40,
            error: 'more than 5000 match',
            names: ['acmeCo/a', 'acmeCo/b', 'acmeCo/c'],
        });
        expect(rowRequests[0].get('order')).toBe('updated_at.desc');

        rerender({ columnToSort: 'catalog_name', sortDirection: 'asc' });
        expect((await load(result.current)).error).toBeUndefined();
        expect(rowRequests[1].get('order')).toBe('catalog_name.asc');
    });

    test('ignores an order that arrives after the table changed sort', async () => {
        let open = () => {};
        const gate = new Promise<void>((resolve) => {
            open = resolve;
        });
        server.use(
            api.query('LiveSpecsByStat', async () => {
                await gate;
                return HttpResponse.json({ data: { liveSpecsByStat: ranked } });
            })
        );

        const { result, rerender } = renderQuery();
        const slow = load(result.current);

        rerender({ columnToSort: 'catalog_name', sortDirection: 'asc' });
        const { names } = await load(result.current);

        open();
        expect((await slow).names).toEqual(names);
    });

    test('keeps its rows when the range changes but is not sorted by', () => {
        const { result, rerender } = renderQuery();

        rerender({ columnToSort: 'catalog_name' });
        const before = result.current;

        rerender({ columnToSort: 'catalog_name', statsFilter: 'today' });
        expect(result.current).toBe(before);
    });
});
