import { act, renderHook } from '@testing-library/react';

import { useBinding_bindingsToBackfill_count } from 'src/stores/Binding/hooks';
import { useBindingStore } from 'src/stores/Binding/Store';

test('backfill counts enabled bindings separately even when they share a collection', () => {
    const { prefillBindingDependentState, setBackfilledBindings } =
        useBindingStore.getState();
    prefillBindingDependentState('materialization', [
        { source: 'acme/orders', resource: { table: 'orders' } },
        { source: 'acme/orders', resource: { table: 'archive' } },
        { source: 'acme/customers', resource: {}, disable: true },
    ]);
    setBackfilledBindings('incremental', 'true');

    const { result } = renderHook(useBinding_bindingsToBackfill_count);
    expect(result.current).toBe(2);

    const [orders] = useBindingStore.getState().bindings['acme/orders'];
    act(() => setBackfilledBindings('incremental', 'false', orders));
    expect(result.current).toBe(1);
});
