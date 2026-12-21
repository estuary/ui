import type { StatsFilter } from 'src/api/stats';
import type { CatalogStatsBy } from 'src/gql-types/graphql';
import type { SelectableTableStore } from 'src/stores/Tables/Store';

import { Profiler, useState } from 'react';

import { act, render, waitFor } from '@testing-library/react';
import { cacheExchange, Client, fetchExchange, Provider } from 'urql';
import { beforeEach, describe, expect, test } from 'vitest';

import {
    TableStatsProvider,
    useTableStatsContext,
} from 'src/components/tables/TableStatsContext';
import { useUserInfoSummaryStore } from 'src/context/UserInfoSummary/useUserInfoSummaryStore';
import invariableStores from 'src/context/Zustand/invariableStores';
import { ZustandProvider } from 'src/context/Zustand/provider';
import { SelectTableStoreNames } from 'src/stores/names';
import { graphql, HttpResponse, server } from 'src/test/server/test-server';
import { dropFetchSignals } from 'src/test/shared';
import { getGqlUrl } from 'src/utils/env-utils';

const api = graphql.link(getGqlUrl());
const store = invariableStores[SelectTableStoreNames.CAPTURE];

const ROWS = [{ catalog_name: 'acmeCo/a' }];
const OTHER_ROWS = [{ catalog_name: 'acmeCo/b' }];

// A distinct count per window, so a result shows which window it is for
const TODAY = 1;
const THIS_MONTH = 2;
const ALL_TIME = 3;
const docsFor = ({ grain, start }: CatalogStatsBy) =>
    grain === 'DAILY'
        ? TODAY
        : start.startsWith('2020')
          ? ALL_TIME
          : THIS_MONTH;

let requests: CatalogStatsBy[];
// Holds every response open until it resolves
let gate: Promise<void>;
let commits: number;
let seen: ReturnType<typeof useTableStatsContext>;

function Consumer() {
    seen = useTableStatsContext();
    return null;
}

const docs = (name = 'acmeCo/a') => seen.stats?.[name]?.docs_written_by_me;

const setQuery = (patch: Partial<SelectableTableStore['query']>) =>
    act(() => {
        store.setState((state) => ({ query: { ...state.query, ...patch } }));
    });

const setStatsFilter = (filter: StatsFilter) =>
    act(() => {
        seen.setFilter(filter);
    });

function Table() {
    const [filter, setFilter] = useState<StatsFilter>('today');

    return (
        <TableStatsProvider
            filter={filter}
            selectableTableStoreName={SelectTableStoreNames.CAPTURE}
            setFilter={setFilter}
        >
            <Consumer />
        </TableStatsProvider>
    );
}

const renderProvider = () =>
    render(
        <Provider
            value={
                new Client({
                    url: getGqlUrl(),
                    exchanges: [cacheExchange, fetchExchange],
                })
            }
        >
            <ZustandProvider>
                <Profiler id="stats" onRender={() => (commits += 1)}>
                    <Table />
                </Profiler>
            </ZustandProvider>
        </Provider>
    );

describe('TableStatsProvider', () => {
    beforeEach(() => {
        dropFetchSignals();
        requests = [];
        gate = Promise.resolve();
        commits = 0;
        act(() => {
            useUserInfoSummaryStore.setState({ hasAnyAccess: true });
        });

        server.use(
            api.query('CatalogStats', async ({ variables }) => {
                const by: CatalogStatsBy = variables.by;
                requests.push(by);
                await gate;

                const total = String(docsFor(by));
                const docsAndBytes = { docsTotal: total, bytesTotal: total };
                return HttpResponse.json({
                    data: {
                        catalogStats: {
                            edges: by.names.map((catalogName) => ({
                                node: {
                                    catalogName,
                                    grain: by.grain,
                                    timestamp: by.start,
                                    statsSummary: {
                                        writtenByMe: docsAndBytes,
                                        readByMe: docsAndBytes,
                                        writtenToMe: docsAndBytes,
                                        readFromMe: docsAndBytes,
                                    },
                                },
                            })),
                        },
                    },
                });
            })
        );
    });

    test('returns to an earlier filter', async () => {
        setQuery({ response: ROWS });
        renderProvider();
        await waitFor(() => expect(docs()).toBe(TODAY));

        setStatsFilter('thisMonth');
        expect(seen.stats).toBeUndefined();
        await waitFor(() => expect(docs()).toBe(THIS_MONTH));

        setStatsFilter('today');
        await waitFor(() => expect(docs()).toBe(TODAY));
    });

    test('renders nothing for store changes that leave the stats alone', async () => {
        renderProvider();
        setQuery({ loading: true });
        setQuery({ loading: false, response: ROWS });
        await waitFor(() => expect(docs()).toBe(TODAY));

        commits = 0;
        act(() => store.getState().incrementSuccessfulTransformations());
        act(() => store.getState().setDisableMultiSelect(true));
        setQuery({ loading: true });

        expect(commits).toBe(0);
        expect(docs()).toBe(TODAY);
    });

    test('shows nothing from the last filter when the table reloads', async () => {
        setQuery({ response: ROWS });
        renderProvider();
        await waitFor(() => expect(docs()).toBe(TODAY));

        let open = () => {};
        gate = new Promise((resolve) => {
            open = resolve;
        });
        setStatsFilter('allTime');
        await waitFor(() => expect(requests).toHaveLength(2));

        setQuery({ loading: true });
        expect(seen).toMatchObject({ stats: undefined, failed: false });

        setQuery({ loading: false, response: [...ROWS] });
        open();
        await waitFor(() => expect(docs()).toBe(ALL_TIME));

        // Reloading the same rows sent no request of its own
        expect(requests).toHaveLength(2);
    });

    test('shows no stats for new rows until theirs arrive', async () => {
        setQuery({ response: ROWS });
        renderProvider();
        await waitFor(() => expect(docs()).toBe(TODAY));

        setQuery({ response: OTHER_ROWS });
        expect(seen.stats).toBeUndefined();
        await waitFor(() => expect(docs('acmeCo/b')).toBe(TODAY));
        expect(docs()).toBeUndefined();
    });

    test('sends no request until the user has access', async () => {
        act(() => {
            useUserInfoSummaryStore.setState({ hasAnyAccess: false });
        });
        setQuery({ response: ROWS });
        renderProvider();
        await act(async () => {});
        expect(fetch).not.toHaveBeenCalled();
        expect(seen).toMatchObject({ stats: undefined, failed: false });

        act(() => {
            useUserInfoSummaryStore.setState({ hasAnyAccess: true });
        });
        await waitFor(() => expect(docs()).toBe(TODAY));
        expect(fetch).toHaveBeenCalledTimes(1);
    });
});
