import { Stack, Typography } from '@mui/material';

import Logo from 'src/components/navigation/Logo';

export function HeaderMessage({ children }: { children: string }) {
    return (
        <Stack spacing={2} sx={{ alignItems: 'center' }}>
            <Logo width={25} />

            <Typography
                component="h1"
                align="center"
                style={{ fontSize: 26, fontWeight: 300 }}
                variant="h5"
            >
                {children}
            </Typography>
        </Stack>
    );
}
