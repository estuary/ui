import type { TaskLogFilter } from 'src/gql-types/graphql';

import {
    useEffect,
    useLayoutEffect,
    useReducer,
    useRef,
    useState,
} from 'react';

import { LogReadError, readTaskLogs } from 'src/api/taskLogs';
import {
    initialState,
    reduceViewer,
} from 'src/components/shared/Entity/Details/Ops/TaskLogs/state';
import { usePageVisibility } from 'src/hooks/usePageVisibility';

// Show newer scrolls back to the top. An expanded record that is now
// below the viewport should not freeze the following rows.
function inspecting(pane: HTMLElement | null) {
    if (!pane) {
        return false;
    }
    const selection = window.getSelection();
    if (
        pane.scrollTop > 1 ||
        (selection &&
            !selection.isCollapsed &&
            pane.contains(selection.anchorNode))
    ) {
        return true;
    }
    const first = pane.querySelector(
        'details[open], summary:focus-visible, button:focus-visible'
    );
    return (
        !!first &&
        first.getBoundingClientRect().top < pane.getBoundingClientRect().bottom
    );
}

export function useTaskLogs(
    task: string,
    filter: TaskLogFilter,
    onDenied: () => void
) {
    const pane = useRef<HTMLDivElement>(null);
    const [state, dispatch] = useReducer(reduceViewer, false, initialState);
    // A new search invalidates every cursor and row. Reset before paint so
    // the open picker and keyboard focus survive consecutive selections.
    const [previous, setPrevious] = useState(filter);
    if (previous !== filter) {
        setPrevious(filter);
        dispatch({
            type: 'reset',
            startLive:
                !filter.until &&
                (state.startLive || state.request?.read === 'FOLLOW'),
        });
    }
    // Older pages can evict newer rows above the viewport. Keep the last
    // existing row in place even when expanded rows have different heights.
    const anchor = useRef<{ node: HTMLDetailsElement; top: number } | null>(
        null
    );
    useLayoutEffect(() => {
        const view = pane.current;
        const saved = anchor.current;
        anchor.current = null;
        if (view && saved) {
            view.scrollTop = view.contains(saved.node)
                ? saved.node.offsetTop - saved.top
                : 0;
        }
    }, [state.rows]);

    const { request } = state;
    const hiddenFollow = !usePageVisibility() && request?.read === 'FOLLOW';
    useEffect(() => {
        if (!request) {
            return;
        }

        if (hiddenFollow) {
            dispatch({ type: 'pause' });
            return;
        }
        const controller = new AbortController();
        const { signal } = controller;
        const { read, cursor, retry } = request;
        // A new request can race the previous HTTP disconnect. Each retry
        // starts at the latest committed cursor, including zero-hit batches.
        const timer = setTimeout(
            () => {
                void readTaskLogs(
                    {
                        task,
                        filter,
                        read,
                        cursor,
                        limit: read === 'FOLLOW' ? 500 : 100,
                    },
                    signal,
                    (batch) => {
                        if (signal.aborted) {
                            return;
                        }
                        const view = pane.current;
                        const node = view?.lastElementChild;
                        if (
                            read === 'HISTORY' &&
                            batch.rows.length &&
                            view &&
                            node instanceof HTMLDetailsElement
                        ) {
                            anchor.current = {
                                node,
                                top: node.offsetTop - view.scrollTop,
                            };
                        }
                        const hold =
                            read === 'FOLLOW' &&
                            batch.rows.length > 0 &&
                            inspecting(pane.current);
                        dispatch({ type: 'batch', batch, request, hold });
                    }
                ).catch((error) => {
                    if (signal.aborted) {
                        return;
                    }
                    const code =
                        error instanceof LogReadError
                            ? error.code
                            : 'UNAVAILABLE';
                    if (code === 'FORBIDDEN') {
                        onDenied();
                    } else {
                        dispatch({ type: 'error', code, request });
                    }
                });
            },
            retry ? 500 * 2 ** (retry - 1) : 0
        );
        // An intermediary may leave an HTTP connection open after losing
        // the upstream response. Agent bounds even live requests to 30s.
        const timeout = setTimeout(() => {
            controller.abort();
            dispatch({ type: 'error', request, code: 'UNAVAILABLE' });
        }, 55000);
        return () => {
            clearTimeout(timeout);
            clearTimeout(timer);
            controller.abort();
        };
    }, [filter, hiddenFollow, onDenied, request, task]);

    return { state, dispatch, pane };
}
