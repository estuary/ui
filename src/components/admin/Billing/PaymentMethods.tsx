import type { PaymentState } from 'src/components/admin/Billing/usePayment';

import { useState } from 'react';

import { Button, Divider, Stack, Typography } from '@mui/material';

import { useLeaf, withBranch } from 'react-semantic-tree';
import { useMutation } from 'urql';

import {
    DELETE_BILLING_PAYMENT_METHOD,
    SET_BILLING_PAYMENT_METHOD,
} from 'src/api/gql/billing';
import { AddPaymentMethod } from 'src/components/admin/Billing/AddPaymentMethod';
import {
    PaymentMethodDetails,
    PaymentMethodRow,
} from 'src/components/admin/Billing/PaymentMethodRow';
import { PaymentSummaryRow } from 'src/components/admin/Billing/PaymentSummaryRow';
import AlertBox from 'src/components/shared/AlertBox';

type Details = NonNullable<PaymentState['details']>;

interface Props {
    details: Details;
    managing: boolean;
    onToggle: () => void;
}

function planPaidByInvoice(plan: Details['plan']) {
    return (
        plan?.collectionMethod === 'SEND_INVOICE' &&
        (plan.__typename === 'ContractPlan' || plan.phase === 'PAID')
    );
}

function Summary({ plan, billing }: Details) {
    const primary = billing.primaryPaymentMethod;
    const hasMethods = billing.paymentMethods.length > 0;
    const phase = plan?.__typename === 'SelfServePlan' ? plan.phase : undefined;
    if (phase === 'FREE' && !primary && !hasMethods) {
        return <Typography>None needed on the free tier</Typography>;
    }
    if (planPaidByInvoice(plan)) {
        return <Typography>Paid by invoice</Typography>;
    }
    if (primary) return <PaymentMethodDetails method={primary} />;
    return (
        <Typography>
            {hasMethods ? 'No primary payment method' : 'None yet'}
        </Typography>
    );
}

function Methods({ details, managing, onToggle }: Props) {
    const { tenant, billing, canEdit, adding, contact, refresh } = details;
    const { ref: addRef } = useLeaf('Add Payment Method');
    const { ref: changeRef } = useLeaf('Manage Payment Methods');
    const { ref: doneRef } = useLeaf('Done');
    const [, setPrimary] = useMutation(SET_BILLING_PAYMENT_METHOD);
    const [, deleteMethod] = useMutation(DELETE_BILLING_PAYMENT_METHOD);
    const [actionError, setActionError] = useState<string>();
    const [pending, setPending] = useState<{
        id: string;
        action: 'delete' | 'primary';
    } | null>(null);

    // Stripe can save a method without reporting its id. Refresh even if we
    // couldn't make the new method primary so it stays available in Change.
    const makePrimary = async (id?: string) => {
        if (id) setPending({ id, action: 'primary' });
        setActionError(undefined);
        const result =
            id && (await setPrimary({ tenant, paymentMethodId: id }));
        if (!result || result.error) {
            refresh();
            if (result) {
                setActionError(
                    result.error?.graphQLErrors[0]?.message ??
                        'Unable to make the payment method primary. Please try again.'
                );
            }
        }
        setPending(null);
    };

    const remove = async (id: string) => {
        setPending({ id, action: 'delete' });
        setActionError(undefined);
        const result = await deleteMethod({ tenant, paymentMethodId: id });
        if (result.error) {
            setActionError(
                result.error.graphQLErrors[0]?.message ??
                    'Unable to delete the payment method. Please try again.'
            );
        }
        setPending(null);
    };

    const { paymentMethods: methods, primaryPaymentMethod: primary } = billing;
    // Viewers only need to open the list if the summary leaves something out.
    const showList =
        methods.length > 0 &&
        (canEdit ||
            planPaidByInvoice(details.plan) ||
            methods.some((method) => method.id !== primary?.id));
    const busy = Boolean(pending);
    const add = details.add ? (
        <Button
            ref={addRef}
            variant="text"
            disabled={busy}
            onClick={details.add}
        >
            Add Payment Method
        </Button>
    ) : null;

    return (
        <>
            {actionError ? (
                <AlertBox short severity="error">
                    {actionError}
                </AlertBox>
            ) : null}
            {managing ? (
                <>
                    <Stack
                        component="ul"
                        aria-label="Saved payment methods"
                        sx={{
                            'm': 0,
                            'p': 0,
                            'listStyle': 'none',
                            '& > li + li': {
                                borderTop: 1,
                                borderColor: 'divider',
                            },
                        }}
                    >
                        {methods.map((method) => (
                            <PaymentMethodRow
                                key={method.id}
                                method={method}
                                primary={method.id === primary?.id}
                                canEdit={canEdit}
                                busy={busy}
                                pendingAction={
                                    pending?.id === method.id
                                        ? pending.action
                                        : undefined
                                }
                                onDelete={() => void remove(method.id)}
                                onPrimary={() => void makePrimary(method.id)}
                            />
                        ))}
                    </Stack>
                    {!methods.length ? (
                        <Typography sx={{ px: 3, py: 2 }}>
                            No payment methods available.
                        </Typography>
                    ) : null}
                    <Divider />
                    <Stack
                        direction="row"
                        sx={{
                            px: { xs: 2, sm: 3 },
                            py: 1.5,
                            justifyContent: 'space-between',
                            flexWrap: 'wrap',
                            gap: 1,
                        }}
                    >
                        {add}
                        <Button
                            ref={doneRef}
                            variant="text"
                            disabled={busy}
                            onClick={() => {
                                onToggle();
                                setActionError(undefined);
                            }}
                        >
                            Done
                        </Button>
                    </Stack>
                </>
            ) : (
                <PaymentSummaryRow
                    label="Payment method"
                    action={
                        showList ? (
                            <Button
                                ref={changeRef}
                                variant="text"
                                disabled={busy}
                                onClick={onToggle}
                            >
                                {canEdit ? 'Change' : 'View'}
                            </Button>
                        ) : (
                            add
                        )
                    }
                >
                    <Summary {...details} />
                </PaymentSummaryRow>
            )}
            {adding && canEdit ? (
                <AddPaymentMethod
                    tenant={tenant}
                    contact={contact}
                    onClose={details.close}
                    onAdded={makePrimary}
                />
            ) : null}
        </>
    );
}

export const PaymentMethods = withBranch('Payment Methods')(Methods);
