import { inputBaseClasses, TextField } from '@mui/material';

import { useLeaf } from 'react-semantic-tree';

interface Props {
    label: string;
    changeHandler: React.ChangeEventHandler<
        HTMLTextAreaElement | HTMLInputElement
    >;
    id?: string;
    autoFocus?: boolean;
}

function SearchField({ label, changeHandler, id, autoFocus }: Props) {
    const { ref } = useLeaf('Search', undefined, { focus: true });
    return (
        <TextField
            inputRef={ref}
            id={id}
            autoFocus={autoFocus}
            label={label}
            variant="outlined"
            size="small"
            onChange={changeHandler}
            sx={{
                width: '100%',
                [`& .${inputBaseClasses.root}`]: { borderRadius: 3 },
            }}
        />
    );
}

export default SearchField;
