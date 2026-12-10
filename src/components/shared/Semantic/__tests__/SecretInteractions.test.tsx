import { fireEvent, render, screen } from '@testing-library/react';
import { Branch, SemanticConfig } from 'react-semantic-tree';
import { describe, expect, it, vi } from 'vitest';

import { SecretValueInput } from 'src/components/secrets/SecretValueInput';

describe('secret interaction events', () => {
    it('records focus and visibility actions without input data', () => {
        const adapter = vi.fn();
        render(
            <SemanticConfig adapter={adapter}>
                <Branch label="Endpoint Configuration">
                    <SecretValueInput
                        label="Password"
                        value="private-test-value"
                        onChange={() => {}}
                    />
                </Branch>
            </SemanticConfig>
        );
        fireEvent.focus(screen.getByLabelText('Password'));
        fireEvent.click(screen.getByRole('button', { name: 'Show value' }));
        expect(screen.getByRole('button', { name: 'Hide value' })).toBeTruthy();
        expect(adapter).toHaveBeenCalledWith(
            ['Endpoint Configuration', 'Edit Secret'],
            expect.objectContaining({ eventType: 'focus' })
        );
        expect(adapter).toHaveBeenCalledWith(
            ['Endpoint Configuration', 'Toggle Secret Visibility'],
            expect.objectContaining({ eventType: 'click' })
        );
        expect(JSON.stringify(adapter.mock.calls)).not.toContain(
            'private-test-value'
        );
        expect(adapter).toHaveBeenCalledTimes(2);
    });
});
