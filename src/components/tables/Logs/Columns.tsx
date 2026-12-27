import type { RefCallback } from 'react';
import type { OpsLogFlowDocument } from 'src/types';

import { Box, Stack } from '@mui/material';

import FieldsExpandedCell from 'src/components/tables/cells/logs/FieldsExpandedCell';
import LevelCell from 'src/components/tables/cells/logs/LevelCell';
import MessageCell from 'src/components/tables/cells/logs/MessageCell';
import TimestampCell from 'src/components/tables/cells/logs/TimestampCell';
import { useDecryptedLog } from 'src/hooks/journals/useDecryptedLog';

interface RowProps {
    row: OpsLogFlowDocument;
    sizeRef: RefCallback<HTMLElement>;
    open: boolean;
    heightChanging: boolean;
}

export function LogsTableColumns({
    row,
    sizeRef,
    open,
    heightChanging,
}: RowProps) {
    const { log, hasOverlay, failed } = useDecryptedLog(row);

    return (
        <Stack
            ref={sizeRef}
            // Rows with an overlay are masked by LogRocket and ignored by PostHog.
            data-private={hasOverlay ? true : undefined}
            className={hasOverlay ? 'ph-no-capture' : undefined}
        >
            <Box>
                <LevelCell expanded={open} row={row} />

                <TimestampCell ts={row.ts} />

                <MessageCell message={log.message} fields={log.fields} />
            </Box>
            <FieldsExpandedCell
                decryptFailed={failed}
                fields={log.fields}
                uuid={row._meta.uuid}
                message={log.message}
                open={open}
                heightChanging={heightChanging}
            />
        </Stack>
    );
}
