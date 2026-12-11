import type { ReactNode } from 'react';
import type { PickerProps } from 'src/components/shared/pickers/types';
import type { BaseComponentProps } from 'src/types';

import { Box, IconButton, Popover } from '@mui/material';
import { useForkRef } from '@mui/material/utils';
import { LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';

import { bindFocus, bindPopover } from 'material-ui-popup-state/hooks';
import { Branch, useLeaf } from 'react-semantic-tree';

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
    const { ref: openPickerRef } = useLeaf('Open Date Or Time Picker');
    const { ref: interactRef } = useLeaf('Choose Date Or Time');
    const mergedRef = useForkRef(buttonRef, openPickerRef);

    return (
        <>
            <Box sx={{ paddingTop: 2 }}>
                <IconButton
                    aria-label={iconAriaLabel}
                    disabled={!enabled}
                    ref={mergedRef}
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
                    <Branch>
                        <Box ref={interactRef}>{children}</Box>
                    </Branch>
                </LocalizationProvider>
            </Popover>
        </>
    );
}

export default DateOrTimePickerWrapper;
