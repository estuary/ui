import type { CustomConnectorDirection } from 'src/components/connectors/CustomConnectorIcon';

import { Avatar, Box } from '@mui/material';

import { CustomConnectorIcon } from 'src/components/connectors/CustomConnectorIcon';

interface Props {
    size?: number;
    iconPath?: string | null;
    // Colors the fallback tile shown when there is no logo
    direction?: CustomConnectorDirection;
}

const defaultSize = 20;

function ConnectorIcon({
    size = defaultSize,
    iconPath,
    direction = 'capture',
}: Props) {
    return (
        <Box style={{ height: size, width: size }}>
            {iconPath ? (
                <Avatar
                    variant="rounded"
                    sx={{
                        background: 'transparent',
                        width: size,
                        height: size,
                    }}
                >
                    <img
                        width={size - 1}
                        height={size - 1}
                        src={iconPath}
                        loading="lazy"
                        alt=""
                        crossOrigin="anonymous"
                    />
                </Avatar>
            ) : (
                <CustomConnectorIcon direction={direction} size={size} />
            )}
        </Box>
    );
}

export default ConnectorIcon;
