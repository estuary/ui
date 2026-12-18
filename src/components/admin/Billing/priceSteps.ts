import type { Unit } from 'src/components/admin/Billing/plan';
import type { PricingTier } from 'src/gql-types/graphql';

import { rateRows } from 'src/components/admin/Billing/plan';

// Small amounts keep two digits, so a charge never sits beside "0 GB".
export const formatNumber = (value: number, maximumFractionDigits = 0) =>
    value.toLocaleString('en-US', {
        maximumFractionDigits,
        maximumSignificantDigits: 2,
        roundingPriority: 'morePrecision',
    });

export function formatUsage(value: number, unit: Unit) {
    if (unit === 'h') return `${formatNumber(value)} h`;
    return value >= 10_000
        ? `${formatNumber(value / 1000, 1)} TB`
        : `${formatNumber(value, value < 100 ? 1 : 0)} GB`;
}

interface PriceStep {
    current: boolean;
    heightPercent: number;
    fillPercent: number;
    label: string;
    tooltip: string;
}

export interface UsageMeter {
    quantity: string;
    next?: string;
    steps?: PriceStep[];
}

// Where this month's usage sits among the plan's price tiers. Flow does the
// pricing, so nothing here computes a charge.
export function usageMeter(
    tiers: PricingTier[],
    used: number,
    unit: Unit
): UsageMeter {
    const amount = formatUsage(used, unit);
    if (!tiers.length) return { quantity: `${amount} used` };

    const rows = rateRows(tiers, unit);
    // Quantities are tier widths. The last tier has no upper limit.
    let end = 0;
    const ranges = tiers.map(({ rateCents, quantity }) => {
        const from = end;
        end += quantity ?? Infinity;
        return { rateCents, from, to: end };
    });
    const found = ranges.findIndex(({ to }) => used < to);
    const index = found === -1 ? ranges.length - 1 : found;
    const { rateCents, from, to } = ranges[index];
    const { rate } = rows[index];

    if (ranges.length === 1) {
        return {
            quantity: rateCents ? `${amount} at ${rate}` : `${amount} included`,
            next: 'Flat rate',
        };
    }

    const topRate = Math.max(...tiers.map((tier) => tier.rateCents)) || 1;
    const steps = ranges.map((range, i) => {
        const usedInStep = Math.min(used, range.to) - range.from;
        // The open last tier is drawn as wide as the one before it, or past
        // its usage.
        const width = Number.isFinite(range.to)
            ? range.to - range.from
            : Math.max(range.from - ranges[i - 1].from, usedInStep * 1.25);
        const { rate: stepRate, range: label } = rows[i];
        let fillPercent = i < index ? 100 : 0;
        if (i === index) {
            fillPercent = Math.min(98, Math.max(2, (usedInStep / width) * 100));
        }
        return {
            current: i === index,
            heightPercent: range.rateCents
                ? 12 + (range.rateCents / topRate) * 88
                : 10,
            fillPercent,
            label:
                i <= index
                    ? `${stepRate} · ${formatUsage(usedInStep, unit)}`
                    : stepRate,
            tooltip: `${stepRate}, ${label[0].toLowerCase()}${label.slice(1)}`,
        };
    });

    // Contracts include usage as leading tiers at no charge.
    const pastIncluded = index > 0 && ranges[index - 1].rateCents === 0;
    let quantity = `${amount} used`;
    if (!rateCents && Number.isFinite(to)) {
        quantity = `${amount} of ${formatUsage(to, unit)} included`;
    } else if (pastIncluded) {
        quantity = `${formatUsage(used - from, unit)} over the ${formatUsage(from, unit)} included`;
    }
    let next = `Next drop at ${formatUsage(to, unit)}`;
    if (!Number.isFinite(to)) {
        next = pastIncluded ? `Billed at ${rate}` : 'Lowest rate';
    } else if (!rateCents) {
        next = `Billed after ${formatUsage(to, unit)}`;
    }
    return { quantity, next, steps };
}
