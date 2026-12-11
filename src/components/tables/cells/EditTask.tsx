import { TableCell } from '@mui/material';

import EditLink from 'src/components/shared/Entity/EditLink';

interface Props {
    liveSpecId: string;
    name: string;
    disabledReason?: string;
}

function EditTask({ liveSpecId, name, disabledReason }: Props) {
    return (
        <TableCell
            sx={{
                maxWidth: 'min-content',
                textAlign: 'right',
            }}
        >
            <EditLink
                liveSpecId={liveSpecId}
                name={name}
                disabledReason={disabledReason}
            />
        </TableCell>
    );
}

export default EditTask;
