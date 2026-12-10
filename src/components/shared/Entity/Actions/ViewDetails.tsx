import { Button } from '@mui/material';

import { useLeaf } from 'react-semantic-tree';

import useEntityWorkflowHelpers from 'src/components/shared/Entity/hooks/useEntityWorkflowHelpers';
import { entityHeaderButtonSx } from 'src/context/Theme';

function EntityViewDetails() {
    const { ref: viewDetailsRef } = useLeaf('View Details');

    const { exit } = useEntityWorkflowHelpers();

    return (
        <Button
            ref={viewDetailsRef}
            onClick={async (event) => {
                event.preventDefault();
                exit();
            }}
            sx={entityHeaderButtonSx}
        >
            See Details
        </Button>
    );
}

export default EntityViewDetails;
