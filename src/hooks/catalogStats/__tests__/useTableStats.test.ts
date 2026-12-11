import type { ReactNode } from 'react';
import type { StatsFilter } from 'src/api/stats';
import type { CatalogStatsBy, CatalogStatsQuery } from 'src/gql-types/graphql';

import { createElement } from 'react';

import { act, renderHook, waitFor } from '@testing-library/react';
import { cacheExchange, Client, fetchExchange, Provider } from 'urql';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

import { useTableStats } from 'src/hooks/catalogStats/useTableStats';
import { graphql, HttpResponse, server } from 'src/test/server/test-server';
import { dropFetchSignals } from 'src/test/shared';
import { getGqlUrl } from 'src/utils/env-utils';

type Edge = CatalogStatsQuery['catalogStats']['edges'][number];

const api = graphql.link(getGqlUrl());
let client: Client;
let requests: CatalogStatsBy[];
// Answers a request, or holds it open until the returned promise settles
let respond: (by: CatalogStatsBy) => Edge[] | Promise<Edge[]>;

const TODAY = {
    grain: 'DAILY',
    start: '2026-12-10T00:00:00.000Z',
    end: '2026-12-11T00:00:00.000Z',
};

// `UInt64` values are decimal strings on the wire
const docsAndBytes = (n: number) => ({
    docsTotal: String(n),
    bytesTotal: String(n * 10),
});

const bucket = (catalogName: string, timestamp: string, n: number): Edge => ({
    node: {
        catalogName,
        grain: 'DAILY',
        timestamp,
        statsSummary: {
            writtenByMe: docsAndBytes(n),
            readByMe: docsAndBytes(n * 2),
            writtenToMe: docsAndBytes(n * 3),
            readFromMe: docsAndBytes(n * 4),
        },
    },
});

const summed = (n: number) => ({
    docs_written_by_me: n,
    bytes_written_by_me: n * 10,
    docs_read_by_me: n * 2,
    bytes_read_by_me: n * 20,
    docs_written_to_me: n * 3,
    bytes_written_to_me: n * 30,
    docs_read_from_me: n * 4,
    bytes_read_from_me: n * 40,
});

const held = () => {
    let release = (_edges: Edge[]) => {};
    const edges = new Promise<Edge[]>((resolve) => {
        release = resolve;
    });
    return { edges, release };
};

const wrapper = ({ children }: { children: ReactNode }) =>
    createElement(Provider, { value: client }, children);

const A = ['acmeCo/a'];

const renderTableStats = (
    names: string[],
    filter: StatsFilter = 'today',
    pause = false
) =>
    renderHook(
        (props) => useTableStats(props.names, props.filter, props.pause),
        { initialProps: { names, filter, pause }, wrapper }
    );

describe('useTableStats', () => {
    beforeEach(() => {
        // Only the clock is faked, so that the windows are fixed
        vi.useFakeTimers({ toFake: ['Date'] });
        vi.setSystemTime(new Date('2026-12-10T20:00:00Z'));

        dropFetchSignals();
        client = new Client({
            url: getGqlUrl(),
            exchanges: [cacheExchange, fetchExchange],
        });
        requests = [];
        respond = ({ names }) =>
            names.map((name) => bucket(name, TODAY.start, 1));
        server.use(
            api.query('CatalogStats', async ({ variables }) => {
                requests.push(variables.by);
                const edges = await respond(variables.by);
                return HttpResponse.json({ data: { catalogStats: { edges } } });
            })
        );
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    test('sums each name over its buckets and leaves out names without any', async () => {
        respond = () => [
            bucket('acmeCo/a', '2026-12-06T00:00:00Z', 1),
            bucket('acmeCo/a', '2026-12-07T00:00:00Z', 2),
            bucket('acmeCo/b', '2026-12-06T00:00:00Z', 5),
        ];

        const { result } = renderTableStats(
            ['acmeCo/c', 'acmeCo/b', '', 'acmeCo/a', 'acmeCo/b'],
            'thisWeek'
        );
        expect(result.current).toEqual({ stats: undefined, failed: false });

        await waitFor(() => expect(result.current.stats).toBeDefined());
        expect(result.current).toEqual({
            stats: { 'acmeCo/a': summed(3), 'acmeCo/b': summed(5) },
            failed: false,
        });

        // Blank and repeated names are dropped, and the rest are sorted
        expect(requests).toEqual([
            {
                names: ['acmeCo/a', 'acmeCo/b', 'acmeCo/c'],
                grain: 'DAILY',
                start: '2026-12-06T00:00:00.000Z',
                end: '2026-12-13T00:00:00.000Z',
            },
        ]);
    });

    test('gives an empty result when no name has stats', async () => {
        respond = () => [];
        const { result } = renderTableStats(A);

        await waitFor(() => expect(result.current.stats).toEqual({}));
        expect(result.current.failed).toBe(false);
    });

    test('reports a failed request', async () => {
        server.use(
            api.query('CatalogStats', () =>
                HttpResponse.json({ errors: [{ message: 'timed out' }] })
            )
        );
        const { result } = renderTableStats(A);

        await waitFor(() => expect(result.current.failed).toBe(true));
        expect(result.current.stats).toBeUndefined();
    });

    test('sends no request without names or while paused', async () => {
        const { result, rerender } = renderTableStats(['', '']);
        await act(async () => {});
        expect(fetch).not.toHaveBeenCalled();

        rerender({ names: A, filter: 'today', pause: true });
        await act(async () => {});
        expect(fetch).not.toHaveBeenCalled();
        expect(result.current).toEqual({ stats: undefined, failed: false });

        rerender({ names: A, filter: 'today', pause: false });
        await waitFor(() => expect(result.current.stats).toBeDefined());
        expect(fetch).toHaveBeenCalledTimes(1);
    });

    test('repeats no request when the same names are reordered', async () => {
        const forward = ['acmeCo/a', 'acmeCo/b'];
        const { result, rerender } = renderTableStats(forward);
        await waitFor(() => expect(result.current.stats).toBeDefined());
        const { stats } = result.current;

        rerender({
            names: ['acmeCo/b', 'acmeCo/a'],
            filter: 'today',
            pause: false,
        });
        expect(result.current.stats).toBe(stats);
        expect(requests).toHaveLength(1);
    });

    test('withholds the last window while another loads', async () => {
        const { result, rerender } = renderTableStats(A);
        await waitFor(() =>
            expect(result.current.stats).toEqual({ 'acmeCo/a': summed(1) })
        );

        const allTime = held();
        respond = () => allTime.edges;
        rerender({ names: A, filter: 'allTime', pause: false });
        expect(result.current).toEqual({ stats: undefined, failed: false });

        // Pausing with that request in flight must not bring `today` back
        rerender({ names: A, filter: 'allTime', pause: true });
        expect(result.current).toEqual({ stats: undefined, failed: false });

        rerender({ names: A, filter: 'allTime', pause: false });
        allTime.release([bucket('acmeCo/a', '2026-11-01T00:00:00Z', 7)]);
        await waitFor(() =>
            expect(result.current.stats).toEqual({ 'acmeCo/a': summed(7) })
        );
    });

    test('withholds its result once paused', async () => {
        const { result, rerender } = renderTableStats(A);
        await waitFor(() => expect(result.current.stats).toBeDefined());

        rerender({ names: A, filter: 'today', pause: true });
        expect(result.current).toEqual({ stats: undefined, failed: false });
    });

    test('reports a failure only for the request that failed', async () => {
        respond = () => Promise.reject(new Error('boom'));
        const { result, rerender } = renderTableStats(A);
        await waitFor(() => expect(result.current.failed).toBe(true));

        // While another window loads, the failure is not that window's
        const thisMonth = held();
        const retry = held();
        respond = ({ grain }) =>
            grain === 'DAILY' ? retry.edges : thisMonth.edges;
        rerender({ names: A, filter: 'thisMonth', pause: false });
        expect(result.current).toEqual({ stats: undefined, failed: false });

        // Nor is it the failure of the retry that is now loading
        rerender({ names: A, filter: 'today', pause: false });
        expect(result.current).toEqual({ stats: undefined, failed: false });

        retry.release([]);
        thisMonth.release([]);
        await waitFor(() => expect(result.current.stats).toEqual({}));
        expect(result.current.failed).toBe(false);
    });
});
