import type { BaseButtonProps } from 'src/components/fieldSelection/types';

import { Button } from '@mui/material';

import { useLeaf } from 'react-semantic-tree';

import { useBindingStore } from 'src/stores/Binding/Store';
import { useFormStateStore_isActive } from 'src/stores/FormState/hooks';
import { hasLength } from 'src/utils/misc-utils';

const ExcludeAllButton = ({
    bindingUUID,
    loading,
    selections,
}: BaseButtonProps) => {
    const { ref: excludeAllFieldsRef } = useLeaf('Exclude All Fields', {
        bindingUUID,
    });

    const setMultiSelection = useBindingStore(
        (state) => state.setMultiSelection
    );

    const formActive = useFormStateStore_isActive();

    return (
        <Button
            ref={excludeAllFieldsRef}
            disabled={loading || formActive || !hasLength(selections)}
            onClick={() => {
                if (!selections) {
                    // TODO: display error.

                    return;
                }

                setMultiSelection(
                    bindingUUID,
                    selections.map(({ field }) => field),
                    'exclude'
                );
            }}
            style={{ textWrap: 'nowrap' }}
            variant="outlined"
        >
            Exclude All
        </Button>
    );
};

export default ExcludeAllButton;
