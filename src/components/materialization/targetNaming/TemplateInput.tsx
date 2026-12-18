import { Stack, TextField } from '@mui/material';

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

const FIELD_SETTINGS = {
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
    const settings = FIELD_SETTINGS[field];
    const tokenValue = tokenString ?? settings.token;
    const isTemplate = templateAllowed && value.includes(settings.token);

    if (isTemplate) {
        const [prefix = '', suffix = ''] = value.split(settings.token);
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
                    label={`${settings.label} Prefix`}
                    value={prefix}
                    onChange={(e) =>
                        onChange(`${e.target.value}${settings.token}${suffix}`)
                    }
                    sx={{ flex: 1 }}
                />
                <TextField
                    size="small"
                    disabled
                    label={settings.label}
                    value={tokenValue}
                    inputProps={{ size: tokenValue.length }}
                    sx={{ flexShrink: 0 }}
                />
                <TextField
                    size="small"
                    disabled={disabled}
                    label={`${settings.label} Suffix`}
                    value={suffix}
                    onChange={(e) =>
                        onChange(`${prefix}${settings.token}${e.target.value}`)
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
            label={settings.label}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="prod"
            required={required}
            error={Boolean(required && !value.trim())}
            fullWidth
        />
    );
}
