import type { Shard } from 'data-plane-gateway/types/shard_client';
import type { TaskAuthorizationResponse } from 'src/utils/dataPlane-utils';

import { useMemo, useRef } from 'react';

import useSWR from 'swr';

import { useUserStore } from 'src/context/User/useUserContextStore';
import useTaskAuthorization from 'src/hooks/gatewayAuth/useTaskAuthorization';
import { logRocketEvent } from 'src/services/shared';
import { fetchShardList } from 'src/utils/dataPlane-utils';
import { isPromiseFulfilledResult } from 'src/utils/misc-utils';

type FetchResponse = { shards: Shard[]; allCallsFailed?: boolean };
type CacheKey = [string, TaskAuthorizationResponse[]];

// These status do not change often so checking every 30 seconds is probably enough
const INTERVAL = 30000;
const MAX_FAILURES = 3;

// `${entity_type}/${catalog_name}/${pub_id}/` → catalog_name
const catalogNameOfShardIdPrefix = (shardIdPrefix: string) =>
    shardIdPrefix.slice(
        shardIdPrefix.indexOf('/') + 1,
        shardIdPrefix.lastIndexOf('/', shardIdPrefix.length - 2)
    );

const useShardsList = (catalogNames: string[]) => {
    const session = useUserStore((state) => state.session);
    const { data: taskAuthorizationData } = useTaskAuthorization(catalogNames);

    // Track failure counts per catalog so we don't spam too much
    const failureCountsRef = useRef<Record<string, number>>({});

    const fetcher = async ([_url, taskAuthorizations]: CacheKey) => {
        const response: FetchResponse = { shards: [] };

        // We check this in the swrKey memo so this should never actually happen
        if (!session) {
            return response;
        }

        const targetCatalogNames = catalogNames.filter(
            (name) => (failureCountsRef.current[name] ?? 0) < MAX_FAILURES
        );

        // This should land here the first time everything failed
        //  next time it should get handled up above the filter.
        if (targetCatalogNames.length === 0) {
            logRocketEvent('ShardsList', {
                allFailed: true,
            });
            return response;
        }

        const shardPromises = targetCatalogNames.map(async (name) => {
            // Match the name exactly, as it can be a prefix of another task's
            const authorization = taskAuthorizations.find(
                ({ shardIdPrefix }) =>
                    catalogNameOfShardIdPrefix(shardIdPrefix) === name
            );

            return fetchShardList(
                name,
                session,
                authorization && {
                    address: authorization.reactorAddress,
                    token: authorization.reactorToken,
                }
            );
        });

        // We have no clue if those worked so assume everything failed until proven otherwise
        let allCallsFailed = true;
        const shardResponses = await Promise.allSettled(shardPromises);
        shardResponses.forEach((shardResponse, index) => {
            const catalogName = targetCatalogNames[index];

            if (
                isPromiseFulfilledResult(shardResponse) &&
                shardResponse.value.shards.length > 0
            ) {
                allCallsFailed = false;
                failureCountsRef.current[catalogName] &&= 0;
                response.shards = response.shards.concat(
                    shardResponse.value.shards
                );
            } else {
                failureCountsRef.current[catalogName] =
                    (failureCountsRef.current[catalogName] ?? 0) + 1;

                logRocketEvent('ShardsList', {
                    catalogName,
                    failureCount: failureCountsRef.current[catalogName],
                });
            }
        });

        if (allCallsFailed) {
            logRocketEvent('ShardsList', {
                allFailed: true,
            });
        }

        return {
            ...response,
            allCallsFailed,
        };
    };

    const swrKey = useMemo<CacheKey | null>(
        () =>
            session && taskAuthorizationData?.length && catalogNames.length > 0
                ? [`shards-${catalogNames.join('-')}`, taskAuthorizationData]
                : null,
        [session, catalogNames, taskAuthorizationData]
    );

    // TODO: Terminate the poller when shard-related information for a given task
    //   is no longer needed.
    return useSWR(swrKey, fetcher, {
        errorRetryCount: 3,
        errorRetryInterval: INTERVAL / 2,
        refreshInterval: INTERVAL,
        revalidateOnFocus: false, // We're already refreshing and these status do not change often
        onError: async (error: string | Error) => {
            logRocketEvent('ShardsList', {
                error,
            });
        },
    });
};

export default useShardsList;
