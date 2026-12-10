import type { Dispatch, SetStateAction } from 'react';
import type { TabOptions } from 'src/components/transformation/create/Config/types';
import type { MuiTabProps } from 'src/types';

import { useMemo } from 'react';

import { Box, Tabs } from '@mui/material';

import { SemanticTab as Tab } from 'src/components/shared/Semantic/Tab';
import messages from 'src/lang/en-US';

interface CatalogTabsProps {
    selectedTab: number;
    setSelectedTab: Dispatch<SetStateAction<number>>;
}

export const tabProps: MuiTabProps<TabOptions>[] = [
    {
        label: 'newTransform.config.tab.basicSettings',
        value: 'basic',
    },
    {
        label: 'newTransform.config.tab.advancedSettings',
        value: 'advanced',
    },
];

function DerivationCatalogEditorTabs({
    selectedTab,
    setSelectedTab,
}: CatalogTabsProps) {
    const tabs = useMemo(
        () =>
            tabProps.map((tabProp, index) => (
                <Tab
                    key={`collection-selection-tabs-${tabProp.label}`}
                    label={messages[tabProp.label] ?? tabProp.label}
                    onClick={() => setSelectedTab(index)}
                    sx={{
                        '&:hover': {
                            backgroundColor: 'transparent',
                        },
                    }}
                />
            )),
        [setSelectedTab]
    );

    return (
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
            <Tabs value={selectedTab} aria-label="derivation catalog tabs">
                {tabs}
            </Tabs>
        </Box>
    );
}

export default DerivationCatalogEditorTabs;
