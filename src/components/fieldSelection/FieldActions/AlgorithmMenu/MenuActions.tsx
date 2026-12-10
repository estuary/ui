import type { MenuActionProps } from 'src/components/fieldSelection/types';

import { Box, Button, Stack } from '@mui/material';

import { useLeaf } from 'react-semantic-tree';

import SaveButton from 'src/components/fieldSelection/FieldActions/AlgorithmMenu/SaveButton';

export default function MenuActions({
    close,
    disabled,
    handleClick,
    selectionAlgorithm,
}: MenuActionProps) {
    const { ref: cancelFieldDepthRef } = useLeaf('Cancel Field Depth');

    return (
        <Stack
            direction="row"
            spacing={1}
            style={{ paddingBottom: 4, justifyContent: 'flex-end' }}
        >
            <Button
                ref={cancelFieldDepthRef}
                component={Box}
                disabled={disabled}
                onClick={close}
                variant="text"
            >
                Cancel
            </Button>

            <SaveButton
                close={close}
                disabled={disabled}
                handleClick={handleClick}
                selectionAlgorithm={selectionAlgorithm}
            />
        </Stack>
    );
}
