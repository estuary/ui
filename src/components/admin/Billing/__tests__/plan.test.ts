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
    expect(summary.description).toContain(
        '1,024 GB of data and 1,440 task hours'
    );
    expect(summary.description).toContain('Overage is invoiced by Estuary');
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
});
