import type { PostgrestError } from '@supabase/postgrest-js';
import type { BaseProjectionProps } from 'src/components/projections/types';
import type { ProjectionMetadata } from 'src/stores/Workflow/slices/Projections';
import type { BaseDialogProps } from 'src/types';

import { useState } from 'react';

import {
    Box,
    Button,
    DialogActions,
    DialogContent,
    DialogTitle,
    Typography,
} from '@mui/material';

import { useLeaf } from 'react-semantic-tree';

import FieldEditor from 'src/components/projections/Edit/FieldEditor';
import { TITLE_ID } from 'src/components/projections/Edit/shared';
import Error from 'src/components/shared/Error';
import { SemanticDialog as Dialog } from 'src/components/shared/Semantic/Dialog';
import { useUpdateDraftedProjection } from 'src/hooks/projections/useUpdateDraftedProjection';
import { logRocketConsole, logRocketEvent } from 'src/services/shared';
import { CustomEvents } from 'src/services/types';
import { useBinding_currentCollection } from 'src/stores/Binding/hooks';
import { useWorkflowStore } from 'src/stores/Workflow/Store';

function EditProjectionDialog({
    field,
    open,
    pointer,
    setOpen,
}: BaseDialogProps & BaseProjectionProps) {
    const { ref: actionRef } = useLeaf('Cancel Field Rename');

    const { ref: alternativeActionRef } = useLeaf('Apply Field Rename');

    const { setSingleProjection } = useUpdateDraftedProjection();

    const currentCollection = useBinding_currentCollection();
    const setSingleStoredProjection = useWorkflowStore(
        (state) => state.setSingleProjection
    );

    const [fieldInput, setFieldInput] = useState('');
    const [fieldInputInvalid, setFieldInputInvalid] = useState(false);

    const [saving, setSaving] = useState(false);
    const [serverError, setServerError] = useState<PostgrestError | null>(null);

    return (
        <Dialog
            semantic={{ label: 'Rename Projection' }}
            aria-labelledby={TITLE_ID}
            maxWidth="md"
            open={open}
            style={{ minWidth: 500 }}
        >
            <DialogTitle>Alternate Name</DialogTitle>

            <DialogContent>
                {serverError ? (
                    <Box style={{ marginBottom: 16 }}>
                        <Error condensed error={serverError} severity="error" />
                    </Box>
                ) : null}

                <Typography sx={{ mb: 3 }}>
                    Add a projection to rename a field in all associated
                    materializations. After adding a projection, backfill the
                    materialization to ensure it is populated with historical
                    data.
                </Typography>

                <FieldEditor
                    disabled={saving}
                    input={fieldInput}
                    inputInvalid={fieldInputInvalid}
                    setInput={setFieldInput}
                    setInputInvalid={setFieldInputInvalid}
                    value={field}
                />
            </DialogContent>

            <DialogActions>
                <Button
                    ref={actionRef}
                    onClick={() => {
                        setFieldInput('');
                        setServerError(null);
                        setOpen(false);
                    }}
                    variant="text"
                >
                    Cancel
                </Button>

                <Button
                    ref={alternativeActionRef}
                    disabled={
                        fieldInput.trim().length === 0 ||
                        fieldInputInvalid ||
                        saving
                    }
                    onClick={() => {
                        setSaving(true);
                        setServerError(null);

                        const formattedFieldInput = fieldInput.trim();

                        if (
                            formattedFieldInput.length === 0 ||
                            !pointer ||
                            !currentCollection
                        ) {
                            logRocketEvent(CustomEvents.PROJECTION, {
                                error: true,
                                operation: 'set',
                            });
                            logRocketConsole(
                                `${CustomEvents.PROJECTION}:add:not_attempted`,
                                {
                                    collectionMissing: !currentCollection,
                                    inputMissing:
                                        formattedFieldInput.length === 0,
                                    pointerMissing: !pointer,
                                }
                            );

                            return;
                        }

                        const metadata: ProjectionMetadata = {
                            field: formattedFieldInput,
                            location: pointer,
                        };

                        setSingleProjection(
                            currentCollection,
                            formattedFieldInput,
                            pointer
                        ).then(
                            () => {
                                setSingleStoredProjection(
                                    metadata,
                                    currentCollection
                                );

                                logRocketEvent(CustomEvents.PROJECTION, {
                                    collection: currentCollection,
                                    operation: 'set',
                                });
                                logRocketConsole(
                                    `${CustomEvents.PROJECTION}:add:success`,
                                    { metadata }
                                );

                                setSaving(false);
                                setFieldInput('');
                                setOpen(false);
                            },
                            (error) => {
                                logRocketEvent(CustomEvents.PROJECTION, {
                                    collection: currentCollection,
                                    error: true,
                                    operation: 'set',
                                });
                                logRocketConsole(
                                    `${CustomEvents.PROJECTION}:add:failed`,
                                    {
                                        error,
                                        metadata,
                                    }
                                );

                                setSaving(false);
                                setServerError(error);
                            }
                        );
                    }}
                    variant="outlined"
                >
                    Apply
                </Button>
            </DialogActions>
        </Dialog>
    );
}

export default EditProjectionDialog;
