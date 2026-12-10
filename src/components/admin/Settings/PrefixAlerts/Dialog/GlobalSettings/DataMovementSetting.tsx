import type { AutocompleteRenderInputParams } from '@mui/material';
import type { GlobalSettingProps } from 'src/components/admin/Settings/PrefixAlerts/types';

import React from 'react';

import {
    Autocomplete,
    Skeleton,
    Stack,
    TextField,
    Typography,
} from '@mui/material';

import { cloneDeep, set } from 'lodash';
import { useLeaf } from 'react-semantic-tree';

import useAlertSubscriptionsStore from 'src/components/admin/Settings/PrefixAlerts/useAlertSubscriptionsStore';
import useSettingIntervalOptions from 'src/components/shared/Entity/Details/Overview/NotificationSettings/useSettingIntervalOptions';
import {
    fromUnconventionalTimeFormat,
    toUnconventionalTimeFormat,
} from 'src/utils/notification-utils';

const DataMovementSetting = ({
    configs,
    disabled,
    loading,
    prefix,
    targetSetting,
}: GlobalSettingProps) => {
    const { ref: actionRef } = useLeaf('Configure Data Movement Alert');

    const { options } = useSettingIntervalOptions();

    const setGlobalPrefixSettings = useAlertSubscriptionsStore(
        (state) => state.setGlobalPrefixSettings
    );

    const setting =
        configs.standard?.[targetSetting] ??
        configs.effective?.[targetSetting] ??
        {};

    return (
        <Stack spacing={2}>
            <Stack spacing="2px" style={{ flexGrow: 1 }}>
                <Typography style={{ fontWeight: 500 }}>
                    Data Movement Stalled
                </Typography>

                <Typography>
                    Data has not been processed in a given window of time.
                </Typography>
            </Stack>

            {loading ? (
                <Skeleton height={38} />
            ) : (
                <Autocomplete
                    ref={actionRef}
                    disabled={disabled || !prefix}
                    disableClearable
                    fullWidth
                    getOptionLabel={(interval) => options[interval]}
                    onChange={(_event: React.SyntheticEvent, value: string) => {
                        const formattedValue =
                            toUnconventionalTimeFormat(value);

                        const clonedSetting = cloneDeep(setting);
                        set(
                            clonedSetting,
                            'condition.stalledFor',
                            formattedValue
                        );

                        setGlobalPrefixSettings(
                            formattedValue !== 'none' &&
                                clonedSetting?.condition
                                ? clonedSetting.condition
                                : {},
                            targetSetting
                        );
                    }}
                    options={Object.keys(options)}
                    renderInput={({
                        InputProps,
                        ...params
                    }: AutocompleteRenderInputParams) => (
                        <TextField
                            {...params}
                            label="Interval"
                            size="small"
                            variant="outlined"
                            slotProps={{
                                input: {
                                    ...InputProps,
                                    sx: { borderRadius: 3 },
                                },
                            }}
                        />
                    )}
                    value={fromUnconventionalTimeFormat(
                        setting?.condition?.stalledFor
                    )}
                />
            )}
        </Stack>
    );
};

export default DataMovementSetting;
