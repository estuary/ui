import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, test, vi } from 'vitest';

import { useEncryptEndpointConfig } from 'src/components/shared/Entity/hooks/useEncryptEndpointConfig';
import { useSecretStorage } from 'src/components/shared/Entity/hooks/useSecretStorage';
import { useWriteEndpointConfig } from 'src/components/shared/Entity/hooks/useWriteEndpointConfig';
import { useEntityWorkflow_Editing } from 'src/context/Workflow';
import { useSetSecret } from 'src/hooks/secrets/useSetSecret';
import { useEndpointConfigStore } from 'src/stores/EndpointConfig/Store';

vi.mock(import('src/components/shared/Entity/hooks/useSecretStorage'), () => ({
    useSecretStorage: vi.fn(),
}));
vi.mock(
    import('src/components/shared/Entity/hooks/useEncryptEndpointConfig'),
    () => ({ useEncryptEndpointConfig: vi.fn() })
);
vi.mock(import('src/hooks/secrets/useSetSecret'), () => ({
    useSetSecret: vi.fn(),
}));
vi.mock(import('src/context/Workflow'), async (importOriginal) => ({
    ...(await importOriginal()),
    useEntityWorkflow_Editing: vi.fn(),
}));

const TASK = 'acmeCo/source-postgres';

const SCHEMA = {
    type: 'object',
    properties: {
        user: { type: 'string' },
        password: { type: 'string', secret: true },
    },
};

const SOPS_CONFIG = {
    user: 'flow',
    password_sops: 'ENC[AES256_GCM,data:abc]',
    sops: { encrypted_suffix: '_sops' },
};

const ENCRYPTED_CONFIG = { user: 'flow', sops: { lastmodified: 'now' } };

const encryptEndpointConfig = vi.fn();
const setSecret = vi.fn();

const setStore = (savedConfig: object, serverUpdateRequired: boolean) =>
    useEndpointConfigStore.setState({
        endpointSchema: SCHEMA,
        endpointConfig: {
            data: { user: 'flow', password: 'typed' },
            errors: [],
        },
        encryptedEndpointConfig: { data: savedConfig },
        serverUpdateRequired,
    });

const write = () =>
    renderHook(() => useWriteEndpointConfig()).result.current(TASK);

describe('useWriteEndpointConfig', () => {
    beforeEach(() => {
        useEndpointConfigStore.getState().resetState();

        encryptEndpointConfig.mockReset();
        encryptEndpointConfig.mockResolvedValue({ value: ENCRYPTED_CONFIG });
        setSecret.mockReset();
        setSecret.mockResolvedValue({});

        vi.mocked(useEncryptEndpointConfig).mockReturnValue(
            encryptEndpointConfig
        );
        vi.mocked(useSetSecret).mockReturnValue(setSecret);
        vi.mocked(useEntityWorkflow_Editing).mockReturnValue(true);
        vi.mocked(useSecretStorage).mockReturnValue('secrets');
    });

    test('encrypts the config when the task is on sops', async () => {
        vi.mocked(useSecretStorage).mockReturnValue('sops');
        setStore(SOPS_CONFIG, true);

        await expect(write()).resolves.toEqual({
            value: { config: ENCRYPTED_CONFIG, secrets: null },
        });
        expect(setSecret).not.toHaveBeenCalled();
    });

    test('keeps a loaded sops config when it was not edited', async () => {
        setStore(SOPS_CONFIG, false);

        await expect(write()).resolves.toEqual({
            value: { config: SOPS_CONFIG, secrets: null },
        });
        expect(encryptEndpointConfig).not.toHaveBeenCalled();
        expect(setSecret).not.toHaveBeenCalled();
    });

    test('stores the secrets of a loaded sops config once it was edited', async () => {
        setStore(SOPS_CONFIG, true);

        const { value } = await write();

        expect(value?.config).toEqual({ user: 'flow' });
        expect(Object.values(value?.secrets ?? {})).toEqual(['/password']);
        expect(setSecret).toHaveBeenCalledWith(
            Object.keys(value?.secrets ?? {})[0],
            'typed'
        );
        expect(encryptEndpointConfig).not.toHaveBeenCalled();
    });
});
