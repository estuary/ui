import type { StatsFilter } from 'src/api/stats';
import type { SelectTableStoreNames } from 'src/stores/names';
import type { SelectableTableStore } from 'src/stores/Tables/Store';

import React, { useState } from 'react';

import {
    Button,
    Divider,
    ListItem,
    Menu,
    Stack,
    Typography,
} from '@mui/material';

import { Calendar } from 'iconoir-react';
import { useLeaf } from 'react-semantic-tree';

import DateFilterOption from 'src/components/filters/Date/FilterOption';
import { SemanticMenuSurface } from 'src/components/shared/Semantic/Select';
import { useZustandStore } from 'src/context/Zustand/provider';
import messages from 'src/lang/en-US';
import { selectableTableStoreSelectors } from 'src/stores/Tables/Store';

interface Props {
    header: string;
    disabled: boolean;
    selectableTableStoreName: SelectTableStoreNames;
}

function DateFilter({ disabled, header, selectableTableStoreName }: Props) {
    const { ref: openStatsRangeRef } = useLeaf('Open Stats Range');

    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const open = Boolean(anchorEl);

    const statsFilter = useZustandStore<
        SelectableTableStore,
        SelectableTableStore['statsFilter']
    >(selectableTableStoreName, selectableTableStoreSelectors.statsFilter.get);

    const setStatsFilter = useZustandStore<
        SelectableTableStore,
        SelectableTableStore['setStatsFilter']
    >(selectableTableStoreName, selectableTableStoreSelectors.statsFilter.set);

    const handlers = {
        closeMenu: () => {
            setAnchorEl(null);
        },
        openMenu: (event: React.MouseEvent<HTMLButtonElement>) => {
            setAnchorEl(event.currentTarget);
        },
        setFilter: (option: StatsFilter) => {
            setStatsFilter(option);
            handlers.closeMenu();
        },
    };

    const optionProps = {
        currentOption: statsFilter,
        onClick: handlers.setFilter,
    };

    return (
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center', pr: 2 }}>
            <Typography
                component="span"
                sx={{ mt: 0.5, fontWeight: 500, whiteSpace: 'nowrap' }}
            >
                {header}
            </Typography>

            <Button
                ref={openStatsRangeRef}
                id="stat-filter-selector-button"
                aria-controls={open ? 'stat-filter-selector-menu' : undefined}
                aria-haspopup="true"
                aria-expanded={open ? 'true' : undefined}
                aria-label="Stats Range Menu"
                onClick={handlers.openMenu}
                disabled={disabled}
                variant="text"
                color="primary"
                sx={{ whiteSpace: 'nowrap' }}
                endIcon={<Calendar style={{ fontSize: 13 }} />}
            >
                {messages[`filter.time.${statsFilter}`]}
            </Button>

            <Menu
                slotProps={{ paper: { component: SemanticMenuSurface } }}
                id="stat-filter-selector-menu"
                anchorEl={anchorEl}
                open={open}
                onClose={handlers.closeMenu}
                anchorOrigin={{
                    vertical: 'bottom',
                    horizontal: 'left',
                }}
            >
                <ListItem>
                    <Typography sx={{ fontWeight: '500' }}>
                        Stats Range
                    </Typography>
                </ListItem>
                <Divider />
                <DateFilterOption {...optionProps} option="today" />
                <DateFilterOption {...optionProps} option="yesterday" />
                <DateFilterOption {...optionProps} option="thisWeek" />
                <DateFilterOption {...optionProps} option="lastWeek" />
                <DateFilterOption {...optionProps} option="thisMonth" />
                <DateFilterOption {...optionProps} option="lastMonth" />
                <DateFilterOption {...optionProps} option="allTime" />
            </Menu>
        </Stack>
    );
}

export default DateFilter;
