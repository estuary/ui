import type { FormEvent } from 'react';

import { useId, useRef, useState } from 'react';

import {
    Box,
    Button,
    Divider,
    Stack,
    TextField,
    Typography,
} from '@mui/material';

import { useLeaf } from 'react-semantic-tree';
import { useMutation } from 'urql';

import { REDEEM_COUPON } from 'src/api/gql/billing';
import { PaymentSummaryRow } from 'src/components/admin/Billing/PaymentSummaryRow';
import { formatCents } from 'src/utils/billing-utils';

// The API's one message for unknown, used, expired and ineligible codes.
const INVALID_CODE = "This code isn't valid or has already been used.";

interface RedeemFormProps {
    tenant: string;
    onClose: () => void;
}

function RedeemForm({ tenant, onClose }: RedeemFormProps) {
    const field = useRef<HTMLInputElement>(null);
    const [code, setCode] = useState('');
    const [error, setError] = useState<string>();
    const [{ fetching }, redeem] = useMutation(REDEEM_COUPON);

    const fail = (message: string) => {
        setError(message);
        field.current?.focus();
    };

    const submit = async (event: FormEvent) => {
        event.preventDefault();
        if (fetching) return;

        const couponCode = code.trim();
        if (!couponCode) {
            fail('Enter a code.');
            return;
        }

        setError(undefined);
        const { data, error: failure } = await redeem({ tenant, couponCode });
        if (data) {
            onClose();
            return;
        }
        fail(
            failure?.graphQLErrors[0]?.message === INVALID_CODE
                ? INVALID_CODE
                : 'Unable to redeem the code. Please try again.'
        );
    };

    return (
        <Stack
            component="form"
            direction="row"
            onSubmit={submit}
            onKeyDown={(event) => {
                if (event.key === 'Escape' && !fetching) onClose();
            }}
            sx={{
                px: { xs: 2, sm: 3 },
                py: 2,
                alignItems: 'flex-start',
                flexWrap: 'wrap',
                gap: 1,
            }}
        >
            <TextField
                inputRef={field}
                label="Coupon code"
                variant="outlined"
                size="small"
                autoFocus
                value={code}
                onChange={(event) => setCode(event.target.value)}
                error={Boolean(error)}
                helperText={error}
                sx={{ flex: '1 1 220px', maxWidth: 360 }}
                slotProps={{
                    formHelperText: { role: 'alert' },
                    // Keep the code out of LogRocket and PostHog, and out of
                    // browser autofill and spellcheck services.
                    htmlInput: {
                        'data-private': true,
                        'className': 'ph-no-capture',
                        'autoComplete': 'off',
                        'autoCorrect': 'off',
                        'spellCheck': false,
                        'readOnly': fetching,
                    },
                }}
            />
            <Button type="submit" variant="contained" disabled={fetching}>
                {fetching ? 'Redeeming…' : 'Redeem'}
            </Button>
            <Button
                variant="text"
                disabled={fetching}
                onClick={() => onClose()}
            >
                Cancel
            </Button>
        </Stack>
    );
}

interface Props {
    tenant: string;
    canEdit: boolean;
    creditBalance: number;
}

export function CreditRow({ tenant, canEdit, creditBalance }: Props) {
    const { ref } = useLeaf('Redeem Coupon');
    // Starts undefined so the button takes focus only after the form closes.
    const [redeeming, setRedeeming] = useState<boolean>();
    const balanceId = useId();
    const hasCredit = creditBalance > 0;
    if (!canEdit && !hasCredit) return null;

    return (
        <>
            <Divider />
            {canEdit && redeeming ? (
                <RedeemForm
                    tenant={tenant}
                    onClose={() => setRedeeming(false)}
                />
            ) : (
                <PaymentSummaryRow
                    label={
                        hasCredit ? 'Available credit' : 'Have a coupon code?'
                    }
                    action={
                        canEdit ? (
                            <Button
                                ref={ref}
                                variant="text"
                                autoFocus={redeeming === false}
                                // Announces the new balance when focus returns.
                                aria-describedby={
                                    hasCredit ? balanceId : undefined
                                }
                                onClick={() => setRedeeming(true)}
                            >
                                Redeem coupon
                            </Button>
                        ) : null
                    }
                >
                    {hasCredit ? (
                        <Typography id={balanceId}>
                            <Box component="span" sx={{ fontWeight: 500 }}>
                                {formatCents(creditBalance)}
                            </Box>{' '}
                            <Box component="span" sx={{ opacity: 0.8 }}>
                                applies automatically to your next invoices
                            </Box>
                        </Typography>
                    ) : null}
                </PaymentSummaryRow>
            )}
        </>
    );
}
