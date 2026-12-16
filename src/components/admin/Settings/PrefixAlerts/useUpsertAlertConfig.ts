import type { AlertConfigResponse } from 'src/components/admin/Settings/PrefixAlerts/types';
import type { AlertConfigMutationInput } from 'src/types/gql';

import { useCallback } from 'react';

import { useClient } from 'urql';

import { updateAlertConfig } from 'src/api/alerts';
import { logRocketEvent } from 'src/services/shared';
import { AlertConfigKeys } from 'src/utils/notification-utils';

export function useUpsertAlertConfig() {
    const client = useClient();

    const upsertConfig = useCallback(
        async ({
            catalogPrefixOrName,
            config,
        }: AlertConfigMutationInput): Promise<AlertConfigResponse> => {
            // The only setting this dialog edits.
            const key = AlertConfigKeys.DATA_MOVEMENT_STALLED;

            return updateAlertConfig(client, catalogPrefixOrName, (latest) => ({
                ...latest,
                [key]: config[key],
            })).then(
                (response) => {
                    if (response?.error) {
                        logRocketEvent('AlertConfig', {
                            errorResponse: response.error,
                            operation: 'upsert',
                            variables: response.operation.variables,
                        });

                        return Promise.resolve({
                            error: response.error,
                            invalid: true,
                            prefix: catalogPrefixOrName,
                        });
                    }

                    if (!response || !response?.data) {
                        logRocketEvent('AlertConfig', {
                            missingResponseData: !response.data,
                            operation: 'upsert',
                            variables: response.operation.variables,
                        });

                        return Promise.resolve({
                            invalid: true,
                            prefix: catalogPrefixOrName,
                        });
                    }

                    return Promise.resolve({ prefix: catalogPrefixOrName });
                },
                () => {
                    logRocketEvent('AlertConfig', {
                        operation: 'upsert',
                        promiseRejected: 'explicit',
                    });

                    return Promise.reject();
                }
            );
        },
        [client]
    );

    return {
        upsertConfig,
    };
}
