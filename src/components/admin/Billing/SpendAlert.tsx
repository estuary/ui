import type { Theme } from '@mui/material';
import type { useSpendAlert } from 'src/hooks/billing/useSpendAlert';

import { useState } from 'react';

import {
    Button,
    LinearProgress,
    Link,
    Skeleton,
    Stack,
    Typography,
} from '@mui/material';

import { Link as RouterLink } from 'react-router-dom';
import { useLeaf, withBranch } from 'react-semantic-tree';

import { authenticatedRoutes } from 'src/app/routes';
import { SpendAlertDialog } from 'src/components/admin/Billing/SpendAlertDialog';
import AlertBox from 'src/components/shared/AlertBox';
import CardWrapper from 'src/components/shared/CardWrapper';
import { StatusPill } from 'src/components/shared/StatusPill';
import { diminishedTextColor } from 'src/context/Theme';
import {
    useMonthPreview,
    useUtcToday,
} from 'src/hooks/billing/useMonthPreview';
import { GlobalSearchParams } from 'src/hooks/searchParams/useGlobalSearchParams';
import { formatDollars } from 'src/utils/billing-utils';
import { getPathWithParams } from 'src/utils/misc-utils';

const captionSx = {
    fontSize: 13,
    color: (theme: Theme) => diminishedTextColor[theme.palette.mode],
};

interface Props {
    tenant: string;
    spendAlert: ReturnType<typeof useSpendAlert>;
}

// The page remounts this section when the selected tenant changes.
function _SpendAlert({ tenant, spendAlert }: Props) {
    const { ref: semanticEditRef } = useLeaf('Edit Spend Alert');

    const { canRead, canEdit, error, hasRecipients, recipientsError } =
        spendAlert;
    const ready = canRead && !spendAlert.loading && !error;
    const amountCents = ready ? spendAlert.activeCents : null;
    const enabled = amountCents !== null;

    // Flow compares the same subtotal with the amount. While a new month loads,
    // urql still has the last month's.
    const { invoices, fetching } = useMonthPreview(useUtcToday());
    const preview = fetching ? undefined : invoices?.edges[0]?.node;
    // Nothing is billed when credits exceed the charges.
    const chargesCents = preview && Math.max(0, preview.subtotal);
    const reached =
        amountCents !== null &&
        chargesCents !== undefined &&
        chargesCents >= amountCents;

    const [editing, setEditing] = useState(false);

    const recipientsWarning =
        hasRecipients === false || recipientsError ? (
            <AlertBox short severity="warning">
                {recipientsError
                    ? `Couldn't check who gets ${tenant} spend alerts. See recipients in `
                    : `No one gets ${tenant} spend alerts yet, so this won't email anyone. Turn on Billing Threshold Exceeded for a recipient in `}
                <Link
                    component={RouterLink}
                    to={getPathWithParams(
                        authenticatedRoutes.admin.settings.fullPath,
                        { [GlobalSearchParams.PREFIX]: tenant }
                    )}
                >
                    Settings
                </Link>
                .
            </AlertBox>
        ) : null;

    let description = null;
    if (!canRead) {
        description = `You don't have permission to view alert settings for ${tenant}.`;
    } else if (amountCents !== null) {
        description = reached
            ? `This month's charges have reached ${formatDollars(amountCents)}.`
            : `Email when this month's charges reach ${formatDollars(amountCents)}.`;
    } else if (ready) {
        description =
            "Get an email when this month's charges reach an amount you choose.";
    }

    return (
        <section aria-label="Spend alert">
            <CardWrapper
                disableMinWidth
                sx={{ px: 3, gap: 1.5, fontVariantNumeric: 'tabular-nums' }}
            >
                <Stack
                    direction="row"
                    sx={{
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        columnGap: 3,
                        rowGap: 1.5,
                    }}
                >
                    <Stack spacing={0.25} sx={{ flex: '1 1 260px' }}>
                        <Stack
                            direction="row"
                            spacing={1.25}
                            sx={{ alignItems: 'center' }}
                        >
                            <Typography
                                component="h2"
                                sx={{ fontSize: 16, fontWeight: 600 }}
                            >
                                Spend alert
                            </Typography>
                            {ready ? (
                                <StatusPill
                                    variant={
                                        reached
                                            ? 'warning'
                                            : enabled
                                              ? 'enabled'
                                              : 'disabled'
                                    }
                                    label={
                                        reached
                                            ? 'Reached'
                                            : enabled
                                              ? 'Enabled'
                                              : 'Disabled'
                                    }
                                />
                            ) : null}
                        </Stack>

                        {description ? (
                            <Typography sx={captionSx}>
                                {description}
                            </Typography>
                        ) : error ? null : (
                            <Skeleton sx={{ maxWidth: 360 }} />
                        )}
                    </Stack>

                    {amountCents !== null && chargesCents !== undefined ? (
                        <Stack
                            direction="row"
                            spacing={1.5}
                            sx={{ alignItems: 'center', maxWidth: '100%' }}
                        >
                            <Typography
                                sx={{ ...captionSx, whiteSpace: 'nowrap' }}
                            >
                                {formatDollars(
                                    chargesCents,
                                    amountCents % 100 !== 0
                                )}{' '}
                                of {formatDollars(amountCents)}
                            </Typography>
                            <LinearProgress
                                aria-hidden
                                variant="determinate"
                                color={reached ? 'warning' : 'primary'}
                                value={Math.min(
                                    100,
                                    (chargesCents / amountCents) * 100
                                )}
                                sx={{
                                    'width': 140,
                                    'height': 6,
                                    'bgcolor': 'divider',
                                    '&, & > *': { borderRadius: '999px' },
                                }}
                            />
                        </Stack>
                    ) : null}

                    {!ready ? null : canEdit ? (
                        <Button
                            ref={semanticEditRef}
                            variant="outlined"
                            size="small"
                            onClick={() => setEditing(true)}
                        >
                            {enabled ? 'Edit' : 'Set Up'}
                        </Button>
                    ) : (
                        <Typography sx={captionSx}>Admins only</Typography>
                    )}
                </Stack>

                {error ? (
                    <AlertBox short severity="error">
                        There was an error loading your spend alert. Please try
                        again later.
                    </AlertBox>
                ) : null}

                {enabled ? recipientsWarning : null}
            </CardWrapper>

            {editing ? (
                <SpendAlertDialog
                    tenant={tenant}
                    spendAlert={spendAlert}
                    chargesCents={chargesCents}
                    recurringFeeCents={preview?.extra?.recurring_fee}
                    onClose={() => setEditing(false)}
                >
                    {recipientsWarning}
                </SpendAlertDialog>
            ) : null}
        </section>
    );
}

export const SpendAlert = withBranch('Spend Alert')(_SpendAlert);
