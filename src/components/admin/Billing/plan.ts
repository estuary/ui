import type { BillingPlan } from 'src/api/gql/billing';
import type { PaymentProvider, PricingTier } from 'src/gql-types/graphql';

import { DateTime } from 'luxon';

import { formatCents } from 'src/utils/billing-utils';

type Unit = 'GB' | 'h';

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
    return quantity(unit, included) + (unit === 'GB' ? ' of data' : '');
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
    description: string;
}

const trialDate = (date: string) =>
    DateTime.fromISO(date, { zone: 'utc', locale: 'en-US' });

export function planSummary(plan: BillingPlan): Summary {
    if (plan.__typename === 'InternalPlan') {
        return {
            name: 'Internal',
            description:
                'Internal Estuary tenant. Usage is recorded but not billed.',
        };
    }

    const automatic = plan.collectionMethod === 'CHARGE_DEFAULT_PAYMENT_METHOD';
    if (plan.__typename === 'ContractPlan') {
        const badge = marketplaces[plan.paymentProvider];
        const included = [
            allowance(plan.dataTiers, 'GB'),
            allowance(plan.usageTiers, 'h'),
        ]
            .filter(Boolean)
            .join(' and ');
        const terms = [];
        if (badge) terms.push(`Billed through ${badge}.`);
        if (included) terms.push(`Your plan includes ${included} each month.`);

        // Collection applies to usage. The base fee may be billed separately.
        const hasCharges = [...plan.dataTiers, ...plan.usageTiers].some(
            (tier) => tier.rateCents > 0
        );
        if (hasCharges) {
            const collection = automatic
                ? 'charged to your default payment method'
                : 'invoiced by Estuary';
            terms.push(`${included ? 'Overage' : 'Usage'} is ${collection}.`);
        }
        return {
            name: 'Contract',
            badge,
            description:
                terms.join(' ') || 'See your contract for billing details.',
        };
    }

    const { phase, trial } = plan;
    if (phase === 'FREE') {
        const start = trial
            ? ` Your free trial starts ${trialDate(trial.start).toFormat('MMM d')}.`
            : '';
        return {
            name: 'Free tier',
            description: `Up to 2 tasks and 10 GB of data a month, free. No card needed.${start}`,
        };
    }
    if (phase === 'TRIAL') {
        // Flow uses UTC dates and the end is the first paid day.
        const end = trial && trialDate(trial.end);
        const days = end?.diff(DateTime.utc().startOf('day'), 'days').days ?? 0;
        const until =
            end && days > 0
                ? `until ${end.toFormat('MMM d')}`
                : 'during your trial';
        return {
            name: 'Free trial',
            badge:
                days > 0
                    ? `${days} ${days === 1 ? 'day' : 'days'} left`
                    : undefined,
            description: `Usage is free ${until}. After that it’s billed monthly.`,
        };
    }
    return {
        name: 'Cloud',
        description: automatic
            ? 'Usage is charged monthly to your default payment method.'
            : 'Estuary emails your billing contact a monthly invoice for usage.',
    };
}
