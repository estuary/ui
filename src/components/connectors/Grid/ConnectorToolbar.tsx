import type { ChangeEvent, Dispatch, SetStateAction } from 'react';

import { useRef } from 'react';

import { Grid, Toolbar } from '@mui/material';

import { usePostHog } from '@posthog/react';
import { debounce } from 'lodash';
import { useUnmount } from 'react-use';

import SearchField from 'src/components/shared/toolbar/SearchField';
import { fireGtmEvent } from 'src/services/gtm';

interface ConnectorToolbarProps {
    belowMd: boolean;
    gridSpacing: number;
    setSearchQuery: Dispatch<SetStateAction<string | null>>;
}

function ConnectorToolbar({
    belowMd,
    gridSpacing,
    setSearchQuery,
}: ConnectorToolbarProps) {
    const postHog = usePostHog();

    const isFiltering = useRef(false);

    const handlers = {
        filterTiles: debounce(
            (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
                const filterQuery = event.target.value;
                const hasQuery = Boolean(filterQuery && filterQuery.length > 0);

                isFiltering.current = hasQuery;

                setSearchQuery(hasQuery ? filterQuery : null);

                // Only fire the event if there is a query to send back
                if (hasQuery) {
                    fireGtmEvent('Connector_Search', { filterQuery });

                    postHog.capture('Connector_Search', {
                        filterQuery,
                    });
                }
            },
            750
        ),
    };
    useUnmount(() => {
        handlers.filterTiles.cancel();
    });

    return (
        <Toolbar
            disableGutters
            sx={{ flexDirection: belowMd ? 'column' : 'row' }}
            data-public
        >
            <Grid
                size="grow"
                container
                spacing={gridSpacing}
                wrap="wrap"
                sx={{ justifyContent: 'flex-end' }}
            >
                <Grid size={{ xs: 12 }}>
                    <SearchField
                        label="Search connectors"
                        changeHandler={handlers.filterTiles}
                        autoFocus={true}
                    />
                </Grid>
            </Grid>
        </Toolbar>
    );
}

export default ConnectorToolbar;
