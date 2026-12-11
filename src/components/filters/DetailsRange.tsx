import type { DataByHourRange } from 'src/components/graphs/types';

import React, { useState } from 'react';

import { Button, Menu, MenuItem, Stack, Typography } from '@mui/material';

import { useShallow } from 'zustand/react/shallow';

import { Calendar } from 'iconoir-react';
import { useIntl } from 'react-intl';

import { DataGrains } from 'src/components/graphs/types';
import { cardHeaderSx, linkButtonSx } from 'src/context/Theme';
import { getRangeLabelDescriptor } from 'src/services/luxon';
import { useDetailsUsageStore } from 'src/stores/DetailsUsage/useDetailsUsageStore';

// TODO (details range) - we should probably not add many more predefined ranges and
//  start allowing a user to enter their own range manually.
const rangeOptions: (DataByHourRange & { label: string })[] = [
    { label: '6 hours', amount: 6, grain: DataGrains.hourly },
    { label: '12 hours', amount: 12, grain: DataGrains.hourly },
    { label: '24 hours', amount: 24, grain: DataGrains.hourly },
    { label: '48 hours', amount: 48, grain: DataGrains.hourly },
    { label: '30 days', amount: 30, grain: DataGrains.daily },
    {
        label: 'Year',
        amount: 13, // Ensure we include the previous year's current month.
        grain: DataGrains.monthly,
    },
];

function DetailsRange() {
    const intl = useIntl();

    const [range, setRange] = useDetailsUsageStore(
        useShallow((store) => [store.range, store.setRange])
    );
    const selectedLabel = getRangeLabelDescriptor(range);

    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const open = Boolean(anchorEl);

    const handlers = {
        closeMenu: () => {
            setAnchorEl(null);
        },
        openMenu: (event: React.MouseEvent<HTMLButtonElement>) => {
            setAnchorEl(event.currentTarget);
        },
        setFilter: (newRange: DataByHourRange) => {
            setRange(newRange);
            handlers.closeMenu();
        },
    };

    return (
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
            <Typography id="hourly-filter-selector__label" sx={cardHeaderSx}>
                Usage over the past
            </Typography>

            <Button
                id="hourly-usage-filter-selector-button"
                aria-controls={
                    open ? 'hourly-usage-filter-selector-menu' : undefined
                }
                aria-haspopup="true"
                aria-expanded={open ? 'true' : undefined}
                aria-labelledby="hourly-filter-selector__label"
                variant="text"
                disableElevation
                endIcon={<Calendar style={{ fontSize: 13 }} />}
                onClick={handlers.openMenu}
                sx={{ ...linkButtonSx }}
            >
                {intl.formatMessage(
                    { id: selectedLabel.id },
                    selectedLabel.values
                )}
            </Button>

            <Menu
                id="hourly-usage-filter-selector-menu"
                anchorEl={anchorEl}
                open={open}
                onClose={handlers.closeMenu}
                anchorOrigin={{
                    vertical: 'bottom',
                    horizontal: 'left',
                }}
            >
                {rangeOptions.map(({ label, amount, grain }) => (
                    <MenuItem
                        key={`${grain}-${amount}`}
                        onClick={() => handlers.setFilter({ amount, grain })}
                    >
                        {label}
                    </MenuItem>
                ))}
            </Menu>
        </Stack>
    );
}

export default DetailsRange;
