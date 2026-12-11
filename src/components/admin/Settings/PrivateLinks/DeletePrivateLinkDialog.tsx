import type { PrivateLink } from 'src/utils/private-link-utils';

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
import { useMutation } from 'urql';

import { REMOVE_PRIVATE_LINK } from 'src/api/gql/privateLinks';
import AlertBox from 'src/components/shared/AlertBox';
import { SemanticDialog as Dialog } from 'src/components/shared/Semantic/Dialog';
import { normalizeError } from 'src/utils/errors';
import { getPrivateLinkService } from 'src/utils/private-link-utils';

interface DeletePrivateLinkDialogProps {
    planeDisplayName: string;
    link: PrivateLink;
    onClose: () => void;
    onDeleted: () => void;
}

export function DeletePrivateLinkDialog({
    planeDisplayName,
    link,
    onClose,
    onDeleted,
}: DeletePrivateLinkDialogProps) {
    const [{ fetching, error }, removeLink] = useMutation(REMOVE_PRIVATE_LINK);
    const { ref: cancelRef } = useLeaf('Cancel');
    const { ref: deleteRef } = useLeaf('Delete Private Link');

    const remove = async () => {
        const result = await removeLink({ id: link.id });
        if (!result.error) {
            onDeleted();
        }
    };

    return (
        <Dialog
            semantic={{ label: 'Delete Dialog' }}
            open
            maxWidth="xs"
            fullWidth
            aria-labelledby="delete-private-link-title"
            onClose={fetching ? undefined : onClose}
        >
            <DialogTitle id="delete-private-link-title">
                Delete private link?
            </DialogTitle>

            <DialogContent>
                <Stack spacing={2}>
                    {error ? (
                        <AlertBox short severity="error" title="Request failed">
                            {normalizeError(error)?.message}
                        </AlertBox>
                    ) : null}

                    <Box>
                        <Typography
                            sx={{ fontWeight: 600, overflowWrap: 'anywhere' }}
                        >
                            {link.detail?.trim() ||
                                getPrivateLinkService(link.config)}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            {planeDisplayName}
                        </Typography>
                    </Box>
                </Stack>
            </DialogContent>

            <DialogActions sx={{ px: 3, pb: 2.5 }}>
                <Button
                    ref={cancelRef}
                    variant="text"
                    onClick={onClose}
                    disabled={fetching}
                >
                    Cancel
                </Button>
                <Button
                    ref={deleteRef}
                    color="error"
                    onClick={() => void remove()}
                    loading={fetching}
                    loadingPosition="start"
                >
                    {fetching ? 'Deleting…' : 'Delete private link'}
                </Button>
            </DialogActions>
        </Dialog>
    );
}
