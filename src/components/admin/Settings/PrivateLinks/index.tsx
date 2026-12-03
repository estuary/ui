import type { ReactNode } from 'react';
import type { PrivateLinkDataPlane } from 'src/components/admin/Settings/PrivateLinks/PrivateDataPlane';

import { useState } from 'react';

import { Button, Paper, Stack, Typography } from '@mui/material';

import { Lock, OpenNewWindow } from 'iconoir-react';
import { useLeaf } from 'react-semantic-tree';

import { PRIVATE_LINKS_QUERY } from 'src/api/gql/privateLinks';
import { usePollingQuery } from 'src/api/gql/usePollingQuery';
import { DeletePrivateLinkDialog } from 'src/components/admin/Settings/PrivateLinks/DeletePrivateLinkDialog';
import { EmptyState } from 'src/components/admin/Settings/PrivateLinks/EmptyState';
import { PrivateDataPlane } from 'src/components/admin/Settings/PrivateLinks/PrivateDataPlane';
import { PrivateLinkDialog } from 'src/components/admin/Settings/PrivateLinks/PrivateLinkDialog';
import { PrivateLinkFormDialog } from 'src/components/admin/Settings/PrivateLinks/PrivateLinkFormDialog';
import { PrivateLinksTable } from 'src/components/admin/Settings/PrivateLinks/PrivateLinksTable';
import ExternalLink from 'src/components/shared/ExternalLink';
import DataPlaneDialog from 'src/components/tables/DataPlanes/DataPlaneDialog';
import { paperBackground } from 'src/context/Theme';
import { useCapabilities } from 'src/hooks/useCapabilities';
import { DATA_PLANE_SETTINGS } from 'src/settings/dataPlanes';
import { toPresentableName } from 'src/utils/dataPlane-utils';
import { PRIVATE_LINK_DOCS_URL } from 'src/utils/private-link-utils';

const TITLE_ID = 'private-data-planes-title';
const PRIVATE_DEPLOYMENTS_DOCS_URL = 'https://docs.estuary.dev/private-byoc/';
const CONTACT_URL = 'https://estuary.dev/contact-us';

type OpenDialog =
    | { type: 'add' | 'plane'; name: string }
    | { type: 'view' | 'edit' | 'delete'; id: string }
    | null;

export function PrivateLinks({ tenant }: { tenant: string }) {
    const [dialog, setDialog] = useState<OpenDialog>(null);
    // With multiple planes, undefined uses the default and null collapses all.
    const [expanded, setExpanded] = useState<string | null>();

    // Pause polling so a refresh cannot remove the link or plane an open form
    // is for.
    const { data: result, fetching } = usePollingQuery({
        query: PRIVATE_LINKS_QUERY,
        variables: { tenant },
        // Signing out keeps the query cache, so read from the server rather
        // than show links cached by an earlier session in this tab.
        requestPolicy: 'network-only',
        pollingIntervalMs: 15000,
        pause: dialog?.type === 'add' || dialog?.type === 'edit',
    });
    // A failed refresh returns no data. Keep the last result so it doesn't
    // close an open dialog.
    const [lastResult, setLastResult] = useState(result);
    if (result && result !== lastResult) {
        setLastResult(result);
    }
    const data = result ?? lastResult;
    const { capabilities } = useCapabilities(
        `${DATA_PLANE_SETTINGS.private.prefix}${tenant}`
    );
    // While capabilities are unknown the actions are offered and the API decides.
    const canModify =
        capabilities?.includes('ModifyDataPlanePrivateNetworking') ?? true;
    const { ref: docsRef } = useLeaf('Learn About Private Deployments');
    const { ref: contactRef } = useLeaf('Contact Us');

    const dataPlanes: PrivateLinkDataPlane[] = (
        data?.dataPlanes.edges ?? []
    ).map(({ node }) => ({
        ...node,
        displayName: toPresentableName({
            name: node.name,
            scope: 'private',
        }),
        scope: 'private',
    }));
    const multiple = dataPlanes.length > 1;
    const openPlaneName =
        !multiple || expanded === undefined ? dataPlanes[0]?.name : expanded;

    if (!data) {
        return fetching ? (
            <Section>
                <Typography
                    component="output"
                    variant="body2"
                    color="text.secondary"
                    sx={{ display: 'block' }}
                >
                    Loading private data planes…
                </Typography>
            </Section>
        ) : null;
    }

    if (dataPlanes.length === 0) {
        return (
            <Section>
                <Paper
                    variant="outlined"
                    sx={{
                        bgcolor: (theme) => paperBackground[theme.palette.mode],
                    }}
                >
                    <EmptyState
                        icon={<Lock aria-hidden />}
                        title={`No private data planes for ${tenant}`}
                        actions={
                            <>
                                <Button
                                    ref={docsRef}
                                    variant="outlined"
                                    href={PRIVATE_DEPLOYMENTS_DOCS_URL}
                                    target="_blank"
                                    rel="noopener"
                                    startIcon={
                                        <OpenNewWindow
                                            width={15}
                                            height={15}
                                            aria-hidden
                                        />
                                    }
                                >
                                    Learn about private deployments
                                </Button>
                                <Button
                                    ref={contactRef}
                                    href={CONTACT_URL}
                                    target="_blank"
                                    rel="noopener"
                                >
                                    Contact us
                                </Button>
                            </>
                        }
                    >
                        Private links are set up on a private data plane, and
                        this prefix doesn&apos;t have one. Private data planes
                        come with a private deployment or BYOC.
                    </EmptyState>
                </Paper>
            </Section>
        );
    }

    const selectedLink =
        dialog && 'id' in dialog
            ? findPrivateLink(dataPlanes, dialog.id)
            : undefined;
    const selectedPlane =
        dialog && 'name' in dialog
            ? dataPlanes.find(({ name }) => name === dialog.name)
            : undefined;
    const close = () => setDialog(null);
    const view = (id: string) => setDialog({ type: 'view', id });

    return (
        <Section
            beside={
                <ExternalLink
                    label="Private link guide"
                    link={PRIVATE_LINK_DOCS_URL}
                    sx={{ ml: 0 }}
                />
            }
        >
            <Paper
                variant="outlined"
                sx={{
                    bgcolor: (theme) => paperBackground[theme.palette.mode],
                    overflow: 'clip',
                }}
            >
                {dataPlanes.map((plane) => {
                    const open = plane.name === openPlaneName;

                    return (
                        <PrivateDataPlane
                            key={plane.name}
                            plane={plane}
                            open={open}
                            onToggle={
                                multiple
                                    ? () =>
                                          setExpanded(open ? null : plane.name)
                                    : undefined
                            }
                            onDetails={() =>
                                setDialog({
                                    type: 'plane',
                                    name: plane.name,
                                })
                            }
                            onAdd={
                                canModify && plane.cloudProvider !== 'LOCAL'
                                    ? () =>
                                          setDialog({
                                              type: 'add',
                                              name: plane.name,
                                          })
                                    : undefined
                            }
                        >
                            <PrivateLinksTable plane={plane} onOpen={view} />
                        </PrivateDataPlane>
                    );
                })}
            </Paper>

            {selectedPlane && dialog?.type === 'plane' ? (
                <DataPlaneDialog dataPlane={selectedPlane} onClose={close} />
            ) : null}
            {selectedPlane &&
            selectedPlane.cloudProvider !== 'LOCAL' &&
            dialog?.type === 'add' ? (
                <PrivateLinkFormDialog
                    dataPlane={selectedPlane}
                    target={selectedPlane.cloudProvider}
                    onClose={close}
                    onSaved={view}
                />
            ) : null}
            {selectedLink && dialog?.type === 'view' ? (
                <PrivateLinkDialog
                    planeDisplayName={selectedLink.dataPlane.displayName}
                    link={selectedLink.link}
                    canModify={canModify}
                    onClose={close}
                    onEdit={() =>
                        setDialog({ type: 'edit', id: selectedLink.link.id })
                    }
                    onDelete={() =>
                        setDialog({ type: 'delete', id: selectedLink.link.id })
                    }
                />
            ) : null}
            {selectedLink && dialog?.type === 'edit' ? (
                <PrivateLinkFormDialog
                    dataPlane={selectedLink.dataPlane}
                    target={selectedLink.link}
                    onClose={() => view(selectedLink.link.id)}
                    onSaved={view}
                />
            ) : null}
            {selectedLink && dialog?.type === 'delete' ? (
                <DeletePrivateLinkDialog
                    planeDisplayName={selectedLink.dataPlane.displayName}
                    link={selectedLink.link}
                    onClose={() => view(selectedLink.link.id)}
                    onDeleted={close}
                />
            ) : null}
        </Section>
    );
}

function findPrivateLink(dataPlanes: PrivateLinkDataPlane[], id: string) {
    for (const dataPlane of dataPlanes) {
        const link = dataPlane.privateLinks.find((link) => link.id === id);
        if (link) {
            return { dataPlane, link };
        }
    }
    return undefined;
}

function Section({
    beside,
    children,
}: {
    beside?: ReactNode;
    children: ReactNode;
}) {
    return (
        <Stack component="section" aria-labelledby={TITLE_ID} spacing={1}>
            <Stack
                direction="row"
                useFlexGap
                spacing={1}
                sx={{ alignItems: 'baseline', flexWrap: 'wrap' }}
            >
                <Typography
                    id={TITLE_ID}
                    component="h3"
                    variant="subtitle1"
                    fontWeight={600}
                >
                    Private data planes
                </Typography>
                {beside}
            </Stack>
            {children}
        </Stack>
    );
}
