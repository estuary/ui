import type { ReactNode } from 'react';

import {
    alpha,
    Box,
    darken,
    lighten,
    Skeleton,
    Stack,
    Tooltip,
    useTheme,
} from '@mui/material';

import { diminishedTextColor, warningMain } from 'src/context/Theme';
import { useMonthProjection } from 'src/hooks/billing/useMonthPreview';
import { formatDollars } from 'src/utils/billing-utils';

const day = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
});
const formatDay = (date: string) => day.format(new Date(date));

const wholeDollars = (cents: number) =>
    (cents / 100).toLocaleString('en-US', {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: 0,
    });

export function Swatch({ color }: { color: string }) {
    return (
        <Box
            component="span"
            sx={{
                flexShrink: 0,
                width: 8,
                height: 8,
                borderRadius: 0.5,
                bgcolor: color,
            }}
        />
    );
}

function LegendItem({
    color,
    children,
}: {
    color: string;
    children: ReactNode;
}) {
    return (
        <Stack direction="row" spacing={0.625} sx={{ alignItems: 'center' }}>
            <Swatch color={color} />
            <span>{children}</span>
        </Stack>
    );
}

interface Props {
    today: string;
    // The month's charges so far.
    subtotal: number;
    color: string;
    // Null unless a spend alert is on.
    alertCents: number | null;
}

// The alert line grows the scale only until the tallest bar fills a third of
// the chart. The label alone then marks an amount further above.
const MAX_ALERT_SCALE = 3;

function AlertLine({
    cents,
    bottom,
}: {
    cents: number;
    // Undefined when the amount is off the scale.
    bottom: string | undefined;
}) {
    const { palette } = useTheme();
    const dark = palette.mode === 'dark';
    // The warning color is too light for small text on white.
    const color = dark ? warningMain : darken(palette.warning.main, 0.25);
    const halo = palette.background[dark ? 'default' : 'paper'];

    return (
        <Box
            aria-hidden
            sx={{
                position: 'absolute',
                left: 0,
                right: 0,
                bottom: bottom ?? '100%',
                borderBottom: bottom ? `1px dashed ${alpha(color, 0.75)}` : 0,
                color,
                fontSize: 11,
                lineHeight: '16px',
                pr: 0.25,
                textAlign: 'right',
                // Keeps the label readable where it crosses bars.
                textShadow: Array(6).fill(`0 0 2px ${halo}`).join(),
                pointerEvents: 'none',
            }}
        >
            Alert {formatDollars(cents)}
            {bottom ? null : ' ↑'}
        </Box>
    );
}

export function ThisMonthChart({ today, subtotal, color, alertCents }: Props) {
    const theme = useTheme();
    const projection = useMonthProjection(today);

    // Flow adds an estimate for the rest of today to today's projection. The
    // invoice has what was actually charged. Credits apply from the first day,
    // so they can exceed the charges of early days.
    const days = projection.days?.map((item) =>
        item.date === today
            ? { ...item, subtotal, projected: false }
            : { ...item, subtotal: Math.max(0, item.subtotal) }
    );

    if (!days) {
        return projection.fetching && subtotal > 0 ? (
            <Skeleton
                variant="rounded"
                height={120}
                sx={{ mx: 3, mt: 2.5, mb: 2.75 }}
            />
        ) : null;
    }
    // Trial and free tier credits cancel every day's charges.
    const tallest = Math.max(...days.map((item) => item.subtotal));
    if (tallest <= 0) return null;
    const alertFits =
        alertCents !== null && alertCents <= tallest * MAX_ALERT_SCALE;
    const top = Math.max(tallest, alertFits ? alertCents : 0) * 1.08;

    const [first, last] = [days[0], days[days.length - 1]];
    const projectedColor = theme.palette.action.disabledBackground;

    return (
        <Box sx={{ px: 3, pt: 2.5 }}>
            <Stack
                component="figure"
                aria-label={`Charges by day: ${wholeDollars(subtotal)} to date, about ${wholeDollars(last.subtotal)} projected by ${formatDay(last.date)}${alertCents === null ? '' : `, alert at ${formatDollars(alertCents)}`}`}
                direction="row"
                sx={{ height: 116, m: 0, mt: 0.5, position: 'relative' }}
            >
                {days.map(({ date, subtotal: cents, projected }) => (
                    <Tooltip
                        key={date}
                        placement="top"
                        title={
                            projected
                                ? `${formatDay(date)} · about ${wholeDollars(cents)} projected`
                                : `${formatDay(date)} · ${wholeDollars(cents)} to date`
                        }
                    >
                        <Stack
                            sx={{
                                'flex': 1,
                                'alignItems': 'center',
                                'justifyContent': 'flex-end',
                                '&:hover': { bgcolor: 'action.hover' },
                                '&:hover > div': {
                                    bgcolor: projected
                                        ? 'action.disabled'
                                        : lighten(color, 0.4),
                                },
                            }}
                        >
                            <Box
                                sx={{
                                    width: '86%',
                                    minHeight: 2,
                                    height: `${(cents / top) * 100}%`,
                                    borderRadius: '2px 2px 0 0',
                                    bgcolor: projected ? projectedColor : color,
                                }}
                            />
                        </Stack>
                    </Tooltip>
                ))}
                {alertCents === null ? null : (
                    <AlertLine
                        cents={alertCents}
                        bottom={
                            alertFits
                                ? `${(alertCents / top) * 100}%`
                                : undefined
                        }
                    />
                )}
            </Stack>
            <Stack
                direction="row"
                sx={{
                    pt: 0.75,
                    fontSize: 11,
                    justifyContent: 'space-between',
                    color: diminishedTextColor[theme.palette.mode],
                }}
            >
                <span>{formatDay(first.date)}</span>
                <Stack direction="row" spacing={1.75}>
                    <LegendItem color={color}>To date</LegendItem>
                    <LegendItem color={projectedColor}>Projected</LegendItem>
                </Stack>
                <span>{formatDay(last.date)}</span>
            </Stack>
        </Box>
    );
}
