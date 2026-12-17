import type { StatsFilter } from 'src/api/stats';

import { useMemo } from 'react';

import { isEqual } from 'lodash';
import { useQuery } from 'urql';

import { CATALOG_STATS_QUERY } from 'src/api/gql/catalogStats';
import { toTableStatsBy } from 'src/api/stats';
import { getCleanCatalogNames } from 'src/utils/names';

export interface TableStats {
    [catalogName: string]:
        | {
              bytes_written_by_me: number;
              docs_written_by_me: number;

              bytes_read_by_me: number;
              docs_read_by_me: number;

              bytes_written_to_me: number;
              docs_written_to_me: number;

              bytes_read_from_me: number;
              docs_read_from_me: number;
          }
        | undefined;
}

// Each catalog name's stats summed over the filter's window.
//
// `stats` is undefined until the result for these names and this filter
// arrives. A name with no stats in the window is left out of it, so a result
// with no stats at all is `{}`. `failed` reports that the request for them
// failed.
export function useTableStats(
    catalogNames: string[],
    filter: StatsFilter,
    pause: boolean
) {
    // Sorted so that reordering the same rows repeats the same request
    const names = useMemo(
        () => getCleanCatalogNames(catalogNames).sort(),
        [catalogNames]
    );
    const by = toTableStatsBy(names, filter);
    const paused = pause || names.length === 0;

    const [{ data, error, fetching, operation }] = useQuery({
        query: CATALOG_STATS_QUERY,
        variables: { by },
        pause: paused,
        // A failed refresh can leave an older success in the cache.
        requestPolicy: 'network-only',
    });

    // urql keeps returning its last result while paused, and while the
    // request for new names or another window is in flight.
    const isCurrent = !paused && isEqual(operation?.variables.by, by);
    const failed = isCurrent && !fetching && Boolean(error);

    const stats = useMemo(() => {
        if (!isCurrent || !data) {
            return undefined;
        }

        const summed: TableStats = {};
        data.catalogStats.edges.forEach(({ node }) => {
            const { readByMe, readFromMe, writtenByMe, writtenToMe } =
                node.statsSummary;
            const prev = summed[node.catalogName];

            summed[node.catalogName] = {
                bytes_written_by_me:
                    (prev?.bytes_written_by_me ?? 0) +
                    Number(writtenByMe.bytesTotal),
                docs_written_by_me:
                    (prev?.docs_written_by_me ?? 0) +
                    Number(writtenByMe.docsTotal),
                bytes_read_by_me:
                    (prev?.bytes_read_by_me ?? 0) + Number(readByMe.bytesTotal),
                docs_read_by_me:
                    (prev?.docs_read_by_me ?? 0) + Number(readByMe.docsTotal),
                bytes_written_to_me:
                    (prev?.bytes_written_to_me ?? 0) +
                    Number(writtenToMe.bytesTotal),
                docs_written_to_me:
                    (prev?.docs_written_to_me ?? 0) +
                    Number(writtenToMe.docsTotal),
                bytes_read_from_me:
                    (prev?.bytes_read_from_me ?? 0) +
                    Number(readFromMe.bytesTotal),
                docs_read_from_me:
                    (prev?.docs_read_from_me ?? 0) +
                    Number(readFromMe.docsTotal),
            };
        });

        return summed;
    }, [data, isCurrent]);

    return useMemo(() => ({ stats, failed }), [stats, failed]);
}
