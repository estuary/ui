import type { BillingPlan } from 'src/api/gql/billing';

import { Fragment } from 'react';

import { Box, Button, Chip, Skeleton, Stack, Typography } from '@mui/material';

import { useQuery } from 'urql';

import { TENANT_BILLING_PLAN_QUERY } from 'src/api/gql/billing';
import { planSummary, rateRows } from 'src/components/admin/Billing/plan';
import AlertBox from 'src/components/shared/AlertBox';
import CardWrapper from 'src/components/shared/CardWrapper';
import { UrqlConfigProvider } from 'src/context/URQL';

function PlanRates({ plan }: { plan: BillingPlan }) {
    if (plan.__typename === 'InternalPlan') return null;
    const phase = plan.__typename === 'SelfServePlan' ? plan.phase : null;
    if (phase === 'FREE') return null;

    const columns = [
        { name: 'Data processing', rows: rateRows(plan.dataTiers, 'GB') },
        { name: 'Task usage', rows: rateRows(plan.usageTiers, 'h') },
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
                px: 3,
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
                        {phase === 'TRIAL' ? ' (after your trial)' : ''}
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

interface Props {
    tenant: string;
}

function PlanCard({ tenant }: Props) {
    const [{ data, fetching, error }, retry] = useQuery({
        query: TENANT_BILLING_PLAN_QUERY,
        variables: { tenant },
    });
    const plan = data?.tenant?.billing.plan;
    if (fetching && !plan) {
        return (
            <CardWrapper disableMinWidth sx={{ px: 3, rowGap: 0.25 }}>
                <Skeleton width={120} height={24} />
                <Skeleton width="60%" />
            </CardWrapper>
        );
    }
    if (error || !plan) {
        return (
            <AlertBox severity="error" short>
                Unable to load your billing plan.{' '}
                <Button
                    size="small"
                    onClick={() => retry({ requestPolicy: 'network-only' })}
                >
                    Retry
                </Button>
            </AlertBox>
        );
    }

    const { name, badge, description } = planSummary(plan);
    const color = plan.__typename === 'SelfServePlan' ? 'info' : 'default';
    return (
        <CardWrapper disableMinWidth sx={{ p: 0, rowGap: 0 }}>
            <Stack spacing={0.25} sx={{ px: 3, py: 2 }}>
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
                        <Chip
                            size="small"
                            variant="outlined"
                            color={color}
                            label={badge}
                        />
                    ) : null}
                </Stack>
                <Typography sx={{ opacity: 0.85 }}>{description}</Typography>
            </Stack>
            <PlanRates plan={plan} />
        </CardWrapper>
    );
}

export function ActivePlan({ tenant }: Props) {
    // A failed Stripe field can null the whole tenant in graphcache. Scope
    // this read to the selected tenant so neither result erases the other.
    return (
        <section aria-label="Plan">
            <UrqlConfigProvider>
                <PlanCard tenant={tenant} />
            </UrqlConfigProvider>
        </section>
    );
}
