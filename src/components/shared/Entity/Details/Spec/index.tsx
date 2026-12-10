import { useCallback, useMemo, useState } from 'react';

import { Grid, Stack, Typography } from '@mui/material';

import { useLeaf } from 'react-semantic-tree';

import LiveSpecEditor from 'src/components/editor/LiveSpec';
import OutlinedToggleButton from 'src/components/shared/buttons/OutlinedToggleButton';
import CardWrapper from 'src/components/shared/CardWrapper';
import { HEIGHT } from 'src/components/shared/Entity/Details/History/shared';
import CollectionSpecViews from 'src/components/shared/Entity/Details/Spec/CollectionViews';
import ExternalLink from 'src/components/shared/ExternalLink';
import OutlinedToggleButtonGroup from 'src/components/shared/OutlinedToggleButtonGroup';
import { useEntityType } from 'src/context/EntityContext';
import { cardHeaderSx } from 'src/context/Theme';

export type SpecPresentation = 'table' | 'code';

function Spec() {
    const { ref: showSpecificationTableRef } = useLeaf(
        'Show Specification Table'
    );

    const { ref: showSpecificationCodeRef } = useLeaf(
        'Show Specification Code'
    );

    const entityType = useEntityType();

    const [presentation, setPresentation] = useState<SpecPresentation>('table');

    const evaluatePresentation = useCallback(
        (value: SpecPresentation, invertedValue: SpecPresentation): void => {
            const evaluatedValue =
                presentation === value ? invertedValue : value;

            setPresentation(evaluatedValue);
        },
        [presentation, setPresentation]
    );

    const docsLink = useMemo(() => {
        switch (entityType) {
            case 'capture':
                return 'https://docs.estuary.dev/concepts/captures/#specification';
            case 'materialization':
                return 'https://docs.estuary.dev/concepts/materialization/#specification';
            default:
                return 'https://docs.estuary.dev/concepts/collections/#specification';
        }
    }, [entityType]);

    return (
        <CardWrapper
            disableMinWidth
            message={
                <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
                    <Stack direction="row" spacing={1}>
                        <Typography
                            component="span"
                            variant="h6"
                            sx={{
                                ...cardHeaderSx,
                                alignItems: 'center',
                            }}
                        >
                            Specification
                        </Typography>

                        <ExternalLink link={docsLink} label="Docs" />
                    </Stack>

                    {entityType === 'collection' ? (
                        <OutlinedToggleButtonGroup size="small" exclusive>
                            <OutlinedToggleButton
                                ref={showSpecificationTableRef}
                                size="small"
                                value="table"
                                selected={presentation === 'table'}
                                onClick={(_event, value) =>
                                    evaluatePresentation(value, 'code')
                                }
                            >
                                Table
                            </OutlinedToggleButton>

                            <OutlinedToggleButton
                                ref={showSpecificationCodeRef}
                                size="small"
                                value="code"
                                selected={presentation === 'code'}
                                onClick={(_event, value) =>
                                    evaluatePresentation(value, 'table')
                                }
                            >
                                Code
                            </OutlinedToggleButton>
                        </OutlinedToggleButtonGroup>
                    ) : null}
                </Stack>
            }
        >
            <Grid container spacing={2}>
                <Grid size={{ xs: 12 }}>
                    <Stack spacing={2}>
                        {entityType === 'collection' ? (
                            <CollectionSpecViews presentation={presentation} />
                        ) : (
                            <LiveSpecEditor localZustandScope height={HEIGHT} />
                        )}
                    </Stack>
                </Grid>
            </Grid>
        </CardWrapper>
    );
}

export default Spec;
