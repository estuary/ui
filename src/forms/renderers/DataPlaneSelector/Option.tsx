import type { EnumOption } from '@jsonforms/core';

import { Stack } from '@mui/material';

import { useLeaf } from 'react-semantic-tree';

import DataPlane from 'src/components/shared/Entity/DataPlane';

interface Props {
    renderOptionProps: any;
    option: EnumOption;
}

function Option({ renderOptionProps, option }: Props) {
    const { ref: actionRef } = useLeaf('Select Data Plane', {
        dataPlaneId: option.value.id,
    });

    const { label, value } = option;

    return (
        <Stack
            ref={actionRef}
            {...renderOptionProps}
            component="li"
            direction="row"
        >
            <DataPlane
                dataPlaneName={value.dataPlaneName}
                formattedSuffix={label}
                hideScopeIcon
                logoSize={30}
                scope={value.scope}
            />
        </Stack>
    );
}

export default Option;
