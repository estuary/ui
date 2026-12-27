import type { BaseComponentProps, OpsLogFlowDocument } from 'src/types';
import type { MockInstance } from 'vitest';

import { act, renderHook, waitFor } from '@testing-library/react';
import { SWRConfig } from 'swr';

import { useDecryptedLog } from 'src/hooks/journals/useDecryptedLog';
import { AUTH_ERROR } from 'src/services/client';
import useJournalStore from 'src/stores/JournalData/Store';
import * as overlayUtils from 'src/utils/overlay-utils';

// The app sets `revalidateOnMount` for every request.
const wrapper = ({ children }: BaseComponentProps) => (
    <SWRConfig
        value={{
            provider: () => cache,
            revalidateOnMount: true,
            dedupingInterval: 0,
            shouldRetryOnError: false,
        }}
    >
        {children}
    </SWRConfig>
);

const row = {
    _meta: { uuid: 'a-uuid' },
    ts: '',
    level: 'error',
    message: 'document failed schema validation',
    fields: { error: 'invalid', encryptedOverlay: 'sealed' },
} as unknown as OpsLogFlowDocument;

let cache: Map<string, any>;
let decryptOverlay: MockInstance<typeof overlayUtils.decryptOverlay>;

beforeEach(() => {
    cache = new Map();
    decryptOverlay = vi.spyOn(overlayUtils, 'decryptOverlay');
    useJournalStore.setState({
        taskReactorAddress: 'https://reactor.example/',
        taskBrokerToken: 'a-token',
    });
});

test('an overlay is decrypted once, although its row mounts again', async () => {
    decryptOverlay.mockResolvedValue({ fields: { validation: 'many' } });

    const first = renderHook(() => useDecryptedLog(row), { wrapper });
    expect(first.result.current).toMatchObject({
        log: { fields: { error: 'invalid' } },
        hasOverlay: true,
        failed: false,
    });
    await waitFor(() =>
        expect(first.result.current.log.fields).toEqual({
            error: 'invalid',
            validation: 'many',
        })
    );
    first.unmount();

    const second = renderHook(() => useDecryptedLog(row), { wrapper });
    expect(second.result.current.log).toEqual(first.result.current.log);
    expect(decryptOverlay).toHaveBeenCalledExactlyOnceWith(
        'https://reactor.example/',
        'a-token',
        'sealed'
    );
});

test('a failure is reported, and retried with a new token', async () => {
    decryptOverlay.mockRejectedValueOnce(AUTH_ERROR);
    decryptOverlay.mockResolvedValue({ fields: { validation: 'many' } });

    const { result } = renderHook(() => useDecryptedLog(row), { wrapper });
    await waitFor(() => expect(result.current.failed).toBe(true));
    expect(result.current.log.fields).toEqual({ error: 'invalid' });

    act(() => useJournalStore.setState({ taskBrokerToken: 'new-token' }));
    await waitFor(() => expect(result.current.failed).toBe(false));
    expect(result.current.log.fields).toHaveProperty('validation');
    expect(decryptOverlay.mock.lastCall?.[1]).toBe('new-token');
});

test('a log without an overlay is returned as it is', () => {
    const plain = { ...row, fields: undefined };
    const { result } = renderHook(() => useDecryptedLog(plain), { wrapper });

    expect(result.current).toEqual({
        log: plain,
        hasOverlay: false,
        failed: false,
    });
    expect(decryptOverlay).not.toHaveBeenCalled();
});
