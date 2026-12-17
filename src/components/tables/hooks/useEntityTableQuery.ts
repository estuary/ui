import type { StatsFilter } from 'src/api/stats';
import type { useTableState } from 'src/stores/Tables/hooks';
import type { Entity } from 'src/types';

import { useMemo } from 'react';

import { useClient } from 'urql';

import { LIVE_SPECS_BY_STAT_QUERY } from 'src/api/gql/catalogStats';
import {
    getLiveSpecs_captures,
    getLiveSpecs_collections,
    getLiveSpecs_entityTableByName,
    getLiveSpecs_materializations,
} from 'src/api/liveSpecsExt';
import { toCatalogStat, toTableStatsBy } from 'src/api/stats';

const getRows = {
    capture: getLiveSpecs_captures,
    collection: getLiveSpecs_collections,
    materialization: getLiveSpecs_materializations,
};

// Loads the page of rows that an entity table's state describes.
//
// PostgREST sorts by the columns of a row. Stats are stored apart from the
// rows, so to sort by one, this gets every matching name in order and then
// loads the rows for the page's names.
export function useEntityTableQuery(
    entityType: Entity,
    {
        columnToSort,
        pagination,
        searchQuery,
        sortDirection,
        statsFilter,
    }: ReturnType<typeof useTableState>
) {
    const client = useClient();
    const stat = toCatalogStat(columnToSort);
    // Unset unless rows are sorted by it, so that changing it doesn't reload them
    const sortFilter: StatsFilter | undefined = stat ? statsFilter : undefined;

    // Ordering names reads the stats of every match, so pages share one order.
    // That also keeps a name from moving to another page between page turns.
    const getNames = useMemo(() => {
        if (!stat || !sortFilter) {
            return null;
        }

        const request = () => {
            const { grain, start, end } = toTableStatsBy([], sortFilter);

            return client
                .query(
                    LIVE_SPECS_BY_STAT_QUERY,
                    {
                        catalogType: entityType,
                        search: searchQuery,
                        stat,
                        descending: sortDirection === 'desc',
                        grain,
                        start,
                        end,
                    },
                    { requestPolicy: 'network-only' }
                )
                .toPromise();
        };
        let names: ReturnType<typeof request> | undefined;

        return (reload: boolean) => {
            if (reload || !names) {
                names = request();
            }
            return names;
        };
    }, [client, entityType, searchQuery, sortDirection, sortFilter, stat]);

    return useMemo(() => {
        const sortedBy = (col: string, direction: typeof sortDirection) =>
            getRows[entityType](pagination, searchQuery, [{ col, direction }]);

        if (!getNames) {
            return sortedBy(columnToSort, sortDirection);
        }

        // The table runs a query again after a row action, which may have
        // deleted some of the names, and to retry.
        let reload = false;

        return async () => {
            const { data, error } = await getNames(reload);
            reload = true;

            if (!data) {
                const rows = await sortedBy('updated_at', 'desc');

                return rows.error
                    ? rows
                    : {
                          ...rows,
                          error: {
                              message:
                                  error?.graphQLErrors[0]?.message ??
                                  'stats are unavailable',
                          },
                      };
            }

            const names = data.liveSpecsByStat;
            const rows = await getLiveSpecs_entityTableByName(
                entityType,
                names.slice(pagination.from, pagination.to + 1)
            );

            return { ...rows, count: names.length };
        };
    }, [
        columnToSort,
        entityType,
        getNames,
        pagination,
        searchQuery,
        sortDirection,
    ]);
}
