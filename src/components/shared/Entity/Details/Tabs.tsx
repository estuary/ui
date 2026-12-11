import { useCallback, useMemo } from 'react';

import { useSearchParams } from 'react-router-dom';
import { useLeaf } from 'react-semantic-tree';

import AlertsAreActiveBadge from 'src/components/shared/AlertsAreActiveBadge';
import NavigationTabs from 'src/components/shared/NavigationTabs';
import useEntityShouldShowLogs from 'src/hooks/details/useEntityShouldShowLogs';
import useGlobalSearchParams, {
    GlobalSearchParams,
} from 'src/hooks/searchParams/useGlobalSearchParams';

function DetailTabs() {
    const { ref: overviewRef } = useLeaf('Overview');
    const { ref: alertsRef } = useLeaf('Alerts');
    const { ref: specRef } = useLeaf('Spec');
    const { ref: historyRef } = useLeaf('History');
    const { ref: opsRef } = useLeaf('Ops');
    const catalogName = useGlobalSearchParams(GlobalSearchParams.CATALOG_NAME);

    const shouldShowLogs = useEntityShouldShowLogs();
    const [searchParams] = useSearchParams();

    const getPath = useCallback(
        (path: string) => {
            // Since we have capture, materialization, and collection paths
            //  it is easier to just make the link go "up" once and then
            //  change the path. Hardcoding the search params here so they
            //  do not get removed during navigation.
            return `../${path}?${searchParams}`;
        },
        [searchParams]
    );

    const tabProps = useMemo(() => {
        const response = [
            {
                label: 'Overview',
                path: 'overview',
                ref: overviewRef,
            },
            {
                Wrapper: AlertsAreActiveBadge,
                wrapperProps: {
                    catalogName,
                },
                label: 'Alerts',
                path: 'alerts',
                ref: alertsRef,
            },
            {
                label: 'Spec',
                path: 'spec',
                ref: specRef,
            },
            {
                label: 'History',
                path: 'history',
                ref: historyRef,
            },
        ];

        if (shouldShowLogs) {
            response.push({
                label: 'Logs',
                path: 'ops',
                ref: opsRef,
            });
        }

        return response;
    }, [
        catalogName,
        shouldShowLogs,
        overviewRef,
        alertsRef,
        specRef,
        historyRef,
        opsRef,
    ]);

    return <NavigationTabs tabs={tabProps} getPath={getPath} />;
}

export default DetailTabs;
