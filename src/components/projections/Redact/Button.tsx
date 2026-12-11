import type { BaseRedactFieldProps } from 'src/components/projections/types';

import { useState } from 'react';

import { Button } from '@mui/material';

import { useLeaf } from 'react-semantic-tree';

import RedactFieldDialog from 'src/components/projections/Redact/Dialog';
import { evaluateRedactionEligibility } from 'src/utils/schema-utils';

const RedactFieldButton = ({
    disabled,
    field,
    pointer,
    strategy,
}: BaseRedactFieldProps) => {
    const { ref: actionRef } = useLeaf('Redact Field');

    const [open, setOpen] = useState(false);

    const redactionEligibility = evaluateRedactionEligibility(pointer);

    if (redactionEligibility === 'prevent') {
        return null;
    }

    return (
        <>
            <Button
                ref={actionRef}
                disabled={Boolean(disabled)}
                onClick={(event: React.MouseEvent<HTMLElement>) => {
                    event.preventDefault();

                    setOpen(true);
                }}
                size="small"
                variant="outlined"
            >
                Redact
            </Button>

            <RedactFieldDialog
                field={field}
                open={open}
                pointer={pointer}
                setOpen={setOpen}
                strategy={strategy}
            />
        </>
    );
};

export default RedactFieldButton;
