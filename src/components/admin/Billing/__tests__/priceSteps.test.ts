import { expect, test } from 'vitest';

import {
    formatUsage,
    usageMeter,
} from 'src/components/admin/Billing/priceSteps';
import { tier } from 'src/test/billing';

const cloudHours = [tier(14, 4464), tier(7)];
const contractHours = [tier(0, 1440), tier(14, 1440), tier(10)];

test('a single rate has no steps', () => {
    expect(usageMeter([tier(50)], 820.4, 'GB')).toEqual({
        quantity: '820 GB at $0.50/GB',
        next: 'Flat rate',
    });
    expect(usageMeter([tier(0)], 820.4, 'GB')).toEqual({
        quantity: '820 GB included',
        next: 'Flat rate',
    });
});

test('fills passed steps and draws the open last step past its usage', () => {
    expect(usageMeter(cloudHours, 5840, 'h')).toEqual({
        quantity: '5,840 h used',
        next: 'Lowest rate',
        steps: [
            {
                current: false,
                heightPercent: 100,
                fillPercent: 100,
                label: '$0.14/h · 4,464 h',
                tooltip: '$0.14/h, first 4,464 task hours',
            },
            {
                current: true,
                heightPercent: 56,
                fillPercent: (1376 / 4464) * 100,
                label: '$0.07/h · 1,376 h',
                tooltip: '$0.07/h, over 4,464 task hours',
            },
        ],
    });
    expect(usageMeter(cloudHours, 44640, 'h').steps?.[1].fillPercent).toBe(80);
});

// Each tier ends at its last unit, so usage at a boundary is on the next step.
test.each([
    [0, 0, '0 h of 1,440 h included', 'Billed after 1,440 h'],
    [1439, 0, '1,439 h of 1,440 h included', 'Billed after 1,440 h'],
    [1440, 1, '0 h over the 1,440 h included', 'Next drop at 2,880 h'],
    [2879, 1, '1,439 h over the 1,440 h included', 'Next drop at 2,880 h'],
    [2880, 2, '2,880 h used', 'Lowest rate'],
])('puts %i hours on step %i', (used, step, quantity, next) => {
    const meter = usageMeter(contractHours, used, 'h');
    expect(meter).toMatchObject({ quantity, next });
    expect(meter.steps?.map(({ current }) => current)).toEqual(
        [0, 1, 2].map((index) => index === step)
    );
    expect(
        meter.steps?.map(({ fillPercent }, index) =>
            index === step ? fillPercent > 0 && fillPercent < 100 : fillPercent
        )
    ).toEqual([0, 1, 2].map((i) => i === step || (i < step ? 100 : 0)));
});

test('rounds usage for reading without hiding small amounts', () => {
    expect(
        [0.004, 1.25, 99.94, 820.4, 9999, 12960.4].map((gb) =>
            formatUsage(gb, 'GB')
        )
    ).toEqual(['0.004 GB', '1.3 GB', '99.9 GB', '820 GB', '9,999 GB', '13 TB']);
    expect([0.4, 1940.25].map((hours) => formatUsage(hours, 'h'))).toEqual([
        '0.4 h',
        '1,940 h',
    ]);
});
