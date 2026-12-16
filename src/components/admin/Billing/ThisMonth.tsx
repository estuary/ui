import type { ReactNode } from 'react';
import type {
    BillingPlan,
    Invoice,
    InvoiceLineItem,
} from 'src/api/gql/billing';
import type { UsageMeter } from 'src/components/admin/Billing/priceSteps';

import { useState } from 'react';

import {
    alpha,
    Box,
    ButtonBase,
    Skeleton,
    Stack,
    Tooltip,
    Typography,
    useTheme,
} from '@mui/material';

import { NavArrowRight } from 'iconoir-react';
import { ErrorBoundary } from 'react-error-boundary';
import { useLeaf } from 'react-semantic-tree';

import {
    formatNumber,
    formatUsage,
    usageMeter,
} from 'src/components/admin/Billing/priceSteps';
import {
    Swatch,
    ThisMonthChart,
} from 'src/components/admin/Billing/ThisMonthChart';
import AlertBox from 'src/components/shared/AlertBox';
import CardWrapper from 'src/components/shared/CardWrapper';
import { usageTier } from 'src/components/tables/BillLineItems';
import { diminishedTextColor, logoColors } from 'src/context/Theme';
import {
    useMonthPreview,
    useUtcToday,
} from 'src/hooks/billing/useMonthPreview';
import { formatCents } from 'src/utils/billing-utils';

const monthName = new Intl.DateTimeFormat('en-US', {
    month: 'long',
    timeZone: 'UTC',
});
const days = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
});

const formatAmount = (cents: number) => formatCents(cents).replace('-', '−');

// Flow starts a trial past 10 GB a month, or past the hours of two tasks
// running around the clock.
const FREE_TIER = { gb: 10, hours: 2 * 24 * 31 };

// Flow writes the usage, recurring and free credit descriptions. Adjustments
// carry free text or no description.
function rowLabel({ description, subtotal }: InvoiceLineItem) {
    const usage = description?.match(usageTier)?.[1];
    if (usage) return usage;
    if (description === 'Recurring service charge') return 'Recurring fee';
    if (description?.startsWith('Free tier credit')) return 'Free tier';
    if (description?.startsWith('Free trial credit')) return 'Free trial';
    return subtotal < 0 ? 'Billing credits' : 'Other charges';
}

const sumCents = (items: InvoiceLineItem[]) =>
    items.reduce((sum, { subtotal }) => sum + subtotal, 0);

function useUsageColors() {
    const { palette } = useTheme();
    return {
        data:
            palette.mode === 'dark'
                ? palette.secondary.main
                : palette.primary.main,
        hours: logoColors.teal,
    };
}

const rowSx = {
    'display': 'flex',
    'alignItems': 'baseline',
    'justifyContent': 'space-between',
    'columnGap': 2,
    // Otherwise an amount can wrap after its minus sign.
    '& > :last-child': { whiteSpace: 'nowrap' },
};

interface MeterProps extends UsageMeter {
    label: string;
    color: string;
    amount: string;
    percent?: number;
}

function Meter({
    label,
    color,
    amount,
    percent,
    steps,
    quantity,
    next,
}: MeterProps) {
    const { palette } = useTheme();
    const muted = diminishedTextColor[palette.mode];
    const empty = palette.action.disabledBackground;

    return (
        <Stack
            component="li"
            spacing={1}
            sx={{ mx: 3, py: 1.75, borderTop: 1, borderColor: 'divider' }}
        >
            <Box sx={{ ...rowSx, fontWeight: 500 }}>
                <Stack
                    direction="row"
                    spacing={1}
                    sx={{ alignItems: 'center' }}
                >
                    <Swatch color={color} />
                    <span>{label}</span>
                </Stack>
                <span>{amount}</span>
            </Box>
            {percent === undefined ? null : (
                <Box
                    sx={{
                        height: 4,
                        borderRadius: 999,
                        overflow: 'hidden',
                        bgcolor: empty,
                    }}
                >
                    <Box
                        sx={{
                            width: `${Math.min(100, percent)}%`,
                            height: '100%',
                            borderRadius: 999,
                            bgcolor: color,
                        }}
                    />
                </Box>
            )}
            {steps ? (
                <Box sx={{ display: 'flex', gap: '3px', pt: 0.5 }}>
                    {steps.map((step) => (
                        <Tooltip
                            key={step.tooltip}
                            title={step.tooltip}
                            placement="top"
                            describeChild
                        >
                            <Stack
                                spacing={0.625}
                                sx={{ flex: 1, minWidth: 0 }}
                            >
                                <Stack
                                    sx={{
                                        height: 30,
                                        justifyContent: 'flex-end',
                                    }}
                                >
                                    <Box
                                        sx={{
                                            height: `${step.heightPercent}%`,
                                            borderRadius: '3px 3px 0 0',
                                            background: step.fillPercent
                                                ? `linear-gradient(90deg, ${color} ${step.fillPercent}%, ${alpha(color, 0.28)} ${step.fillPercent}%)`
                                                : empty,
                                        }}
                                    />
                                </Stack>
                                <Typography
                                    component="span"
                                    noWrap
                                    aria-current={step.current || undefined}
                                    sx={{
                                        fontSize: 11,
                                        fontWeight: step.current ? 500 : 400,
                                        color: step.current
                                            ? 'text.primary'
                                            : muted,
                                    }}
                                >
                                    {step.label}
                                </Typography>
                            </Stack>
                        </Tooltip>
                    ))}
                </Box>
            ) : null}
            <Box sx={{ ...rowSx, fontSize: 12, color: muted }}>
                <span>{quantity}</span>
                <span>{next}</span>
            </Box>
        </Stack>
    );
}

interface AdjustmentProps {
    label: string;
    amount: string;
    children: ReactNode;
}

function Adjustment({ label, amount, children }: AdjustmentProps) {
    const [open, setOpen] = useState(false);
    const { ref } = useLeaf('Show Charge Details', { label }, { click: !open });

    return (
        <Box
            component="li"
            sx={{
                'pb': open ? 2 : 0,
                'bgcolor': open ? 'action.hover' : undefined,
                '&::before': {
                    content: '""',
                    display: 'block',
                    mx: 3,
                    borderTop: 1,
                    borderColor: 'divider',
                },
            }}
        >
            <ButtonBase
                ref={ref}
                aria-expanded={open}
                onClick={() => setOpen(!open)}
                sx={{
                    'width': '100%',
                    'gap': 2,
                    'px': 3,
                    'py': 1.5,
                    'font': 'inherit',
                    'fontWeight': 500,
                    'textAlign': 'left',
                    '&:hover': { bgcolor: open ? undefined : 'action.hover' },
                    '&.Mui-focusVisible': {
                        outline: '2px solid',
                        outlineColor: 'primary.main',
                        outlineOffset: -2,
                    },
                }}
            >
                <NavArrowRight
                    aria-hidden
                    width={16}
                    height={16}
                    style={{
                        flexShrink: 0,
                        opacity: 0.6,
                        transform: open ? 'rotate(90deg)' : undefined,
                    }}
                />
                <span>{label}</span>
                <span style={{ marginLeft: 'auto', whiteSpace: 'nowrap' }}>
                    {amount}
                </span>
            </ButtonBase>
            {open ? (
                <Box
                    sx={{
                        'mx': 3,
                        'mt': 0.5,
                        'px': 2,
                        'py': 0.75,
                        'borderRadius': 3,
                        'fontSize': 13,
                        'bgcolor': ({ palette }) =>
                            palette.mode === 'dark'
                                ? alpha(palette.background.default, 0.4)
                                : 'background.paper',
                        '& > *': { py: 1.25 },
                        '& > * + *': { borderTop: 1, borderColor: 'divider' },
                    }}
                >
                    {children}
                </Box>
            ) : null}
        </Box>
    );
}

function trialDetail(plan: BillingPlan | undefined) {
    const trial = plan?.__typename === 'SelfServePlan' ? plan : undefined;
    const verb = trial?.phase === 'PAID' ? 'covered' : 'covers';
    const until = trial?.trial
        ? ` until ${days.format(new Date(trial.trial.end))}`
        : '';
    return `Your trial ${verb} all usage${until}.`;
}

interface ChargesProps {
    invoice: Invoice;
    plan: BillingPlan | undefined;
    today: string;
    alertCents: number | null;
}

function Charges({ invoice, plan, today, alertCents }: ChargesProps) {
    const colors = useUsageColors();
    const lineItems: InvoiceLineItem[] = invoice.lineItems;
    const row = (label: string) =>
        lineItems.filter((item) => rowLabel(item) === label);
    const gb: number = invoice.extra?.processed_data_gb ?? 0;
    const taskHours: number = invoice.extra?.task_usage_hours ?? 0;

    const internal = plan?.__typename === 'InternalPlan';
    const free = plan?.__typename === 'SelfServePlan' && plan.phase === 'FREE';
    const tiers =
        plan && plan.__typename !== 'InternalPlan'
            ? plan
            : { dataTiers: [], usageTiers: [] };
    const limited = (
        used: number,
        limit: number,
        unit: string,
        digits = 0
    ) => ({
        percent: (used / limit) * 100,
        quantity: `${formatNumber(used, digits)} of ${formatNumber(limit)} ${unit}`,
        next: 'Free tier limit',
    });

    let dataMeter: Partial<MeterProps> & UsageMeter = usageMeter(
        tiers.dataTiers,
        gb,
        'GB'
    );
    let taskMeter: Partial<MeterProps> & UsageMeter = usageMeter(
        tiers.usageTiers,
        taskHours,
        'h'
    );
    if (free) {
        dataMeter = limited(gb, FREE_TIER.gb, 'GB', 1);
        taskMeter = limited(taskHours, FREE_TIER.hours, 'h');
    } else if (internal) {
        dataMeter = { quantity: 'Not billed', amount: formatUsage(gb, 'GB') };
        taskMeter = {
            quantity: 'Not billed',
            amount: formatUsage(taskHours, 'h'),
        };
    }

    const recurring = sumCents(row('Recurring fee'));
    // Flow bills nothing for a month whose credits exceed its charges, and the
    // rest of those credits doesn't carry over.
    const total = Math.max(0, invoice.subtotal);
    const adjustments = [
        {
            label: 'Free tier',
            detail: 'The free tier covers up to 10 GB a month, with daily and monthly limits on task hours.',
        },
        { label: 'Free trial', detail: trialDetail(plan) },
        { label: 'Billing credits' },
        { label: 'Other charges' },
    ].filter(({ label }) => sumCents(row(label)) !== 0);

    return (
        <>
            <Typography
                sx={{
                    px: 3,
                    fontSize: 34,
                    fontWeight: 600,
                    lineHeight: 1.15,
                    letterSpacing: '-0.02em',
                }}
            >
                {internal ? formatUsage(gb, 'GB') : formatAmount(total)}
            </Typography>
            {/* The projection is in dollars, which internal tenants aren't billed. */}
            {internal ? null : (
                <ThisMonthChart
                    today={today}
                    subtotal={total}
                    color={colors.data}
                    alertCents={alertCents}
                />
            )}
            <Box
                component="ul"
                aria-label="This month's charges"
                sx={{ m: 0, p: 0, pt: 1.5, listStyle: 'none' }}
            >
                <Meter
                    label="Data processing"
                    color={colors.data}
                    amount={formatAmount(sumCents(row('Data processing')))}
                    {...dataMeter}
                />
                <Meter
                    label="Task usage"
                    color={colors.hours}
                    amount={formatAmount(sumCents(row('Task usage')))}
                    {...taskMeter}
                />
                {recurring && !internal ? (
                    <Box
                        component="li"
                        sx={{
                            ...rowSx,
                            mx: 3,
                            // In line with the labels after a chevron.
                            pl: 4,
                            py: 1.5,
                            borderTop: 1,
                            borderColor: 'divider',
                            fontWeight: 500,
                        }}
                    >
                        <span>Recurring fee</span>
                        <span>{formatAmount(recurring)}</span>
                    </Box>
                ) : null}
                {(internal ? [] : adjustments).map(({ label, detail }) => (
                    <Adjustment
                        key={label}
                        label={label}
                        amount={formatAmount(sumCents(row(label)))}
                    >
                        {detail ? (
                            <div>{detail}</div>
                        ) : (
                            row(label).map(({ description, subtotal }, i) => (
                                <Box key={i} sx={rowSx}>
                                    <span>
                                        {description ||
                                            (subtotal < 0
                                                ? 'Credit'
                                                : 'Charge')}
                                    </span>
                                    <span>{formatAmount(subtotal)}</span>
                                </Box>
                            ))
                        )}
                    </Adjustment>
                ))}
            </Box>
        </>
    );
}

interface Props {
    // Undefined while loading or after a failed read, which the Plan card
    // reports. The charges then show without price tiers.
    plan: BillingPlan | undefined;
    planLoading: boolean;
    // Null unless a spend alert is on.
    alertCents: number | null;
}

function MonthCard({
    plan,
    planLoading,
    alertCents,
    today,
}: Props & { today: string }) {
    const { invoices, fetching, error } = useMonthPreview(today);
    const now = new Date(today);

    const loadError = (
        <Box sx={{ px: 3, pt: 1, pb: 2 }}>
            <AlertBox short severity="error">
                There was an error loading this month&apos;s charges. Please try
                again later.
            </AlertBox>
        </Box>
    );
    let content;
    if (error || (!invoices && !fetching)) {
        content = loadError;
    } else if (!invoices || planLoading) {
        content = (
            <Box
                component="output"
                aria-label="Loading this month's charges"
                sx={{ px: 3, pb: 2 }}
            >
                <Skeleton width={140} height={40} />
                <Skeleton variant="rounded" height={120} sx={{ my: 2 }} />
                <Skeleton height={40} />
                <Skeleton height={40} />
            </Box>
        );
    } else if (invoices.edges.length) {
        content = (
            <ErrorBoundary fallback={loadError} resetKeys={[plan, invoices]}>
                <Charges
                    invoice={invoices.edges[0].node}
                    plan={plan}
                    today={today}
                    alertCents={alertCents}
                />
            </ErrorBoundary>
        );
    } else {
        content = (
            <Typography sx={{ px: 3, pb: 2, opacity: 0.78 }}>
                This month&apos;s charges aren&apos;t available yet.
            </Typography>
        );
    }

    return (
        <CardWrapper
            disableMinWidth
            sx={{
                p: 0,
                gap: 0,
                overflow: 'hidden',
                fontVariantNumeric: 'tabular-nums',
            }}
        >
            <Box
                sx={{
                    ...rowSx,
                    px: 3,
                    pt: 2,
                    pb: 0.5,
                    rowGap: 0.5,
                    flexWrap: 'wrap',
                }}
            >
                <Typography
                    component="h2"
                    sx={{ fontSize: 16, fontWeight: 600 }}
                >
                    {plan?.__typename === 'InternalPlan'
                        ? 'Data processed in'
                        : 'Charges for'}{' '}
                    {monthName.format(now)}
                </Typography>
                <Typography
                    sx={{
                        fontSize: 13,
                        color: ({ palette }) =>
                            diminishedTextColor[palette.mode],
                    }}
                >
                    {days.formatRange(new Date(`${today.slice(0, 7)}-01`), now)}
                </Typography>
            </Box>
            {content}
        </CardWrapper>
    );
}

export function ThisMonth(props: Props) {
    const today = useUtcToday();

    return (
        <section aria-label="This month">
            {/* urql keeps the last result when variables change. Remount daily so a new month never shows the old one's charges. */}
            <MonthCard key={today} today={today} {...props} />
        </section>
    );
}
