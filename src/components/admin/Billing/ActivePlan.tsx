import type { BillingPlan } from 'src/api/gql/billing';
import type { UseQueryExecute } from 'urql';

import { Fragment, useEffect } from 'react';

import { Box, Button, Chip, Skeleton, Stack, Typography } from '@mui/material';

import { ErrorBoundary } from 'react-error-boundary';
import { useQuery } from 'urql';

import { TENANT_BILLING_PLAN_QUERY } from 'src/api/gql/billing';
import { planSummary, rateRows } from 'src/components/admin/Billing/plan';
import AlertBox from 'src/components/shared/AlertBox';
import CardWrapper from 'src/components/shared/CardWrapper';
import { usePageVisibility } from 'src/hooks/usePageVisibility';
import { logRocketEvent } from 'src/services/shared';
import { CustomEvents } from 'src/services/types';

const planPadding = { xs: 2, sm: 3 };

function PlanRates({ plan }: { plan: BillingPlan }) {
    if (plan.__typename === 'InternalPlan') return null;
    if (plan.__typename === 'SelfServePlan' && plan.phase === 'FREE') {
        return null;
    }

    const columns = [
        {
            name: 'Monthly data processing',
            rows: rateRows(plan.dataTiers, 'GB'),
        },
        { name: 'Monthly task usage', rows: rateRows(plan.usageTiers, 'h') },
    ].filter(({ rows }) => rows.length);
    if (!columns.length) return null;

    return (
        <Box
            sx={{
                display: 'grid',
                gridTemplateColumns:
                    'repeat(auto-fit, minmax(min(100%, 260px), 1fr))',
                columnGap: 5,
                rowGap: 2,
                borderTop: 1,
                borderColor: 'divider',
                px: planPadding,
                py: 2,
                fontVariantNumeric: 'tabular-nums',
            }}
        >
            {columns.map(({ name, rows }) => (
                <Box key={name}>
                    <Typography
                        component="h3"
                        sx={{ fontSize: 13, opacity: 0.8 }}
                    >
                        {name}
                    </Typography>
                    <Box
                        component="dl"
                        sx={{
                            'm': 0,
                            'mt': 1,
                            'display': 'grid',
                            'gridTemplateColumns': '1fr auto',
                            'gap': 1,
                            '& dd': { m: 0, textAlign: 'right' },
                        }}
                    >
                        {rows.map(({ range, rate }) => (
                            <Fragment key={range}>
                                <dt>{range}</dt>
                                <dd>{rate}</dd>
                            </Fragment>
                        ))}
                    </Box>
                </Box>
            ))}
        </Box>
    );
}

function usePlanRefresh(
    refreshAt: number | undefined,
    refresh: UseQueryExecute
) {
    const visible = usePageVisibility();
    useEffect(() => {
        if (!visible || refreshAt === undefined) return;

        // Trials can be longer than the browser's maximum timeout. Recheck
        // the clock on each wakeup and when returning to a background tab.
        let timer: number;
        function schedule(boundary: number) {
            const remaining = boundary - Date.now();
            if (remaining <= 0) {
                refresh({ requestPolicy: 'network-only' });
                return;
            }
            timer = window.setTimeout(
                () => schedule(boundary),
                Math.min(remaining, 2_147_483_647)
            );
        }
        schedule(refreshAt);
        return () => window.clearTimeout(timer);
    }, [refreshAt, refresh, visible]);
}

interface Props {
    tenant: string;
}

function PlanError({ retry }: { retry: () => void }) {
    return (
        <AlertBox severity="error" short>
            Unable to load your billing plan.{' '}
            <Button size="small" onClick={retry}>
                Retry
            </Button>
        </AlertBox>
    );
}

function usePlanQuery(tenant: string) {
    return useQuery({
        query: TENANT_BILLING_PLAN_QUERY,
        variables: { tenant },
    });
}

function PlanCard({ query }: { query: ReturnType<typeof usePlanQuery> }) {
    const [{ data, fetching, error }, retry] = query;
    const plan = data?.tenant?.billing.plan;
    const summary = plan && planSummary(plan);
    const refreshAt = summary?.refreshAt;
    usePlanRefresh(refreshAt, retry);

    // urql retains the previous response while the next one is in flight.
    const expired = refreshAt !== undefined && refreshAt <= Date.now();
    if (expired && fetching) {
        return (
            <CardWrapper disableMinWidth sx={{ px: planPadding }}>
                <Typography component="output">Updating your plan…</Typography>
            </CardWrapper>
        );
    }
    if (fetching && !plan) {
        return (
            <CardWrapper disableMinWidth sx={{ px: planPadding, rowGap: 0.25 }}>
                <Skeleton width={120} height={24} />
                <Skeleton width="60%" />
            </CardWrapper>
        );
    }
    if (error || !plan || !summary || expired) {
        return (
            <PlanError retry={() => retry({ requestPolicy: 'network-only' })} />
        );
    }

    const { name, badge, description, note, billing } = summary;
    return (
        <CardWrapper disableMinWidth sx={{ p: 0, rowGap: 0 }}>
            <Stack spacing={0.25} sx={{ px: planPadding, py: 2 }}>
                <Stack
                    direction="row"
                    sx={{
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: 1.25,
                    }}
                >
                    <Typography
                        component="h2"
                        sx={{ fontWeight: 600, fontSize: 16 }}
                    >
                        {name}
                    </Typography>
                    {badge ? (
                        <Chip size="small" variant="outlined" label={badge} />
                    ) : null}
                </Stack>
                {description ? (
                    <Typography sx={{ opacity: 0.85 }}>
                        {description}
                    </Typography>
                ) : null}
                {note ? (
                    <Typography sx={{ opacity: 0.85 }}>{note}</Typography>
                ) : null}
            </Stack>
            <PlanRates plan={plan} />
            {billing ? (
                <Box
                    component="dl"
                    sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'baseline',
                        flexWrap: 'wrap',
                        rowGap: 0.5,
                        columnGap: 2.5,
                        borderTop: 1,
                        borderColor: 'divider',
                        m: 0,
                        px: planPadding,
                        py: 1.5,
                    }}
                >
                    <Typography
                        component="dt"
                        sx={{ fontSize: 13, opacity: 0.8 }}
                    >
                        {billing.label}
                    </Typography>
                    <Typography component="dd" sx={{ fontWeight: 500 }}>
                        {billing.method}
                    </Typography>
                </Box>
            ) : null}
        </CardWrapper>
    );
}

export function ActivePlan({ tenant }: Props) {
    const query = usePlanQuery(tenant);
    const [{ data }, retry] = query;
    return (
        <section aria-label="Plan">
            <ErrorBoundary
                resetKeys={[data]}
                onReset={({ reason }) => {
                    if (reason === 'imperative-api') {
                        retry({ requestPolicy: 'network-only' });
                    }
                }}
                fallbackRender={({ resetErrorBoundary }) => (
                    <PlanError retry={resetErrorBoundary} />
                )}
                onError={(error, { componentStack }) => {
                    logRocketEvent(CustomEvents.ERROR_BOUNDARY_DISPLAYED, {
                        area: 'Billing plan',
                        message: error.message,
                        stack: error.stack,
                        componentStack,
                    });
                }}
            >
                <PlanCard query={query} />
            </ErrorBoundary>
        </section>
    );
}
