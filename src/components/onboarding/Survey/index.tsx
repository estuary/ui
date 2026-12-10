import { FormControl, FormLabel, MenuItem } from '@mui/material';

import { SemanticMenuItem } from 'src/components/shared/Semantic/Controls';
import { Select } from 'src/components/shared/Semantic/Select';

const originOptions = [
    'Google / Search Engine',
    'Online Ads',
    'AI Assistant',
    'Blog',
    'Word of Mouth',
    'Webinar',
    'Reddit',
    'LinkedIn',
    'Social Media',
    'Other',
];

interface Props {
    disabled?: boolean;
    value: string;
    onChange: (value: string) => void;
}

export function OnboardingSurvey({ disabled, value, onChange }: Props) {
    return (
        <FormControl disabled={disabled} required fullWidth>
            <FormLabel id="survey-label" required sx={{ mb: 1, fontSize: 20 }}>
                Where did you hear about Estuary?
            </FormLabel>

            <Select
                labelId="survey-label"
                id="survey-origin"
                name="origin"
                value={value}
                onChange={(event) => onChange(event.target.value)}
                displayEmpty
                size="small"
                variant="outlined"
                sx={{
                    'bgcolor': 'background.default',
                    'borderRadius': 3,
                    '& fieldset': { border: 'none' },
                    '&.Mui-focused fieldset': {
                        border: '2px solid',
                        borderColor: 'primary.main',
                    },
                }}
            >
                <MenuItem value="" disabled>
                    Select an option
                </MenuItem>
                {originOptions.map((option) => (
                    <SemanticMenuItem
                        key={option}
                        value={option}
                        semantic={{
                            label: 'Select Referral Source',
                            metadata: { source: option },
                        }}
                    >
                        {option}
                    </SemanticMenuItem>
                ))}
            </Select>
        </FormControl>
    );
}
