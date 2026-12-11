import { useCallback, useMemo } from 'react';

import { useSearchParams } from 'react-router-dom';

import AlertsAreActiveBadge from 'src/components/shared/AlertsAreActiveBadge';
import NavigationTabs from 'src/components/shared/NavigationTabs';
import useEntityShouldShowLogs from 'src/hooks/details/useEntityShouldShowLogs';
import useGlobalSearchParams, {
    GlobalSearchParams,
} from 'src/hooks/searchParams/useGlobalSearchParams';

function DetailTabs() {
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
                semanticLabel: 'Overview',
            },
            {
                Wrapper: AlertsAreActiveBadge,
                wrapperProps: {
                    catalogName,
                },
                label: 'Alerts',
                path: 'alerts',
                semanticLabel: 'Alerts',
            },
            {
                label: 'Spec',
                path: 'spec',
                semanticLabel: 'Spec',
            },
            {
                label: 'History',
                path: 'history',
                semanticLabel: 'History',
            },
        ];

        if (shouldShowLogs) {
            response.push({
                label: 'Logs',
                path: 'ops',
                semanticLabel: 'Ops',
            });
        }

        return response;
    }, [catalogName, shouldShowLogs]);

    return <NavigationTabs tabs={tabProps} getPath={getPath} />;
}

export default DetailTabs;
