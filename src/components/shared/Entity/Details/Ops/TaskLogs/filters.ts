import type { TaskLogLevel } from 'src/gql-types/graphql';

import { DateTime } from 'luxon';

import { GlobalSearchParams } from 'src/hooks/searchParams/useGlobalSearchParams';

export const levels: TaskLogLevel[] = [
    'ERROR',
    'WARN',
    'INFO',
    'DEBUG',
    'TRACE',
];

export interface Filters {
    levels: TaskLogLevel[];
    text?: string;
    since?: string;
    until?: string;
}

export function filtersFromRoute(
    selected: string | null,
    since: string | null,
    until: string | null,
    text?: string
): Filters | null {
    const names = selected?.split(',') ?? [];
    const valid = levels.filter((level) => names.includes(level));
    if (names.length !== valid.length) {
        return null;
    }
    const bounds = [since, until].filter((s): s is string => s !== null);
    if (
        bounds.some(
            (s) =>
                !/T.*(Z|[+-]\d\d:\d\d)$/.test(s) || !DateTime.fromISO(s).isValid
        ) ||
        (since && until && Date.parse(since) >= Date.parse(until))
    ) {
        return null;
    }
    return {
        levels: valid,
        since: since ?? undefined,
        until: until ?? undefined,
        text,
    };
}

export function routeWithFilters(previous: URLSearchParams, filters: Filters) {
    const params = new URLSearchParams(previous);
    // Both the literal filter and the scan checkpoints are private to this tab.
    for (const [key, value] of [
        [GlobalSearchParams.LOG_LEVELS, filters.levels.join(',')],
        [GlobalSearchParams.LOG_SINCE, filters.since],
        [GlobalSearchParams.LOG_UNTIL, filters.until],
    ] as const) {
        if (value) {
            params.set(key, value);
        } else {
            params.delete(key);
        }
    }
    return params;
}

export function rangeFromInputs(from: string, to: string, point: boolean) {
    // datetime-local supplies a wall clock. This viewer always displays UTC.
    const a = from ? DateTime.fromISO(from, { zone: 'utc' }) : undefined;
    const b = !point && to ? DateTime.fromISO(to, { zone: 'utc' }) : undefined;
    if (
        (!a && !b) ||
        (a && !a.isValid) ||
        (b && !b.isValid) ||
        (a && b && a >= b)
    ) {
        return null;
    }
    if (point && a) {
        return {
            since: a.minus({ minutes: 5 }).toISO()!,
            until: a.plus({ minutes: 5 }).toISO()!,
        };
    }
    return { since: a?.toISO() ?? undefined, until: b?.toISO() ?? undefined };
}
