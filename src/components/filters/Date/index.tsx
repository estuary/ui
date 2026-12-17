import type { StatsFilter } from 'src/api/stats';

import React, { useState } from 'react';

import {
    Button,
    Divider,
    ListItem,
    Menu,
    MenuItem,
    Typography,
} from '@mui/material';

import { Calendar } from 'iconoir-react';

import { STATS_FILTERS } from 'src/api/stats';

const LABELS: Record<StatsFilter, string> = {
    today: 'Today',
    yesterday: 'Yesterday',
    thisWeek: 'This Week',
    lastWeek: 'Last Week',
    thisMonth: 'This Month',
    lastMonth: 'Last Month',
    allTime: 'All Time',
};

interface Props {
    disabled: boolean;
    filter: StatsFilter;
    onChange: (filter: StatsFilter) => void;
}

function DateFilter({ disabled, filter, onChange }: Props) {
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const open = Boolean(anchorEl);

    const handlers = {
        closeMenu: () => {
            setAnchorEl(null);
        },
        openMenu: (event: React.MouseEvent<HTMLButtonElement>) => {
            setAnchorEl(event.currentTarget);
        },
        setFilter: (option: StatsFilter) => {
            onChange(option);
            handlers.closeMenu();
        },
    };

    return (
        <>
            <Button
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
                {LABELS[filter]}
            </Button>

            <Menu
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
                {STATS_FILTERS.map((option) => (
                    <MenuItem
                        key={option}
                        onClick={() => handlers.setFilter(option)}
                        selected={option === filter}
                    >
                        {LABELS[option]}
                    </MenuItem>
                ))}
            </Menu>
        </>
    );
}

export default DateFilter;
