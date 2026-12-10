import type { AutoCompleteOptionForTargetSchemaExample } from 'src/components/materialization/targetNaming/types';
import type { BaseComponentProps, TargetNamingStrategy } from 'src/types';

import { Box, FormControlLabel, Radio, Stack, Typography } from '@mui/material';

import { useLeaf } from 'react-semantic-tree';

import { ExampleRow } from 'src/components/materialization/targetNaming/ExampleRow';
import StrategyOptionWrapper from 'src/components/materialization/targetNaming/StrategyOptionWrapper';
import PreformattedBlock from 'src/components/shared/PreformattedBlock';

export type StrategyKey = TargetNamingStrategy['strategy'];

const strategyCopy: Record<
    StrategyKey,
    { label: string; description: string }
> = {
    matchSourceStructure: {
        label: 'Match source structure',
        description:
            'Preserve the original table and schema names. Tables keep their original names.',
    },
    singleSchema: {
        label: 'Set a default schema',
        description:
            'Place all your tables in one schema. Only the table name is used.',
    },
    prefixTableNames: {
        label: 'Prefix table names',
        description: 'The schema name is added as a table name prefix.',
    },
};

export interface StrategyOptionProps extends BaseComponentProps {
    value: StrategyKey;
    selected: boolean;
    onSelect?: () => void;
    example: AutoCompleteOptionForTargetSchemaExample | null;
    publicExample: AutoCompleteOptionForTargetSchemaExample | null;
    readOnly?: boolean;
    disabled?: boolean;
}

export function StrategyOption({
    value,
    selected,
    onSelect,
    example,
    publicExample,
    children,
    readOnly,
    disabled,
}: StrategyOptionProps) {
    const { ref: selectNamingStrategyRef } = useLeaf('Select Naming Strategy', {
        strategy: value,
    });

    const { label, description } = strategyCopy[value];
    return (
        <StrategyOptionWrapper
            ref={selectNamingStrategyRef}
            onClick={selected || readOnly || disabled ? undefined : onSelect}
            selected={selected}
            readOnly={readOnly}
            disabled={disabled}
        >
            {readOnly ? (
                <Typography sx={{ mb: 0.5, fontWeight: 500 }}>
                    {label}
                </Typography>
            ) : (
                <FormControlLabel
                    value={value}
                    disabled={disabled}
                    control={<Radio size="small" />}
                    label={<Typography fontWeight={500}>{label}</Typography>}
                    sx={{ mb: 0.5, pointerEvents: 'none' }}
                />
            )}
            <Box sx={{ pl: readOnly ? 0 : 4 }}>
                <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mb: 1 }}
                >
                    {description}
                </Typography>

                {children}

                {selected && example ? (
                    <PreformattedBlock>
                        <Stack>
                            <Typography>Examples</Typography>
                            <Stack sx={{ pl: 0.5 }} spacing={1}>
                                <ExampleRow example={example} />
                                {publicExample ? (
                                    <ExampleRow example={publicExample} />
                                ) : null}
                            </Stack>
                        </Stack>
                    </PreformattedBlock>
                ) : null}
            </Box>
        </StrategyOptionWrapper>
    );
}
