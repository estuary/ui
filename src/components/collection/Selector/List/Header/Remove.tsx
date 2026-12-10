import { Box, IconButton, Tooltip } from '@mui/material';

import { Xmark } from 'iconoir-react';
import { useLeaf } from 'react-semantic-tree';

interface Props {
    itemType: string;
    onClick: (event: any) => void;
    disabled?: boolean;
}

function CollectionSelectorHeaderRemove({
    disabled,
    itemType,
    onClick,
}: Props) {
    const { ref: removeCollectionRef } = useLeaf('Remove Collection');

    return (
        <Tooltip title={`Remove ${itemType} in the list below`}>
            <Box>
                <IconButton
                    ref={removeCollectionRef}
                    disabled={disabled}
                    onClick={onClick}
                    size="small"
                    sx={{
                        color: (theme) => theme.palette.text.primary,
                    }}
                >
                    <Xmark />
                </IconButton>
            </Box>
        </Tooltip>
    );
}

export default CollectionSelectorHeaderRemove;
