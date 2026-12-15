import { useCallback, useState } from 'react';

import { Box, Button, Stack, Typography } from '@mui/material';

import { useQuery } from 'urql';

import { TASK_LOG_MODE } from 'src/api/gql/taskLogs';
import AlertBox from 'src/components/shared/AlertBox';
import CardWrapper from 'src/components/shared/CardWrapper';
import HydrationErrorAlert from 'src/components/shared/Entity/Details/Ops/HydrationErrorAlert';
import { TaskLogViewer } from 'src/components/shared/Entity/Details/Ops/TaskLogs';
import LogsTable from 'src/components/tables/Logs';
import { useUserStore } from 'src/context/User/useUserContextStore';
import useEntityShouldShowLogs from 'src/hooks/details/useEntityShouldShowLogs';
import useGlobalSearchParams, {
    GlobalSearchParams,
} from 'src/hooks/searchParams/useGlobalSearchParams';
import JournalHydrator from 'src/stores/JournalData/Hydrator';
import JournalDataLogsHydrator from 'src/stores/JournalData/Logs/Hydrator';
import { useJournalDataLogsStore } from 'src/stores/JournalData/Logs/Store';

function Ops() {
    const catalogName = useGlobalSearchParams(GlobalSearchParams.CATALOG_NAME);
    const userId = useUserStore((state) => state.user?.id);
    const shouldShowLogs = useEntityShouldShowLogs();

    if (!shouldShowLogs) {
        return (
            <AlertBox short severity="warning">
                This kind of entity does not support logs
            </AlertBox>
        );
    }

    if (!userId || !catalogName) {
        return null;
    }
    return <TaskLogs key={`${userId}:${catalogName}`} task={catalogName} />;
}

function TaskLogs({ task }: { task: string }) {
    const [revoked, setRevoked] = useState(false);
    const [{ data, fetching, error }, reload] = useQuery({
        query: TASK_LOG_MODE,
        variables: { task },
        requestPolicy: 'network-only',
    });
    const onDenied = useCallback(() => {
        setRevoked(true);
        reload({ requestPolicy: 'network-only' });
    }, [reload]);

    if (fetching) {
        return <Typography component="output">Loading task logs…</Typography>;
    }

    if (
        error?.graphQLErrors.some((e) => e.extensions?.code === 'FORBIDDEN') ||
        (revoked && data?.taskLogMode !== 'DIRECT')
    ) {
        return (
            <AlertBox short severity="warning">
                Access to these logs has changed.
                <Button
                    onClick={() => {
                        setRevoked(false);
                        reload({ requestPolicy: 'network-only' });
                    }}
                >
                    Check again
                </Button>
            </AlertBox>
        );
    }

    // A deployment without the mode query can still authorize direct reads.
    // Mount only one reader, and never send a filter without a positive mode.
    if (error || data?.taskLogMode !== 'FILTERED') {
        return <DirectLogs catalogName={task} />;
    }
    return <TaskLogViewer task={task} onDenied={onDenied} />;
}

function DirectLogs({ catalogName }: { catalogName: string }) {
    const hydrationError = useJournalDataLogsStore(
        (state) => state.hydrationError
    );

    return (
        <CardWrapper message="Task Logs">
            <JournalHydrator catalogName={catalogName} isCollection={false}>
                <JournalDataLogsHydrator>
                    <Stack spacing={2}>
                        <Box>
                            {hydrationError ? (
                                <HydrationErrorAlert
                                    hydrationError={hydrationError}
                                />
                            ) : (
                                <LogsTable />
                            )}
                        </Box>
                    </Stack>
                </JournalDataLogsHydrator>
            </JournalHydrator>
        </CardWrapper>
    );
}

export default Ops;
