import type { AddCollectionDialogCTAProps } from 'src/components/shared/Entity/types';

import { Button } from '@mui/material';

import { useLeaf } from 'react-semantic-tree';

function DefaultCancelButton({ toggle }: AddCollectionDialogCTAProps) {
    const { ref: cancelCollectionSelectionRef } = useLeaf(
        'Cancel Collection Selection'
    );

    return (
        <Button
            ref={cancelCollectionSelectionRef}
            variant="outlined"
            onClick={() => {
                toggle(false);
            }}
        >
            Cancel
        </Button>
    );
}

export default DefaultCancelButton;
