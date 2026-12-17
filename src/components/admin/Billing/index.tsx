import type {
    AdminBillingProps,
    PaymentProps,
} from 'src/components/admin/Billing/types';
import type { Client } from 'urql';

import { useState } from 'react';

import { Grid, Stack } from '@mui/material';

import { ErrorBoundary } from 'react-error-boundary';
import { useLocation } from 'react-router-dom';
import { Branch } from 'react-semantic-tree';
import { Provider, useClient } from 'urql';

import { authenticatedRoutes } from 'src/app/routes';
import {
    ActivePlan,
    useBillingPlan,
} from 'src/components/admin/Billing/ActivePlan';
import { CreditRow } from 'src/components/admin/Billing/CreditRow';
import { Invoices } from 'src/components/admin/Billing/Invoices';
import { Payment } from 'src/components/admin/Billing/Payment';
import { usePayment } from 'src/components/admin/Billing/usePayment';
import GraphStateWrapper from 'src/components/graphs/states/Wrapper';
import UsageByMonthGraph from 'src/components/graphs/UsageByMonthGraph';
import AlertBox from 'src/components/shared/AlertBox';
import CardWrapper from 'src/components/shared/CardWrapper';
import TenantSelector from 'src/components/shared/TenantSelector';
import { UrqlConfigProvider } from 'src/context/URQL';
import useGlobalSearchParams, {
    GlobalSearchParams,
} from 'src/hooks/searchParams/useGlobalSearchParams';
import { useCapabilities } from 'src/hooks/useCapabilities';
import usePageTitle from 'src/hooks/usePageTitle';
import { logRocketEvent } from 'src/services/shared';
import { CustomEvents } from 'src/services/types';
import { useTenantStore } from 'src/stores/Tenant';
import { TOTAL_CARD_HEIGHT } from 'src/utils/billing-utils';

const routeTitle = authenticatedRoutes.admin.billing.title;

function AdminBilling({ showAddPayment }: AdminBillingProps) {
    usePageTitle({ header: routeTitle });

    const selectedTenant = useTenantStore((state) => state.selectedTenant);
    const { key } = useLocation();
    const prefix = useGlobalSearchParams(GlobalSearchParams.PREFIX);
    // Keep the request above the keyed tenant subtree. A switch must not
    // reopen Add, and the selected tenant can lag behind a link's prefix.
    const [consumedKey, setConsumedKey] = useState<string>();
    const requested =
        showAddPayment &&
        consumedKey !== key &&
        (!prefix || prefix === selectedTenant);

    return (
        <Branch label="Billing">
            <Grid
                container
                spacing={{ xs: 3, md: 2 }}
                sx={{ py: 2, justifyContent: 'flex-end' }}
            >
                <Grid
                    size={{ xs: 12, md: 3 }}
                    sx={{ display: 'flex', alignItems: 'end' }}
                >
                    <TenantSelector />
                </Grid>
            </Grid>

            {/* The selector picks a tenant once the user's tenants load. It lists only tenants with a legacy admin grant, which billing-only users lack. */}
            {selectedTenant ? (
                // Remount per tenant so one tenant's results and errors never
                // show for the next.
                <BillingForTenant
                    key={selectedTenant}
                    tenant={selectedTenant}
                    consumeAddRequest={
                        requested ? () => setConsumedKey(key) : undefined
                    }
                />
            ) : null}
        </Branch>
    );
}

function BillingForTenant({
    tenant,
    consumeAddRequest,
}: Omit<PaymentProps, 'canEdit'>) {
    const client = useClient();
    // Billing is authorized against the tenant itself, so only bundles held at the tenant prefix count. A grant on `acme/team/` does not cover `acme/`. The only prefix a tenant sits under is itself, so `useCapabilities` returns just the bundles at the tenant.
    const { capabilities, fetching, error } = useCapabilities(tenant);

    if (error) {
        return (
            <AlertBox short severity="error">
                There was an error loading your billing permissions. Please try
                again later.
            </AlertBox>
        );
    }

    if (fetching && !capabilities) {
        return null;
    }

    if (!capabilities?.includes('ViewBilling')) {
        return (
            <AlertBox short severity="warning">
                You don&apos;t have permission to view billing for {tenant}.
            </AlertBox>
        );
    }

    // A Stripe error can null the whole tenant in graphcache. Isolate
    // the plan query, then use the page's client for all other reads and writes.
    return (
        <UrqlConfigProvider>
            <ScopedPlan
                client={client}
                tenant={tenant}
                canEdit={capabilities.includes('EditBilling')}
                consumeAddRequest={consumeAddRequest}
            />
        </UrqlConfigProvider>
    );
}

function ScopedPlan({ client, ...props }: PaymentProps & { client: Client }) {
    const planState = useBillingPlan(props.tenant);
    return (
        <Provider value={client}>
            <ErrorBoundary
                fallback={
                    <>
                        <ActivePlan {...planState} />
                        <AlertBox short severity="error" sx={{ mt: 2 }}>
                            There was an error loading your billing information.
                            Please try again later.
                        </AlertBox>
                    </>
                }
                onError={(error, { componentStack }) => {
                    logRocketEvent(CustomEvents.ERROR_BOUNDARY_DISPLAYED, {
                        area: 'Billing',
                        message: error.message,
                        stack: error.stack,
                        componentStack,
                    });
                }}
            >
                <BillingOverview {...props} planState={planState} />
            </ErrorBoundary>
        </Provider>
    );
}

function BillingOverview({
    planState,
    ...props
}: PaymentProps & { planState: ReturnType<typeof useBillingPlan> }) {
    const payment = usePayment({ ...props, ...planState });
    return (
        <>
            <ActivePlan {...planState} onAdd={payment.onTrialAdd}>
                {payment.details ? (
                    <CreditRow
                        tenant={payment.details.tenant}
                        canEdit={payment.details.canEdit}
                        creditBalance={payment.details.billing.creditBalance}
                    />
                ) : null}
            </ActivePlan>
            <BillingDetails />
            <Payment {...payment} />
        </>
    );
}

// Mounted only once the user can view the selected tenant's billing, so none
// of these queries run without access.
function BillingDetails() {
    return (
        <Stack spacing={3} useFlexGap sx={{ py: 2 }}>
            <CardWrapper height={TOTAL_CARD_HEIGHT} message="Usage by Month">
                <GraphStateWrapper>
                    <UsageByMonthGraph />
                </GraphStateWrapper>
            </CardWrapper>
            <Invoices />
        </Stack>
    );
}

export default AdminBilling;
