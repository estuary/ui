import type { TargetNamingStrategy } from 'src/types';

import { useCallback, useRef, useState } from 'react';

import { Button, DialogActions, DialogContent, Stack } from '@mui/material';

import { useLeaf } from 'react-semantic-tree';

import { TargetNamingFormContent } from 'src/components/materialization/targetNaming/FormContent';
import AlertBox from 'src/components/shared/AlertBox';
import DialogTitleWithClose from 'src/components/shared/Dialog/TitleWithClose';
import { SemanticDialog as Dialog } from 'src/components/shared/Semantic/Dialog';
import messages from 'src/lang/en-US';

interface Props {
    open: boolean;
    onCancel: () => void;
    onConfirm: (strategy: TargetNamingStrategy) => void;
    confirmLabel: string;
    initialStrategy?: TargetNamingStrategy | null;
    saving?: boolean;
    alertMessage?: string;
}

function TargetNamingDialog({
    open,
    initialStrategy,
    onCancel,
    onConfirm,
    confirmLabel,
    saving,
    alertMessage,
}: Props) {
    const { ref: cancelTargetNamingRef } = useLeaf('Cancel Target Naming');

    const { ref: applyTargetNamingRef } = useLeaf('Apply Target Naming');

    const strategyRef = useRef<TargetNamingStrategy>({
        strategy: 'matchSourceStructure',
    });
    const [canConfirm, setCanConfirm] = useState(true);

    const handleConfirm = () => {
        if (!canConfirm || saving) return;
        onConfirm(strategyRef.current);
    };

    const handleChange = useCallback(
        (strategy: TargetNamingStrategy, isValid: boolean) => {
            strategyRef.current = strategy;
            setCanConfirm(isValid);
        },
        []
    );

    return (
        <Dialog
            semantic={{ label: 'Target Naming' }}
            open={open}
            fullWidth
            maxWidth="md"
        >
            <DialogTitleWithClose
                id="destination-layout-dialog-title"
                disabled={saving}
                onClose={onCancel}
            >
                Destination Layout
            </DialogTitleWithClose>

            <DialogContent>
                <Stack spacing={2}>
                    {alertMessage ? (
                        <AlertBox severity="info" short>
                            {alertMessage}
                        </AlertBox>
                    ) : null}
                    <TargetNamingFormContent
                        initialStrategy={initialStrategy}
                        onChange={handleChange}
                        disabled={saving}
                    />
                </Stack>
            </DialogContent>

            <DialogActions>
                <Button
                    ref={cancelTargetNamingRef}
                    onClick={onCancel}
                    disabled={saving}
                    variant="text"
                >
                    Cancel
                </Button>
                <Button
                    ref={applyTargetNamingRef}
                    variant="contained"
                    onClick={handleConfirm}
                    disabled={!canConfirm || saving}
                >
                    {confirmLabel}
                </Button>
            </DialogActions>
        </Dialog>
    );
}

/** @deprecated Prefer the named `TargetNamingDialog` export */
export default function TargetNamingDialogWrapper({
    confirmIntlKey,
    alertIntlKey,
    ...props
}: Omit<Props, 'confirmLabel' | 'alertMessage'> & {
    confirmIntlKey: string;
    alertIntlKey?: string;
}) {
    return (
        <TargetNamingDialog
            {...props}
            confirmLabel={messages[confirmIntlKey] ?? confirmIntlKey}
            alertMessage={
                alertIntlKey
                    ? (messages[alertIntlKey] ?? alertIntlKey)
                    : undefined
            }
        />
    );
}
