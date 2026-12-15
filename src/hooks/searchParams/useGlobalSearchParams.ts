import { useCallback, useMemo } from 'react';

import { useSearchParams } from 'react-router-dom';

// Search param keys shared across the app. Register new keys here and read
// them with useGlobalSearchParams so key names stay in one place.
export enum GlobalSearchParams {
    CATALOG_NAME = 'catalogName',
    CONNECTOR_IMAGE_PATH = 'connImgPath',
    DATA_PLANE_ID = 'dataPlaneId',
    DIFF_VIEW_ORIGINAL = 'diff_o',
    DIFF_VIEW_MODIFIED = 'diff_m',
    DRAFT_ID = 'draftId',
    FORCED_SHARD_ENABLE = 'forcedEnable',
    GQL_STATS = 'gqlStats',
    GRANT_TOKEN = 'grantToken',
    HOME_PAGE_ERROR = 'homePageError',
    LAST_PUB_ID = 'lastPubId',
    LIVE_SPEC_ID = 'liveSpecId',
    LOGIN_HINTS_GOOGLE = 'google_login_hint',
    LOG_LEVELS = 'logLevels',
    LOG_SINCE = 'logSince',
    LOG_UNTIL = 'logUntil',
    PREFILL_LIVE_SPEC_ID = 'prefillLiveSpecId',
    PREFIX = 'prefix',
    PROVIDER = 'provider', // Login Provider but having a url like login/?loginProvider looked weird
    SECRETS = 'secrets', // `true` or `false`, remembered until set again
    SSO_PROVIDER_ID = 'ssoProviderId',
    DIALOG = 'dialog',
}

function useGlobalSearchParams<T = string>(key: GlobalSearchParams): T;
function useGlobalSearchParams<T = string>(
    key: GlobalSearchParams,
    fetchAll: true
): T[];
function useGlobalSearchParams<T = string>(
    key: GlobalSearchParams | Array<GlobalSearchParams>
): T[];
function useGlobalSearchParams<T = string>(
    key: GlobalSearchParams | Array<GlobalSearchParams>,
    fetchAll: true
): T[][];
function useGlobalSearchParams(
    key: GlobalSearchParams | Array<GlobalSearchParams>,
    fetchAll?: boolean
) {
    const [searchParams] = useSearchParams();

    const getValue = useCallback(
        (keyVal: string) => {
            if (fetchAll) {
                return searchParams.getAll(keyVal);
            } else {
                return searchParams.get(keyVal);
            }
        },
        [fetchAll, searchParams]
    );

    return useMemo(() => {
        if (Array.isArray(key)) {
            return key.map((keyVal: string) => {
                return getValue(keyVal);
            });
        } else {
            return getValue(key);
        }
    }, [getValue, key]);
}

export default useGlobalSearchParams;
