import { useState } from 'react';

import { Button } from '@mui/material';

import { useLeaf } from 'react-semantic-tree';

import SQLDataPreviewDialog from 'src/components/transformation/create/Schema/SQLDataPreview/Dialog';

function SQLDataPreviewButton() {
    const { ref: previewSqlDataRef } = useLeaf('Preview SQL Data');

    const [open, setOpen] = useState(false);

    return (
        <>
            <Button
                ref={previewSqlDataRef}
                variant="text"
                onClick={() => {
                    setOpen(true);
                }}
            >
                Preview
            </Button>

            <SQLDataPreviewDialog open={open} setOpen={setOpen} />
        </>
    );
}

export default SQLDataPreviewButton;
