import { Stack, TextField } from '@mui/material';

import { useLeaf } from 'react-semantic-tree';

import {
    SCHEMA_TEMPLATE_STRING,
    TABLE_TEMPLATE_STRING,
} from 'src/components/materialization/targetNaming/shared';

export interface TemplateInputProps {
    field: 'schema' | 'table';
    value: string;
    onChange: (value: string) => void;
    templateAllowed?: boolean;
    required?: boolean;
    tokenString?: string;
    disabled?: boolean;
}

const FIELD_KEYS = {
    schema: {
        label: 'Schema',
        token: SCHEMA_TEMPLATE_STRING,
    },
    table: {
        label: 'Table',
        token: TABLE_TEMPLATE_STRING,
    },
} as const;

export function TemplateInput({
    field,
    templateAllowed = true,
    required,
    value,
    onChange,
    tokenString,
    disabled,
}: TemplateInputProps) {
    const events = { focus: true, click: false, hover: false, visible: false };
    const { ref: prefixRef } = useLeaf('Edit Naming Prefix', { field }, events);
    const { ref: suffixRef } = useLeaf('Edit Naming Suffix', { field }, events);
    const { ref: nameRef } = useLeaf('Edit Naming Template', { field }, events);
    const keys = FIELD_KEYS[field];
    const tokenValue = tokenString ?? keys.token;
    const isTemplate = templateAllowed && value.includes(keys.token);

    if (isTemplate) {
        const [prefix = '', suffix = ''] = value.split(keys.token);
        return (
            <Stack
                direction="row"
                spacing={0.5}
                alignItems="center"
                sx={{ width: '100%' }}
            >
                <TextField
                    size="small"
                    disabled={disabled}
                    inputRef={prefixRef}
                    label={`${keys.label} Prefix`}
                    value={prefix}
                    onChange={(e) =>
                        onChange(`${e.target.value}${keys.token}${suffix}`)
                    }
                    sx={{ flex: 1 }}
                />
                <TextField
                    size="small"
                    disabled
                    label={keys.label}
                    value={tokenValue}
                    inputProps={{ size: tokenValue.length }}
                    sx={{ flexShrink: 0 }}
                />
                <TextField
                    size="small"
                    disabled={disabled}
                    inputRef={suffixRef}
                    label={`${keys.label} Suffix`}
                    value={suffix}
                    onChange={(e) =>
                        onChange(`${prefix}${keys.token}${e.target.value}`)
                    }
                    sx={{ flex: 1 }}
                />
            </Stack>
        );
    }

    return (
        <TextField
            size="small"
            disabled={disabled}
            label={keys.label}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            inputRef={nameRef}
            placeholder="prod"
            required={required}
            error={Boolean(required && !value.trim())}
            fullWidth
        />
    );
}
