import { useCallback, useEffect } from 'react';

import { Button } from '@mui/material';

import { useLeaf } from 'react-semantic-tree';

import {
    useBindingsEditorStore_editModeEnabled,
    useBindingsEditorStore_setEditModeEnabled,
} from 'src/components/editor/Bindings/Store/hooks';
import useDisableSchemaEditing from 'src/hooks/useDisableSchemaEditing';
import { logRocketEvent } from 'src/services/shared';
import { CustomEvents } from 'src/services/types';
import { useFormStateStore_isActive } from 'src/stores/FormState/hooks';

function SchemaEditToggle() {
    const { ref: toggleSchemaEditorRef } = useLeaf('Toggle Schema Editor');

    const formActive = useFormStateStore_isActive();
    const editModeEnabled = useBindingsEditorStore_editModeEnabled();
    const setEditModeEnabled = useBindingsEditorStore_setEditModeEnabled();

    const disableSchemaEditing = useDisableSchemaEditing();

    const toggleEditMode = useCallback(
        (forced?: boolean) => {
            logRocketEvent(CustomEvents.COLLECTION_SCHEMA, {
                operation: 'edit',
                enabled: !editModeEnabled,
            });

            setEditModeEnabled(forced ?? !editModeEnabled);
        },
        [editModeEnabled, setEditModeEnabled]
    );

    useEffect(() => {
        if (disableSchemaEditing) {
            toggleEditMode(false);
        }
    }, [disableSchemaEditing, toggleEditMode]);

    return (
        <Button
            ref={toggleSchemaEditorRef}
            onClick={() => {
                toggleEditMode();
            }}
            disabled={formActive || disableSchemaEditing}
        >
            {editModeEnabled ? 'Close' : 'Edit'}
        </Button>
    );
}

export default SchemaEditToggle;
