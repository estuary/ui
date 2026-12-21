import { useCallback, useState } from 'react';

import { Button } from '@mui/material';

import AlertBox from 'src/components/shared/AlertBox';
import { TaskLogViewer } from 'src/components/shared/Entity/Details/Ops/TaskLogs';
import { useUserStore } from 'src/context/User/useUserContextStore';
import useEntityShouldShowLogs from 'src/hooks/details/useEntityShouldShowLogs';
import useGlobalSearchParams, {
    GlobalSearchParams,
} from 'src/hooks/searchParams/useGlobalSearchParams';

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

    return userId && catalogName ? (
        <TaskLogs key={`${userId}:${catalogName}`} task={catalogName} />
    ) : null;
}

function TaskLogs({ task }: { task: string }) {
    const [denied, setDenied] = useState(false);
    const onDenied = useCallback(() => setDenied(true), []);

    if (denied) {
        return (
            <AlertBox short severity="warning">
                Unable to authorize this log read.
                <Button onClick={() => setDenied(false)}>Check again</Button>
            </AlertBox>
        );
    }
    return <TaskLogViewer task={task} onDenied={onDenied} />;
}

export default Ops;
