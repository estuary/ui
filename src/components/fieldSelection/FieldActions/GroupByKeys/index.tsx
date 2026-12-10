import type { BaseButtonProps } from 'src/components/fieldSelection/types';
import type { FieldSelection } from 'src/stores/Binding/slices/FieldSelection';

import { useEffect, useState } from 'react';

import {
    Box,
    Button,
    DialogActions,
    DialogContent,
    DialogTitle,
    Stack,
    Typography,
} from '@mui/material';

import { useLeaf } from 'react-semantic-tree';

import ExplicitKey from 'src/components/fieldSelection/FieldActions/GroupByKeys/ExplicitKey';
import GroupByKeysForm from 'src/components/fieldSelection/FieldActions/GroupByKeys/Form';
import ImplicitKey from 'src/components/fieldSelection/FieldActions/GroupByKeys/ImplicitKey';
import SaveButton from 'src/components/fieldSelection/FieldActions/GroupByKeys/SaveButton';
import { SemanticDialog as Dialog } from 'src/components/shared/Semantic/Dialog';
import { useBinding_groupBy } from 'src/stores/Binding/hooks';
import { useFormStateStore_isActive } from 'src/stores/FormState/hooks';

const TITLE_ID = 'configure-groupBy-keys-title';

const GroupByKeys = ({ bindingUUID, loading, selections }: BaseButtonProps) => {
    const { ref: configureGroupByRef } = useLeaf('Configure Group By', {
        bindingUUID,
    });

    const { ref: cancelGroupByRef } = useLeaf('Cancel Group By');

    const groupBy = useBinding_groupBy(bindingUUID);

    const formActive = useFormStateStore_isActive();

    const [open, setOpen] = useState(false);
    const [localValues, setLocalValues] = useState<FieldSelection[]>([]);

    useEffect(() => {
        if (!selections) {
            return;
        }

        const { explicit } = groupBy;

        const explicitKeys = explicit
            .map((field) =>
                selections.findIndex((selection) => selection.field === field)
            )
            .filter((index) => index > -1)
            .map((index) => selections[index]);

        setLocalValues(explicitKeys);
    }, [groupBy, selections, open]);

    return (
        <>
            <Button
                ref={configureGroupByRef}
                disabled={formActive || !selections || selections.length === 0}
                onClick={() => {
                    setOpen(true);
                }}
                style={{ minWidth: 'fit-content' }}
                variant="outlined"
            >
                Group By
            </Button>

            <Dialog
                semantic={{ label: 'Group By' }}
                open={open}
                maxWidth="md"
                aria-labelledby={TITLE_ID}
            >
                <DialogTitle>Configure Materialization Group-By</DialogTitle>

                <DialogContent>
                    <Stack spacing={1} style={{ marginBottom: 24 }}>
                        <Typography style={{ width: 700 }}>
                            Select an ordered subset of scalar fields which will
                            be grouped over. If not specified, the key of the
                            source collection will be used.
                        </Typography>

                        <ImplicitKey bindingUUID={bindingUUID} />

                        <ExplicitKey bindingUUID={bindingUUID} />
                    </Stack>

                    <GroupByKeysForm
                        localValues={localValues}
                        options={selections ?? []}
                        setLocalValues={setLocalValues}
                    />
                </DialogContent>

                <DialogActions>
                    <Stack direction="row" spacing={1}>
                        <Button
                            ref={cancelGroupByRef}
                            component={Box}
                            disabled={loading}
                            onClick={() => {
                                setOpen(false);
                            }}
                            variant="text"
                        >
                            Cancel
                        </Button>

                        <SaveButton
                            bindingUUID={bindingUUID}
                            close={() => setOpen(false)}
                            loading={loading}
                            selections={localValues}
                        />
                    </Stack>
                </DialogActions>
            </Dialog>
        </>
    );
};

export default GroupByKeys;
