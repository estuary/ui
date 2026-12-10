import { List } from '@mui/material';

import { fireEvent, render, screen } from '@testing-library/react';
import { Branch, SemanticConfig } from 'react-semantic-tree';
import { describe, expect, it, vi } from 'vitest';

import { SemanticListItemButton } from 'src/components/shared/Semantic/Controls';

describe('mapped semantic controls', () => {
    it('keeps each row ref and its current metadata independent', () => {
        const adapter = vi.fn();
        const onSelect = vi.fn();
        const content = (catalogName: string) => (
            <SemanticConfig adapter={adapter}>
                <Branch label="History" metadata={{ catalogName }}>
                    <List>
                        {['first', 'second'].map((publicationId) => (
                            <SemanticListItemButton
                                key={publicationId}
                                component="li"
                                semantic={{
                                    label: 'Select Publication',
                                    metadata: { publicationId },
                                }}
                                onClick={() => onSelect(publicationId)}
                            >
                                {publicationId}
                            </SemanticListItemButton>
                        ))}
                    </List>
                </Branch>
            </SemanticConfig>
        );
        const { rerender } = render(content('tenant/old'));
        fireEvent.click(screen.getByText('first'));
        expect(onSelect).toHaveBeenLastCalledWith('first');
        expect(adapter).toHaveBeenLastCalledWith(
            ['History', 'Select Publication'],
            expect.objectContaining({
                publicationId: 'first',
                catalogName: 'tenant/old',
            })
        );
        rerender(content('tenant/current'));
        fireEvent.click(screen.getByText('second'));
        expect(onSelect).toHaveBeenLastCalledWith('second');
        expect(adapter).toHaveBeenLastCalledWith(
            ['History', 'Select Publication'],
            expect.objectContaining({
                publicationId: 'second',
                catalogName: 'tenant/current',
            })
        );
        expect(adapter).toHaveBeenCalledTimes(2);
    });
});
