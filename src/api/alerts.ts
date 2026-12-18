import type {
    DataProcessingAlert,
    AlertSubscription as LegacyAlertSubscription,
    Schema,
} from 'src/types';
import type { Client } from 'urql';

import { graphql } from 'src/gql-types';
import {
    deleteSupabase,
    handleFailure,
    handleSuccess,
    insertSupabase,
    supabaseRetry,
    TABLES,
    updateSupabase,
} from 'src/services/supabase';
import { supabaseClient } from 'src/services/supabaseClient';

const AlertConfigQuery = graphql(`
    query AlertConfigs(
        $filter: AlertConfigsFilter
        $after: String
        $first: Int
    ) {
        alertConfigs(filter: $filter, after: $after, first: $first) {
            edges {
                node {
                    catalogPrefixOrName
                    config
                    createdAt
                    detail
                    effective {
                        config
                        provenance {
                            source
                        }
                    }
                    id
                    lastModifiedBy
                    updatedAt
                }
            }
            pageInfo {
                endCursor
                hasNextPage
            }
        }
    }
`);

const AlertConfigUpdateMutation = graphql(`
    mutation UpdateAlertConfigMutation(
        $catalogPrefixOrName: String!
        $config: JSON!
        $detail: String
    ) {
        updateAlertConfig(
            catalogPrefixOrName: $catalogPrefixOrName
            config: $config
            detail: $detail
        ) {
            catalogPrefixOrName
        }
    }
`);

// `updateAlertConfig` replaces the prefix's whole config. Read it again right
// before writing, so settings changed elsewhere since it loaded are kept. A
// failed read is returned as the result and nothing is written.
const updateAlertConfig = async (
    client: Client,
    catalogPrefixOrName: string,
    update: (config: Schema) => Schema
) => {
    const latest = await client
        .query(
            AlertConfigQuery,
            { filter: { catalogPrefixOrName: { in: [catalogPrefixOrName] } } },
            { requestPolicy: 'network-only' }
        )
        .toPromise();
    if (latest.error || !latest.data) {
        return latest;
    }

    return client
        .mutation(AlertConfigUpdateMutation, {
            catalogPrefixOrName,
            config: update(
                latest.data.alertConfigs.edges[0]?.node.config ?? {}
            ),
        })
        .toPromise();
};

const AlertSubscriptionCreateMutation = graphql(`
    mutation CreateAlertSubscriptionMutation(
        $prefix: Prefix!
        $email: String!
        $alertTypes: [AlertType!]
        $detail: String
    ) {
        createAlertSubscription(
            prefix: $prefix
            email: $email
            alertTypes: $alertTypes
            detail: $detail
        ) {
            catalogPrefix
            email
        }
    }
`);

const AlertSubscriptionDeleteMutation = graphql(`
    mutation DeleteAlertSubscriptionMutation(
        $prefix: Prefix!
        $email: String!
    ) {
        deleteAlertSubscription(prefix: $prefix, email: $email) {
            catalogPrefix
            email
        }
    }
`);

const AlertSubscriptionQuery = graphql(`
    query AlertSubscriptions($prefix: Prefix!) {
        alertSubscriptions(by: { prefix: $prefix }) {
            alertTypes
            catalogPrefix
            email
        }
    }
`);

const AlertSubscriptionUpdateMutation = graphql(`
    mutation UpdateAlertSubscriptionMutation(
        $prefix: Prefix!
        $email: String!
        $alertTypes: [AlertType!]
        $detail: String
    ) {
        updateAlertSubscription(
            prefix: $prefix
            email: $email
            alertTypes: $alertTypes
            detail: $detail
        ) {
            catalogPrefix
            email
        }
    }
`);

const AlertTypeQuery = graphql(`
    query AlertType {
        alertTypes {
            alertType
            description
            displayName
            isDefault
            isSystem
        }
    }
`);

const EffectiveAlertConfigQuery = graphql(`
    query EffectiveAlertConfig($catalogPrefixOrName: String!) {
        effectiveAlertConfig(catalogPrefixOrName: $catalogPrefixOrName) {
            config
        }
    }
`);

const createDataProcessingNotification = (
    catalogName: string,
    evaluationInterval: string
) => {
    return insertSupabase(TABLES.ALERT_DATA_PROCESSING, {
        catalog_name: catalogName,
        evaluation_interval: evaluationInterval,
    });
};

const updateDataProcessingNotificationInterval = (
    catalogName: string,
    evaluationInterval: string
) => {
    return updateSupabase(
        TABLES.ALERT_DATA_PROCESSING,
        { evaluation_interval: evaluationInterval },
        { catalog_name: catalogName }
    );
};

const deleteDataProcessingNotification = (catalogName: string) => {
    return deleteSupabase(TABLES.ALERT_DATA_PROCESSING, {
        catalog_name: catalogName,
    });
};

export type LegacyAlertSubscriptionQuery = Pick<
    LegacyAlertSubscription,
    'id' | 'catalog_prefix' | 'email'
>;

export type DataProcessingAlertQuery = Pick<
    DataProcessingAlert,
    'catalog_name' | 'evaluation_interval'
>;

const getNotificationSubscriptionForUser = async (
    prefix: string,
    email: string
) => {
    const data = await supabaseRetry(
        () =>
            supabaseClient
                .from(TABLES.ALERT_SUBSCRIPTIONS)
                .select(`id, catalog_prefix, email`)
                .eq('catalog_prefix', prefix)
                .eq('email', email)
                .returns<LegacyAlertSubscriptionQuery[]>(),
        'getNotificationSubscriptionForUser'
    ).then(handleSuccess<LegacyAlertSubscriptionQuery[]>, handleFailure);

    return data;
};

const getTaskNotification = async (catalogName: string) => {
    const data = await supabaseRetry(
        () =>
            supabaseClient
                .from(TABLES.ALERT_DATA_PROCESSING)
                .select(`catalog_name, evaluation_interval`)
                .eq('catalog_name', catalogName)
                .returns<DataProcessingAlertQuery[]>(),
        'getTaskNotification'
    ).then(handleSuccess<DataProcessingAlertQuery[]>, handleFailure);

    return data;
};

export {
    AlertConfigQuery,
    AlertSubscriptionCreateMutation,
    AlertSubscriptionDeleteMutation,
    AlertSubscriptionQuery,
    AlertSubscriptionUpdateMutation,
    AlertTypeQuery,
    createDataProcessingNotification,
    deleteDataProcessingNotification,
    EffectiveAlertConfigQuery,
    getNotificationSubscriptionForUser,
    getTaskNotification,
    updateAlertConfig,
    updateDataProcessingNotificationInterval,
};
