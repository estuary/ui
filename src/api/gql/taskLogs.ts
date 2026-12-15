import { graphql } from 'src/gql-types';

export const TASK_LOG_MODE = graphql(`
    query TaskLogModeForTask($task: String!) {
        taskLogMode(task: $task)
    }
`);

export const READ_TASK_LOGS = graphql(`
    subscription ReadTaskLogs($input: TaskLogsInput!) {
        taskLogs(input: $input) {
            phase
            coverage
            cursor
            followCursor
            stoppedBy
            skippedRecords
            rows {
                position
                ts
                level
                message
                fields
                shard
                uuid
                matchPath
                matchExcerpt
                truncated
            }
        }
    }
`);
