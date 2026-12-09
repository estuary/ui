import type { LiveSpecsQuery_details } from 'src/hooks/useLiveSpecs';

import { Stack } from '@mui/material';

import ConnectorName from 'src/components/connectors/ConnectorName';
import ExternalLink from 'src/components/shared/ExternalLink';
import { useEntityType } from 'src/context/EntityContext';
import {
    getCustomConnectorKindFromSpec,
    getCustomConnectorTitle,
} from 'src/utils/connector-utils';

interface ConnectorSectionProps {
    latestLiveSpec: LiveSpecsQuery_details;
}

export function ConnectorSection({ latestLiveSpec }: ConnectorSectionProps) {
    const entityType = useEntityType();
    const direction =
        entityType === 'materialization' ? 'materialization' : 'capture';

    const customKind = getCustomConnectorKindFromSpec(
        latestLiveSpec.spec,
        latestLiveSpec.connector_id
    );

    if (customKind) {
        const image = latestLiveSpec.spec.endpoint?.connector?.image;

        return (
            <ConnectorName
                iconSize={20}
                marginRight={1}
                direction={direction}
                title={getCustomConnectorTitle(customKind, direction, image)}
            />
        );
    }

    return (
        <Stack
            direction="row"
            spacing={1}
            sx={{
                alignItems: 'center',
            }}
        >
            <ConnectorName
                iconPath={latestLiveSpec.connector_logo_url}
                iconSize={20}
                marginRight={1}
                title={latestLiveSpec.connectorName}
            />

            {latestLiveSpec.connector_tag_documentation_url ? (
                <ExternalLink
                    link={latestLiveSpec.connector_tag_documentation_url}
                    label="Docs"
                />
            ) : null}
        </Stack>
    );
}
