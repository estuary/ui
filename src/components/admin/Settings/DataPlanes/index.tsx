import { Stack, Typography } from '@mui/material';

import { Branch, withBranch } from 'react-semantic-tree';

import { PrivateLinks } from 'src/components/admin/Settings/PrivateLinks';
import ExternalLink from 'src/components/shared/ExternalLink';
import { PublicDataPlanesTable } from 'src/components/tables/DataPlanes';
import { useTenantStore } from 'src/stores/Tenant';

const docsUrl = 'https://docs.estuary.dev/reference/allow-ip-addresses/';

function _DataPlanes() {
    const tenant = useTenantStore((state) => state.selectedTenant);

    return (
        <Stack spacing={2.5}>
            {tenant ? (
                <Branch label="Private Data Planes">
                    <PrivateLinks key={tenant} tenant={tenant} />
                </Branch>
            ) : null}

            <Stack component="section" spacing={1}>
                <Stack
                    direction="row"
                    useFlexGap
                    spacing={1}
                    sx={{
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                    }}
                >
                    <Typography
                        component="h3"
                        variant="subtitle1"
                        fontWeight={600}
                    >
                        Public data planes
                    </Typography>
                    <ExternalLink
                        label="IP allowlist guide"
                        link={docsUrl}
                        sx={{ ml: 0 }}
                    />
                </Stack>
                {/* reset to first page when changing tenant */}
                <PublicDataPlanesTable key={tenant} tenant={tenant} />
            </Stack>
        </Stack>
    );
}

export const DataPlanes = withBranch('Data Planes')(_DataPlanes);
