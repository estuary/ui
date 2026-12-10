import type { TextFieldVariants } from '@mui/material';

import { useMemo, useState } from 'react';

import { Autocomplete, Link, TextField, Typography } from '@mui/material';

import Markdown from 'markdown-to-jsx';
import { Link as RouterLink } from 'react-router-dom';
import { useLeaf } from 'react-semantic-tree';

import { SemanticOption } from 'src/components/shared/Semantic/Controls';
import { SemanticMenuSurface } from 'src/components/shared/Semantic/Select';
import {
    appendWithForwardSlash,
    replaceWhitespacesWithUnderscores,
} from 'src/utils/misc-utils';

interface LeavesAutocompleteProps {
    leaves: string[];
    value: string;
    onChange: (value: string) => void;
    onBlur?: () => void;
    label: string;
    required?: boolean;
    error?: boolean;
    errorMessage?: string;
    helperText?: string;
    textFieldVariant?: TextFieldVariants;
}

// Insert <wbr> after each "/" so the browser only wraps at path boundaries
function breakAtSlashes(text: string) {
    const segments = text.split('/');
    return segments.flatMap((seg, i) =>
        i < segments.length - 1 ? [seg, '/', <wbr key={i} />] : [seg]
    );
}

const markdownOptions = {
    forceInline: true,
    overrides: {
        a: {
            component: ({
                href,
                ...props
            }: React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
                <Link component={RouterLink} to={href ?? ''} {...props} />
            ),
        },
    },
};

export function LeavesAutocomplete({
    leaves,
    value,
    onChange,
    onBlur,
    label,
    required = false,
    error = false,
    errorMessage,
    helperText,
    textFieldVariant,
}: LeavesAutocompleteProps) {
    const { ref: actionRef } = useLeaf('Choose Catalog Prefix');

    const [isOpen, setIsOpen] = useState(false);

    const msg = errorMessage ?? helperText;
    const displayMessage = msg ? (
        <Markdown options={markdownOptions}>{msg}</Markdown>
    ) : undefined;

    const branches = useMemo(() => {
        const allBranches = new Set<string>();

        for (const leaf of leaves) {
            const parts = leaf.split('/').filter(Boolean);
            let path = '';
            for (const part of parts) {
                path += `${part}/`;
                allBranches.add(path);
            }
        }

        // sort shallow first, then alphabetically
        return Array.from(allBranches).sort((a, b) => {
            const depthA = a.split('/').length;
            const depthB = b.split('/').length;
            return depthA - depthB || a.localeCompare(b);
        });
    }, [leaves]);

    return (
        <Autocomplete
            slots={{ paper: SemanticMenuSurface }}
            ref={actionRef}
            sx={{ mb: 0, pb: 0 }}
            freeSolo
            autoHighlight
            value={value}
            options={branches}
            open={isOpen}
            onOpen={() => {
                setIsOpen(true);
            }}
            disableCloseOnSelect={true}
            filterOptions={(options) =>
                options.filter(
                    (option: string) =>
                        option.startsWith(value) && option !== value
                )
            }
            inputValue={value}
            onInputChange={(_event, newInputValue, _reason) =>
                onChange(replaceWhitespacesWithUnderscores(newInputValue))
            }
            onChange={(_event, newValue) => {
                onChange(newValue ?? '');
            }}
            onClose={() => setIsOpen(false)}
            onBlur={() => {
                setIsOpen(false);
                // append trailing slash if not present to adhere to prefix convention.
                // might make sense as a configurable option if we want to use this for catalog_names in the future
                const appendedVal = appendWithForwardSlash(value);
                if (appendedVal && appendedVal !== value) {
                    onChange(appendedVal);
                }
                onBlur?.();
            }}
            renderInput={(params) => (
                <TextField
                    {...params}
                    label={label}
                    required={required}
                    error={error}
                    // single space string to make sure helper text is present and taking up minHeight defined below
                    helperText={displayMessage ?? ' '}
                    slotProps={{
                        formHelperText: {
                            // reserved space for two lines of helper text
                            // and prevent layout shift when text appears
                            sx: { minHeight: '3.4em' },
                        },
                    }}
                    size="small"
                    sx={{
                        '.MuiInputBase-root': {
                            borderRadius: 3,
                        },
                    }}
                    variant={textFieldVariant}
                />
            )}
            renderOption={({ key, ...props }, option, state) => {
                // styling to help distinguish the current input from the rest of the path in matching options.
                // truncate the matched prefix to just its last two path components (e.g. "acmeCo/prod/anvils/" → "…/prod/anvils/")
                const input = state.inputValue;
                const remainder = option.replace(input, '');

                // separate complete path segments from any partial segment being typed
                const lastSlash = input.lastIndexOf('/');
                const completePath = input.slice(0, lastSlash + 1);
                const partial = input.slice(lastSlash + 1);
                const segments = completePath.split('/').filter(Boolean);

                const truncatedComplete =
                    segments.length > 2
                        ? `\u2026/${segments.slice(-2).join('/')}/`
                        : completePath;
                const truncatedPrefix = truncatedComplete + partial;

                return (
                    <SemanticOption
                        {...props}
                        key={key}
                        semantic={{ label: 'Select Catalog Prefix' }}
                    >
                        <Typography component="span">
                            <Typography
                                component="span"
                                sx={{ color: 'text.disabled' }}
                            >
                                {breakAtSlashes(truncatedPrefix)}
                            </Typography>
                            {breakAtSlashes(remainder)}
                        </Typography>
                    </SemanticOption>
                );
            }}
        />
    );
}
