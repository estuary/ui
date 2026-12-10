import type { RowActionButtonProps } from 'src/components/tables/RowActions/Shared/types';
import type { RowConfirmation } from 'src/components/tables/RowActions/types';
import type { SelectableTableStore } from 'src/stores/Tables/Store';

import { useState } from 'react';

import { Button, Dialog } from '@mui/material';

import { useIntl } from 'react-intl';
import { useLeaf } from 'react-semantic-tree';

import ProgressDialog from 'src/components/tables/RowActions/ProgressDialog';
import { useConfirmationModalContext } from 'src/context/Confirmation';
import { useZustandStore } from 'src/context/Zustand/provider';
import { selectableTableStoreSelectors } from 'src/stores/Tables/Store';

function RowActionButton({
    message,
    renderConfirmationMessage,
    renderProgress,
    selectableTableStoreName,
}: Omit<RowActionButtonProps, 'messageID'> & { message: string }) {
    const confirmationModalContext = useConfirmationModalContext();

    const [showProgress, setShowProgress] = useState(false);
    const [targets, setTargets] = useState<RowConfirmation[]>([]);

    const selectedRows = useZustandStore<
        SelectableTableStore,
        SelectableTableStore['selected']
    >(selectableTableStoreName, selectableTableStoreSelectors.selected.get);

    const setAllSelected = useZustandStore<
        SelectableTableStore,
        SelectableTableStore['setAllSelected']
    >(selectableTableStoreName, selectableTableStoreSelectors.selected.setAll);

    const rows = useZustandStore<
        SelectableTableStore,
        SelectableTableStore['rows']
    >(selectableTableStoreName, selectableTableStoreSelectors.rows.get);

    const resetActionSettings = useZustandStore<
        SelectableTableStore,
        SelectableTableStore['resetActionSettings']
    >(
        selectableTableStoreName,
        selectableTableStoreSelectors.actionSettings.reset
    );

    const { ref } = useLeaf(message, { selectedCount: selectedRows.size });
    const hasSelections = selectedRows.size > 0;

    const handlers = {
        action: () => {
            if (hasSelections) {
                const selectedNames: string[] = [];
                const selectedSpecs: any[] = [];

                selectedRows.forEach((_value: any, key: string) => {
                    selectedNames.push(rows.get(key).catalog_name);
                    selectedSpecs.push(rows.get(key));
                });

                confirmationModalContext
                    ?.showConfirmation({
                        semantic: {
                            label: message,
                            metadata: { selectedCount: selectedRows.size },
                        },
                        message: renderConfirmationMessage(selectedNames),
                    })
                    .then(async (confirmed: any) => {
                        if (confirmed) {
                            setShowProgress(true);
                            setTargets(selectedSpecs);
                        } else {
                            resetActionSettings();
                        }
                    })
                    .catch(() => {});
            }
        },
        finished: () => {
            setTargets([]);
            setAllSelected(false);
            setShowProgress(false);
            resetActionSettings();
        },
    };

    return (
        <>
            <Button ref={ref} onClick={() => handlers.action()}>
                {message}
            </Button>

            <Dialog open={showProgress} maxWidth="md">
                {targets.length > 0 ? (
                    <ProgressDialog
                        selectedEntities={targets}
                        finished={handlers.finished}
                        renderComponent={renderProgress}
                    />
                ) : null}
            </Dialog>
        </>
    );
}

/** @deprecated Prefer the named `RowActionButton` export */
function RowActionButtonWrapper({ messageID, ...props }: RowActionButtonProps) {
    const intl = useIntl();

    return (
        <RowActionButton
            {...props}
            message={intl.formatMessage({ id: messageID })}
        />
    );
}

export default RowActionButtonWrapper;
