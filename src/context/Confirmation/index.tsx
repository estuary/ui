import type {
    IConfirmationModalContext,
    IConfirmationModalOptions,
} from 'src/context/Confirmation/types';
import type { BaseComponentProps } from 'src/types';

import { createContext, useContext, useRef, useState } from 'react';

import {
    Box,
    Button,
    DialogActions,
    DialogContent,
    DialogTitle,
    FormControlLabel,
    Stack,
    Switch,
} from '@mui/material';

import { useLeaf } from 'react-semantic-tree';

import { SemanticDialog as Dialog } from 'src/components/shared/Semantic/Dialog';
import { logRocketEvent } from 'src/services/shared';

const LABEL_ID = 'alert-dialog-title';
const DESCRIPTION_ID = 'alert-dialog-description';
const SKIP_CONFIRMATION_VALUE = 'yes';

const ConfirmationModalContext =
    createContext<IConfirmationModalContext | null>(null);

const ConfirmationModalContextProvider = ({ children }: BaseComponentProps) => {
    const [settings, setSettings] = useState<IConfirmationModalOptions>({
        message: null,
    });
    const [showConfirmationModal, setShowConfirmationModal] =
        useState<boolean>(false);
    const resolver = useRef<any>();

    const [continueAllowed, setContinueAllowed] = useState<boolean>(true);
    const [disableClick, setDisableClick] = useState<boolean>(false);
    const [doNotShowAgain, setDoNotShowAgain] = useState<boolean>(false);

    const { ref: confirmRef } = useLeaf('Confirm');
    const { ref: cancelRef } = useLeaf('Cancel');
    const { ref: skipRef } = useLeaf('Do Not Show Again');

    const handlers = {
        confirm: () => {
            setDisableClick(true);

            // Save "do not show again" preference to local storage if applicable
            if (doNotShowAgain && settings.doNotShowAgainStorageKey) {
                localStorage.setItem(
                    settings.doNotShowAgainStorageKey,
                    SKIP_CONFIRMATION_VALUE
                );
            }

            resolver.current?.(true);
            setShowConfirmationModal(false);
        },
        dismiss: () => {
            resolver.current?.(false);
            setShowConfirmationModal(false);
        },
        show: (
            userSettings: IConfirmationModalOptions,
            continueAllowedDefault = true
        ) => {
            // TODO (Localstorage)
            // Eventually we can make this like TableSettings but since only
            //  a single confirmation needs it just supporting a key is fine
            if (userSettings.doNotShowAgainStorageKey) {
                if (
                    localStorage.getItem(
                        userSettings.doNotShowAgainStorageKey
                    ) === SKIP_CONFIRMATION_VALUE
                ) {
                    logRocketEvent('Confirmation', {
                        status: 'skipped',
                        localStorageKey: userSettings.doNotShowAgainStorageKey,
                    });
                    return Promise.resolve(true);
                }
            }

            setContinueAllowed(continueAllowedDefault);
            setSettings(userSettings);
            setDisableClick(false);
            setDoNotShowAgain(false);
            setShowConfirmationModal(true);

            logRocketEvent('Confirmation', {
                status: 'show',
            });

            return new Promise((resolve) => {
                resolver.current = resolve;
            });
        },
    };

    return (
        <ConfirmationModalContext.Provider
            value={{ setContinueAllowed, showConfirmation: handlers.show }}
        >
            {children}

            <Dialog
                semantic={settings.semantic ?? { label: 'Confirmation' }}
                open={showConfirmationModal}
                onClose={handlers.dismiss}
                aria-labelledby={LABEL_ID}
                aria-describedby={DESCRIPTION_ID}
                {...(settings.dialogProps ?? {})}
            >
                <DialogTitle id={LABEL_ID}>
                    {settings.title ?? 'Are you sure?'}
                </DialogTitle>

                <DialogContent>
                    <Box id={DESCRIPTION_ID} color="text.primary">
                        {settings.message}
                    </Box>
                </DialogContent>

                <DialogActions
                    style={{
                        padding: '16px 24px',
                        justifyContent: 'space-between',
                    }}
                >
                    {settings.doNotShowAgainStorageKey ? (
                        <FormControlLabel
                            control={
                                <Switch
                                    ref={skipRef}
                                    size="small"
                                    checked={doNotShowAgain}
                                    onChange={(_event, checked) => {
                                        setDoNotShowAgain(checked);
                                        logRocketEvent('Confirmation', {
                                            status: 'updating',
                                            doNotShowAgain: checked,
                                        });
                                    }}
                                />
                            }
                            label={
                                settings.doNotShowAgainText ??
                                'Do not show again'
                            }
                        />
                    ) : null}

                    <Stack
                        direction="row"
                        spacing={2}
                        sx={{
                            justifyContent: 'end',
                            flexGrow: 1,
                        }}
                    >
                        <Button
                            ref={cancelRef}
                            variant="text"
                            onClick={handlers.dismiss}
                        >
                            {settings.cancelText ?? 'Cancel'}
                        </Button>

                        <Button
                            ref={confirmRef}
                            variant="outlined"
                            onClick={handlers.confirm}
                            autoFocus
                            disabled={disableClick || !continueAllowed}
                        >
                            {settings.confirmText ?? 'Continue'}
                        </Button>
                    </Stack>
                </DialogActions>
            </Dialog>
        </ConfirmationModalContext.Provider>
    );
};

export const useConfirmationModalContext = () => {
    return useContext(ConfirmationModalContext);
};

export default ConfirmationModalContextProvider;
