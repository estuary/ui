import type { MagicLinkProps } from 'src/components/login/types';

import { useCallback, useState } from 'react';

import { Button, Stack } from '@mui/material';

import { useLeaf } from 'react-semantic-tree';

import MagicLinkInputs from 'src/components/login/MagicLinkInputs';
import useRedirectPath from 'src/components/login/useRedirectPath';
import { supabaseClient } from 'src/services/supabaseClient';
import { getLoginSettings } from 'src/utils/env-utils';

const loginSettings = getLoginSettings();

const MagicLink = ({ grantToken, hideCodeInput }: MagicLinkProps) => {
    const { ref: actionRef } = useLeaf('Toggle OTP Sign In');

    const [showTokenValidation, setShowTokenValidation] = useState(false);

    const redirectPath = useRedirectPath(grantToken);

    const onSubmit = useCallback(
        (formData: { email: string; token?: string }) => {
            if (!formData.token) {
                return supabaseClient.auth.signInWithOtp({
                    email: formData.email,
                    options: {
                        emailRedirectTo: redirectPath,
                        shouldCreateUser: loginSettings.enableEmailRegister,
                    },
                });
            }

            return supabaseClient.auth.verifyOtp({
                email: formData.email,
                token: formData.token,
                type: 'magiclink',
                options: {
                    redirectTo: redirectPath,
                },
            });
        },
        [redirectPath]
    );

    return (
        <Stack direction="column" spacing={1}>
            <MagicLinkInputs
                onSubmit={onSubmit}
                showToken={showTokenValidation}
            />

            {hideCodeInput ? null : (
                <Button
                    ref={actionRef}
                    variant="text"
                    onClick={() => setShowTokenValidation(!showTokenValidation)}
                    sx={{
                        alignSelf: 'center',
                        width: 'auto',
                    }}
                >
                    {showTokenValidation
                        ? 'Request a magic link'
                        : 'Already have an OTP code?'}
                </Button>
            )}
        </Stack>
    );
};

export default MagicLink;
