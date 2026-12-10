import type { SpecPropInvalidSettingProps } from 'src/components/shared/specPropEditor/types';

import { Button, Typography } from '@mui/material';

import { useLeaf } from 'react-semantic-tree';

import AlertBox from 'src/components/shared/AlertBox';
import { logRocketEvent } from 'src/services/shared';
import { stringifyJSON } from 'src/services/stringify';
import { useFormStateStore_isActive } from 'src/stores/FormState/hooks';

function formatSetting(value: unknown) {
    return typeof value === 'string' ? value : stringifyJSON(value);
}

export function getInvalidSettingMessage(
    value: unknown,
    showResetHint = false
) {
    const setting = formatSetting(value);
    return showResetHint
        ? `Current setting "${setting}" does not match a known option. Click to reset value.`
        : `The current setting "${setting}" does not match a known option. Please update or remove.`;
}

function SpecPropInvalidSetting({
    currentSetting,
    showResetHint = false,
    updateDraftedSetting,
}: SpecPropInvalidSettingProps) {
    const { ref: removeInvalidSettingRef } = useLeaf('Remove Invalid Setting');

    const formActive = useFormStateStore_isActive();

    return (
        <AlertBox severity="error" short sx={{ maxWidth: 'fit-content' }}>
            <Typography>
                {getInvalidSettingMessage(currentSetting, showResetHint)}
            </Typography>

            {updateDraftedSetting ? (
                <Button
                    ref={removeInvalidSettingRef}
                    disabled={formActive}
                    size="small"
                    sx={{ maxWidth: 'fit-content' }}
                    variant="text"
                    onClick={() => {
                        logRocketEvent('ResetInvalidSetting', {
                            currentSetting: formatSetting(currentSetting),
                            showResetHint,
                        });
                        return updateDraftedSetting();
                    }}
                >
                    Remove Setting
                </Button>
            ) : null}
        </AlertBox>
    );
}

export default SpecPropInvalidSetting;
