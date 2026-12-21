import type { TaskLogLevel } from 'src/api/taskLogs/types';
import type { Filters } from 'src/components/shared/Entity/Details/Ops/TaskLogs/filters';
import type { ViewerState } from 'src/components/shared/Entity/Details/Ops/TaskLogs/state';

import { useCallback, useMemo, useState } from 'react';

import { Alert, Button } from '@mui/material';

import { AntennaSignal, Pause, Refresh, Square } from 'iconoir-react';
import { useSearchParams } from 'react-router-dom';

import {
    filtersFromRoute,
    rangeFromInputs,
    routeWithFilters,
} from 'src/components/shared/Entity/Details/Ops/TaskLogs/filters';
import {
    LevelPicker,
    LogSearch,
    RangePicker,
} from 'src/components/shared/Entity/Details/Ops/TaskLogs/LogFilters';
import { LogPane } from 'src/components/shared/Entity/Details/Ops/TaskLogs/LogPane';
import { LogViewer } from 'src/components/shared/Entity/Details/Ops/TaskLogs/styles';
import { useTaskLogs } from 'src/components/shared/Entity/Details/Ops/TaskLogs/useTaskLogs';
import useGlobalSearchParams, {
    GlobalSearchParams,
} from 'src/hooks/searchParams/useGlobalSearchParams';

interface Props {
    task: string;
    onDenied: () => void;
}

interface SearchProps extends Props {
    filter: Filters;
    apply: (filter: Filters) => void;
}

const failures = {
    RATE_LIMITED:
        'Too many active log reads. Pause another viewer or try again shortly.',
    UNAVAILABLE: 'The log stream was interrupted.',
    INVALID_CURSOR: 'This log position has expired or is no longer available.',
    FORBIDDEN: 'Access to these logs has changed.',
};

function coverageNote(state: ViewerState) {
    const { history, follow } = state;
    if (history?.stoppedBy === 'GAP' || follow?.stoppedBy === 'GAP') {
        return 'A gap in the journal interrupted the scan. Results are incomplete.';
    }
    if (history?.stoppedBy === 'STALLED' || follow?.stoppedBy === 'STALLED') {
        return 'The scan reached its limit without advancing. Results are incomplete.';
    }
    const skipped =
        (history?.skippedRecords ?? 0) + (follow?.skippedRecords ?? 0);
    if (skipped > 0) {
        return `${skipped} unreadable or oversized record${skipped === 1 ? '' : 's'} skipped. Results are incomplete.`;
    }
    return null;
}

function SearchResults({ task, filter, apply, onDenied }: SearchProps) {
    const { state, dispatch, pane } = useTaskLogs(task, filter, onDenied);
    const {
        history,
        request,
        follow,
        rows,
        error,
        pending,
        droppedOlder,
        droppedNewer,
    } = state;
    const live = request?.read === 'FOLLOW';
    const searching = request?.read === 'HISTORY';
    const more =
        !request &&
        !error &&
        history?.cursor &&
        !droppedOlder &&
        !pending.length;
    const bytesRead = state.connected
        ? (history?.bytesRead ?? 0)
        : (request?.cursor?.page?.bytesRead ?? 0);
    const { reached } =
        (state.connected ? history?.cursor : request?.cursor) ?? {};
    const note = coverageNote(state);
    const canRetry =
        error &&
        (error.code === 'RATE_LIMITED' || error.code === 'UNAVAILABLE');
    const restart = () => dispatch({ type: 'reset', startLive: false });

    const onLevel = useCallback(
        (level: TaskLogLevel) => {
            const only =
                filter.levels.length === 1 && filter.levels[0] === level;
            apply({ ...filter, levels: only ? [] : [level] });
        },
        [apply, filter]
    );
    const onTime = useCallback(
        (ts: string) => {
            const bounds = rangeFromInputs(ts, '', true);
            if (!bounds) return;
            const same =
                bounds.since === filter.since && bounds.until === filter.until;
            apply({
                levels: filter.levels,
                text: filter.text,
                ...(same ? {} : bounds),
            });
        },
        [apply, filter]
    );
    const controls = { filter, apply };
    const showDate = useMemo(
        () =>
            rows.some((row) => row.ts.slice(0, 10) !== rows[0].ts.slice(0, 10)),
        [rows]
    );
    const filtered = !!(
        filter.text ||
        filter.levels.length ||
        filter.since ||
        filter.until
    );
    const resumable = follow || state.paused === 'FOLLOW';

    function emptyMessage() {
        if (error) {
            return 'Search interrupted';
        }
        if (searching) {
            return filtered ? 'Searching logs…' : 'Loading task logs…';
        }
        if (!history) {
            return 'Search paused';
        }
        if (note || (history.cursor && !request)) {
            return 'No matches in the logs scanned so far.';
        }
        if (history.stoppedBy !== 'EXHAUSTED' || live) {
            return 'No matches yet';
        }
        return filtered
            ? 'No matches in retained logs for this range.'
            : 'No retained logs for this task.';
    }

    function toggleLive() {
        if (live) {
            dispatch({ type: 'pause' });
        } else if (filter.until) {
            dispatch({ type: 'followLatest' });
            apply({ levels: filter.levels, text: filter.text });
        } else {
            dispatch({ type: 'start', read: 'FOLLOW' });
        }
    }

    return (
        <LogViewer>
            <div className="toolbar">
                <LogSearch
                    {...controls}
                    bytesRead={searching ? bytesRead : undefined}
                    reached={reached}
                />
                {pending.length ? (
                    <button
                        type="button"
                        className="newer"
                        title={
                            state.pausedForReview
                                ? 'Show the queued logs and resume following'
                                : undefined
                        }
                        onClick={() => {
                            if (pane.current) pane.current.scrollTop = 0;
                            dispatch({ type: 'reveal' });
                        }}
                    >
                        Show {pending.length} newer
                    </button>
                ) : null}
                {searching ? (
                    <button
                        type="button"
                        className="refresh"
                        aria-label="Stop search"
                        title="Stop search"
                        onClick={() => dispatch({ type: 'pause' })}
                    >
                        <Square aria-hidden="true" fill="currentColor" />
                    </button>
                ) : !live ? (
                    <button
                        type="button"
                        className="refresh"
                        aria-label="Refresh"
                        title="Refresh"
                        onClick={restart}
                    >
                        <Refresh aria-hidden="true" />
                    </button>
                ) : null}
                <LevelPicker {...controls} />
                <RangePicker {...controls} />
                <span className="separator" />
                <button
                    type="button"
                    className={live ? 'follow live' : 'follow'}
                    title={
                        filter.until ? 'Follow new logs from now' : undefined
                    }
                    disabled={
                        live || filter.until
                            ? false
                            : !state.followCursor ||
                              !!error ||
                              !!droppedNewer ||
                              state.pausedForReview
                    }
                    onClick={toggleLive}
                >
                    {live ? (
                        <Pause aria-hidden="true" />
                    ) : (
                        <AntennaSignal aria-hidden="true" />
                    )}
                    {live ? 'Pause' : resumable ? 'Resume' : 'Follow'}
                </button>
            </div>

            {request?.retry && !state.connected ? (
                <output className="notice">Reconnecting…</output>
            ) : null}
            {error ? (
                <div className="notice" role="alert">
                    {failures[error.code]}
                    <button
                        type="button"
                        onClick={() =>
                            canRetry
                                ? dispatch({ type: 'start', read: error.read })
                                : restart()
                        }
                    >
                        {canRetry ? 'Retry' : 'Restart search'}
                    </button>
                </div>
            ) : null}
            {note ? (
                <div className="notice" role="alert">
                    {note}
                </div>
            ) : null}
            {droppedNewer ? (
                <div className="notice">
                    Viewing older logs. Refresh to return to the latest entries.
                </div>
            ) : null}

            {more ? (
                <button
                    type="button"
                    className="older"
                    onClick={() => dispatch({ type: 'start', read: 'HISTORY' })}
                >
                    {history.stoppedBy === 'LIMIT'
                        ? 'Load older logs'
                        : 'Continue searching'}
                </button>
            ) : null}

            <LogPane
                pane={pane}
                rows={rows}
                term={filter.text ?? ''}
                onLevel={onLevel}
                onTime={onTime}
                showDate={showDate}
                limited={!!droppedOlder}
                empty={
                    <>
                        {emptyMessage()}
                        {filtered && !searching && !error ? (
                            <button
                                type="button"
                                onClick={() => apply({ levels: [] })}
                            >
                                Clear filters
                            </button>
                        ) : null}
                    </>
                }
            />
        </LogViewer>
    );
}

export function TaskLogViewer(props: Props) {
    const [, setParams] = useSearchParams();
    const levels = useGlobalSearchParams(GlobalSearchParams.LOG_LEVELS);
    const since = useGlobalSearchParams(GlobalSearchParams.LOG_SINCE);
    const until = useGlobalSearchParams(GlobalSearchParams.LOG_UNTIL);
    const [text, setText] = useState<string>();
    const filter = useMemo(
        () => filtersFromRoute(levels, since, until, text),
        [levels, since, until, text]
    );

    const apply = useCallback(
        (next: Filters) => {
            setText(next.text);
            if (
                next.levels.join(',') !== (levels ?? '') ||
                (next.since ?? '') !== (since ?? '') ||
                (next.until ?? '') !== (until ?? '')
            ) {
                setParams((previous) => routeWithFilters(previous, next), {
                    preventScrollReset: true,
                });
            }
        },
        [levels, since, until, setParams]
    );

    if (!filter) {
        return (
            <Alert
                severity="warning"
                action={
                    <Button onClick={() => apply({ levels: [] })}>
                        Clear filters
                    </Button>
                }
            >
                The log levels or time range in this link are invalid.
            </Alert>
        );
    }

    return <SearchResults {...props} filter={filter} apply={apply} />;
}
