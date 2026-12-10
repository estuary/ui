import type { SxProps, Theme } from '@mui/material';

import { Box, Button, Toolbar } from '@mui/material';

import { Plus } from 'iconoir-react';
import { NavLink } from 'react-router-dom';
import { Branch, useLeaf } from 'react-semantic-tree';

import { authenticatedRoutes } from 'src/app/routes';
import MaterializationsTable from 'src/components/tables/Materializations';
import usePageTitle from 'src/hooks/usePageTitle';

// Vertical padding only — PageContainer already owns the page's left edge.
const boxStyling: SxProps<Theme> = {
    marginBottom: 2,
    paddingY: 2,
};

const Materializations = () => {
    usePageTitle({
        header: authenticatedRoutes.materializations.title,
        headerLink: 'https://docs.estuary.dev/concepts/#materializations',
    });

    const { ref: createRef } = useLeaf('New Materialization');

    return (
        <Branch
            label="Materializations"
            metadata={{ entityType: 'materialization' }}
        >
            <Toolbar
                disableGutters
                sx={{
                    alignItems: 'center',
                    display: 'flex',
                    justifyContent: 'space-between',
                    // Toolbar carries a 56/64px min-height meant for an app
                    // bar. Here it is only a flex row, and that height centres
                    // the button, putting ~11px above it that Welcome and
                    // Admin do not have. Keyed by breakpoint because the height
                    // it overrides is itself a media query.
                    minHeight: { xs: 'unset', sm: 'unset' },
                }}
            >
                <NavLink
                    style={{ textDecoration: 'none' }}
                    to={authenticatedRoutes.materializations.create.fullPath}
                >
                    <Button
                        ref={createRef}
                        size="large"
                        startIcon={<Plus style={{ fontSize: 14 }} />}
                    >
                        New Materialization
                    </Button>
                </NavLink>
            </Toolbar>

            <Box sx={boxStyling}>
                <MaterializationsTable />
            </Box>
        </Branch>
    );
};

export default Materializations;
