import type { AdminBillingProps } from 'src/components/admin/Billing/types';
import type { CapabilityBundle } from 'src/gql-types/graphql';

import { Divider, Grid, Stack } from '@mui/material';

import { ErrorBoundary } from 'react-error-boundary';
import { Branch } from 'react-semantic-tree';
import { useQuery } from 'urql';

import { TENANT_BILLING_PLAN_QUERY } from 'src/api/gql/billing';
import { authenticatedRoutes } from 'src/app/routes';
import { ActivePlan } from 'src/components/admin/Billing/ActivePlan';
import { BillingContactSection } from 'src/components/admin/Billing/BillingContactSection';
import { Invoices } from 'src/components/admin/Billing/Invoices';
import PaymentMethods from 'src/components/admin/Billing/PaymentMethods';
import { SpendAlert } from 'src/components/admin/Billing/SpendAlert';
import { ThisMonth } from 'src/components/admin/Billing/ThisMonth';
import GraphStateWrapper from 'src/components/graphs/states/Wrapper';
import UsageByMonthGraph from 'src/components/graphs/UsageByMonthGraph';
import AlertBox from 'src/components/shared/AlertBox';
import CardWrapper from 'src/components/shared/CardWrapper';
import TenantSelector from 'src/components/shared/TenantSelector';
import { UrqlConfigProvider } from 'src/context/URQL';
import { useSpendAlert } from 'src/hooks/billing/useSpendAlert';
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
                    showAddPayment={showAddPayment}
                />
            ) : null}
        </Branch>
    );
}

function BillingForTenant({
    tenant,
    showAddPayment,
}: AdminBillingProps & { tenant: string }) {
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

    const details = (
        <ErrorBoundary
            fallback={
                <AlertBox short severity="error">
                    There was an error loading your billing information. Please
                    try again later.
                </AlertBox>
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
            <BillingDetails
                canEdit={capabilities.includes('EditBilling')}
                showAddPayment={showAddPayment}
            />
        </ErrorBoundary>
    );

    // A failed billing read can null the whole tenant in graphcache. Scope the
    // plan, this month's charges and the rest of the page to their own caches
    // so none of them erases another.
    return (
        <>
            <UrqlConfigProvider>
                <PlanAndCharges tenant={tenant} capabilities={capabilities} />
            </UrqlConfigProvider>
            {details}
        </>
    );
}

function PlanAndCharges({
    tenant,
    capabilities,
}: {
    tenant: string;
    capabilities: CapabilityBundle[];
}) {
    // Shares the plan card's request.
    const [{ data, fetching }] = useQuery({
        query: TENANT_BILLING_PLAN_QUERY,
        variables: { tenant },
    });
    const plan = data?.tenant?.billing.plan;
    const spendAlert = useSpendAlert(tenant, capabilities);

    return (
        <Stack spacing={2} useFlexGap>
            <ActivePlan tenant={tenant} />
            <UrqlConfigProvider>
                <ThisMonth
                    plan={plan}
                    planLoading={fetching ? !plan : false}
                    alertCents={spendAlert.activeCents}
                />
                {plan?.__typename === 'InternalPlan' ? null : (
                    <SpendAlert tenant={tenant} spendAlert={spendAlert} />
                )}
            </UrqlConfigProvider>
        </Stack>
    );
}

// Mounted only once the user can view the selected tenant's billing, so none
// of these queries run without access.
function BillingDetails({
    canEdit,
    showAddPayment,
}: AdminBillingProps & { canEdit: boolean }) {
    return (
        <Stack spacing={3} useFlexGap sx={{ py: 2 }}>
            <CardWrapper height={TOTAL_CARD_HEIGHT} message="Usage by Month">
                <GraphStateWrapper>
                    <UsageByMonthGraph />
                </GraphStateWrapper>
            </CardWrapper>
            <Invoices />
            <Divider />
            <BillingContactSection canEdit={canEdit} />
            <Divider />
            <PaymentMethods canEdit={canEdit} showAddPayment={showAddPayment} />
        </Stack>
    );
}

export default AdminBilling;
