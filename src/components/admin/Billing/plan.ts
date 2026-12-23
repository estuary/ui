import type { BillingPlan } from 'src/api/gql/billing';
import type {
    CollectionMethod,
    PaymentProvider,
    PricingTier,
} from 'src/gql-types/graphql';

import { DateTime } from 'luxon';

import { formatCents } from 'src/utils/billing-utils';

export type Unit = 'GB' | 'h';

// Use TB only when both ends of the range convert exactly.
function quantity(unit: Unit, to: number, from = 0) {
    const tb = unit === 'GB' && from % 1000 === 0 && to % 1000 === 0;
    const format = (value: number) =>
        (tb ? value / 1000 : value).toLocaleString('en-US');
    const range = from ? `${format(from)} – ${format(to)}` : format(to);

    if (unit === 'h') return `${range} task ${to === 1 ? 'hour' : 'hours'}`;
    return `${range} ${tb ? 'TB' : 'GB'}`;
}

export function rateRows(tiers: PricingTier[], unit: Unit) {
    // Quantities are tier widths. The last tier has no upper limit.
    let from = 0;
    return tiers.map(({ quantity: width, rateCents }) => {
        const rate =
            rateCents === 0 ? 'Included' : `${formatCents(rateCents)}/${unit}`;
        if (width == null) {
            const range = from ? `Over ${quantity(unit, from)}` : 'Any volume';
            return { range, rate };
        }
        const range = from
            ? quantity(unit, from + width, from)
            : `First ${quantity(unit, width)}`;
        from += width;
        return { range, rate };
    });
}

// Only leading zero-price tiers count toward the monthly allowance.
function allowance(tiers: PricingTier[], unit: Unit) {
    let included = 0;
    for (const tier of tiers) {
        if (tier.rateCents !== 0) break;
        if (tier.quantity == null) {
            return unit === 'GB' ? 'all data processing' : 'all task hours';
        }
        included += tier.quantity;
    }
    if (!included) return null;
    return (
        quantity(unit, included) + (unit === 'GB' ? ' of data processing' : '')
    );
}

const marketplaces: Record<PaymentProvider, string | undefined> = {
    AWS_MARKETPLACE: 'AWS Marketplace',
    GCP_MARKETPLACE: 'Google Cloud Marketplace',
    SNOWFLAKE_MARKETPLACE: 'Snowflake Marketplace',
    STRIPE: undefined,
};

interface Summary {
    name: string;
    badge?: string;
    description?: string;
    note?: string;
    refreshAt?: number;
    billing?: { label: string; method: string };
}

const collectionMethods: Record<CollectionMethod, string> = {
    CHARGE_DEFAULT_PAYMENT_METHOD: 'Automatic payment',
    SEND_INVOICE: 'Invoice from Estuary',
};

export function planSummary(plan: BillingPlan): Summary {
    if (plan.__typename === 'InternalPlan') {
        return {
            name: 'Internal',
            description:
                'Internal Estuary tenant. Usage is recorded but not billed.',
        };
    }

    if (plan.__typename === 'ContractPlan') {
        const included = [
            allowance(plan.dataTiers, 'GB'),
            allowance(plan.usageTiers, 'h'),
        ]
            .filter(Boolean)
            .join(' and ');
        // The provider and the collection method for usage are independent.
        const tiers = [plan.dataTiers, plan.usageTiers];
        const hasCharges = tiers.some((rates) =>
            rates.some((tier) => tier.rateCents > 0)
        );
        const label = tiers.some((rates) => rates[0]?.rateCents > 0)
            ? 'Usage billing'
            : 'Overage billing';
        const method = collectionMethods[plan.collectionMethod];
        let description;
        if (included) {
            description = `Your plan includes ${included} each month.`;
        } else if (!hasCharges) {
            description = 'See your contract for billing details.';
        }
        return {
            name: 'Contract',
            badge: marketplaces[plan.paymentProvider],
            description,
            billing: hasCharges && method ? { label, method } : undefined,
        };
    }

    const { phase, trial } = plan;
    if (phase === 'PAID') return { name: 'Cloud' };

    // Flow uses UTC calendar dates and the end date is exclusive.
    const boundary =
        trial &&
        DateTime.fromISO(phase === 'TRIAL' ? trial.end : trial.start, {
            zone: 'utc',
            locale: 'en-US',
        });
    const date = boundary?.isValid
        ? boundary.toFormat("HH:mm 'UTC on' MMM d, yyyy")
        : undefined;
    const refreshAt = boundary?.isValid ? boundary.toMillis() : undefined;
    if (phase === 'TRIAL') {
        return {
            name: 'Free trial',
            description: date ? `Your trial ends at ${date}.` : undefined,
            note: 'Trial usage is free and counts toward monthly pricing tiers.',
            refreshAt,
        };
    }
    return {
        name: 'Free tier',
        description:
            'Up to 10 GB of data processing per month, with daily and monthly limits on task hours.',
        note: date ? `Your free trial starts at ${date}.` : undefined,
        refreshAt,
    };
}
