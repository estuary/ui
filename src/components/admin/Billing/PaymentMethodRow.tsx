import type { BillingPaymentMethodFieldsFragment } from 'src/gql-types/graphql';

import { useId } from 'react';

import { Button, Stack, Typography } from '@mui/material';

import { useLeaf } from 'react-semantic-tree';

import AmexLogo from 'src/images/payment-methods/amex.png';
import DiscoverLogo from 'src/images/payment-methods/discover.png';
import MastercardLogo from 'src/images/payment-methods/mastercard.png';
import VisaLogo from 'src/images/payment-methods/visa.png';

const cardLogos: Record<string, string> = {
    amex: AmexLogo,
    discover: DiscoverLogo,
    visa: VisaLogo,
    mastercard: MastercardLogo,
};

type Method = BillingPaymentMethodFieldsFragment;

export function PaymentMethodDetails({ method }: { method: Method }) {
    const { type, card, usBankAccount } = method;
    const brand = card?.brand;
    const logo = brand && cardLogos[brand];
    const last4 = card?.last4 ?? usBankAccount?.last4;

    return (
        <Stack
            direction="row"
            sx={{
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 1.25,
                rowGap: 0.25,
            }}
        >
            {logo ? (
                <img height={21} src={logo} alt={brand} />
            ) : (
                <Typography sx={{ overflowWrap: 'anywhere' }}>
                    {brand ??
                        usBankAccount?.bankName ??
                        type.replaceAll('_', ' ')}
                </Typography>
            )}
            {last4 ? <Typography>•••• {last4}</Typography> : null}
            {card ? (
                <Typography sx={{ opacity: 0.8 }}>
                    Expires {String(card.expMonth).padStart(2, '0')}/
                    {String(card.expYear).slice(-2)}
                </Typography>
            ) : null}
        </Stack>
    );
}

interface Props {
    method: Method;
    primary: boolean;
    canEdit: boolean;
    busy: boolean;
    pendingAction?: 'delete' | 'primary';
    onDelete(): void;
    onPrimary(): void;
}

export function PaymentMethodRow({
    method,
    primary,
    canEdit,
    busy,
    pendingAction,
    onDelete,
    onPrimary,
}: Props) {
    const label = useId();
    const { ref: semanticDeletePaymentMethodRef } = useLeaf(
        'Delete Payment Method'
    );
    const { ref: semanticMakePrimaryRef } = useLeaf('Make Primary');

    return (
        <Stack
            component="li"
            direction="row"
            sx={{
                px: { xs: 2, sm: 3 },
                py: 2,
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 1,
            }}
        >
            <Stack id={label} sx={{ minWidth: 0 }}>
                <PaymentMethodDetails method={method} />
                <Typography
                    sx={{
                        fontSize: 13,
                        opacity: 0.8,
                        overflowWrap: 'anywhere',
                    }}
                >
                    {method.billingDetails.name}
                </Typography>
            </Stack>
            <Stack
                direction="row"
                sx={{ alignItems: 'center', flexWrap: 'wrap', gap: 1 }}
            >
                {primary ? (
                    <Typography sx={{ opacity: 0.8 }}>Primary</Typography>
                ) : canEdit ? (
                    <Button
                        ref={semanticMakePrimaryRef}
                        aria-describedby={label}
                        variant="text"
                        onClick={onPrimary}
                        disabled={busy}
                        loading={pendingAction === 'primary'}
                    >
                        Make Primary
                    </Button>
                ) : null}
                {canEdit ? (
                    <Button
                        ref={semanticDeletePaymentMethodRef}
                        aria-describedby={label}
                        color="error"
                        variant="text"
                        onClick={onDelete}
                        disabled={busy}
                        loading={pendingAction === 'delete'}
                    >
                        Delete
                    </Button>
                ) : null}
            </Stack>
        </Stack>
    );
}
