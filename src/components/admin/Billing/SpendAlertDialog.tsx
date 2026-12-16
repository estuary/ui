import type { FormEvent, ReactNode } from 'react';
import type { useSpendAlert } from 'src/hooks/billing/useSpendAlert';

import { useState } from 'react';

import {
    Box,
    Button,
    DialogActions,
    DialogContent,
    DialogTitle,
    Stack,
    TextField,
    Typography,
} from '@mui/material';

import { useLeaf } from 'react-semantic-tree';

import AlertBox from 'src/components/shared/AlertBox';
import { SemanticDialog as Dialog } from 'src/components/shared/Semantic/Dialog';
import { diminishedTextColor } from 'src/context/Theme';
import {
    formatCents,
    formatDollars,
    parseDollars,
} from 'src/utils/billing-utils';

// Flow stores the amount as a u32.
const MAX_CENTS = 2 ** 32 - 1;

function amountProblem(
    cents: number | null,
    recurringFeeCents: number | undefined
) {
    if (!cents) {
        return 'Enter a dollar amount, like 2,500 or 2500.50.';
    }

    if (cents > MAX_CENTS) {
        return `Enter at most ${formatCents(MAX_CENTS)}.`;
    }

    if (typeof recurringFeeCents !== 'number') {
        return "Your recurring fee hasn't loaded, so this amount can't be checked. Reload the page and try again.";
    }

    // Flow sends the alert once charges equal the amount.
    if (cents <= recurringFeeCents) {
        return `Enter more than your ${formatCents(recurringFeeCents)} recurring fee. Every month's charges include it, so this alert would go off as soon as a month starts.`;
    }

    return null;
}

interface SpendAlertDialogProps {
    tenant: string;
    spendAlert: ReturnType<typeof useSpendAlert>;
    chargesCents: number | undefined;
    recurringFeeCents: number | undefined;
    // Who the alert would reach, if that needs attention.
    children: ReactNode;
    onClose: () => void;
}

export function SpendAlertDialog({
    onClose,
    ...formProps
}: SpendAlertDialogProps) {
    return (
        <Dialog
            semantic={{ label: 'Edit Dialog' }}
            open
            onClose={onClose}
            maxWidth="xs"
            fullWidth
        >
            <SpendAlertForm onClose={onClose} {...formProps} />
        </Dialog>
    );
}

function SpendAlertForm({
    tenant,
    spendAlert: { savedCents, activeCents, save, disable },
    chargesCents,
    recurringFeeCents,
    children,
    onClose,
}: SpendAlertDialogProps) {
    const { ref: semanticSaveRef } = useLeaf('Save Spend Alert');
    const { ref: semanticDisableRef } = useLeaf('Disable Spend Alert');

    const [draft, setDraft] = useState(
        savedCents === null ? '' : (savedCents / 100).toFixed(2)
    );
    const enabled = activeCents !== null;
    const [showProblem, setShowProblem] = useState(false);
    const [pending, setPending] = useState<'save' | 'disable' | null>(null);
    const [writeError, setWriteError] = useState<string | null>(null);

    const cents = parseDollars(draft);
    const problem = amountProblem(cents, recurringFeeCents);
    const shownProblem = showProblem ? problem : null;

    const write = async (
        action: 'save' | 'disable',
        result: ReturnType<typeof save>
    ) => {
        setWriteError(null);
        setPending(action);
        const { data, error } = await result;
        setPending(null);

        if (error || !data) {
            setWriteError(
                error?.graphQLErrors[0]?.message ?? 'Try again in a moment.'
            );
            return;
        }

        onClose();
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();
        setShowProblem(true);

        if (cents && !problem) {
            void write('save', save(cents));
        }
    };

    return (
        <form noValidate onSubmit={submit}>
            <DialogTitle>
                {enabled ? 'Edit spend alert' : 'Set up spend alert'}
            </DialogTitle>

            <DialogContent>
                <Stack spacing={2.5}>
                    <Typography
                        sx={{
                            color: (theme) =>
                                diminishedTextColor[theme.palette.mode],
                        }}
                    >
                        Everyone subscribed to billing threshold alerts for{' '}
                        {tenant} gets an email when this month&apos;s charges
                        reach this amount.
                    </Typography>

                    {writeError ? (
                        <AlertBox
                            short
                            severity="error"
                            title="Couldn't save the spend alert"
                        >
                            {writeError}
                        </AlertBox>
                    ) : null}

                    <TextField
                        label="Amount ($)"
                        value={draft}
                        onChange={(event) => setDraft(event.target.value)}
                        error={Boolean(shownProblem)}
                        helperText={
                            shownProblem ??
                            (chargesCents === undefined
                                ? null
                                : `This month so far: ${formatDollars(chargesCents, false)}.`)
                        }
                        disabled={pending !== null}
                        fullWidth
                        autoFocus
                        slotProps={{ htmlInput: { inputMode: 'decimal' } }}
                    />

                    {children}
                </Stack>
            </DialogContent>

            <DialogActions sx={{ px: 3, pb: 2.5 }}>
                {enabled ? (
                    <Button
                        ref={semanticDisableRef}
                        variant="text"
                        color="error"
                        onClick={() => void write('disable', disable())}
                        loading={pending === 'disable'}
                        disabled={pending !== null}
                    >
                        Disable
                    </Button>
                ) : null}

                <Box sx={{ flex: 1 }} />

                <Button
                    variant="text"
                    onClick={onClose}
                    disabled={pending !== null}
                >
                    Cancel
                </Button>

                <Button
                    ref={semanticSaveRef}
                    type="submit"
                    variant="contained"
                    loading={pending === 'save'}
                    disabled={pending !== null}
                >
                    Save
                </Button>
            </DialogActions>
        </form>
    );
}
