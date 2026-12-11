import type { GroupedProgressDialogProps } from 'src/components/tables/RowActions/types';

import { useCallback, useEffect, useState } from 'react';

import {
    Button,
    DialogActions,
    DialogContent,
    DialogTitle,
    Stack,
    Typography,
} from '@mui/material';

import { useLeaf } from 'react-semantic-tree';

function GroupedProgressDialog({
    selectedEntities,
    finished,
    renderComponent,
}: GroupedProgressDialogProps) {
    const { ref: actionRef } = useLeaf('Close Bulk Action Progress');

    const [done, setDone] = useState(false);
    const [finishedCount, setFinishedCount] = useState(0);

    const onClose = () => {
        setFinishedCount(0);
        finished();
    };

    const onFinish = useCallback(() => {
        if (done) {
            return;
        }

        setFinishedCount((prev) => prev + 1);
    }, [done]);

    useEffect(() => {
        if (finishedCount > 0) {
            setDone(true);
        }
    }, [finishedCount]);

    return (
        <>
            <DialogTitle>
                <Typography component="div" variant="h6">
                    {done ? 'Done' : 'In Progress'}
                </Typography>
            </DialogTitle>

            <DialogContent>
                <Stack direction="column" spacing={2}>
                    {selectedEntities.length > 0
                        ? renderComponent(selectedEntities, onFinish)
                        : null}
                </Stack>
            </DialogContent>

            <DialogActions sx={{ p: 3 }}>
                <Button ref={actionRef} onClick={onClose} disabled={!done}>
                    Close
                </Button>
            </DialogActions>
        </>
    );
}

export default GroupedProgressDialog;
