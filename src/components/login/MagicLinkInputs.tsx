import type { AuthApiError } from '@supabase/supabase-js';
import type { VariantType } from 'notistack';

import React, { useState } from 'react';

import { Box, Button, TextField, Typography } from '@mui/material';

import { isEmpty } from 'lodash';
import { useSnackbar } from 'notistack';
import { useNavigate } from 'react-router-dom';
import { useLeaf } from 'react-semantic-tree';

import { authenticatedRoutes } from 'src/app/routes';
import AlertBox from 'src/components/shared/AlertBox';

interface Props {
    onSubmit: Function;
    showToken?: boolean;
}

const MagicLinkInputs = ({ onSubmit, showToken }: Props) => {
    const { ref: actionRef } = useLeaf(
        showToken ? 'Sign In With OTP' : 'Request Magic Link'
    );

    const navigate = useNavigate();
    const { enqueueSnackbar } = useSnackbar();

    const [showErrors, setShowErrors] = useState(false);
    const [loading, setLoading] = useState(false);

    const [submitError, setSubmitError] = useState<AuthApiError | null>(null);

    const displayNotification = (message: string, variant: VariantType) => {
        enqueueSnackbar(message, {
            anchorOrigin: {
                vertical: 'top',
                horizontal: 'center',
            },
            variant,
        });
    };

    const handlers = {
        submit: async (event: React.FormEvent<HTMLFormElement>) => {
            event.preventDefault();

            const formData = Object.fromEntries(
                new FormData(event.currentTarget)
            );

            if (
                isEmpty(formData.email) ||
                (showToken && isEmpty(formData.token))
            ) {
                setShowErrors(true);
                return;
            }

            setShowErrors(false);
            setSubmitError(null);
            setLoading(true);

            const { error } = await onSubmit(formData);

            if (error) {
                setSubmitError(error);
                setLoading(false);
                return;
            }

            if (showToken) {
                navigate(authenticatedRoutes.home.path, { replace: true });
            } else {
                displayNotification(
                    'Magic link sent. Please check your email.',
                    'success'
                );
                setLoading(false);
            }
        },
    };

    return (
        <>
            {submitError ? (
                <Box
                    sx={{
                        mb: 5,
                    }}
                >
                    <AlertBox severity="error" short>
                        <Typography>{submitError.message}</Typography>
                    </AlertBox>
                </Box>
            ) : null}
            <form
                onSubmit={handlers.submit}
                style={{
                    width: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                }}
            >
                <TextField
                    required
                    fullWidth
                    autoComplete="email"
                    disabled={loading}
                    helperText="Any valid email you want to use to sign in with"
                    label="Email"
                    name="email"
                    error={showErrors}
                    color={showErrors ? 'error' : undefined}
                />

                {showToken ? (
                    <TextField
                        required
                        fullWidth
                        disabled={loading}
                        helperText="This can be found in the magic link email"
                        label="OTP"
                        name="token"
                        error={showErrors}
                        color={showErrors ? 'error' : undefined}
                        slotProps={{
                            htmlInput: {
                                minLength: 5,
                            },
                        }}
                    />
                ) : null}

                <Button
                    ref={actionRef}
                    name="Sign In"
                    type="submit"
                    sx={{ mt: 3 }}
                    disabled={loading}
                >
                    {showToken ? 'Sign in with OTP' : 'Sign in with magic link'}
                </Button>
            </form>
        </>
    );
};

export default MagicLinkInputs;
