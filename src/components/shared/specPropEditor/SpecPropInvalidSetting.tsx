import type { SpecPropInvalidSettingProps } from 'src/components/shared/specPropEditor/types';

import { Button, Typography } from '@mui/material';

import { useLeaf } from 'react-semantic-tree';

import AlertBox from 'src/components/shared/AlertBox';
import messages from 'src/lang/en-US';
import { logRocketEvent } from 'src/services/shared';
import { stringifyJSON } from 'src/services/stringify';
import { useFormStateStore_isActive } from 'src/stores/FormState/hooks';

function SpecPropInvalidSetting({
    currentSetting,
    invalidSettingsMessageId,
    updateDraftedSetting,
}: SpecPropInvalidSettingProps) {
    const { ref: removeInvalidSettingRef } = useLeaf('Remove Invalid Setting');

    const formActive = useFormStateStore_isActive();

    const safeCurrentSetting =
        typeof currentSetting === 'string'
            ? currentSetting
            : stringifyJSON(currentSetting);

    return (
        <AlertBox severity="error" short sx={{ maxWidth: 'fit-content' }}>
            <Typography>
                {(
                    messages[invalidSettingsMessageId] ??
                    invalidSettingsMessageId
                ).replace('{currentSetting}', () => safeCurrentSetting ?? '')}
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
                            currentSetting: safeCurrentSetting,
                            messageID: invalidSettingsMessageId,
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
