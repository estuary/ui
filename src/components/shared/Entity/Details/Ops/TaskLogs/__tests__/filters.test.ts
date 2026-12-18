import { expect, test } from 'vitest';

import {
    filtersFromRoute,
    rangeFromInputs,
    routeWithFilters,
} from 'src/components/shared/Entity/Details/Ops/TaskLogs/filters';

test('shares the exact UTC bounds and levels without the literal filter', () => {
    const range = rangeFromInputs('2026-11-01T01:00', '', true);
    expect(range).toEqual({
        since: '2026-11-01T00:55:00.000Z',
        until: '2026-11-01T01:05:00.000Z',
    });
    const initial = new URLSearchParams(
        'catalogName=acmeCo%2Fdemo&logLevels=WARN'
    );
    const params = routeWithFilters(initial, {
        ...range,
        text: 'private',
        levels: ['ERROR', 'DEBUG'],
    });
    expect(Object.fromEntries(params)).toEqual({
        catalogName: 'acmeCo/demo',
        logLevels: 'ERROR,DEBUG',
        logSince: range!.since,
        logUntil: range!.until,
    });
    expect(initial.get('logLevels')).toBe('WARN');
    expect(
        filtersFromRoute(
            null,
            '2026-11-01T01:00:00.123456787Z',
            '2026-11-01T01:00:00.123456788Z'
        )
    ).not.toBeNull();
    expect(routeWithFilters(params, { levels: [] }).toString()).toBe(
        'catalogName=acmeCo%2Fdemo'
    );
    expect(
        filtersFromRoute('ERROR,DEBUG', range!.since!, range!.until!, ' a ')
    ).toEqual({
        levels: ['ERROR', 'DEBUG'],
        text: ' a ',
        ...range,
    });
});

test('rejects invalid ranges and unrecognized level names without broadening a search', () => {
    expect(filtersFromRoute('BAD,INFO', null, null)).toBeNull();
    expect(filtersFromRoute(null, '2026-02-30T01:00Z', null)).toBeNull();
    expect(filtersFromRoute(null, '2026-02-28T01:00', null)).toBeNull();
    expect(
        rangeFromInputs('2026-03-01T06:00', '2026-03-01T06:00', false)
    ).toBeNull();
    expect(rangeFromInputs('', '2026-03-01T06:00', true)).toBeNull();
    expect(rangeFromInputs('2026-03-01T06:00', '', false)).toEqual({
        since: '2026-03-01T06:00:00.000Z',
    });
});
