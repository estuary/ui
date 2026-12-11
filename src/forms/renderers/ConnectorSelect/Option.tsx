import { Box } from '@mui/material';

import { useLeaf } from 'react-semantic-tree';

import ConnectorName from 'src/components/connectors/ConnectorName';

interface Props {
    renderOptionProps: any;
    option: any;
}

function ConnectorOption({ renderOptionProps, option }: Props) {
    const { ref: actionRef } = useLeaf('Select Connector', {
        connectorId: option.value.id,
        connectorTitle: option.label,
    });

    const { value, label } = option;

    return (
        <Box ref={actionRef} component="li" {...renderOptionProps}>
            <ConnectorName
                iconPath={value.iconPath}
                title={label}
                iconSize={30}
            />
        </Box>
    );
}

export default ConnectorOption;
