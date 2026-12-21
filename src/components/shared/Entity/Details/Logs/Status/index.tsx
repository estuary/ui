import { Box, Stack, Typography } from '@mui/material';

import SectionUpdated from 'src/components/shared/Entity/Details/Logs/Status/Overview/SectionUpdated';
import RefreshButton from 'src/components/shared/Entity/Details/Logs/Status/RefreshButton';
import SectionFormatter from 'src/components/shared/Entity/Details/Logs/Status/SectionFormatter';
import SectionViews from 'src/components/shared/Entity/Details/Logs/Status/SectionViews';
import ServerError from 'src/components/shared/Entity/Details/Logs/Status/ServerError';
import { useUserInfoSummaryStore } from 'src/context/UserInfoSummary/useUserInfoSummaryStore';

export default function Status() {
    const hasSupportRole = useUserInfoSummaryStore(
        (state) => state.hasSupportAccess
    );

    if (!hasSupportRole) {
        return null;
    }

    return (
        <Stack spacing={2} sx={{ mt: 2, maxHeight: '40%', overflow: 'auto' }}>
            <Stack
                direction="row"
                spacing={4}
                style={{ justifyContent: 'space-between' }}
            >
                <Box>
                    <Stack
                        direction="row"
                        spacing={2}
                        style={{ alignItems: 'center', marginBottom: 2 }}
                    >
                        <Typography variant="h6" style={{ marginBottom: 4 }}>
                            Status
                        </Typography>

                        <RefreshButton />
                    </Stack>

                    <SectionUpdated />
                </Box>

                <SectionFormatter />
            </Stack>

            <ServerError />

            <SectionViews />
        </Stack>
    );
}
