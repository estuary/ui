import type { DetailsOverviewProps } from 'src/components/shared/Entity/Details/Overview/types';
import type { LiveSpecsQuery_details } from 'src/hooks/useLiveSpecs';

import { useMemo } from 'react';

import { Grid } from '@mui/material';

import { DataPreview } from 'src/components/collection/DataPreview';
import { useEditorStore_specs } from 'src/components/editor/Store/hooks';
import { TaskEndpoints } from 'src/components/shared/Endpoints/TaskEndpoints';
import { Bindings } from 'src/components/shared/Entity/Details/Overview/Bindings';
import { DetailsSection } from 'src/components/shared/Entity/Details/Overview/DetailsSection';
import { ShardAwareSectionOrder } from 'src/components/shared/Entity/Details/Overview/ShardAwareSectionOrder';
import Usage from 'src/components/shared/Entity/Details/Usage';
import ShardInformation from 'src/components/shared/Entity/Shard/Information';
import { useEntityType } from 'src/context/EntityContext';
import useDetailsEntityTaskTypes from 'src/hooks/details/useDetailsEntityTaskTypes';
import useGlobalSearchParams, {
    GlobalSearchParams,
} from 'src/hooks/searchParams/useGlobalSearchParams';
import JournalHydrator from 'src/stores/JournalData/Hydrator';
import { hasLength } from 'src/utils/misc-utils';

function Overview({ name }: DetailsOverviewProps) {
    const entityType = useEntityType();
    const isCollection = entityType === 'collection';
    const catalogName = useGlobalSearchParams(GlobalSearchParams.CATALOG_NAME);
    const entityName = name ?? catalogName;

    const editorSpecs = useEditorStore_specs<LiveSpecsQuery_details>({
        localScope: true,
    });

    const latestLiveSpec = useMemo(
        () => (editorSpecs && hasLength(editorSpecs) ? editorSpecs[0] : null),
        [editorSpecs]
    );

    const taskTypes = useDetailsEntityTaskTypes();

    const shardInformation = hasLength(taskTypes) ? (
        <Grid size={{ xs: 12 }}>
            <ShardInformation taskTypes={taskTypes} taskName={entityName} />
        </Grid>
    ) : null;

    // A collection has no bindings, but one that's a derivation is also a task,
    // and may have endpoints.
    const taskSections = (
        <>
            {isCollection ? null : (
                <Grid size={{ xs: 12 }}>
                    <Bindings
                        entityName={entityName}
                        latestLiveSpec={latestLiveSpec}
                    />
                </Grid>
            )}

            {/* The grid item below exists when a task has no endpoints which creates 16 pixels of vertical padding. */}
            {hasLength(taskTypes) ? (
                <Grid size={{ xs: 12 }}>
                    <TaskEndpoints
                        reactorAddress={latestLiveSpec?.reactor_address}
                        taskName={catalogName}
                    />
                </Grid>
            ) : null}
        </>
    );

    return (
        <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 8, lg: 9 }}>
                <Usage catalogName={entityName} />
            </Grid>

            <Grid size={{ xs: 12, md: 4, lg: 3 }}>
                <DetailsSection
                    entityName={entityName}
                    latestLiveSpec={latestLiveSpec}
                    loading={!Boolean(latestLiveSpec)}
                />
            </Grid>

            <ShardAwareSectionOrder
                shardInformation={shardInformation}
                taskName={entityName}
                taskSections={taskSections}
                taskTypes={taskTypes}
            />

            {isCollection && entityName ? (
                <Grid size={{ xs: 12 }}>
                    <JournalHydrator
                        catalogName={entityName}
                        isCollection={isCollection}
                    >
                        <DataPreview collectionName={entityName} />
                    </JournalHydrator>
                </Grid>
            ) : null}
        </Grid>
    );
}

export default Overview;
