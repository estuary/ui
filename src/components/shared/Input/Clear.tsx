import { Close } from '@mui/icons-material';
import { IconButton, InputAdornment } from '@mui/material';

import { useLeaf } from 'react-semantic-tree';

interface Props {
    onClear: (emptyValue: string) => void;
    show?: boolean;
}

function ClearInput({ onClear, show }: Props) {
    const { ref: actionRef } = useLeaf('Clear Input');

    return (
        <InputAdornment
            position="end"
            style={{
                display: show ? 'flex' : 'none',
                position: 'absolute',
                right: 0,
            }}
        >
            <IconButton
                ref={actionRef}
                aria-label="Clear input field"
                onClick={() => onClear('')}
                size="large"
            >
                <Close
                    style={{
                        borderRadius: '50%',
                    }}
                />
            </IconButton>
        </InputAdornment>
    );
}

export default ClearInput;
