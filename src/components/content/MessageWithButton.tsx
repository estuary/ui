import type { ButtonProps } from '@mui/material';
import type { MouseEventHandler, ReactNode } from 'react';

import { Button, Typography } from '@mui/material';

import { useLeaf } from 'react-semantic-tree';

interface Props {
    before: ReactNode;
    after: ReactNode;
    label: string;
    semanticLabel: string;
    clickHandler: MouseEventHandler<HTMLButtonElement>;
    buttonVariant?: ButtonProps['variant'];
    disabled?: boolean;
}

function MessageWithButton({
    before,
    after,
    label,
    semanticLabel,
    clickHandler,
    buttonVariant = 'text',
    disabled,
}: Props) {
    const { ref } = useLeaf(semanticLabel);
    return (
        <Typography>
            {before}
            <Button
                ref={ref}
                variant={buttonVariant}
                size="small"
                disabled={disabled}
                onClick={clickHandler}
            >
                {label}
            </Button>
            {after}
        </Typography>
    );
}

export default MessageWithButton;
