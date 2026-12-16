import type { Invoice, InvoiceLineItem } from 'src/api/gql/billing';

import { Fragment } from 'react';

import {
    alpha,
    Link,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableRow,
    Typography,
} from '@mui/material';

import { useLeaf, withBranch } from 'react-semantic-tree';

import { formatCents } from 'src/utils/billing-utils';

const units = new Intl.NumberFormat('en-US', { maximumFractionDigits: 4 });

// Flow sends labels like "Task usage (first 4464 hours at $0.14/hour)".
// Use tier widths only for display. All amounts come from the invoice.
const usageTier =
    /^(Data processing|Task usage) \((?:(first|next) (\d+) (?:GBs|hours) )?at -?\$\d+\.\d{2}\/(?:GB|hour)\)$/;

function displayLines(lines: InvoiceLineItem[]) {
    const widths = { GB: 0, h: 0 };
    return lines.map(({ description, subtotal, count, rate }) => {
        const tier = description?.match(usageTier);
        let label = description || (subtotal < 0 ? 'Credit' : 'Charge');
        let quantity;

        if (tier && count != null && rate != null) {
            const [, name, segment, width] = tier;
            const task = name === 'Task usage';
            const unit = task ? 'h' : 'GB';
            const noun = task ? 'task hours' : 'GB';
            label = name;
            if (segment) {
                widths[unit] += Number(width);
                label += `, ${segment} ${units.format(Number(width))} ${noun}`;
            } else if (widths[unit]) {
                label += `, over ${units.format(widths[unit])} ${noun}`;
            }
            quantity = `${units.format(count)} ${unit} × ${formatCents(rate)}/${unit}`;
        } else if (count != null && count !== 1 && rate != null) {
            quantity = `${units.format(count)} × ${formatCents(rate)}`;
        }
        return { label, quantity, subtotal };
    });
}

function LineItem({ line }: { line: ReturnType<typeof displayLines>[number] }) {
    const { label, quantity, subtotal } = line;
    return (
        <TableRow>
            <TableCell component="th" scope="row">
                <Stack
                    direction="row"
                    sx={{
                        'alignItems': 'baseline',
                        'justifyContent': 'space-between',
                        'columnGap': 2,
                        '@container (max-width: 500px)': {
                            flexDirection: 'column',
                        },
                    }}
                >
                    <span>{label}</span>
                    {quantity ? (
                        <Typography
                            component="span"
                            sx={{
                                fontSize: 'inherit',
                                flexShrink: 0,
                                opacity: 0.78,
                            }}
                        >
                            {quantity}
                        </Typography>
                    ) : null}
                </Stack>
            </TableCell>
            <TableCell
                align="right"
                sx={{ width: '16%', whiteSpace: 'nowrap' }}
            >
                {formatCents(subtotal)}
            </TableCell>
        </TableRow>
    );
}

function InvoiceLinks({ invoice, label }: { invoice: Invoice; label: string }) {
    const { hostedInvoiceUrl, invoicePdf, status } = invoice;
    const { ref: view } = useLeaf(
        status === 'open' ? 'Open Invoice Payment' : 'View Invoice'
    );
    const { ref: download } = useLeaf('Download Invoice');

    return (
        <Stack direction="row" sx={{ columnGap: 2, flexWrap: 'wrap' }}>
            {hostedInvoiceUrl ? (
                <Link
                    ref={view}
                    aria-label={`View invoice for ${label}`}
                    href={hostedInvoiceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    View invoice
                </Link>
            ) : null}
            {invoicePdf ? (
                <Link
                    ref={download}
                    aria-label={`Download PDF for ${label}`}
                    href={invoicePdf}
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    Download PDF
                </Link>
            ) : null}
        </Stack>
    );
}

function Details({ invoice, period }: { invoice: Invoice; period: string }) {
    const { amountDue, appliedBalance, extra, subtotal, tax } = invoice;
    const label = `${period} (${invoice.invoiceType.toLowerCase()})`;
    const lines = Array.isArray(invoice.lineItems)
        ? displayLines(invoice.lineItems)
        : [];
    const gb = extra?.processed_data_gb;
    const hours = extra?.task_usage_hours;
    const credits = lines.reduce(
        (sum, line) => sum + Math.min(line.subtotal, 0),
        0
    );
    const metadata = [
        period,
        typeof gb === 'number' ? `${units.format(gb)} GB` : null,
        typeof hours === 'number'
            ? `${units.format(hours)} task ${hours === 1 ? 'hour' : 'hours'}`
            : null,
        credits < 0 ? `${formatCents(credits)} credits` : null,
    ]
        .filter(Boolean)
        .join(' · ');

    // The row shows the amount due, so end with it whenever it isn't the subtotal.
    const totals: [string, number][] = [['Subtotal', subtotal]];
    if (tax) totals.push(['Tax', tax]);
    if (appliedBalance) totals.push(['Applied balance', appliedBalance]);
    if (amountDue != null && (totals.length > 1 || amountDue !== subtotal)) {
        totals.push(['Amount due', amountDue]);
    }

    return (
        <Stack
            sx={{
                'mx': 3,
                'mb': 2,
                'px': 2,
                'py': 0.5,
                'borderRadius': 3,
                'bgcolor': (theme) =>
                    theme.palette.mode === 'dark'
                        ? alpha(theme.palette.background.default, 0.5)
                        : 'background.paper',
                '@container (max-width: 500px)': { mx: 1.5, px: 1.5 },
            }}
        >
            {lines.length ? (
                <Table
                    size="small"
                    aria-label={`Invoice details for ${label}`}
                    sx={{
                        '& th, & td': {
                            fontSize: 13,
                            py: 1.25,
                            borderColor: 'divider',
                        },
                        '& th': { pl: 0, overflowWrap: 'anywhere' },
                        '& td': { pr: 0 },
                    }}
                >
                    <TableBody>
                        {lines.map((line, index) => (
                            <LineItem key={index} line={line} />
                        ))}
                    </TableBody>
                </Table>
            ) : (
                <Typography sx={{ py: 1, opacity: 0.78 }}>
                    No line items available.
                </Typography>
            )}
            <Stack
                direction="row"
                sx={{
                    alignItems: 'baseline',
                    py: 1,
                    gap: 2,
                    flexWrap: totals.length > 1 ? 'wrap' : undefined,
                }}
            >
                <Stack
                    direction="row"
                    sx={{
                        typography: 'caption',
                        columnGap: 2,
                        rowGap: 0.5,
                        flexWrap: 'wrap',
                    }}
                >
                    <span style={{ opacity: 0.78 }}>{metadata}</span>
                    {invoice.invoiceType !== 'PREVIEW' &&
                    (invoice.hostedInvoiceUrl || invoice.invoicePdf) ? (
                        <InvoiceLinks invoice={invoice} label={label} />
                    ) : null}
                </Stack>
                {totals.length > 1 ? (
                    <Typography
                        component="dl"
                        sx={{
                            'display': 'grid',
                            'gridTemplateColumns': 'auto auto',
                            'columnGap': 2,
                            'rowGap': 0.5,
                            'ml': 'auto',
                            'textAlign': 'right',
                            'whiteSpace': 'nowrap',
                            '& dd': { m: 0 },
                            '& :last-of-type': { fontWeight: 600 },
                        }}
                    >
                        {totals.map(([name, cents]) => (
                            <Fragment key={name}>
                                <dt>{name}</dt>
                                <dd>{formatCents(cents)}</dd>
                            </Fragment>
                        ))}
                    </Typography>
                ) : (
                    <Typography
                        sx={{ ml: 'auto', fontWeight: 600, textAlign: 'right' }}
                    >
                        Subtotal {formatCents(subtotal)}
                    </Typography>
                )}
            </Stack>
        </Stack>
    );
}

export const InvoiceDetails = withBranch('Invoice Details')(Details);
