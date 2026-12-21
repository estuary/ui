import type { ReactNode } from 'react';
import type { PickerProps } from 'src/components/shared/pickers/types';
import type { BaseComponentProps } from 'src/types';

import { Box, IconButton, Popover } from '@mui/material';
import { LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';

import { bindFocus, bindPopover } from 'material-ui-popup-state/hooks';

import {
    DEFAULT_ANCHOR_ORIGIN,
    DEFAULT_TRANSFORM_ORIGIN,
} from 'src/components/shared/pickers/shared';

interface Props
    extends Pick<PickerProps, 'buttonRef' | 'enabled' | 'state'>,
        BaseComponentProps {
    icon: ReactNode;
    iconAriaLabel: string;
}

function DateOrTimePickerWrapper({
    children,
    enabled,
    buttonRef,
    state,
    icon,
    iconAriaLabel,
}: Props) {
    return (
        <>
            <Box sx={{ paddingTop: 2 }}>
                <IconButton
                    aria-label={iconAriaLabel}
                    disabled={!enabled}
                    ref={buttonRef}
                    {...bindFocus(state)}
                >
                    {icon}
                </IconButton>
            </Box>

            <Popover
                {...bindPopover(state)}
                anchorOrigin={DEFAULT_ANCHOR_ORIGIN}
                transformOrigin={DEFAULT_TRANSFORM_ORIGIN}
            >
                <LocalizationProvider dateAdapter={AdapterDateFns}>
                    {children}
                </LocalizationProvider>
            </Popover>
        </>
    );
}

export default DateOrTimePickerWrapper;
