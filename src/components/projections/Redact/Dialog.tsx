import type { AutocompleteRenderInputParams } from '@mui/material';
import type { PostgrestError } from '@supabase/postgrest-js';
import type { BaseRedactFieldProps } from 'src/components/projections/types';
import type { BaseDialogProps } from 'src/types';
import type { RedactionStrategy_Schema } from 'src/types/schemaModels';

import { useEffect, useState } from 'react';

import {
    Autocomplete,
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    TextField,
    Typography,
    useTheme,
} from '@mui/material';

import SaveButton from 'src/components/projections/Redact/SaveButton';
import SelectableAutocompleteOption from 'src/components/shared/Dialog/SelectableAutocompleteOption';
import Error from 'src/components/shared/Error';
import { diminishedTextColor } from 'src/context/Theme';
import { translateRedactionStrategy } from 'src/utils/schema-utils';

const options: RedactionStrategy_Schema[] = ['block', 'sha256'];

const strategyCopy = {
    block: {
        label: 'Block',
        description:
            'Prevent this field from being captured into your collection.',
    },
    sha256: {
        label: 'Hash',
        description:
            "Hash this field's value before storing it in your collection.",
    },
};

const RedactFieldDialog = ({
    field,
    open,
    pointer,
    setOpen,
    strategy,
}: BaseDialogProps & BaseRedactFieldProps) => {
    const theme = useTheme();

    const [error, setError] = useState<PostgrestError | null>(null);
    const [redactionStrategy, setRedactionStrategy] =
        useState<RedactionStrategy_Schema | null>(null);

    useEffect(() => {
        setRedactionStrategy(
            open ? translateRedactionStrategy(strategy) : null
        );
    }, [open, strategy]);

    return (
        <Dialog maxWidth="sm" open={open} style={{ minWidth: 500 }}>
            <DialogTitle>Redact Field</DialogTitle>
            <DialogContent>
                {error ? (
                    <Box style={{ marginBottom: 16, width: 500 }}>
                        <Error condensed error={error} severity="error" />
                    </Box>
                ) : null}

                <Autocomplete
                    onChange={(_event, value) => {
                        if (error) {
                            setError(null);
                        }

                        setRedactionStrategy(value);
                    }}
                    options={options}
                    renderInput={({
                        InputProps,
                        ...params
                    }: AutocompleteRenderInputParams) => (
                        <TextField
                            {...params}
                            label="Strategy"
                            size="small"
                            sx={{ width: 500 }}
                            slotProps={{
                                input: {
                                    ...InputProps,
                                    sx: { borderRadius: 3 },
                                },
                            }}
                        />
                    )}
                    renderOption={(renderOptionProps, option, state) => {
                        const { key, ...restRenderOptionProps } =
                            renderOptionProps;
                        return (
                            <SelectableAutocompleteOption
                                key={key}
                                Content={
                                    <>
                                        <Typography
                                            style={{
                                                fontWeight: 500,
                                                marginBottom: 4,
                                                textTransform: 'capitalize',
                                            }}
                                        >
                                            {strategyCopy[option].label}
                                        </Typography>

                                        <Typography
                                            sx={{
                                                color: diminishedTextColor[
                                                    theme.palette.mode
                                                ],
                                            }}
                                        >
                                            {strategyCopy[option].description}
                                        </Typography>
                                    </>
                                }
                                renderOptionProps={restRenderOptionProps}
                                state={state}
                            />
                        );
                    }}
                    value={redactionStrategy}
                />
            </DialogContent>
            <DialogActions>
                <Button
                    onClick={() => {
                        setError(null);
                        setOpen(false);
                    }}
                    variant="text"
                >
                    Cancel
                </Button>

                <SaveButton
                    closeDialog={() => {
                        setError(null);
                        setOpen(false);
                    }}
                    field={field}
                    pointer={pointer}
                    previousStrategy={translateRedactionStrategy(strategy)}
                    setError={setError}
                    strategy={redactionStrategy}
                />
            </DialogActions>
        </Dialog>
    );
};

export default RedactFieldDialog;
