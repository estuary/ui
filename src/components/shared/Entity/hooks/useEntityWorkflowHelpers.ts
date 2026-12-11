import { useCallback, useMemo } from 'react';

import { useNavigate } from 'react-router-dom';

import { authenticatedRoutes } from 'src/app/routes';
import { useEditorStore_catalogName } from 'src/components/editor/Store/hooks';
import useBaseEntityStoreReset from 'src/components/shared/Entity/hooks/useBaseEntityStoreReset';
import { useEntityType } from 'src/context/EntityContext';
import useDetailsNavigator from 'src/hooks/useDetailsNavigator';
import { logRocketConsole, logRocketEvent } from 'src/services/shared';
import {
    useFormStateStore_exitWhenLogsClose,
    useFormStateStore_setFormState,
} from 'src/stores/FormState/hooks';
import { FormStatus } from 'src/stores/FormState/types';
import { useWorkflowStore } from 'src/stores/Workflow/Store';
import { hasLength } from 'src/utils/misc-utils';

type RouteHandler = (customRoute?: string) => void;

function useEntityWorkflowHelpers() {
    const navigate = useNavigate();
    const entityType = useEntityType();

    // Calls _most_ store resets needed
    const baseEntityStoreReset = useBaseEntityStoreReset();

    // Draft Editor Store
    const catalogName = useEditorStore_catalogName();

    // Form State Store
    const setFormState = useFormStateStore_setFormState();
    const exitWhenLogsClose = useFormStateStore_exitWhenLogsClose();

    // Workflow Store
    const resetWorkflowStore = useWorkflowStore((state) => state.resetState);

    const resetState = useCallback(() => {
        logRocketEvent('StoreCleaner', {
            unmount: true,
        });
        baseEntityStoreReset();
        resetWorkflowStore();
    }, [baseEntityStoreReset, resetWorkflowStore]);

    const callFailed = useCallback(
        (formState: any) => {
            const setFailureState = () => {
                setFormState({
                    status: FormStatus.FAILED,
                    exitWhenLogsClose: false,
                    ...formState,
                });
            };

            setFailureState();
        },
        [setFormState]
    );

    const entityDetailsBaseURL = useMemo(() => {
        if (entityType === 'capture') {
            return authenticatedRoutes.captures.details.overview.fullPath;
        } else if (entityType === 'materialization') {
            return authenticatedRoutes.materializations.details.overview
                .fullPath;
        } else {
            return authenticatedRoutes.collections.details.overview.fullPath;
        }
    }, [entityType]);

    const { generatePath } = useDetailsNavigator(entityDetailsBaseURL);

    const exit: RouteHandler = useCallback(
        (customRoute?: string) => {
            logRocketConsole('EntityWorkflow:exit');
            resetState();

            let route: string;
            if (!customRoute || !hasLength(customRoute)) {
                route = generatePath({ catalog_name: catalogName });
            } else {
                route = customRoute;
            }

            logRocketConsole('EntityWorkflow:exit:navigate');
            navigate(route, { replace: true });
        },
        [catalogName, generatePath, navigate, resetState]
    );

    // Form Event Handlers
    const closeLogs: RouteHandler = useCallback(
        (customRoute?: string) => {
            logRocketConsole('EntityWorkflow:closeLogs');
            setFormState({ showLogs: false });

            if (exitWhenLogsClose) {
                logRocketConsole('EntityWorkflow:closeLogs:exit');
                exit(customRoute);
            }
        },
        [exit, setFormState, exitWhenLogsClose]
    );

    return { callFailed, closeLogs, exit, resetState };
}

export default useEntityWorkflowHelpers;
