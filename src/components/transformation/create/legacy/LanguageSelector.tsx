import {
    Divider,
    FormControlLabel,
    Radio,
    RadioGroup,
    Typography,
} from '@mui/material';

import { useLeaf } from 'react-semantic-tree';

import LegacySingleStep from 'src/components/transformation/create/legacy/SingleStep';
import { LegacyStepWrapper } from 'src/components/transformation/create/legacy/Wrapper';
import {
    useTransformationCreate_language,
    useTransformationCreate_setLanguage,
} from 'src/stores/TransformationCreate/hooks';

// TODO (transform): Remove this component when the new transform create workflow can be released
//   because it is only used in the legacy workflow.
function LegacyLanguageSelector() {
    const { ref: selectSqlRef } = useLeaf('Select SQL');

    const { ref: selectTypescriptRef } = useLeaf('Select TypeScript');

    const language = useTransformationCreate_language();
    const setLanguage = useTransformationCreate_setLanguage();

    return (
        <LegacyStepWrapper last="true">
            <div style={{ padding: '0.5rem 16px' }}>
                <LegacySingleStep num={2}>
                    <Typography>Language</Typography>
                </LegacySingleStep>
            </div>

            <Divider />

            <RadioGroup
                sx={{ padding: '16px', paddingTop: '4px' }}
                value={language}
                onChange={(e) => setLanguage(e.target.value as any)}
            >
                <FormControlLabel
                    value="sql"
                    control={<Radio ref={selectSqlRef} size="small" />}
                    label="SQL"
                />
                <FormControlLabel
                    value="typescript"
                    control={<Radio ref={selectTypescriptRef} size="small" />}
                    label="Typescript"
                />
            </RadioGroup>
        </LegacyStepWrapper>
    );
}

export default LegacyLanguageSelector;
