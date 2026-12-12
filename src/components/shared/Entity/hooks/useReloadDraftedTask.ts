import type { Schema } from 'src/types';
import type { Result } from 'src/types/utils';

import { useCallback } from 'react';

import {
    useEditorStore_setId,
    useEditorStore_setPersistedDraftId,
} from 'src/components/editor/Store/hooks';
import { useGetDraftSpec } from 'src/hooks/drafts/useGetDraftSpec';
import { logRocketEvent } from 'src/services/shared';
import { CustomEvents } from 'src/services/types';
import { useBinding_evaluateDiscoveredBindings } from 'src/stores/Binding/hooks';
import { useEndpointConfigStore_setSavedEndpointConfig } from 'src/stores/EndpointConfig/hooks';
import { getEndpointFromSpec } from 'src/utils/connector-utils';

// Discovery rewrites the drafted capture. Reload its bindings and endpoint
// before marking the form generated.
export function useReloadDraftedTask() {
    const getCaptureDraftSpec = useGetDraftSpec('capture');

    const evaluateDiscoveredBindings = useBinding_evaluateDiscoveredBindings();
    const setDraftId = useEditorStore_setId();
    const setPersistedDraftId = useEditorStore_setPersistedDraftId();
    const setSavedEndpointConfig =
        useEndpointConfigStore_setSavedEndpointConfig();

    return useCallback(
        async (draftId: string, catalogName: string): Promise<Result<null>> => {
            const { value: draftSpec, error } = await getCaptureDraftSpec(
                draftId,
                catalogName
            );

            if (error) {
                return { error };
            }
            if (!draftSpec) {
                return {
                    error: new Error(`${catalogName} is not in the draft`),
                };
            }

            const spec = draftSpec.spec;
            const endpoint = getEndpointFromSpec(spec);
            const endpointConfig = endpoint?.config as Schema;

            setDraftId(draftId);
            setPersistedDraftId(draftId);
            // TODO: update these to use strong types
            evaluateDiscoveredBindings(spec.bindings);
            setSavedEndpointConfig(endpointConfig, spec.secrets);

            logRocketEvent(CustomEvents.DRAFT_ID_SET, {
                newValue: draftId,
                component: 'useReloadDraftedTask',
            });

            return { value: null };
        },
        [
            evaluateDiscoveredBindings,
            getCaptureDraftSpec,
            setDraftId,
            setPersistedDraftId,
            setSavedEndpointConfig,
        ]
    );
}
