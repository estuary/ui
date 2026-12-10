import { fireEvent, render, screen } from '@testing-library/react';
import { Branch, SemanticConfig } from 'react-semantic-tree';
import { describe, expect, it, vi } from 'vitest';

import ConfirmationModalContextProvider, {
    useConfirmationModalContext,
} from 'src/context/Confirmation';

function Trigger({ onDecision }: { onDecision: (confirmed: boolean) => void }) {
    const confirmation = useConfirmationModalContext();
    return (
        <button
            onClick={() =>
                void confirmation
                    ?.showConfirmation({
                        message: 'Delete the selected tasks?',
                        semantic: {
                            label: 'Delete',
                            metadata: { selectedCount: 2 },
                        },
                    })
                    .then(onDecision)
            }
        >
            Delete tasks
        </button>
    );
}

describe('semantic confirmation', () => {
    it('records the decision with action context without recording dialog contents', async () => {
        const adapter = vi.fn();
        const onDecision = vi.fn();
        render(
            <SemanticConfig adapter={adapter}>
                <Branch label="Estuary">
                    <ConfirmationModalContextProvider>
                        <Trigger onDecision={onDecision} />
                    </ConfirmationModalContextProvider>
                </Branch>
            </SemanticConfig>
        );
        fireEvent.click(screen.getByText('Delete tasks'));
        fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
        await Promise.resolve();
        expect(onDecision).toHaveBeenCalledWith(true);
        expect(adapter).toHaveBeenCalledOnce();
        expect(adapter).toHaveBeenCalledWith(
            ['Estuary', 'Delete', 'Confirm'],
            expect.objectContaining({ eventType: 'click', selectedCount: 2 })
        );
        expect(JSON.stringify(adapter.mock.calls)).not.toContain(
            'Delete the selected tasks?'
        );
    });
});
