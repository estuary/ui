import type { Invoice } from 'src/api/gql/billing';

import { parseISO } from 'date-fns';

export const TOTAL_CARD_HEIGHT = 300;

// Grid item height - 72 = graph canvas height
export const CARD_AREA_HEIGHT = TOTAL_CARD_HEIGHT - 72;

export const USAGE_GRAPH_MONTHS = 6;

export const stripTimeFromDate = (date: string) => {
    const [truncatedDateStr] = date.split('T', 1);

    return parseISO(truncatedDateStr);
};

export const invoiceId = (invoice: Invoice) => {
    return `${invoice.dateStart}-${invoice.dateEnd}-${invoice.invoiceType}`;
};

const usd = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
});

export const formatCents = (cents: number) => usd.format(cents / 100);

const wholeUsd = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
});

// "$2,500", or "$2,500.50" with cents. Whole dollars round down, so charges just
// under an amount never read as reaching it.
export const formatDollars = (cents: number, withCents = cents % 100 !== 0) =>
    withCents ? formatCents(cents) : wholeUsd.format(Math.floor(cents / 100));

// Reads dollars like "$2,500" or "2500.50" as exact cents. Returns null for
// anything else, including fractions of a cent.
export const parseDollars = (input: string) => {
    const match = /^\$?(\d+|\d{1,3}(?:,\d{3})+)(?:\.(\d{1,2}))?$/.exec(
        input.trim()
    );
    if (!match) {
        return null;
    }

    const [, dollars, cents = ''] = match;
    return Number(dollars.replaceAll(',', '') + cents.padEnd(2, '0'));
};
