import type { ReactNode } from 'react';

import { Stack, Typography } from '@mui/material';

interface Props {
    label: string;
    action: ReactNode;
    children: ReactNode;
}

export function PaymentSummaryRow({ label, action, children }: Props) {
    return (
        <Stack
            direction="row"
            sx={{
                px: { xs: 2, sm: 3 },
                py: 2,
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 1,
            }}
        >
            <Stack
                sx={{
                    flex: '1 1 136px',
                    minWidth: 0,
                    gap: 0.25,
                    overflowWrap: 'anywhere',
                }}
            >
                <Typography component="h3" sx={{ fontSize: 13, opacity: 0.8 }}>
                    {label}
                </Typography>
                {children}
            </Stack>
            {action}
        </Stack>
    );
}
