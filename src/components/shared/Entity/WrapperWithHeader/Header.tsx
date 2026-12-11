import type { BaseComponentProps } from 'src/types';

import {
    AccordionSummary,
    accordionSummaryClasses,
    Fade,
    Typography,
    useTheme,
} from '@mui/material';

import { NavArrowDown } from 'iconoir-react';
import { useLeaf } from 'react-semantic-tree';

interface Props extends BaseComponentProps {
    expanded: boolean;
    disableClose?: boolean;
    readOnly?: boolean;
}

function Header({ children, disableClose, expanded, readOnly }: Props) {
    const { ref: actionRef } = useLeaf('Toggle Configuration Section', {
        expanded,
    });

    const theme = useTheme();

    return (
        <AccordionSummary
            ref={actionRef}
            expandIcon={
                !disableClose ? (
                    <NavArrowDown
                        style={{ color: theme.palette.text.primary }}
                    />
                ) : undefined
            }
            sx={{
                backgroundColor:
                    theme.palette.mode === 'dark' ? 'transparent' : 'white',
                [`& .${accordionSummaryClasses.content}`]: {
                    alignItems: 'center',
                },
            }}
        >
            {children}

            <Fade in={!expanded}>
                <Typography component="span" sx={{ ml: 'auto', mr: 1 }}>
                    {readOnly ? 'Expand to view' : 'Expand to edit'}
                </Typography>
            </Fade>
        </AccordionSummary>
    );
}

export default Header;
