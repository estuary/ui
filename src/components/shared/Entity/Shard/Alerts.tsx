import type { ShardEntityTypes } from 'src/stores/ShardDetail/types';

import {
    Accordion,
    AccordionDetails,
    AccordionSummary,
    Alert,
    alertClasses,
    AlertTitle,
    Box,
    Grid,
    Link,
    Typography,
    useTheme,
} from '@mui/material';

import { NavArrowDown } from 'iconoir-react';
import { Link as RouterLink } from 'react-router-dom';

import ServerErrorDetail from 'src/components/shared/Alerts/ServerErrorDetails';
import { useEntityType } from 'src/context/EntityContext';
import useDetailsNavigator from 'src/hooks/useDetailsNavigator';
import { ENTITY_SETTINGS } from 'src/settings/entity';
import { useShardDetail_readDictionary } from 'src/stores/ShardDetail/hooks';

interface Props {
    showWarnings?: boolean;
    taskTypes: ShardEntityTypes[];
    taskName: string;
}

function ShardAlerts({ showWarnings, taskName, taskTypes }: Props) {
    const theme = useTheme();
    const dictionaryVals = useShardDetail_readDictionary(taskName, taskTypes);

    const entityType = useEntityType();
    const { generatePath } = useDetailsNavigator(
        ENTITY_SETTINGS[entityType].routes.logs
    );

    if (!showWarnings && !dictionaryVals.shardsHaveErrors) {
        return null;
    }

    if (showWarnings && !dictionaryVals.shardsHaveWarnings) {
        return null;
    }

    return (
        <Grid size={{ xs: 12 }}>
            <Alert
                severity={showWarnings ? 'warning' : 'error'}
                sx={{
                    mb: 1,
                    [`& .${alertClasses.message}`]: {
                        width: '100%',
                    },
                }}
            >
                <AlertTitle>
                    <Typography>
                        {showWarnings
                            ? 'Shard Replica Processing Warnings'
                            : 'Shard Replica Processing Errors'}
                    </Typography>
                </AlertTitle>

                {showWarnings ? null : (
                    <Typography sx={{ mb: 1 }}>
                        The task&apos;s{' '}
                        <Link
                            component={RouterLink}
                            to={generatePath({ catalog_name: taskName })}
                        >
                            logs
                        </Link>{' '}
                        may have more detail about these errors.
                    </Typography>
                )}

                {dictionaryVals.allShards.map((shardDetails) => {
                    const listToUse =
                        shardDetails[showWarnings ? 'warnings' : 'errors'];
                    const listLength = listToUse?.length ?? 0;
                    if (shardDetails.id && listToUse && listLength > 0) {
                        return (
                            <Accordion
                                key={shardDetails.id}
                                // We only expand for errors. Otherwise the warnings are JUST for schema updating (Q2 2024)
                                defaultExpanded={!showWarnings} // TODO (shard errors) :  maybe check this to keep page smaller?{listLength === 1}
                            >
                                <AccordionSummary
                                    expandIcon={
                                        <NavArrowDown
                                            style={{
                                                color: theme.palette.text
                                                    .primary,
                                            }}
                                        />
                                    }
                                >
                                    <Typography component="span">
                                        {shardDetails.id}
                                    </Typography>
                                </AccordionSummary>

                                <AccordionDetails>
                                    <Box sx={{ height: 250 }}>
                                        <ServerErrorDetail val={listToUse} />
                                    </Box>
                                </AccordionDetails>
                            </Accordion>
                        );
                    }

                    return null;
                })}
            </Alert>
        </Grid>
    );
}

export default ShardAlerts;
