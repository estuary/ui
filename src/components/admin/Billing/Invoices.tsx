import type { Invoice } from 'src/api/gql/billing';

import { useId, useState } from 'react';

import {
    Box,
    ButtonBase,
    capitalize,
    Chip,
    Skeleton,
    Stack,
    TablePagination,
    Typography,
} from '@mui/material';

import { NavArrowRight } from 'iconoir-react';
import { useLeaf, withBranch } from 'react-semantic-tree';

import { BILLING_HISTORY_PAGE_SIZE } from 'src/api/gql/billing';
import CardWrapper from 'src/components/shared/CardWrapper';
import { InvoiceDetails } from 'src/components/tables/BillLineItems';
import { useBillingInvoices } from 'src/hooks/billing/useBillingInvoices';
import {
    formatCents,
    invoiceId,
    stripTimeFromDate,
} from 'src/utils/billing-utils';

const month = new Intl.DateTimeFormat('en-US', {
    month: 'long',
    year: 'numeric',
});
const days = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
});
const dates = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' });

interface SummaryProps {
    invoice: Invoice;
    title: string;
    expanded: boolean;
    subtitle?: string;
    detailsId: string;
    onToggle: () => void;
}

const InvoiceSummary = withBranch('Billing History')(function InvoiceSummary({
    invoice: { dateStart, dateEnd, invoiceType, status, amountDue, subtotal },
    title,
    expanded,
    subtitle,
    detailsId,
    onToggle,
}: SummaryProps) {
    const { ref } = useLeaf(
        'Select Invoice',
        { dateStart, dateEnd, invoiceType },
        { click: !expanded }
    );
    const preview = invoiceType === 'PREVIEW';
    const badge = preview ? 'In progress' : status && capitalize(status);
    const color = preview ? 'info' : status === 'paid' ? 'success' : 'default';

    return (
        <ButtonBase
            ref={ref}
            aria-expanded={expanded}
            aria-controls={detailsId}
            onClick={onToggle}
            sx={{
                'width': '100%',
                'font': 'inherit',
                'gap': 2,
                'px': 3,
                'py': 1,
                'minHeight': 48,
                'textAlign': 'left',
                '&:hover': { bgcolor: expanded ? undefined : 'action.hover' },
                '&.Mui-focusVisible': {
                    outline: '2px solid',
                    outlineColor: 'primary.main',
                    outlineOffset: -2,
                },
                '@container (max-width: 500px)': { px: 1.5, gap: 1 },
            }}
        >
            <NavArrowRight
                aria-hidden
                width={16}
                height={16}
                style={{
                    flexShrink: 0,
                    opacity: 0.6,
                    transform: expanded ? 'rotate(90deg)' : undefined,
                }}
            />
            <Stack component="span" sx={{ flex: 1 }}>
                {title}
                {subtitle ? (
                    <Typography
                        component="span"
                        variant="caption"
                        sx={{ opacity: 0.78 }}
                    >
                        {subtitle}
                    </Typography>
                ) : null}
            </Stack>
            <Stack
                component="span"
                direction="row"
                sx={{
                    'alignItems': 'center',
                    'gap': 2,
                    '@container (max-width: 500px)': {
                        flexDirection: 'column',
                        alignItems: 'flex-end',
                        gap: 0.5,
                    },
                }}
            >
                {/* Nothing is billed when credits exceed the charges. */}
                <span>{formatCents(amountDue ?? Math.max(0, subtotal))}</span>
                <Box
                    component="span"
                    sx={{
                        'minWidth': 100,
                        'textAlign': 'right',
                        '@container (max-width: 500px)': { minWidth: 0 },
                    }}
                >
                    {badge ? (
                        <Chip
                            component="span"
                            size="small"
                            variant="outlined"
                            color={color}
                            label={badge}
                        />
                    ) : null}
                </Box>
            </Stack>
        </ButtonBase>
    );
});

function InvoiceRow({ invoice }: { invoice: Invoice }) {
    const [expanded, setExpanded] = useState(false);
    const detailsId = useId();
    const { dateStart, dateEnd, invoiceType } = invoice;
    // Current previews can have a month-end date even before the month ends.
    const today = new Date().toISOString().slice(0, 10);
    const start = stripTimeFromDate(dateStart);
    const end = stripTimeFromDate(
        invoiceType === 'PREVIEW' && dateStart <= today && today < dateEnd
            ? today
            : dateEnd
    );
    const title =
        (invoiceType === 'MANUAL' ? 'Manual · ' : '') + month.format(start);

    return (
        <Box
            sx={{
                borderTop: 1,
                borderColor: 'divider',
                bgcolor: expanded ? 'action.hover' : undefined,
            }}
        >
            <InvoiceSummary
                invoice={invoice}
                title={title}
                subtitle={
                    invoiceType === 'FINAL'
                        ? undefined
                        : days.formatRange(start, end)
                }
                expanded={expanded}
                detailsId={detailsId}
                onToggle={() => setExpanded(!expanded)}
            />
            <div id={detailsId}>
                {expanded ? (
                    <InvoiceDetails
                        invoice={invoice}
                        period={dates.formatRange(start, end)}
                    />
                ) : null}
            </div>
        </Box>
    );
}

export function Invoices() {
    const { invoices, page, hasNextPage, onPageChange, isLoading } =
        useBillingInvoices({
            pageSize: BILLING_HISTORY_PAGE_SIZE,
            withStripe: true,
        });

    return (
        <CardWrapper
            disableMinWidth
            sx={{
                p: 0,
                gap: 0,
                fontVariantNumeric: 'tabular-nums',
                containerType: 'inline-size',
            }}
        >
            <Typography
                component="h2"
                sx={{ px: 3, py: 2, fontSize: 16, fontWeight: 600 }}
            >
                Invoices
            </Typography>
            {isLoading ? (
                <Box
                    component="output"
                    aria-label="Loading invoices"
                    sx={{ px: 3 }}
                >
                    {Array.from(
                        { length: BILLING_HISTORY_PAGE_SIZE },
                        (_, index) => (
                            <Skeleton key={index} height={48} />
                        )
                    )}
                </Box>
            ) : invoices.length ? (
                invoices.map((invoice) => (
                    <InvoiceRow key={invoiceId(invoice)} invoice={invoice} />
                ))
            ) : (
                <Typography sx={{ px: 3, pb: 2, opacity: 0.78 }}>
                    No invoices yet.
                </Typography>
            )}
            {page > 0 || hasNextPage ? (
                <TablePagination
                    component="div"
                    count={
                        hasNextPage || isLoading
                            ? -1
                            : page * BILLING_HISTORY_PAGE_SIZE + invoices.length
                    }
                    page={page}
                    rowsPerPage={BILLING_HISTORY_PAGE_SIZE}
                    rowsPerPageOptions={[]}
                    labelDisplayedRows={({ from, to, count }) =>
                        count === -1
                            ? `${from}–${to}`
                            : `${from}–${to} of ${count}`
                    }
                    onPageChange={onPageChange}
                    disabled={isLoading}
                    sx={{
                        'borderTop': 1,
                        'borderColor': 'divider',
                        '& .MuiTablePagination-spacer': { display: 'none' },
                        '& .MuiTablePagination-displayedRows': {
                            mr: 'auto',
                            opacity: 0.78,
                        },
                    }}
                />
            ) : null}
        </CardWrapper>
    );
}
