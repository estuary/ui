import type {
    ConnectorProto,
    ConnectorsGridQuery,
} from 'src/gql-types/graphql';
import type { EntityWithCreateWorkflow, TableState } from 'src/types';

import { useEffect, useMemo, useRef, useState } from 'react';

import { Grid, Paper, Typography } from '@mui/material';

import { FormattedMessage } from 'react-intl';
import { Branch } from 'react-semantic-tree';
import { useQuery } from 'urql';

import { CONNECTORS_QUERY } from 'src/api/gql/connectors';
import ConnectorRequestCard from 'src/components/connectors/Grid/cards/ConnectorRequestCard';
import Detail from 'src/components/connectors/Grid/cards/Detail';
import LegacyCard from 'src/components/connectors/Grid/cards/LegacyCard';
import Logo from 'src/components/connectors/Grid/cards/Logo';
import Title from 'src/components/connectors/Grid/cards/Title';
import { intlConfig } from 'src/components/connectors/Grid/shared';
import ConnectorSkeleton from 'src/components/connectors/Grid/Skeleton';
import useEntityCreateNavigate from 'src/components/shared/Entity/hooks/useEntityCreateNavigate';
import { semiTransparentBackground } from 'src/context/Theme';
import { checkErrorMessage, FAILED_TO_FETCH } from 'src/services/shared';
import { TableStatuses } from 'src/types';
import { buildConnectorImagePath } from 'src/utils/connector-utils';
import { hasLength } from 'src/utils/misc-utils';
import {
    getEmptyTableHeader,
    getEmptyTableMessage,
} from 'src/utils/table-utils';

type RawConnectorEdges = ConnectorsGridQuery['connectors']['edges'];
type RawConnectorNode = RawConnectorEdges[number]['node'];

type ConnectorNode = RawConnectorNode & {
    defaultSpec: NonNullable<RawConnectorNode['defaultSpec']>;
};

const groupRecommendedAlphaSort = (arr: ConnectorNode[]): ConnectorNode[] => {
    return arr.sort(
        (a, b) =>
            (b.recommended ? 1 : 0) - (a.recommended ? 1 : 0) ||
            (a.title ?? '').localeCompare(b.title ?? '')
    );
};

const getSortedNodes = (edges: RawConnectorEdges): ConnectorNode[] => {
    const nodes = (edges ?? [])
        .map((edge) => edge.node)
        .filter(
            (
                node
            ): node is typeof node & {
                defaultSpec: NonNullable<typeof node.defaultSpec>;
            } => node.defaultSpec !== null
        );

    return groupRecommendedAlphaSort(nodes);
};

interface ConnectorCardsProps {
    protocol: string | null;
    searchQuery: string | null;
}

export default function ConnectorCards({
    protocol,
    searchQuery,
}: ConnectorCardsProps) {
    const navigateToCreate = useEntityCreateNavigate();
    const isFiltering = useRef(false);

    const [tableState, setTableState] = useState<TableState>({
        status: TableStatuses.LOADING,
    });

    const variables = useMemo(
        () => ({
            filter: protocol
                ? { protocol: { eq: protocol as ConnectorProto } }
                : undefined,
        }),
        [protocol]
    );

    const [{ data: queryData, fetching, error }] = useQuery({
        query: CONNECTORS_QUERY,
        variables,
    });

    const selectData = useMemo(() => {
        const nodes = getSortedNodes(queryData?.connectors.edges ?? []);

        if (!searchQuery) {
            return nodes;
        }

        const q = searchQuery.toLowerCase();
        return nodes.filter(
            (node) =>
                node.title?.toLowerCase().includes(q) ||
                node.detail?.toLowerCase().includes(q)
        );
    }, [queryData, searchQuery]);

    const primaryCtaClick = (
        entityType: EntityWithCreateWorkflow,
        imagePath: string
    ) => {
        navigateToCreate(entityType, {
            imagePath,
            advanceToForm: true,
        });
    };

    useEffect(() => {
        if (selectData.length > 0) {
            setTableState({ status: TableStatuses.DATA_FETCHED });
        } else if (isFiltering.current) {
            setTableState({ status: TableStatuses.UNMATCHED_FILTER });
        } else if (checkErrorMessage(FAILED_TO_FETCH, error?.message)) {
            setTableState({ status: TableStatuses.NETWORK_FAILED });
        } else {
            setTableState({ status: TableStatuses.NO_EXISTING_DATA });
        }
    }, [selectData, fetching, error?.message]);

    if (fetching || tableState.status === TableStatuses.LOADING) {
        return <ConnectorSkeleton />;
    }

    if (!hasLength(selectData)) {
        return (
            <Grid sx={{ width: '100%' }}>
                <Paper
                    elevation={0}
                    sx={{
                        height: 300,
                        borderRadius: 5,
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center',
                        background: (theme) =>
                            semiTransparentBackground[theme.palette.mode],
                        padding: 1,
                    }}
                >
                    <Typography variant="h6" align="center" sx={{ mb: 2 }}>
                        <FormattedMessage
                            id={getEmptyTableHeader(
                                tableState.status,
                                intlConfig
                            )}
                        />
                    </Typography>

                    <Typography component="div" align="center">
                        {getEmptyTableMessage(tableState.status, intlConfig)}
                    </Typography>
                </Paper>
            </Grid>
        );
    }

    return (
        <>
            {selectData
                .map((node) => {
                    const { defaultSpec } = node;
                    const entityType = defaultSpec.protocol;

                    // TODO (GQL:connector) how to better handle with typing?
                    if (!entityType) {
                        return null;
                    }

                    return (
                        <Branch
                            key={`connector-card-${node.id}`}
                            metadata={{
                                connectorId: node.id,
                                connectorTitle:
                                    node.title ?? 'Unknown Connector',
                                recommended: Boolean(node.recommended),
                            }}
                        >
                            <LegacyCard
                                clickHandler={() =>
                                    primaryCtaClick(
                                        entityType,
                                        buildConnectorImagePath(
                                            node.imageName,
                                            defaultSpec.imageTag
                                        )
                                    )
                                }
                                docsUrl={defaultSpec.documentationUrl ?? ''}
                                entityType={entityType}
                                recommended={node.recommended}
                                Detail={<Detail content={node.detail ?? ''} />}
                                Logo={<Logo imageSrc={node.logoUrl ?? ''} />}
                                Title={<Title content={node.title ?? ''} />}
                            />
                        </Branch>
                    );
                })
                .concat(<ConnectorRequestCard key="connector-tile-request" />)}
        </>
    );
}
