import {
    Drawer,
    drawerClasses,
    IconButton,
    Toolbar,
    Typography,
} from '@mui/material';

import { Xmark } from 'iconoir-react';
import { useLeaf } from 'react-semantic-tree';

import SidePanelIframe from 'src/components/sidePanelDocs/Iframe';
import { useShowSidePanelDocs } from 'src/context/SidePanelDocs';
import { logRocketEvent } from 'src/services/shared';
import { CustomEvents } from 'src/services/types';

interface Props {
    show: boolean;
}

function DocsSidePanel({ show }: Props) {
    const { ref: actionRef } = useLeaf('Close Connector Help');

    const { setShowDocs } = useShowSidePanelDocs();

    return (
        <Drawer
            anchor="right"
            variant="permanent"
            className="pane-content"
            sx={{
                width: '100%',
                [`& .${drawerClasses.paper}`]: {
                    width: '100%',
                    boxSizing: 'border-box',
                    position: 'absolute',
                    borderLeft: 'none',
                },
            }}
            open={show}
        >
            <Toolbar
                sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    p: 1,
                }}
            >
                <Typography variant="h5" component="span">
                    Connector Help
                </Typography>

                <IconButton
                    ref={actionRef}
                    size="small"
                    onClick={() => {
                        logRocketEvent(CustomEvents.HELP_DOCS, {
                            show: false,
                        });
                        setShowDocs(false);
                    }}
                    sx={{ color: (theme) => theme.palette.text.primary }}
                >
                    <Xmark />
                </IconButton>
            </Toolbar>

            <SidePanelIframe show={show} />
        </Drawer>
    );
}

export default DocsSidePanel;
