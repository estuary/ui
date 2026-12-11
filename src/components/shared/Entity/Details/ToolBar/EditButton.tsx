import type { ButtonProps } from '@mui/material';
import type { LiveSpecsQuery_details } from 'src/hooks/useLiveSpecs';

import { useEditorStore_specs } from 'src/components/editor/Store/hooks';
import EditLink from 'src/components/shared/Entity/EditLink';
import useGlobalSearchParams, {
    GlobalSearchParams,
} from 'src/hooks/searchParams/useGlobalSearchParams';
import {
    CUSTOM_CONNECTOR_EDIT_DISABLED,
    getCustomConnectorKindFromSpec,
} from 'src/utils/connector-utils';

interface Props {
    buttonVariant?: ButtonProps['variant'];
}

function EditButton({ buttonVariant }: Props) {
    const spec = useEditorStore_specs<LiveSpecsQuery_details>({
        localScope: true,
    });
    const catalogName = useGlobalSearchParams(GlobalSearchParams.CATALOG_NAME);

    if (!spec?.[0].id) {
        return null;
    }

    return (
        <EditLink
            liveSpecId={spec[0].id}
            name={catalogName}
            variant={buttonVariant ?? 'contained'}
            disabledReason={
                getCustomConnectorKindFromSpec(
                    spec[0].spec,
                    spec[0].connector_id
                )
                    ? CUSTOM_CONNECTOR_EDIT_DISABLED
                    : undefined
            }
        />
    );
}

export default EditButton;
