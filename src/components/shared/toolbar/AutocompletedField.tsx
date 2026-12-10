import type {
    AutocompleteChangeDetails,
    AutocompleteChangeReason,
    AutocompleteProps,
    AutocompleteRenderInputParams,
    SxProps,
    Theme,
} from '@mui/material';

import { Autocomplete, TextField } from '@mui/material';

import { useLeaf } from 'react-semantic-tree';

import { autoCompleteDefaults_Virtual_Non_Clearable } from 'src/components/shared/AutoComplete/DefaultProps';
import { SemanticOption } from 'src/components/shared/Semantic/Controls';
import { SemanticMenuSurface } from 'src/components/shared/Semantic/Select';

interface Props {
    label: string;
    options: any[];
    changeHandler: (
        event: React.SyntheticEvent<Element, Event>,
        value: any,
        reason: AutocompleteChangeReason,
        details?: AutocompleteChangeDetails<string> | undefined
    ) => void;
    autocompleteSx?: SxProps<Theme>;
    defaultValue?: any;
    id?: string;
    required?: boolean;
    AutoCompleteOptions?: Partial<
        AutocompleteProps<any, false, true, false, 'div'>
    >;
}

function AutocompletedField({
    autocompleteSx,
    changeHandler,
    defaultValue,
    id,
    label,
    options,
    required,
    AutoCompleteOptions,
}: Props) {
    const { ref: actionRef } = useLeaf(label);

    return (
        <Autocomplete
            ref={actionRef}
            {...autoCompleteDefaults_Virtual_Non_Clearable}
            defaultValue={defaultValue}
            id={id}
            onChange={changeHandler}
            options={options}
            sx={autocompleteSx}
            slots={{ paper: SemanticMenuSurface }}
            renderOption={({ key, ...props }, option) => (
                <SemanticOption
                    {...props}
                    key={key}
                    semantic={{
                        label: 'Select Filter Option',
                        metadata: { field: label },
                    }}
                >
                    {String(option)}
                </SemanticOption>
            )}
            {...AutoCompleteOptions}
            renderInput={({
                InputProps,
                ...params
            }: AutocompleteRenderInputParams) => (
                <TextField
                    {...params}
                    label={label}
                    required={required}
                    size="small"
                    variant="outlined"
                    slotProps={{
                        input: {
                            ...InputProps,
                            sx: { borderRadius: 3 },
                        },
                    }}
                />
            )}
        />
    );
}

export default AutocompletedField;
