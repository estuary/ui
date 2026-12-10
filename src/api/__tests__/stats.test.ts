import type { StatsFilter } from 'src/api/stats';

import {
    afterAll,
    afterEach,
    beforeAll,
    beforeEach,
    describe,
    expect,
    test,
    vi,
} from 'vitest';

import { toTableStatsBy } from 'src/api/stats';

const NAMES = ['acmeCo/source-pg'];

const windowAt = (utcTime: string, filter: StatsFilter) => {
    vi.setSystemTime(new Date(utcTime));
    const { grain, start, end } = toTableStatsBy(NAMES, filter);
    return { grain, start, end };
};

const days = (start: string, end: string) => ({
    grain: 'DAILY',
    start: `${start}T00:00:00.000Z`,
    end: `${end}T00:00:00.000Z`,
});

const months = (start: string, end: string) => ({
    grain: 'MONTHLY',
    start: `${start}T00:00:00.000Z`,
    end: `${end}T00:00:00.000Z`,
});

describe('toTableStatsBy', () => {
    // Windows follow the UTC calendar wherever the browser is. These run in a
    // zone that is behind UTC and has daylight saving time to show it.
    const originalTZ = process.env.TZ;

    beforeAll(() => {
        process.env.TZ = 'America/Los_Angeles';
    });

    afterAll(() => {
        if (originalTZ === undefined) {
            delete process.env.TZ;
        } else {
            process.env.TZ = originalTZ;
        }
    });

    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    test('runs in America/Los_Angeles', () => {
        expect(new Date('2026-12-10T12:00:00').getTimezoneOffset()).toBe(480);
    });

    test('passes the names through', () => {
        vi.setSystemTime(new Date('2026-12-10T20:00:00Z'));
        expect(toTableStatsBy(NAMES, 'today').names).toEqual(NAMES);
    });

    test.each([
        ['today', days('2026-12-10', '2026-12-11')],
        ['yesterday', days('2026-12-09', '2026-12-10')],
        ['thisWeek', days('2026-12-06', '2026-12-13')],
        ['lastWeek', days('2026-11-29', '2026-12-06')],
        ['thisMonth', months('2026-12-01', '2027-01-01')],
        ['lastMonth', months('2026-11-01', '2026-12-01')],
        ['allTime', months('2020-01-01', '2027-01-01')],
    ] as const)('%s on a Thursday', (filter, expected) => {
        expect(windowAt('2026-12-10T20:00:00Z', filter)).toEqual(expected);
    });

    test.each([
        ['Sunday', '2026-12-06T12:00:00Z'],
        ['Saturday', '2026-12-12T12:00:00Z'],
    ])('thisWeek on a UTC %s', (_weekday, utcTime) => {
        expect(windowAt(utcTime, 'thisWeek')).toEqual(
            days('2026-12-06', '2026-12-13')
        );
    });

    // 17:00 on Saturday in Los Angeles is already Sunday in UTC
    test.each([
        ['today', days('2026-12-13', '2026-12-14')],
        ['thisWeek', days('2026-12-13', '2026-12-20')],
        ['lastWeek', days('2026-12-06', '2026-12-13')],
    ] as const)('%s turns over at UTC midnight', (filter, expected) => {
        expect(windowAt('2026-12-13T01:00:00Z', filter)).toEqual(expected);
    });

    // The local day is an hour short or long on these days
    test.each([
        ['starts', '2026-03-08T23:30:00Z', '2026-03-07', '2026-03-08'],
        ['ends', '2026-11-02T00:30:00Z', '2026-11-01', '2026-11-02'],
    ])(
        'yesterday on the day daylight saving time %s',
        (_change, utcTime, start, end) => {
            expect(windowAt(utcTime, 'yesterday')).toEqual(days(start, end));
        }
    );

    test('weeks across the start of daylight saving time', () => {
        expect(windowAt('2026-03-08T23:30:00Z', 'thisWeek')).toEqual(
            days('2026-03-08', '2026-03-15')
        );
        expect(windowAt('2026-03-08T23:30:00Z', 'lastWeek')).toEqual(
            days('2026-03-01', '2026-03-08')
        );
    });

    test.each([
        [
            'in January',
            '2027-01-15T12:00:00Z',
            months('2027-01-01', '2027-02-01'),
            months('2026-12-01', '2027-01-01'),
        ],
        [
            'on the 31st after a shorter month',
            '2026-03-31T12:00:00Z',
            months('2026-03-01', '2026-04-01'),
            months('2026-02-01', '2026-03-01'),
        ],
        // 21:00 on April 30 in Los Angeles is already May in UTC
        [
            'on a month-end evening west of UTC',
            '2026-05-01T04:00:00Z',
            months('2026-05-01', '2026-06-01'),
            months('2026-04-01', '2026-05-01'),
        ],
    ])('months %s', (_when, utcTime, thisMonth, lastMonth) => {
        expect(windowAt(utcTime, 'thisMonth')).toEqual(thisMonth);
        expect(windowAt(utcTime, 'lastMonth')).toEqual(lastMonth);
    });
});
