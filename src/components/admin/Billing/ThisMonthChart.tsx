import type { ReactNode } from 'react';

import {
    Box,
    lighten,
    Skeleton,
    Stack,
    Tooltip,
    useTheme,
} from '@mui/material';

import { diminishedTextColor } from 'src/context/Theme';
import { useMonthProjection } from 'src/hooks/billing/useMonthPreview';

const day = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
});
const formatDay = (date: string) => day.format(new Date(date));

// "|| 0" keeps amounts that round to zero from reading as −$0.
const wholeDollars = (cents: number) =>
    (Math.round(cents / 100) || 0)
        .toLocaleString('en-US', {
            style: 'currency',
            currency: 'USD',
            maximumFractionDigits: 0,
        })
        .replace('-', '−');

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
}

export function ThisMonthChart({ today, subtotal, color }: Props) {
    const theme = useTheme();
    const projection = useMonthProjection(today);

    // Flow adds an estimate for the rest of today to today's projection. The
    // invoice has what was actually charged.
    const days = projection.days?.map((item) =>
        item.date === today ? { ...item, subtotal, projected: false } : item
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
    const top = Math.max(...days.map((item) => item.subtotal)) * 1.08;
    if (top <= 0) return null;

    const [first, last] = [days[0], days[days.length - 1]];
    const projectedColor = theme.palette.action.disabledBackground;

    return (
        <Box sx={{ px: 3, pt: 2.5 }}>
            <Stack
                component="figure"
                aria-label={`Charges by day: ${wholeDollars(subtotal)} to date, about ${wholeDollars(last.subtotal)} projected by ${formatDay(last.date)}`}
                direction="row"
                sx={{ height: 120, m: 0, pt: 0.5 }}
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
                                    // Credits apply from the first day, so
                                    // early days can be negative.
                                    height: `${(Math.max(0, cents) / top) * 100}%`,
                                    borderRadius: '2px 2px 0 0',
                                    bgcolor: projected ? projectedColor : color,
                                }}
                            />
                        </Stack>
                    </Tooltip>
                ))}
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
