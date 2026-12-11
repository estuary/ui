import type { HTMLAttributeAnchorTarget, ReactNode } from 'react';
import type { LoginProps } from 'src/components/login/Providers/types';

import { Button, Typography, useTheme } from '@mui/material';

import { Lock, OpenNewWindow } from 'iconoir-react';
import { useLeaf } from 'react-semantic-tree';

import { unauthenticatedRoutes } from 'src/app/routes';
import { loginButtonStyling } from 'src/context/Theme';
import useLinkWithGrantToken from 'src/hooks/login/useLinkWithGrantToken';

function SSOButton({ isRegister }: LoginProps) {
    const { ref: actionRef } = useLeaf(
        isRegister ? 'Contact Sales For SSO' : 'Open SSO Sign In'
    );

    const theme = useTheme();

    let href: string = useLinkWithGrantToken(
        unauthenticatedRoutes.sso.login.fullPath
    );
    let endIcon: ReactNode | undefined;
    let startIcon: ReactNode | undefined = <Lock />;
    let label = 'Sign in with SSO';
    let target: HTMLAttributeAnchorTarget = '_self';
    if (isRegister) {
        endIcon = (
            <Typography>
                <OpenNewWindow />
            </Typography>
        );
        href = 'https://estuary.dev/contact-us';
        startIcon = undefined;
        label = 'Contact Us';
        target = '_blank';
    }

    return (
        <Button
            ref={actionRef}
            endIcon={endIcon}
            fullWidth
            href={href}
            size="large"
            startIcon={startIcon}
            target={target}
            variant="text"
            sx={loginButtonStyling[theme.palette.mode]}
        >
            {label}
        </Button>
    );
}

export default SSOButton;
