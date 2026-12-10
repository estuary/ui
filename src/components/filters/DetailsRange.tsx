import type { DataByHourRange } from 'src/components/graphs/types';

import React, { useState } from 'react';

import { Button, Menu, MenuItem, Stack, Typography } from '@mui/material';

import { Calendar } from 'iconoir-react';
import { useLeaf } from 'react-semantic-tree';

import { DataGrains } from 'src/components/graphs/types';
import { SemanticMenuSurface } from 'src/components/shared/Semantic/Select';
import { cardHeaderSx, linkButtonSx } from 'src/context/Theme';
import { getRangeLabel } from 'src/services/luxon';
import { useDetailsUsageStore } from 'src/stores/DetailsUsage/useDetailsUsageStore';

// TODO (details range) - we should probably not add many more predefined ranges and
//  start allowing a user to enter their own range manually.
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

    const range = useDetailsUsageStore((store) => store.range);
    const setRange = useDetailsUsageStore((store) => store.setRange);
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
                <MenuItem
                    ref={selectUsageRangeRef}
                    onClick={() =>
                        handlers.setFilter({
                            amount: 6,
                            grain: DataGrains.hourly,
                        })
                    }
                >
                    6 hours
                </MenuItem>
                <MenuItem
                    ref={selectUsageRange2Ref}
                    onClick={() =>
                        handlers.setFilter({
                            amount: 12,
                            grain: DataGrains.hourly,
                        })
                    }
                >
                    12 hours
                </MenuItem>
                <MenuItem
                    ref={selectUsageRange3Ref}
                    onClick={() =>
                        handlers.setFilter({
                            amount: 24,
                            grain: DataGrains.hourly,
                        })
                    }
                >
                    24 hours
                </MenuItem>
                <MenuItem
                    ref={selectUsageRange4Ref}
                    onClick={() =>
                        handlers.setFilter({
                            amount: 48,
                            grain: DataGrains.hourly,
                        })
                    }
                >
                    48 hours
                </MenuItem>
                <MenuItem
                    ref={selectUsageRange5Ref}
                    onClick={() =>
                        handlers.setFilter({
                            amount: 30,
                            grain: DataGrains.daily,
                        })
                    }
                >
                    30 days
                </MenuItem>
                <MenuItem
                    ref={selectUsageRange6Ref}
                    onClick={() =>
                        handlers.setFilter({
                            amount: 13, // Ensure we include the previous year's current month
                            grain: DataGrains.monthly,
                        })
                    }
                >
                    Year
                </MenuItem>
            </Menu>
        </Stack>
    );
}

export default DetailsRange;
