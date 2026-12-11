import type { CustomConnectorDirection } from 'src/components/connectors/CustomConnectorIcon';

import { Box, TableCell, Tooltip } from '@mui/material';

import ConnectorIcon from 'src/components/connectors/ConnectorIcon';
import {
    getCustomConnectorKind,
    getCustomConnectorTitle,
} from 'src/utils/connector-utils';

interface Props {
    connectorId: string | null;
    connectorImage: string | null;
    connectorImageName: string | null;
    connectorImageTag: string | null;
    connectorName: string | null;
    direction: CustomConnectorDirection;
}

const iconSize = 40;

function Connector({
    connectorId,
    connectorImage,
    connectorImageName,
    connectorImageTag,
    connectorName,
    direction,
}: Props) {
    const imagePath = connectorImageName
        ? `${connectorImageName}${connectorImageTag ?? ''}`
        : null;
    const customKind = getCustomConnectorKind(connectorId, connectorImageName);

    const title = customKind
        ? getCustomConnectorTitle(customKind, direction, imagePath)
        : (connectorName ?? imagePath ?? '');

    return (
        <TableCell
            sx={{
                minWidth: iconSize,
                maxWidth: 'min-content',
            }}
        >
            <Tooltip title={title} placement="bottom-start">
                <Box>
                    <ConnectorIcon
                        iconPath={connectorImage}
                        size={iconSize}
                        direction={direction}
                    />
                </Box>
            </Tooltip>
        </TableCell>
    );
}

export default Connector;
