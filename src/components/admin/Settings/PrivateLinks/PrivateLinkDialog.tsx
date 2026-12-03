import type { PrivateLink } from 'src/utils/private-link-utils';

import {
    Button,
    DialogActions,
    DialogContent,
    Stack,
    Typography,
} from '@mui/material';

import { useLeaf } from 'react-semantic-tree';

import { PrivateLinkStatus } from 'src/components/admin/Settings/PrivateLinks/PrivateLinkStatus';
import AlertBox from 'src/components/shared/AlertBox';
import DialogTitleWithClose from 'src/components/shared/Dialog/TitleWithClose';
import DataPlaneIcon from 'src/components/shared/Entity/DataPlaneIcon';
import ExternalLink from 'src/components/shared/ExternalLink';
import {
    LabeledValue,
    LabeledValueGroup,
} from 'src/components/shared/LabeledValue';
import { SemanticDialog as Dialog } from 'src/components/shared/Semantic/Dialog';
import {
    getPrivateLinkAddresses,
    getPrivateLinkConfiguration,
    getPrivateLinkService,
    PRIVATE_LINK_PROVIDER_DOCS,
    PRIVATE_LINK_PROVIDERS,
} from 'src/utils/private-link-utils';

const TITLE_ID = 'private-link-dialog-title';

interface PrivateLinkDialogProps {
    planeDisplayName: string;
    link: PrivateLink;
    canModify: boolean;
    onClose: () => void;
    onEdit: () => void;
    onDelete: () => void;
}

export function PrivateLinkDialog({
    planeDisplayName,
    link,
    canModify,
    onClose,
    onEdit,
    onDelete,
}: PrivateLinkDialogProps) {
    const { config, details, error, status } = link;
    const provider = PRIVATE_LINK_PROVIDERS[config.__typename];
    const addresses = getPrivateLinkAddresses(config, details);
    const hasAddresses = addresses.length > 0;
    const { ref: deleteRef } = useLeaf('Delete');
    const { ref: editRef } = useLeaf('Edit');

    return (
        <Dialog
            semantic={{ label: 'Private Link Dialog' }}
            open
            onClose={onClose}
            maxWidth="sm"
            fullWidth
            aria-labelledby={TITLE_ID}
        >
            <DialogTitleWithClose id={TITLE_ID} onClose={onClose}>
                <Stack spacing={0.5} sx={{ pr: 3 }}>
                    <Typography
                        variant="h6"
                        component="span"
                        sx={{ overflowWrap: 'anywhere' }}
                    >
                        {link.detail?.trim() || getPrivateLinkService(config)}
                    </Typography>
                    <Stack
                        direction="row"
                        useFlexGap
                        spacing={1}
                        sx={{ flexWrap: 'wrap', alignItems: 'center' }}
                    >
                        <Stack
                            direction="row"
                            spacing={0.75}
                            sx={{ alignItems: 'center' }}
                        >
                            <DataPlaneIcon
                                hideScopeIcon
                                provider={provider}
                                scope="private"
                            />
                            <Typography
                                variant="caption"
                                color="text.secondary"
                            >
                                {planeDisplayName}
                            </Typography>
                        </Stack>
                        <PrivateLinkStatus status={status} />
                    </Stack>
                </Stack>
            </DialogTitleWithClose>

            <DialogContent dividers>
                <Stack spacing={2}>
                    {status === 'PENDING' ? (
                        <AlertBox
                            short
                            severity="info"
                            title="Setting up this private link"
                        >
                            The endpoint address will appear here when the data
                            plane reports it. If setup takes longer than
                            expected, check the{' '}
                            <ExternalLink
                                label="setup guide"
                                link={PRIVATE_LINK_PROVIDER_DOCS[provider]}
                            />{' '}
                            or contact support.
                        </AlertBox>
                    ) : null}

                    {status === 'FAILED' ? (
                        <AlertBox
                            short
                            severity="error"
                            title="This private link couldn't be set up"
                        >
                            {error ? (
                                <Typography sx={{ overflowWrap: 'anywhere' }}>
                                    {error}
                                </Typography>
                            ) : null}
                        </AlertBox>
                    ) : null}

                    <LabeledValueGroup title="Configuration">
                        {getPrivateLinkConfiguration(config).map(
                            ({ label, value, copy }) =>
                                value ? (
                                    <LabeledValue
                                        key={label}
                                        label={label}
                                        value={value}
                                        showCopyButton={copy ?? false}
                                    />
                                ) : null
                        )}
                    </LabeledValueGroup>

                    {status === 'PROVISIONED' ? (
                        <Stack spacing={0.75}>
                            {hasAddresses || details ? (
                                <LabeledValueGroup title="Endpoint details">
                                    {addresses.map(({ label, value }) => (
                                        <LabeledValue
                                            key={`${label} ${value}`}
                                            label={label}
                                            value={value}
                                        />
                                    ))}
                                    {hasAddresses ? null : (
                                        <LabeledValue
                                            label="Reported details"
                                            value={JSON.stringify(details)}
                                        />
                                    )}
                                </LabeledValueGroup>
                            ) : null}
                            <Typography variant="body2" color="text.secondary">
                                {hasAddresses ? (
                                    <>
                                        Use the first listed address as the host
                                        in a capture or materialization on this
                                        data plane.
                                    </>
                                ) : (
                                    'The data plane provisioned this private link without reporting a usable address.'
                                )}
                            </Typography>
                        </Stack>
                    ) : null}
                </Stack>
            </DialogContent>

            {canModify ? (
                <DialogActions sx={{ px: 3 }}>
                    <Button
                        ref={deleteRef}
                        variant="text"
                        color="error"
                        onClick={onDelete}
                        sx={{ mr: 'auto' }}
                    >
                        Delete
                    </Button>
                    <Button ref={editRef} variant="outlined" onClick={onEdit}>
                        Edit
                    </Button>
                </DialogActions>
            ) : null}
        </Dialog>
    );
}
