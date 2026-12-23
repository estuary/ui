import type { InvoiceFilter } from 'src/gql-types/graphql';

import { useState } from 'react';

import { useInterval } from 'react-use';
import { useQuery } from 'urql';

import {
    TENANT_BILLING_INVOICES_QUERY,
    TENANT_BILLING_PROJECTION_QUERY,
} from 'src/api/gql/billing';
import { useTenantStore } from 'src/stores/Tenant';

const isoDay = (date: Date) => date.toISOString().slice(0, 10);
const utcToday = () => isoDay(new Date());

export function useUtcToday() {
    const [today, setToday] = useState(utcToday);
    useInterval(() => setToday(utcToday()), 60_000);

    return today;
}

// Matches only the preview invoice of the UTC month `today` is in.
function previewFilter(today: string): InvoiceFilter {
    const now = new Date(today);
    const [year, month] = [now.getUTCFullYear(), now.getUTCMonth()];

    return {
        invoiceType: { eq: 'PREVIEW' },
        dateStart: { gt: isoDay(new Date(Date.UTC(year, month, 0))) },
        dateEnd: { lt: isoDay(new Date(Date.UTC(year, month + 1, 1))) },
    };
}

// A failed read nulls the whole tenant in graphcache, so call these under a
// provider that the rest of the page doesn't share.
export function useMonthPreview(today: string) {
    const tenant = useTenantStore((state) => state.selectedTenant);
    const [{ data, fetching, error }] = useQuery({
        query: TENANT_BILLING_INVOICES_QUERY,
        variables: { tenant, filter: previewFilter(today), withStripe: false },
    });

    return { invoices: data?.tenant?.billing.invoices, fetching, error };
}

// Null without usage 7 to 14 days ago, so it's read apart from the charges.
export function useMonthProjection(today: string) {
    const tenant = useTenantStore((state) => state.selectedTenant);
    const [{ data, fetching }] = useQuery({
        query: TENANT_BILLING_PROJECTION_QUERY,
        variables: { tenant, filter: previewFilter(today) },
    });

    return {
        days: data?.tenant?.billing.invoices.edges[0]?.node.projection?.days,
        fetching,
    };
}
