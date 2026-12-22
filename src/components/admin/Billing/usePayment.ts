import type { BillingPlan } from 'src/api/gql/billing';
import type { PaymentProps } from 'src/components/admin/Billing/types';

import { useEffect, useState } from 'react';

import { useQuery } from 'urql';

import {
    TENANT_BILLING_CONTACT_QUERY,
    TENANT_BILLING_PAYMENT_METHODS_QUERY,
} from 'src/api/gql/billing';

// The trial shortcut and Payment share the same contact-first Add flow.
// The tenant key on BillingForTenant resets the queries and dialog together.
export function usePayment({
    tenant,
    canEdit,
    consumeAddRequest,
    plan,
    loading,
}: PaymentProps & { plan?: BillingPlan; loading: boolean }) {
    const [adding, setAdding] = useState(false);
    const internal = plan?.__typename === 'InternalPlan';
    const options = { variables: { tenant }, pause: loading || internal };
    const [methods, refresh] = useQuery({
        query: TENANT_BILLING_PAYMENT_METHODS_QUERY,
        ...options,
    });
    const [info] = useQuery({
        query: TENANT_BILLING_CONTACT_QUERY,
        ...options,
    });
    const billing = methods.data?.tenant?.billing;
    const contact = info.data?.tenant?.billing.contact;
    const error = methods.error ?? info.error;
    const canAdd =
        canEdit && !!plan && !internal && !!billing && !!contact && !error;

    useEffect(() => {
        if (canAdd && consumeAddRequest) {
            consumeAddRequest();
            setAdding(true);
        }
    }, [canAdd, consumeAddRequest]);

    if (internal) return { internal };
    if (error) throw error;
    if (!billing || !contact) {
        if (loading || methods.fetching || info.fetching) return {};
        // A null tenant is an unavailable read, never an empty contact.
        throw new Error(`Unable to load billing for ${tenant}`);
    }

    const add = canAdd ? () => setAdding(true) : undefined;
    const shortcut =
        plan?.__typename === 'SelfServePlan' &&
        plan.phase === 'TRIAL' &&
        plan.collectionMethod === 'CHARGE_DEFAULT_PAYMENT_METHOD' &&
        !billing.primaryPaymentMethod &&
        !billing.paymentMethods.length;
    return {
        onTrialAdd: shortcut ? add : undefined,
        details: {
            tenant,
            canEdit,
            plan,
            billing,
            contact,
            refresh: () => refresh({ requestPolicy: 'network-only' }),
            add,
            adding,
            close: () => setAdding(false),
        },
    };
}

export type PaymentState = ReturnType<typeof usePayment>;
