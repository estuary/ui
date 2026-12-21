import type { CatalogStat, CatalogStatsBy } from 'src/gql-types/graphql';

export const STATS_FILTERS = [
    'today',
    'yesterday',
    'thisWeek',
    'lastWeek',
    'thisMonth',
    'lastMonth',
    'allTime',
] as const;

export type StatsFilter = (typeof STATS_FILTERS)[number];

const STATS_BY_COLUMN = {
    bytes_read_by_me: 'BYTES_READ_BY_ME',
    bytes_read_from_me: 'BYTES_READ_FROM_ME',
    bytes_written_by_me: 'BYTES_WRITTEN_BY_ME',
    bytes_written_to_me: 'BYTES_WRITTEN_TO_ME',
    docs_read_by_me: 'DOCS_READ_BY_ME',
    docs_read_from_me: 'DOCS_READ_FROM_ME',
    docs_written_by_me: 'DOCS_WRITTEN_BY_ME',
    docs_written_to_me: 'DOCS_WRITTEN_TO_ME',
} satisfies Record<string, CatalogStat>;

export type StatsColumn = keyof typeof STATS_BY_COLUMN;

// The stat a table column shows, or undefined for a column that shows none
export const toCatalogStat = (column: string): CatalogStat | undefined =>
    Object.hasOwn(STATS_BY_COLUMN, column)
        ? STATS_BY_COLUMN[column as StatsColumn]
        : undefined;

const DAY_MS = 24 * 60 * 60 * 1000;

// Precedes all stored stats, so an `allTime` window covers every month
const ALL_TIME_START = Date.UTC(2020, 0, 1);

// The `catalogStats` window for a stats filter. Stats are bucketed by UTC day
// and month, so every filter follows the UTC calendar:
//      Function : grainsFromTS
//      Source : https://github.com/estuary/flow/blob/master/ops-catalog/catalog-stats.ts
export function toTableStatsBy(
    names: string[],
    filter: StatsFilter
): CatalogStatsBy {
    const now = new Date();
    const today = Date.UTC(
        now.getUTCFullYear(),
        now.getUTCMonth(),
        now.getUTCDate()
    );

    // TODO (locale) allow users to have proper locale settings used for start and end of weeks
    // Weeks run Sunday through Saturday.
    const week = today - now.getUTCDay() * DAY_MS;

    // `Date.UTC` carries a month before January or after December into the
    // adjoining year.
    const month = (offset: number) =>
        Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + offset, 1);

    switch (filter) {
        case 'today':
            return toWindow(names, 'DAILY', today, today + DAY_MS);
        case 'yesterday':
            return toWindow(names, 'DAILY', today - DAY_MS, today);

        case 'thisWeek':
            return toWindow(names, 'DAILY', week, week + 7 * DAY_MS);
        case 'lastWeek':
            return toWindow(names, 'DAILY', week - 7 * DAY_MS, week);

        case 'thisMonth':
            return toWindow(names, 'MONTHLY', month(0), month(1));
        case 'lastMonth':
            return toWindow(names, 'MONTHLY', month(-1), month(0));

        case 'allTime':
            return toWindow(names, 'MONTHLY', ALL_TIME_START, month(1));
    }
}

// `start` is inclusive and `end` is exclusive, both in milliseconds
function toWindow(
    names: string[],
    grain: 'DAILY' | 'MONTHLY',
    start: number,
    end: number
): CatalogStatsBy {
    return {
        names,
        grain,
        start: new Date(start).toISOString(),
        end: new Date(end).toISOString(),
    };
}
