import type { CopyToClipboardButtonProps } from 'src/components/shared/buttons/types';

import { forwardRef } from 'react';

import { Button, IconButton, useTheme } from '@mui/material';

import { useLeaf } from 'react-semantic-tree';

import { getButtonIcon } from 'src/context/Theme';
import { useCopyToClipboard } from 'src/hooks/useCopyToClipboard';

// TODO (maybe) this might make less sense as a component
//  and way more as a headless hook. So if you have to add more
//  support for customizing the button make sure it isn't better
//  to not share the button stuff and put the main fuctionality
//  into a hook.
const CopyToClipboardButton = forwardRef<
    HTMLButtonElement,
    CopyToClipboardButtonProps
>(function CopyToClipboardButton({ children, label, writeValue }, ref) {
    const { ref: copyRef } = useLeaf('Copy Value');
    // Callers with a semantic ref supply a more specific action label.
    const buttonRef = ref ?? copyRef;
    const theme = useTheme();

    const { isCopied, handleCopy } = useCopyToClipboard(
        'CopyToClipboardButton'
    );
    const icon = getButtonIcon(theme, isCopied ? 'success' : undefined);

    if (!children) {
        return (
            <IconButton
                ref={buttonRef}
                aria-label={label}
                size="small"
                color={isCopied ? 'success' : undefined}
                onClick={() => handleCopy(writeValue)}
            >
                {icon}
            </IconButton>
        );
    }

    return (
        <Button
            ref={buttonRef}
            variant="text"
            size="small"
            endIcon={icon}
            color={isCopied ? 'success' : undefined}
            onClick={(event) => {
                event.stopPropagation();
                handleCopy(writeValue);
            }}
        >
            {children}
        </Button>
    );
});

export default CopyToClipboardButton;
