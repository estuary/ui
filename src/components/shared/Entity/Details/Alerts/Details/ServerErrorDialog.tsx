import type { ServerErrorDialogProps } from 'src/components/shared/Entity/Details/Alerts/types';

import { useState } from 'react';

import { Box, Button, DialogContent, useTheme } from '@mui/material';

import { Expand } from 'iconoir-react';
import { useLeaf } from 'react-semantic-tree';

import ServerErrorDetail from 'src/components/shared/Alerts/ServerErrorDetails';
import DialogTitleWithClose from 'src/components/shared/Dialog/TitleWithClose';
import { SemanticDialog as Dialog } from 'src/components/shared/Semantic/Dialog';
import { defaultOutline } from 'src/context/Theme';

function ServerErrorDialog({
    datum,
    detail: { dataVal },
}: ServerErrorDialogProps) {
    const { ref: expandAlertDetailsRef } = useLeaf('Expand Alert Details', {
        alertType: datum.alertType,
    });

    const theme = useTheme();

    const [open, setOpen] = useState(false);

    const closeDialog = () => {
        setOpen(false);
    };

    // Just being safe on the rare case we do not get the data we're expecting
    if (!dataVal) {
        return null;
    }

    return (
        <>
            <Button
                ref={expandAlertDetailsRef}
                onClick={() => setOpen(true)}
                variant="contained"
                sx={{
                    height: 25,
                    minWidth: 'fit-content',
                    p: 0.25,
                    width: 25,
                }}
            >
                <Expand />
            </Button>
            <Dialog
                semantic={{ label: 'Alert Details' }}
                open={open}
                fullWidth
                maxWidth="lg"
                onClose={closeDialog}
            >
                <DialogTitleWithClose
                    id={`alert-details-${datum.firedAt}_${datum.alertType}`}
                    onClose={closeDialog}
                >
                    Alert Details
                </DialogTitleWithClose>

                <DialogContent>
                    <Box
                        sx={{
                            border: defaultOutline[theme.palette.mode],
                            height: '65vh',
                            width: '100%',
                        }}
                    >
                        <ServerErrorDetail val={dataVal} />
                    </Box>
                </DialogContent>
            </Dialog>
        </>
    );
}

export default ServerErrorDialog;
