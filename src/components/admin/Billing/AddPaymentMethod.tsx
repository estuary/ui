import type { BillingContact } from 'src/utils/billing-contact-utils';

import { useEffect, useRef, useState } from 'react';

import {
    Button,
    DialogActions,
    DialogContent,
    DialogTitle,
    LinearProgress,
} from '@mui/material';

import { usePostHog } from '@posthog/react';
import { Elements } from '@stripe/react-stripe-js';
import { useMutation } from 'urql';

import { CREATE_BILLING_SETUP_INTENT } from 'src/api/gql/billing';
import { BillingContactDialog } from 'src/components/admin/Billing/BillingContactDialog';
import { PaymentForm } from 'src/components/admin/Billing/CapturePaymentMethod';
import {
    getStripe,
    useStripeAppearance,
} from 'src/components/admin/Billing/stripe';
import AlertBox from 'src/components/shared/AlertBox';
import { SemanticDialog as Dialog } from 'src/components/shared/Semantic/Dialog';
import { fireGtmEvent } from 'src/services/gtm';
import { getContactStatus } from 'src/utils/billing-contact-utils';

interface Props {
    contact: BillingContact;
    tenant: string;
    onClose: () => void;
    onAdded: (id?: string) => Promise<void>;
}

export function AddPaymentMethod(props: Props) {
    const { tenant, contact, onClose } = props;
    if (getContactStatus(contact) !== 'complete') {
        return (
            <BillingContactDialog
                open
                tenant={tenant}
                contact={contact}
                mode="continue"
                onClose={onClose}
                // The saved contact updates the query and opens the next step.
                onSaved={() => undefined}
            />
        );
    }

    return <PaymentSetup {...props} />;
}

// Each visit to this step gets its own intent, after the contact is saved.
function PaymentSetup({ tenant, contact, onClose, onAdded }: Props) {
    const postHog = usePostHog();
    const appearance = useStripeAppearance();
    const [{ data, error, fetching, operation }, create] = useMutation(
        CREATE_BILLING_SETUP_INTENT
    );
    const [submitting, setSubmitting] = useState(false);
    const started = useRef(false);
    useEffect(() => {
        if (started.current) return;
        started.current = true;
        void create({ tenant });
    }, [create, tenant]);

    const clientSecret = data?.createBillingSetupIntent.clientSecret;
    const failed = !fetching && (error || (operation && !clientSecret));
    return (
        <Dialog
            semantic={{ label: 'Add Dialog' }}
            maxWidth="sm"
            fullWidth
            open
            onClose={submitting ? undefined : onClose}
            data-private
        >
            <DialogTitle>Add a payment method</DialogTitle>
            {clientSecret ? (
                <Elements
                    stripe={getStripe()}
                    options={{ clientSecret, loader: 'auto', appearance }}
                >
                    <PaymentForm
                        tenant={tenant}
                        contact={contact}
                        loading={submitting}
                        setLoading={setSubmitting}
                        onClose={onClose}
                        onSuccess={async (id) => {
                            await onAdded(id);
                            if (id) {
                                fireGtmEvent('Payment_Entered', { tenant });
                                postHog.capture('Payment_Entered', { tenant });
                            }
                            onClose();
                        }}
                    />
                </Elements>
            ) : (
                <>
                    <DialogContent>
                        {failed ? (
                            <AlertBox short severity="error">
                                Unable to start payment setup. Please try again.
                            </AlertBox>
                        ) : (
                            <LinearProgress aria-label="Preparing payment form" />
                        )}
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={onClose}>Cancel</Button>
                        {failed ? (
                            <Button onClick={() => void create({ tenant })}>
                                Retry
                            </Button>
                        ) : null}
                    </DialogActions>
                </>
            )}
        </Dialog>
    );
}
