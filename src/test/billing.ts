import type { BillingPlan } from 'src/api/gql/billing';
import type {
    BillingPaymentMethodFieldsFragment,
    CreateBillingSetupIntentMutation,
    SetBillingContactMutation,
    SetBillingContactMutationVariables,
    TenantBillingContactQuery,
    TenantBillingPaymentMethodsQuery,
} from 'src/gql-types/graphql';

import { graphql, HttpResponse, server } from 'src/test/server/test-server';
import { getGqlUrl } from 'src/utils/env-utils';

export const billingGraphql = graphql.link(getGqlUrl());

export const tier = (rateCents: number, quantity: number | null = null) => ({
    __typename: 'PricingTier' as const,
    rateCents,
    quantity,
});

export const freeTier = {
    __typename: 'SelfServePlan',
    phase: 'FREE',
    collectionMethod: 'CHARGE_DEFAULT_PAYMENT_METHOD',
    trial: null,
    dataTiers: [tier(50)],
    usageTiers: [],
} satisfies BillingPlan;

export const marketplacePlan = {
    __typename: 'ContractPlan',
    paymentProvider: 'SNOWFLAKE_MARKETPLACE',
    collectionMethod: 'CHARGE_DEFAULT_PAYMENT_METHOD',
    dataTiers: [],
    usageTiers: [tier(0, 1440), tier(14)],
} satisfies BillingPlan;

export const paymentMethod = {
    __typename: 'PaymentMethod' as const,
    id: 'pm_card',
    type: 'card',
    billingDetails: {
        __typename: 'PaymentMethodBillingDetails' as const,
        name: 'Acme card',
    },
    card: {
        __typename: 'CardPaymentMethodDetails' as const,
        brand: 'visa',
        last4: '0042',
        expMonth: 12,
        expYear: 2030,
    },
    usBankAccount: null,
};

export const billing = (
    methods: BillingPaymentMethodFieldsFragment[] = [paymentMethod],
    primaryId: string | null = null
) =>
    ({
        __typename: 'TenantBilling' as const,
        creditBalance: 0,
        paymentMethods: methods,
        primaryPaymentMethod:
            methods.find((method) => method.id === primaryId) ?? null,
    }) satisfies NonNullable<
        TenantBillingPaymentMethodsQuery['tenant']
    >['billing'];

export const paymentMethodsData = (value = billing()) => ({
    tenant: { __typename: 'Tenant' as const, billing: value },
});

export const setupIntent = (clientSecret = 'secret') =>
    HttpResponse.json<{ data: CreateBillingSetupIntentMutation }>({
        data: {
            createBillingSetupIntent: {
                __typename: 'CreateBillingSetupIntentPayload',
                clientSecret,
            },
        },
    });

type Contact = NonNullable<
    TenantBillingContactQuery['tenant']
>['billing']['contact'];

export const completeContact: Contact = {
    __typename: 'BillingContact',
    name: 'Acme Corp',
    emails: ['billing@acme.co'],
    address: {
        __typename: 'BillingAddress',
        line1: '500 Howard St',
        line2: null,
        city: 'San Francisco',
        state: 'CA',
        postalCode: '94105',
        country: 'US',
    },
};
export const incompleteContact: Contact = { ...completeContact, name: null };
export const emptyContact: Contact = {
    __typename: 'BillingContact',
    name: null,
    emails: [],
    address: null,
};

export const contactData = (contact: Contact) => ({
    tenant: {
        __typename: 'Tenant' as const,
        billing: { __typename: 'TenantBilling' as const, contact },
    },
});

// What Stripe's AddressElement reports for a newly entered address.
export const austin = {
    complete: true,
    value: {
        name: 'Acme Texas',
        address: {
            line1: '1 Main St',
            line2: null,
            city: 'Austin',
            state: 'TX',
            postal_code: '78701',
            country: 'US',
        },
    },
};

// Echoes saved contacts back like the server does, and records each save.
export const handleContactSaves = () => {
    const saves: SetBillingContactMutationVariables[] = [];
    server.use(
        billingGraphql.mutation<
            SetBillingContactMutation,
            SetBillingContactMutationVariables
        >('SetBillingContact', ({ variables }) => {
            saves.push(variables);
            const { name, emails, address } = variables;
            return HttpResponse.json({
                data: {
                    setBillingContact: {
                        __typename: 'SetBillingContactPayload',
                        contact: {
                            __typename: 'BillingContact',
                            name,
                            emails: [emails].flat(),
                            address: {
                                __typename: 'BillingAddress',
                                ...address,
                            },
                        },
                    },
                },
            });
        })
    );
    return saves;
};
