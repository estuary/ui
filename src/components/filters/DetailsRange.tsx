import type { DataByHourRange } from 'src/components/graphs/types';

import React, { useState } from 'react';

import { Button, Menu, MenuItem, Stack, Typography } from '@mui/material';

import { useShallow } from 'zustand/react/shallow';

import { Calendar } from 'iconoir-react';
import { useLeaf } from 'react-semantic-tree';

import { DataGrains } from 'src/components/graphs/types';
import { SemanticMenuSurface } from 'src/components/shared/Semantic/Select';
import { cardHeaderSx, linkButtonSx } from 'src/context/Theme';
import { getRangeLabel } from 'src/services/luxon';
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
    const { ref: openUsageRangeRef } = useLeaf('Open Usage Range');

    const { ref: selectUsageRangeRef } = useLeaf('Select Usage Range', {
        hours: 6,
    });

    const { ref: selectUsageRange2Ref } = useLeaf('Select Usage Range', {
        hours: 12,
    });

    const { ref: selectUsageRange3Ref } = useLeaf('Select Usage Range', {
        hours: 24,
    });

    const { ref: selectUsageRange4Ref } = useLeaf('Select Usage Range', {
        hours: 48,
    });

    const { ref: selectUsageRange5Ref } = useLeaf('Select Usage Range', {
        days: 30,
    });

    const { ref: selectUsageRange6Ref } = useLeaf('Select Usage Range', {
        months: 13,
    });

    const rangeRefs: Record<string, typeof selectUsageRangeRef> = {
        [`${DataGrains.hourly}-6`]: selectUsageRangeRef,
        [`${DataGrains.hourly}-12`]: selectUsageRange2Ref,
        [`${DataGrains.hourly}-24`]: selectUsageRange3Ref,
        [`${DataGrains.hourly}-48`]: selectUsageRange4Ref,
        [`${DataGrains.daily}-30`]: selectUsageRange5Ref,
        [`${DataGrains.monthly}-13`]: selectUsageRange6Ref,
    };

    const [range, setRange] = useDetailsUsageStore(
        useShallow((store) => [store.range, store.setRange])
    );
    const selectedLabel = getRangeLabel(range);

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
                ref={openUsageRangeRef}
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
                {selectedLabel}
            </Button>

            <Menu
                slotProps={{ paper: { component: SemanticMenuSurface } }}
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
                        ref={rangeRefs[`${grain}-${amount}`]}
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
