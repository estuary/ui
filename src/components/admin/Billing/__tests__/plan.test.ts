import { expect, test } from 'vitest';

import { planSummary, rateRows } from 'src/components/admin/Billing/plan';

const tier = (rateCents: number, quantity: number | null = null) => ({
    rateCents,
    quantity,
});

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
        __typename: 'ContractPlan',
        paymentProvider: 'AWS_MARKETPLACE',
        collectionMethod: 'SEND_INVOICE',
        dataTiers: [tier(0, 1000), tier(0, 24), tier(50, 2000), tier(0)],
        usageTiers: [tier(0, 1440), tier(14)],
    });
    expect(summary.badge).toBe('AWS Marketplace');
    expect(summary.description).toBe(
        'Your plan includes 1,024 GB of data processing and 1,440 task hours each month.'
    );
    expect(summary.billing).toEqual({
        label: 'Overage billing',
        method: 'Invoice from Estuary',
    });
});

test('labels collection as usage when only one rate has an allowance', () => {
    const summary = planSummary({
        __typename: 'ContractPlan',
        paymentProvider: 'SNOWFLAKE_MARKETPLACE',
        collectionMethod: 'CHARGE_DEFAULT_PAYMENT_METHOD',
        dataTiers: [tier(50)],
        usageTiers: [tier(0, 1440), tier(14)],
    });
    expect(summary.badge).toBe('Snowflake Marketplace');
    expect(summary.description).toBe(
        'Your plan includes 1,440 task hours each month.'
    );
    expect(summary.billing).toEqual({
        label: 'Usage billing',
        method: 'Automatic payment',
    });
});

test('omits the collection method when all usage is included', () => {
    const summary = planSummary({
        __typename: 'ContractPlan',
        paymentProvider: 'GCP_MARKETPLACE',
        collectionMethod: 'SEND_INVOICE',
        dataTiers: [tier(0)],
        usageTiers: [tier(0)],
    });
    expect(summary.billing).toBeUndefined();
});

test('does not infer a monthly fee or overages when only the contract is known', () => {
    const summary = planSummary({
        __typename: 'ContractPlan',
        paymentProvider: 'STRIPE',
        collectionMethod: 'CHARGE_DEFAULT_PAYMENT_METHOD',
        dataTiers: [],
        usageTiers: [],
    });
    expect(summary.description).toBe('See your contract for billing details.');
    expect(summary.billing).toBeUndefined();
});

test.each(['CHARGE_DEFAULT_PAYMENT_METHOD', 'SEND_INVOICE'] as const)(
    'makes no collection claims for Cloud with %s',
    (collectionMethod) => {
        expect(
            planSummary({
                __typename: 'SelfServePlan',
                phase: 'PAID',
                collectionMethod,
                dataTiers: [tier(50)],
                usageTiers: [tier(14)],
            })
        ).toEqual({ name: 'Cloud' });
    }
);

test('does not invent an expiration date for a trial without a period', () => {
    const summary = planSummary({
        __typename: 'SelfServePlan',
        phase: 'TRIAL',
        collectionMethod: 'CHARGE_DEFAULT_PAYMENT_METHOD',
        dataTiers: [tier(50)],
        usageTiers: [],
        trial: null,
    });
    expect(summary.description).toBeUndefined();
    expect(summary.refreshAt).toBeUndefined();
});
