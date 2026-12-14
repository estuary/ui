import type { NavigationTabProps } from 'src/components/shared/NavigationTabs/types';

import { useMemo } from 'react';

import { authenticatedRoutes } from 'src/app/routes';
import NavigationTabs from 'src/components/shared/NavigationTabs';
import { useUserInfoSummaryStore } from 'src/context/UserInfoSummary/useUserInfoSummaryStore';

function AdminTabs() {
    const hasAnyAccess = useUserInfoSummaryStore((state) => state.hasAnyAccess);

    const tabProps = useMemo(() => {
        const response: NavigationTabProps[] = [
            {
                label: 'Account Access',
                semanticLabel: 'Account Access',
                path: authenticatedRoutes.admin.accessGrants.fullPath,
            },
            {
                label: 'Settings',
                semanticLabel: 'Settings',
                path: authenticatedRoutes.admin.settings.fullPath,
            },
        ];

        if (hasAnyAccess) {
            response.push({
                label: 'Billing',
                semanticLabel: 'Billing',
                path: authenticatedRoutes.admin.billing.fullPath,
            });
        }

        response.push({
            label: 'CLI-API',
            semanticLabel: 'CLI-API',
            path: authenticatedRoutes.admin.api.fullPath,
        });

        return response;
    }, [hasAnyAccess]);

    return <NavigationTabs tabs={tabProps} />;
}

export default AdminTabs;
