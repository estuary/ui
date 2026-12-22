import { expect, test } from 'vitest';

import { planSummary, rateRows } from 'src/components/admin/Billing/plan';
import { freeTier, marketplacePlan, tier } from 'src/test/billing';

test('adds successive tier widths and preserves exact boundaries', () => {
    const data = [tier(0, 1024), tier(50, 3976), tier(40, 5000), tier(30)];
    expect(rateRows(data, 'GB')).toEqual([
        { range: 'First 1,024 GB', rate: 'Included' },
        { range: '1,024 – 5,000 GB', rate: '$0.50/GB' },
        { range: '5 – 10 TB', rate: '$0.40/GB' },
        { range: 'Over 10 TB', rate: '$0.30/GB' },
    ]);
    expect(rateRows([tier(14)], 'h')).toEqual([
        { range: 'Any volume', rate: '$0.14/h' },
    ]);
});

test('distinguishes marketplace allowances from usage invoiced by Estuary', () => {
    const summary = planSummary({
        ...marketplacePlan,
        paymentProvider: 'AWS_MARKETPLACE',
        collectionMethod: 'SEND_INVOICE',
        dataTiers: [tier(0, 1000), tier(0, 24), tier(50, 2000), tier(0)],
    });
    expect(summary).toEqual({
        name: 'Contract',
        badge: 'AWS Marketplace',
        description:
            'Your plan includes 1,024 GB of data processing and 1,440 task hours each month.',
        billing: { label: 'Overage billing', method: 'Invoice from Estuary' },
    });
});

test('labels collection as usage when only one rate has an allowance', () => {
    const summary = planSummary({ ...marketplacePlan, dataTiers: [tier(50)] });
    expect(summary).toEqual({
        name: 'Contract',
        badge: 'Snowflake Marketplace',
        description: 'Your plan includes 1,440 task hours each month.',
        billing: { label: 'Usage billing', method: 'Automatic payment' },
    });
});

test('omits the collection method when all usage is included', () => {
    const summary = planSummary({
        ...marketplacePlan,
        paymentProvider: 'GCP_MARKETPLACE',
        collectionMethod: 'SEND_INVOICE',
        dataTiers: [tier(0)],
        usageTiers: [tier(0)],
    });
    expect(summary.billing).toBeUndefined();
});

test('does not infer a monthly fee or overages when only the contract is known', () => {
    const summary = planSummary({
        ...marketplacePlan,
        paymentProvider: 'STRIPE',
        usageTiers: [],
    });
    expect(summary.description).toBe('See your contract for billing details.');
    expect(summary.billing).toBeUndefined();
});

test.each(['CHARGE_DEFAULT_PAYMENT_METHOD', 'SEND_INVOICE'] as const)(
    'makes no collection claims for Cloud with %s',
    (collectionMethod) => {
        const plan = { ...freeTier, collectionMethod, usageTiers: [tier(14)] };
        const summary = planSummary({ ...plan, phase: 'PAID' });
        expect(summary).toEqual({ name: 'Cloud' });
    }
);

test('does not invent an expiration date for a trial without a period', () => {
    const summary = planSummary({ ...freeTier, phase: 'TRIAL' });
    expect(summary.description).toBeUndefined();
    expect(summary.refreshAt).toBeUndefined();
});
