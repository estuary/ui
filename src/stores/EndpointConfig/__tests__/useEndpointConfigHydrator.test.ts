import type { Entity } from 'src/types';

import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, test, vi } from 'vitest';

import { getLiveSpecsByLiveSpecId } from 'src/api/hydration';
import { useConnectorTag } from 'src/context/ConnectorTag';
import { useEntityType } from 'src/context/EntityContext';
import { useEntityWorkflow } from 'src/context/Workflow';
import useGlobalSearchParams, {
    GlobalSearchParams,
} from 'src/hooks/searchParams/useGlobalSearchParams';
import { useEndpointConfigStore } from 'src/stores/EndpointConfig/Store';
import { useEndpointConfigHydrator } from 'src/stores/EndpointConfig/useEndpointConfigHydrator';

vi.mock(import('src/api/hydration'), async (importOriginal) => ({
    ...(await importOriginal()),
    getLiveSpecsByLiveSpecId: vi.fn(),
}));
vi.mock(import('src/context/ConnectorTag'), async (importOriginal) => ({
    ...(await importOriginal()),
    useConnectorTag: vi.fn(),
}));
vi.mock(import('src/context/EntityContext'), async (importOriginal) => ({
    ...(await importOriginal()),
    useEntityType: vi.fn(),
}));
vi.mock(import('src/context/Workflow'), async (importOriginal) => ({
    ...(await importOriginal()),
    useEntityWorkflow: vi.fn(),
}));
vi.mock(
    import('src/hooks/searchParams/useGlobalSearchParams'),
    async (importOriginal) => ({
        ...(await importOriginal()),
        default: vi.fn(),
    })
);

const SCHEMA = {
    type: 'object',
    properties: {
        user: { type: 'string' },
        password: { type: 'string', secret: true },
    },
};

const PLAIN_CONFIG = { user: 'flow' };
const SOPS_CONFIG = {
    user: 'flow',
    password_sops: 'ENC[AES256_GCM,data:abc]',
    sops: { encrypted_suffix: '_sops' },
};

const hydrate = async (
    entityType: Entity,
    config: object,
    runtimeV2?: string
) => {
    vi.mocked(useEntityType).mockReturnValue(entityType);
    vi.mocked(useEntityWorkflow).mockReturnValue(`${entityType}_edit` as any);
    vi.mocked(getLiveSpecsByLiveSpecId).mockResolvedValue({
        data: [
            {
                spec: {
                    endpoint: { connector: { config } },
                    shards: runtimeV2
                        ? { flags: { 'enable-runtime-v2': runtimeV2 } }
                        : {},
                },
            },
        ],
        error: null,
    } as any);

    const { hydrateEndpointConfig } = renderHook(() =>
        useEndpointConfigHydrator()
    ).result.current;
    await hydrateEndpointConfig();

    return useEndpointConfigStore.getState().sopsPinned;
};

describe('useEndpointConfigHydrator', () => {
    beforeEach(() => {
        useEndpointConfigStore.getState().resetState();
        vi.mocked(useConnectorTag).mockReturnValue({
            endpointSpecSchema: SCHEMA,
        } as any);
        vi.mocked(useGlobalSearchParams).mockImplementation(((
            param: GlobalSearchParams
        ) =>
            param === GlobalSearchParams.LIVE_SPEC_ID
                ? 'live-spec-id'
                : null) as any);
    });

    describe('pins a task to sops', () => {
        test('when it is pinned to runtime v1', async () => {
            await expect(
                hydrate('capture', PLAIN_CONFIG, 'false')
            ).resolves.toBe(true);
        });

        test('when it is a materialization on sops that is not on runtime v2', async () => {
            await expect(hydrate('materialization', SOPS_CONFIG)).resolves.toBe(
                true
            );
        });
    });

    describe('does not pin a task to sops', () => {
        test('when it is a capture on sops', async () => {
            await expect(hydrate('capture', SOPS_CONFIG)).resolves.toBe(false);
        });

        test('when it is a materialization on sops that is on runtime v2', async () => {
            await expect(
                hydrate('materialization', SOPS_CONFIG, 'true')
            ).resolves.toBe(false);
        });

        test('when it is a materialization not on sops', async () => {
            await expect(
                hydrate('materialization', PLAIN_CONFIG)
            ).resolves.toBe(false);
        });
    });
});
