import type { AddCollectionDialogCTAProps } from 'src/components/shared/Entity/types';
import type { SourceCaptureDef, TargetNamingStrategy } from 'src/types';

import { useCallback, useRef, useState } from 'react';

import { Button } from '@mui/material';

import { useStore } from 'zustand';

import { useLeaf } from 'react-semantic-tree';

import { TargetNamingFormContent } from 'src/components/materialization/targetNaming/FormContent';
import { useConfirmationModalContext } from 'src/context/Confirmation';
import invariableStores from 'src/context/Zustand/invariableStores';
import useTargetNaming from 'src/hooks/materialization/useTargetNaming';
import useSourceCapture from 'src/hooks/sourceCapture/useSourceCapture';
import useTrialCollections from 'src/hooks/trialStorage/useTrialCollections';
import {
    useBinding_prefillResourceConfigs,
    useBinding_sourceCaptureFlags,
} from 'src/stores/Binding/hooks';
import { useBindingStore } from 'src/stores/Binding/Store';
import { useSourceCaptureStore } from 'src/stores/SourceCapture/Store';

function AddSourceCaptureToSpecButton({ toggle }: AddCollectionDialogCTAProps) {
    const { ref: applySourceCaptureRef } = useLeaf('Apply Source Capture');

    const [updating, setUpdating] = useState(false);

    const selected = useStore(
        invariableStores['Entity-Selector-Table'],
        (state) => state.selected
    );

    const { updateDraft } = useSourceCapture();
    const evaluateTrialCollections = useTrialCollections();

    const setCollectionMetadata = useBindingStore(
        (state) => state.setCollectionMetadata
    );
    const {
        sourceCaptureDeltaUpdatesSupported,
        sourceCaptureTargetSchemaSupported,
    } = useBinding_sourceCaptureFlags();

    const sourceCapture = useSourceCaptureStore((state) => state.sourceCapture);
    const setSourceCapture = useSourceCaptureStore(
        (state) => state.setSourceCapture
    );
    const deltaUpdates = useSourceCaptureStore((state) => state.deltaUpdates);
    const targetSchema = useSourceCaptureStore((state) => state.targetSchema);

    const confirmationContext = useConfirmationModalContext();

    const {
        model: targetNamingModel,
        targetNamingStrategy,
        needsNamingDialog,
        handleConfirm,
    } = useTargetNaming();

    const pendingStrategyRef = useRef<TargetNamingStrategy>({
        strategy: 'matchSourceStructure',
    });
    const handleNamingChange = useCallback(
        (strategy: TargetNamingStrategy, isValid: boolean) => {
            pendingStrategyRef.current = strategy;
            confirmationContext?.setContinueAllowed(isValid);
        },
        [confirmationContext]
    );

    // Binding Store
    const prefillResourceConfigs = useBinding_prefillResourceConfigs();

    // appliedStrategy is passed explicitly when the naming dialog was just confirmed
    // so we don't rely on a stale store closure.
    const applySourceCapture = async (
        appliedStrategy?: TargetNamingStrategy | null
    ) => {
        setUpdating(true);

        const selectedRow = Array.from(selected).map(([_key, row]) => row)[0];
        const updatedSourceCaptureName = selectedRow
            ? selectedRow.catalog_name
            : null;

        const nameUpdated = Boolean(
            updatedSourceCaptureName &&
                sourceCapture !== updatedSourceCaptureName
        );

        if (nameUpdated) {
            const updatedSourceCapture: SourceCaptureDef = {
                capture: nameUpdated ? updatedSourceCaptureName : sourceCapture,
            };

            if (sourceCaptureDeltaUpdatesSupported) {
                updatedSourceCapture.deltaUpdates = deltaUpdates;
            }

            // TODO (target naming:post migration:remove)
            // For sourceTargetNaming model, keep passing targetNaming on the source object
            if (
                sourceCaptureTargetSchemaSupported &&
                targetNamingModel === 'sourceTargetNaming'
            ) {
                updatedSourceCapture.targetNaming = targetSchema;
            }

            if (nameUpdated) {
                setSourceCapture(updatedSourceCapture.capture);

                if (
                    selectedRow?.writes_to &&
                    selectedRow?.writes_to.length > 0
                ) {
                    prefillResourceConfigs(
                        selectedRow.writes_to,
                        true,
                        updatedSourceCapture,
                        targetNamingModel === 'rootTargetNaming'
                            ? (appliedStrategy ??
                                  targetNamingStrategy ??
                                  undefined)
                            : undefined
                    );

                    const trialCollectionResponse =
                        await evaluateTrialCollections(
                            selectedRow.writes_to as string[]
                        );

                    setCollectionMetadata(
                        trialCollectionResponse,
                        selectedRow.writes_to as string[]
                    );
                }
            }

            await updateDraft(updatedSourceCapture.capture);
        }

        setUpdating(false);
        toggle(false);
    };

    const handleContinue = async () => {
        if (needsNamingDialog) {
            pendingStrategyRef.current = {
                strategy: 'matchSourceStructure',
            };

            const selectedRow = Array.from(selected).map(
                ([_key, row]) => row
            )[0];
            const exampleCollections =
                (selectedRow?.writes_to as string[] | undefined) ?? [];

            const confirmed = await confirmationContext?.showConfirmation(
                {
                    title: 'destinationLayout.dialog.title',
                    confirmText: 'destinationLayout.dialog.cta.sourceCapture',
                    dialogProps: {
                        maxWidth: 'md',
                    },
                    message: (
                        <TargetNamingFormContent
                            initialStrategy={targetNamingStrategy}
                            exampleCollections={exampleCollections}
                            onChange={handleNamingChange}
                        />
                    ),
                },
                true
            );

            if (!confirmed) return;
            await handleConfirm(pendingStrategyRef.current, () =>
                applySourceCapture(pendingStrategyRef.current)
            );
            return;
        }
        await applySourceCapture();
    };

    return (
        <Button
            ref={applySourceCaptureRef}
            variant="contained"
            onClick={handleContinue}
            disabled={updating}
        >
            Continue
        </Button>
    );
}

export default AddSourceCaptureToSpecButton;
