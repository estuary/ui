import type { Dispatch, SetStateAction } from 'react';
import type { TabOptions } from 'src/components/editor/Bindings/types';
import type { MuiTabProps } from 'src/types';

import { useMemo } from 'react';

import { Box, Tabs } from '@mui/material';

import { SemanticTab as Tab } from 'src/components/shared/Semantic/Tab';
import messages from 'src/lang/en-US';

interface BindingTabsProps {
    selectedTab: number;
    setSelectedTab: Dispatch<SetStateAction<number>>;
}

export const tabProps: MuiTabProps<TabOptions>[] = [
    {
        label: 'workflows.collectionSelector.tab.resourceConfig',
        value: 'config',
    },
    {
        label: 'workflows.collectionSelector.tab.collectionSchema',
        value: 'schema',
    },
];

function BindingsTabs({ selectedTab, setSelectedTab }: BindingTabsProps) {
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
            <Tabs value={selectedTab} aria-label="collection selection tabs">
                {tabs}
            </Tabs>
        </Box>
    );
}

export default BindingsTabs;
