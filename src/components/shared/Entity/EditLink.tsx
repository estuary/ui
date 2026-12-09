import type { ButtonProps } from '@mui/material';

import { useMemo } from 'react';

import { Box, Button, Tooltip } from '@mui/material';

import { NavLink } from 'react-router-dom';

import { authenticatedRoutes } from 'src/app/routes';
import { useEntityType } from 'src/context/EntityContext';
import { GlobalSearchParams } from 'src/hooks/searchParams/useGlobalSearchParams';
import { getPathWithParams } from 'src/utils/misc-utils';

type AllowedPaths = keyof Pick<
    typeof authenticatedRoutes,
    'captures' | 'materializations'
>;

interface Props {
    liveSpecId: string;
    name: string;
    variant?: ButtonProps['variant'];
    // Shows a disabled button with this as its tooltip
    disabledReason?: string;
}

function EditLink({ liveSpecId, name, variant, disabledReason }: Props) {
    const entityType = useEntityType();

    const to = useMemo(() => {
        const path: AllowedPaths | null =
            entityType === 'capture'
                ? 'captures'
                : entityType === 'materialization'
                  ? 'materializations'
                  : null;

        if (path) {
            return getPathWithParams(authenticatedRoutes[path].edit.fullPath, {
                [GlobalSearchParams.LIVE_SPEC_ID]: liveSpecId,
            });
        }

        return null;
    }, [liveSpecId, entityType]);

    // We currently do not allow users to edit derivations so just return nothing
    if (!to) {
        return null;
    }

    if (disabledReason) {
        // Disabled buttons do not fire events, so the wrapper holds the tooltip
        return (
            <Tooltip title={disabledReason}>
                <Box component="span" sx={{ display: 'inline-flex' }}>
                    <Button
                        variant={variant ?? 'text'}
                        size="small"
                        disableElevation
                        disabled
                        sx={{ mr: 1 }}
                    >
                        Edit
                    </Button>
                </Box>
            </Tooltip>
        );
    }

    return (
        <NavLink
            style={{ textDecoration: 'none' }}
            to={to}
            aria-label={`Edit specification of ${name}`}
        >
            <Button
                variant={variant ?? 'text'}
                size="small"
                disableElevation
                sx={{ mr: 1 }}
            >
                Edit
            </Button>
        </NavLink>
    );
}

export default EditLink;
