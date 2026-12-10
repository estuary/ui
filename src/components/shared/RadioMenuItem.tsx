import type { RadioMenuItemProps } from 'src/components/shared/types';

import {
    Box,
    FormControlLabel,
    Radio,
    Typography,
    typographyClasses,
} from '@mui/material';

import { useLeaf } from 'react-semantic-tree';

export default function RadioMenuItem({
    description,
    label,
    value,
}: RadioMenuItemProps) {
    const { ref } = useLeaf(label, { value });
    return (
        <FormControlLabel
            value={value}
            control={<Radio ref={ref} size="small" />}
            label={
                <Box style={{ padding: '8px 0px' }}>
                    <Typography
                        sx={{
                            mb: '4px',
                            fontWeight: 500,
                        }}
                    >
                        {label}
                    </Typography>

                    <Typography
                        sx={{
                            textTransform: 'lowercase',
                            [`&.${typographyClasses.root}:first-letter`]: {
                                textTransform: 'uppercase',
                            },
                        }}
                    >
                        {description}
                    </Typography>
                </Box>
            }
            style={{ alignItems: 'flex-start' }}
        />
    );
}
