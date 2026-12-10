import { useCallback } from 'react';

import { inputBaseClasses, TextField } from '@mui/material';

import { useLeaf } from 'react-semantic-tree';

import ClearInput from 'src/components/shared/Input/Clear';

interface Props {
    inputValue: string;
    itemType: string;
    onChange: (filterValue: string) => void;
    disabled?: boolean;
}

function CollectionSelectorHeaderName({
    disabled,
    inputValue,
    itemType,
    onChange,
}: Props) {
    const { ref: filterBindingsRef } = useLeaf('Filter Bindings');

    // Store off the update function to make sure both the onChange and onClear
    //  update both the local and parent value
    const updateParent = useCallback(
        (newValue: any) => {
            onChange(newValue);
        },
        [onChange]
    );

    return (
        <TextField
            ref={filterBindingsRef}
            disabled={disabled}
            label={`Filter ${itemType}`}
            size="small"
            variant="outlined"
            value={inputValue}
            onChange={(event) => updateParent(event.target.value)}
            sx={{
                width: '100%',
                my: 1,
                [`& .${inputBaseClasses.root}`]: { borderRadius: 3, my: 0 },
            }}
            slotProps={{
                input: {
                    endAdornment: (
                        <ClearInput
                            show={Boolean(!disabled && inputValue)}
                            onClear={updateParent}
                        />
                    ),
                },
            }}
        />
    );
}

export default CollectionSelectorHeaderName;
