import type { ReactElement } from 'react';
import type { ErrorDetails } from 'src/components/shared/Error/types';

import { useMemo } from 'react';

import { Button, Divider, Stack, Typography } from '@mui/material';

import { useLeaf } from 'react-semantic-tree';
import { useMount } from 'react-use';

import FullPageWrapper from 'src/app/FullPageWrapper';
import MessageWithLink from 'src/components/content/MessageWithLink';
import Error from 'src/components/shared/Error';
import { logRocketEvent } from 'src/services/shared';
import { supabaseClient } from 'src/services/supabaseClient';
import { CustomEvents } from 'src/services/types';

interface Props {
    error: ErrorDetails;
    disableMessageWrapping?: boolean;
    message?: ReactElement;
    title?: ReactElement | string;
}
function FullPageError({
    disableMessageWrapping,
    error,
    message,
    title,
}: Props) {
    const { ref: actionRef } = useLeaf('Reload After Error');

    const { ref: alternativeActionRef } = useLeaf('Sign Out After Error');

    useMount(() => {
        logRocketEvent(CustomEvents.FULL_PAGE_ERROR_DISPLAYED);
    });

    const messageContent = useMemo(() => {
        if (message) {
            if (disableMessageWrapping) {
                return message;
            }

            return <Typography variant="subtitle1">{message}</Typography>;
        }

        return null;
    }, [disableMessageWrapping, message]);

    return (
        <FullPageWrapper>
            <Stack spacing={2}>
                <Typography variant="h5">
                    {title ? title : 'Unable to reach server'}
                </Typography>
                {messageContent}
                <Typography variant="subtitle1">
                    <MessageWithLink messageID="fullPage.instructions" />
                </Typography>

                <Stack
                    direction="row"
                    spacing={1}
                    justifyContent="space-between"
                >
                    <Button
                        ref={actionRef}
                        variant="contained"
                        onClick={() => {
                            window.location.reload();
                        }}
                    >
                        Reload
                    </Button>

                    <Button
                        ref={alternativeActionRef}
                        variant="outlined"
                        onClick={() => {
                            void supabaseClient.auth.signOut();
                        }}
                    >
                        Logout
                    </Button>
                </Stack>

                <Divider />
                <Error error={error} condensed />
            </Stack>
        </FullPageWrapper>
    );
}

export default FullPageError;
