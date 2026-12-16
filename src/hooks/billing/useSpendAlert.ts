import type { CapabilityBundle } from 'src/gql-types/graphql';

import { useClient, useQuery } from 'urql';

import {
    AlertConfigQuery,
    AlertSubscriptionQuery,
    updateAlertConfig,
} from 'src/api/alerts';

interface SpendAlertConfig {
    enabled?: boolean;
    condition?: { usdCents: number };
}

export function useSpendAlert(
    tenant: string,
    capabilities: CapabilityBundle[]
) {
    // Without CatalogRead, `alertConfigs` is empty rather than an error. It
    // would look like no alert, and saving would drop the other settings.
    const canRead = capabilities.includes('CatalogRead');
    // TeamAdmin is the smallest bundle that includes managing alerts, which
    // listing subscriptions needs too.
    const canEdit = canRead && capabilities.includes('TeamAdmin');

    const client = useClient();

    const [config] = useQuery({
        query: AlertConfigQuery,
        variables: { filter: { catalogPrefixOrName: { in: [tenant] } } },
        pause: !canRead,
    });
    const [subscriptions] = useQuery({
        query: AlertSubscriptionQuery,
        variables: { prefix: tenant },
        pause: !canEdit,
    });

    const alert: SpendAlertConfig | undefined =
        config.data?.alertConfigs.edges[0]?.node.config
            .billingThresholdExceeded;
    const savedCents = alert?.condition?.usdCents ?? null;

    return {
        canRead,
        canEdit,
        loading: !config.data && !config.error,
        error: config.error,
        // Kept while the alert is off.
        savedCents,
        // Null while it's off. Flow treats a missing `enabled` as on.
        activeCents: alert?.enabled === false ? null : savedCents,
        // Flow emails only subscriptions on the tenant prefix itself, so one
        // on `acmeCo/prod/` doesn't count. Undefined when unknown.
        hasRecipients: subscriptions.data?.alertSubscriptions.some(
            ({ alertTypes, catalogPrefix, email }) =>
                Boolean(email) &&
                catalogPrefix === tenant &&
                alertTypes.includes('billing_threshold_exceeded')
        ),
        recipientsError: subscriptions.error,
        save: (usdCents: number) =>
            updateAlertConfig(client, tenant, (latest) => ({
                ...latest,
                billingThresholdExceeded: {
                    enabled: true,
                    condition: { usdCents },
                },
            })),
        disable: () =>
            updateAlertConfig(client, tenant, (latest) => ({
                ...latest,
                billingThresholdExceeded: {
                    ...latest.billingThresholdExceeded,
                    enabled: false,
                },
            })),
    };
}
