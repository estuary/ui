import { fireEvent, render, screen } from '@testing-library/react';
import { Branch, SemanticConfig, useLeaf } from 'react-semantic-tree';
import { describe, expect, it, vi } from 'vitest';

import SingleLineCode from 'src/components/content/SingleLineCode';
import CopyToClipboardButton from 'src/components/shared/buttons/CopyToClipboardButton';

const copy = vi.fn();
vi.mock('src/hooks/useCopyToClipboard', () => ({
    useCopyToClipboard: () => ({ isCopied: false, handleCopy: copy }),
}));

function SpecificCopy() {
    const { ref } = useLeaf('Copy Refresh Token');
    return (
        <CopyToClipboardButton ref={ref} writeValue="private-token">
            Copy token
        </CopyToClipboardButton>
    );
}

describe('clipboard events', () => {
    it('uses the specific caller event once and never records copied content', () => {
        const adapter = vi.fn();
        render(
            <SemanticConfig adapter={adapter}>
                <Branch label="Settings">
                    <CopyToClipboardButton
                        label="Copy value"
                        writeValue="private-value"
                    />
                    <SingleLineCode value="private-command" />
                    <SpecificCopy />
                </Branch>
            </SemanticConfig>
        );
        const buttons = screen.getAllByRole('button');
        buttons.forEach((button) => fireEvent.click(button));
        expect(copy.mock.calls.map(([value]) => value)).toEqual([
            'private-value',
            'private-command',
            'private-token',
        ]);
        expect(adapter.mock.calls.map(([path]) => path)).toEqual([
            ['Settings', 'Copy Value'],
            ['Settings', 'Copy Code'],
            ['Settings', 'Copy Refresh Token'],
        ]);
        expect(JSON.stringify(adapter.mock.calls)).not.toContain('private-');
    });
});
