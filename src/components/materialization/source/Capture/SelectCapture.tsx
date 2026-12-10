import { useEffect, useMemo, useRef, useState } from 'react';

import { Button } from '@mui/material';

import { isString } from 'lodash';
import { useLeaf } from 'react-semantic-tree';

import { useEditorStore_queryResponse_draftSpecs } from 'src/components/editor/Store/hooks';
import AddSourceCaptureToSpecButton from 'src/components/materialization/source/Capture/AddSourceCaptureToSpecButton';
import AddDialog from 'src/components/shared/Entity/AddDialog';
import { useEntityWorkflow_Editing } from 'src/context/Workflow';
import { useFormStateStore_isActive } from 'src/stores/FormState/hooks';
import { useSourceCaptureStore } from 'src/stores/SourceCapture/Store';
import { readSourceCaptureDefinitionFromSpec } from 'src/utils/entity-utils';

const DIALOG_ID = 'add-source-capture-search-dialog';

function SelectCapture() {
    const { ref: selectSourceCaptureRef } = useLeaf('Select Source Capture');

    const formActive = useFormStateStore_isActive();
    const isEdit = useEntityWorkflow_Editing();
    const defaultedOnce = useRef(false);

    const draftSpecs = useEditorStore_queryResponse_draftSpecs();

    const sourceCapture = useSourceCaptureStore((state) => state.sourceCapture);
    const setSourceCapture = useSourceCaptureStore(
        (state) => state.setSourceCapture
    );

    const [open, setOpen] = useState<boolean>(false);

    const toggleDialog = (args: any) =>
        setOpen(typeof args === 'boolean' ? args : !open);

    const handleModifyClick = () => {
        toggleDialog(true);
    };

    const existingSourceCaptureDefinition = useMemo(
        () =>
            draftSpecs.length > 0
                ? readSourceCaptureDefinitionFromSpec(draftSpecs[0].spec)
                : null,
        [draftSpecs]
    );

    const showLoading = useMemo(
        () => isEdit && draftSpecs.length === 0,
        [draftSpecs, isEdit]
    );

    // Put this in a memo - otherwise the dialog keeps rendering
    const selectedCollections = useMemo(
        () => (sourceCapture ? [sourceCapture] : []),
        [sourceCapture]
    );

    useEffect(() => {
        // Hydrate the sourceCapture from the draft one time
        if (
            !defaultedOnce.current &&
            isString(existingSourceCaptureDefinition?.capture)
        ) {
            setSourceCapture(existingSourceCaptureDefinition?.capture);
            defaultedOnce.current = true;
        }
    }, [existingSourceCaptureDefinition?.capture, setSourceCapture]);

    return (
        <>
            <Button
                ref={selectSourceCaptureRef}
                disabled={showLoading || formActive}
                onClick={handleModifyClick}
            >
                {showLoading ? 'Loading...' : 'modify'}
            </Button>

            <AddDialog
                entity="capture"
                id={DIALOG_ID}
                open={open}
                PrimaryCTA={AddSourceCaptureToSpecButton}
                selectedCollections={selectedCollections}
                toggle={toggleDialog}
                title="Captures"
            />
        </>
    );
}

export default SelectCapture;
