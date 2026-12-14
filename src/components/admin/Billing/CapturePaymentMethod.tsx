import type { BillingContact } from 'src/utils/billing-contact-utils';

import { useState } from 'react';

import {
    Box,
    Button,
    Checkbox,
    CircularProgress,
    DialogActions,
    DialogContent,
    FormControlLabel,
    Stack,
    Typography,
} from '@mui/material';

import {
    AddressElement,
    PaymentElement,
    useElements,
    useStripe,
} from '@stripe/react-stripe-js';
import { useLeaf } from 'react-semantic-tree';

import { authenticatedRoutes } from 'src/app/routes';
import {
    billingAddressOptions,
    STRIPE_LOAD_ERROR,
} from 'src/components/admin/Billing/stripe';
import { useStripeLoadError } from 'src/components/admin/Billing/useStripeLoadError';
import AlertBox from 'src/components/shared/AlertBox';
import { GlobalSearchParams } from 'src/hooks/searchParams/useGlobalSearchParams';
import {
    formatAddress,
    toStripeAddress,
} from 'src/utils/billing-contact-utils';
import { getPathWithParams } from 'src/utils/misc-utils';

export interface PaymentFormProps {
    tenant: string;
    loading: boolean;
    setLoading: (loading: boolean) => void;
    // A different billing address replaces only this method's name and address.
    contact: BillingContact;
    onSuccess(id?: string): Promise<void> | void;
    onClose(): void;
}

export const PaymentForm = ({
    tenant,
    loading,
    setLoading,
    contact,
    onSuccess,
    onClose,
}: PaymentFormProps) => {
    const { ref: semanticUseDifferentAddressRef } = useLeaf(
        'Use Different Address'
    );
    const { ref: semanticSubmitPaymentMethodRef } = useLeaf(
        'Submit Payment Method'
    );

    const stripe = useStripe();
    const elements = useElements();

    const [useDifferentAddress, setUseDifferentAddress] = useState(false);
    const [error, setError] = useState('');
    const { loadError, onLoadError } = useStripeLoadError();

    const contactName = contact.name?.trim() ?? '';
    const contactEmail = contact.emails[0]?.trim() ?? '';
    const contactAddress = formatAddress(contact.address);

    const addressOptions = billingAddressOptions(contactName, {
        country: contact.address?.country?.trim() ?? '',
    });

    const handleSubmit = async () => {
        if (!stripe || !elements) {
            // Stripe.js has not yet loaded.
            // Make sure to disable form submission until Stripe.js has loaded.
            return;
        }

        setLoading(true);
        setError('');
        try {
            let billingDetails = {
                name: contactName,
                email: contactEmail,
                address: toStripeAddress(contact.address),
            };

            if (useDifferentAddress) {
                // getValue marks any fields Stripe still needs.
                const address = await elements
                    .getElement('address')
                    ?.getValue();
                if (!address?.complete) {
                    return;
                }
                billingDetails = {
                    ...billingDetails,
                    name: address.value.name.trim(),
                    address: {
                        ...address.value.address,
                        line2: address.value.address.line2 ?? '',
                    },
                };
            }

            elements.getElement('payment')?.update({ readOnly: true });
            const result = await stripe.confirmSetup({
                elements,
                confirmParams: {
                    payment_method_data: {
                        billing_details: billingDetails,
                    },
                    // Returning to the Add route would open another setup.
                    return_url: new URL(
                        getPathWithParams(
                            authenticatedRoutes.admin.billing.fullPath,
                            {
                                [GlobalSearchParams.PREFIX]: tenant,
                            }
                        ),
                        window.location.origin
                    ).href,
                },
                redirect: 'if_required',
            });

            // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
            if (result.error) {
                setError(
                    result.error.message ??
                        'Unable to save this payment method. Please try again.'
                );
                elements.getElement('payment')?.update({ readOnly: false });
            } else {
                const method = result.setupIntent.payment_method;
                await onSuccess(
                    typeof method === 'string' ? method : method?.id
                );
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <DialogContent sx={{ overflowY: 'scroll' }}>
                <Stack spacing={2}>
                    {loadError ? (
                        <AlertBox short severity="error">
                            {STRIPE_LOAD_ERROR}
                        </AlertBox>
                    ) : null}

                    <Stack spacing={1}>
                        <Stack
                            direction="row"
                            spacing={1.5}
                            sx={{
                                justifyContent: 'space-between',
                                alignItems: 'baseline',
                            }}
                        >
                            <Typography variant="body2">
                                Billing address
                            </Typography>
                            {useDifferentAddress ? (
                                <Typography
                                    variant="caption"
                                    sx={{ color: 'text.secondary' }}
                                >
                                    Not used for this payment method
                                </Typography>
                            ) : null}
                        </Stack>
                        <Box
                            sx={{
                                px: 1.75,
                                py: 1.5,
                                borderRadius: 3,
                                bgcolor: 'action.hover',
                                opacity: useDifferentAddress ? 0.5 : 1,
                                transition: (theme) =>
                                    theme.transitions.create('opacity'),
                            }}
                        >
                            <Typography sx={{ fontWeight: 700, fontSize: 16 }}>
                                {contactName}
                            </Typography>
                            <Typography sx={{ color: 'text.disabled' }}>
                                {contactAddress}
                            </Typography>
                        </Box>
                        <FormControlLabel
                            control={
                                <Checkbox
                                    slotProps={{
                                        input: {
                                            ref: semanticUseDifferentAddressRef,
                                        },
                                    }}
                                    checked={useDifferentAddress}
                                    disabled={loading}
                                    onChange={(_event, checked) =>
                                        setUseDifferentAddress(checked)
                                    }
                                />
                            }
                            label="Use a different billing address"
                        />
                    </Stack>

                    {useDifferentAddress ? (
                        <AddressElement
                            options={addressOptions}
                            onLoadError={() => onLoadError('address')}
                        />
                    ) : null}

                    <PaymentElement
                        onLoadError={() => onLoadError('payment')}
                        options={{
                            // Billing details come from the contact or the
                            // address above, and are passed on confirm.
                            fields: {
                                billingDetails: {
                                    name: 'never',
                                    email: 'never',
                                    address: 'never',
                                },
                            },
                            readOnly: loading,
                        }}
                    />
                </Stack>
            </DialogContent>
            <DialogActions>
                {error ? (
                    <Typography
                        variant="body1"
                        sx={{
                            color: 'error.main',
                            flex: 1,
                            textAlign: 'center',
                            fontWeight: 'bold',
                        }}
                    >
                        {error}
                    </Typography>
                ) : null}
                <Button onClick={onClose} disabled={loading}>
                    Cancel
                </Button>
                <Button
                    ref={semanticSubmitPaymentMethodRef}
                    onClick={handleSubmit}
                    disabled={loading || loadError || !stripe || !elements}
                >
                    {loading ? <CircularProgress size={15} /> : 'Submit'}
                </Button>
            </DialogActions>
        </>
    );
};
