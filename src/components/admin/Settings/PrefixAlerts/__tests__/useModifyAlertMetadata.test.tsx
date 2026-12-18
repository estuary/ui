import type { ReactNode } from 'react';

import { act, renderHook } from '@testing-library/react';
import { beforeEach, expect, test, vi } from 'vitest';

import useAlertSubscriptionsStore from 'src/components/admin/Settings/PrefixAlerts/useAlertSubscriptionsStore';
import { useModifyAlertMetadata } from 'src/components/admin/Settings/PrefixAlerts/useModifyAlertMetadata';
import { AlertSubscriptionsProvider } from 'src/context/AlertSubscriptions';
import { UrqlConfigProvider } from 'src/context/URQL';
import { handleAlertConfig, unavailable } from 'src/test/alerts';
import { billingGraphql } from 'src/test/billing';
import { server } from 'src/test/server/test-server';
import { dropFetchSignals } from 'src/test/shared';

const billingThresholdExceeded = {
    enabled: true,
    condition: { usdCents: 250000 },
};

const wrapper = ({ children }: { children: ReactNode }) => (
    <UrqlConfigProvider>
        <AlertSubscriptionsProvider>{children}</AlertSubscriptionsProvider>
    </UrqlConfigProvider>
);

// Saves a 2 hour interval from a dialog that loaded `standard` when it opened.
const saveInterval = async (standard: Record<string, object> | null) => {
    const store = useAlertSubscriptionsStore.getState();
    store.setSubscribedPrefix('acme/');
    store.initializeGlobalPrefixSettings({ effective: {}, standard });
    store.setGlobalPrefixSettings({ stalledFor: '2h' }, 'dataMovementStalled');

    const closeDialog = vi.fn();
    const { result } = renderHook(() => useModifyAlertMetadata(closeDialog), {
        wrapper,
    });
    await act(() => result.current.onClick());

    return closeDialog;
};

beforeEach(() => {
    dropFetchSignals();
    useAlertSubscriptionsStore.getState().resetState();
});

test.each([
    ['loaded with the dialog', { billingThresholdExceeded }],
    ['set after the dialog opened', null],
])('saving an interval keeps a spend alert %s', async (_case, standard) => {
    const stored = handleAlertConfig({ billingThresholdExceeded });

    const closeDialog = await saveInterval(standard);

    expect(stored.config).toEqual({
        billingThresholdExceeded,
        dataMovementStalled: { condition: { stalledFor: '2h' } },
    });
    expect(closeDialog).toHaveBeenCalled();
});

test('saving writes nothing when the current config is unreadable', async () => {
    const stored = handleAlertConfig({ billingThresholdExceeded });
    server.use(billingGraphql.query('AlertConfigs', unavailable));

    const closeDialog = await saveInterval(null);

    expect(stored.writes).toBe(0);
    expect(closeDialog).not.toHaveBeenCalled();
    expect(
        useAlertSubscriptionsStore.getState().serverErrors[0].message
    ).toContain('Unavailable');
});
