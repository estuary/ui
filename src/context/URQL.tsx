import type { Cache, KeyGenerator } from '@urql/exchange-graphcache';
import type {
    CatalogStats,
    DeleteBillingPaymentMethodMutation,
    QueryRoot,
    RedeemCouponMutation,
    SetBillingContactMutation,
    SetBillingPaymentMethodMutation,
    TenantBillingPaymentMethodsQuery,
} from 'src/gql-types/graphql';
import type { BaseComponentProps } from 'src/types';

import { useMemo } from 'react';

import { cacheExchange } from '@urql/exchange-graphcache';
import { requestPolicyExchange } from '@urql/exchange-request-policy';
import { Client, composeExchanges, fetchExchange, Provider } from 'urql';

import {
    TENANT_BILLING_CONTACT_QUERY,
    TENANT_BILLING_PAYMENT_METHODS_QUERY,
} from 'src/api/gql/billing';
import { authedFetch, preserveKeyOrderExchange } from 'src/services/gql';
import { getGqlUrl } from 'src/utils/env-utils';

// Embedding each edge repeats the entire list of requested names in every
// nested key. Both stats queries select these three fields on the node.
const catalogStatsEdgeKey: KeyGenerator = ({ node }) => {
    const bucket = node as Partial<CatalogStats> | undefined;
    return bucket?.catalogName && bucket.grain && bucket.timestamp
        ? JSON.stringify([bucket.catalogName, bucket.grain, bucket.timestamp])
        : null;
};

function invalidateQuery(
    cache: Cache,
    queryName: Exclude<keyof QueryRoot, '__typename'>
) {
    cache
        .inspectFields('Query')
        .filter((f) => f.fieldName === queryName)
        .forEach((f) => cache.invalidate('Query', f.fieldName, f.arguments));
}

function updateBillingPaymentMethods(
    cache: Cache,
    tenant: string,
    changes: Partial<
        NonNullable<TenantBillingPaymentMethodsQuery['tenant']>['billing']
    >
) {
    cache.updateQuery(
        {
            query: TENANT_BILLING_PAYMENT_METHODS_QUERY,
            variables: { tenant },
        },
        (data) =>
            data?.tenant
                ? {
                      ...data,
                      tenant: {
                          ...data.tenant,
                          billing: { ...data.tenant.billing, ...changes },
                      },
                  }
                : data
    );
}

function updateBillingContact(
    cache: Cache,
    tenant: string,
    payload: SetBillingContactMutation['setBillingContact']
) {
    const { contact } = payload;
    cache.updateQuery(
        { query: TENANT_BILLING_CONTACT_QUERY, variables: { tenant } },
        (data) =>
            data?.tenant
                ? {
                      ...data,
                      tenant: {
                          ...data.tenant,
                          billing: { ...data.tenant.billing, contact },
                      },
                  }
                : data
    );
}

// fetchExchange that sends variables with their original key order
// to avoid breaking the MAC of a sops-encrypted config.
const customFetchExchange = composeExchanges([
    preserveKeyOrderExchange, // must come first
    fetchExchange,
]);

export function UrqlConfigProvider({ children }: BaseComponentProps) {
    const gqlClient = useMemo(() => {
        return new Client({
            url: getGqlUrl(),
            fetch: authedFetch,
            preferGetMethod: false,
            exchanges: [
                // WARNING - order is important on exchanges

                requestPolicyExchange({
                    // Want to refetch pretty aggressively while still getting de-dupe functionality.
                    ttl: 30000,
                }),
                cacheExchange({
                    // If we end up wanting to use URQL built in pagination
                    // directives: {
                    //     relayPagination: (options) =>
                    //         relayPagination({ ...options }),
                    // },
                    // resolvers: {
                    //     Query: {
                    //         alerts: relayPagination(),
                    //     },
                    // },
                    resolvers: {
                        Query: {
                            // A failed billing read caches `tenant: null`
                            // without its error. Treat it as uncached, so
                            // returning to the tenant reads it again instead
                            // of showing empty billing data.
                            tenant: (_parent, args, cache) =>
                                cache.resolve('Query', 'tenant', args) ??
                                undefined,
                        },
                    },
                    // Migration: replace these null keys with real keys — `id`
                    // where the schema has one, otherwise a natural key
                    // (catalogPrefix, token, catalogName, ...). A null key
                    // embeds the object in its parent query result, so
                    // mutation results never merge into other cached queries.
                    // Keep null only for value objects with no identity
                    // (EffectiveAlertConfig, FieldProvenance). Queries and
                    // mutations must select the key fields.
                    keys: {
                        Alert: (_data) => null,
                        AlertConfig: (_data) => null,
                        AlertSubscription: (_data) => null,
                        AlertTypeInfo: (_data) => null,
                        EffectiveAlertConfig: (_data) => null,
                        FieldProvenance: (_data) => null,
                        InviteLink: (_data) => null,
                        LiveSpecRef: (_data) => null,
                        // Has no catalog name, and one publication can
                        // change several specs
                        SpecPublicationHistoryItem: (_data) => null,
                        PrefixRef: (_data) => null,
                        Secret: (_data) => null,
                        RefreshTokenInfo: (_data) => null,
                        StorageMapping: (_data) => null,
                        DataPlane: (_data) => null,
                        // A config has no ID of its own and is embedded in its
                        // PrivateLink.
                        AWSPrivateLink: (_data) => null,
                        AzurePrivateLink: (_data) => null,
                        GCPPrivateServiceConnect: (_data) => null,
                        PublicDataPlane: (data) => data.name as string,
                        CatalogStatsEdge: catalogStatsEdgeKey,
                        CatalogStats: (_data) => null,
                        CatalogStatsSummary: (_data) => null,
                        DocsAndBytes: (_data) => null,
                        CatalogTaskStats: (_data) => null,
                        CaptureBindingStats: (_data) => null,
                        MaterializeBindingStats: (_data) => null,
                        Tenant: (_data) => null,
                        TenantBilling: (_data) => null,
                        SelfServePlan: (_data) => null,
                        ContractPlan: (_data) => null,
                        InternalPlan: (_data) => null,
                        TrialPeriod: (_data) => null,
                        PricingTier: (_data) => null,
                        Invoice: (_data) => null,
                        PaymentMethodBillingDetails: (_data) => null,
                        CardPaymentMethodDetails: (_data) => null,
                        UsBankAccountPaymentMethodDetails: (_data) => null,
                        BillingPaymentMethodPayload: (_data) => null,
                        RedeemCouponPayload: (_data) => null,
                        CreateBillingSetupIntentPayload: (_data) => null,
                        BillingContact: (_data) => null,
                        BillingAddress: (_data) => null,
                        SetBillingContactPayload: (_data) => null,
                    },
                    // Normalization only merges update results into entities
                    // already in the cache. Creates and deletes need updaters
                    // here: a new entity does not join cached lists and a
                    // deleted one is not evicted on its own.
                    updates: {
                        Mutation: {
                            setBillingPaymentMethod(result, args, cache) {
                                const { primaryPaymentMethod, paymentMethods } =
                                    (result as SetBillingPaymentMethodMutation)
                                        .setBillingPaymentMethod;
                                updateBillingPaymentMethods(
                                    cache,
                                    args.tenant as string,
                                    { primaryPaymentMethod, paymentMethods }
                                );
                            },
                            deleteBillingPaymentMethod(result, args, cache) {
                                const { primaryPaymentMethod, paymentMethods } =
                                    (
                                        result as DeleteBillingPaymentMethodMutation
                                    ).deleteBillingPaymentMethod;
                                updateBillingPaymentMethods(
                                    cache,
                                    args.tenant as string,
                                    { primaryPaymentMethod, paymentMethods }
                                );
                            },
                            redeemCoupon(result, args, cache) {
                                const { creditBalance } = (
                                    result as RedeemCouponMutation
                                ).redeemCoupon;
                                updateBillingPaymentMethods(
                                    cache,
                                    args.tenant as string,
                                    { creditBalance }
                                );
                            },
                            setBillingContact(result, args, cache) {
                                updateBillingContact(
                                    cache,
                                    args.tenant as string,
                                    (result as SetBillingContactMutation)
                                        .setBillingContact
                                );
                            },
                            createInviteLink(_result, _args, cache) {
                                invalidateQuery(cache, 'inviteLinks');
                            },
                            deleteInviteLink(_result, _args, cache) {
                                invalidateQuery(cache, 'inviteLinks');
                            },
                            updateAlertConfig(_result, _args, cache) {
                                invalidateQuery(cache, 'alertConfigs');
                            },
                            createAlertSubscription(_result, _args, cache) {
                                invalidateQuery(cache, 'alertSubscriptions');
                            },
                            deleteAlertSubscription(_result, _args, cache) {
                                invalidateQuery(cache, 'alertSubscriptions');
                            },
                            updateAlertSubscription(_result, _args, cache) {
                                invalidateQuery(cache, 'alertSubscriptions');
                            },
                            createRefreshToken(_result, _args, cache) {
                                invalidateQuery(cache, 'refreshTokens');
                            },
                            revokeRefreshToken(_result, _args, cache) {
                                invalidateQuery(cache, 'refreshTokens');
                            },
                            createStorageMapping(_result, _args, cache) {
                                invalidateQuery(cache, 'storageMappings');
                            },
                            updateStorageMapping(_result, _args, cache) {
                                invalidateQuery(cache, 'storageMappings');
                            },
                            addDataPlanePrivateLink(_result, _args, cache) {
                                invalidateQuery(cache, 'dataPlanes');
                            },
                            removeDataPlanePrivateLink(_result, _args, cache) {
                                invalidateQuery(cache, 'dataPlanes');
                            },
                        },
                    },
                }),
                customFetchExchange,
            ],
        });
        // No deps so client is created only once (recreating would drop the cache).
    }, []);

    return <Provider value={gqlClient}>{children}</Provider>;
}
