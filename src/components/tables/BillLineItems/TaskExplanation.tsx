import { IconButton, Tooltip } from '@mui/material';

import { HelpCircle } from 'iconoir-react';
import { useLeaf } from 'react-semantic-tree';

export function TaskExplanation() {
    const { ref } = useLeaf('Explain Task Usage');

    return (
        <Tooltip
            describeChild
            title="Each active connector counts as a task. Task hours measure how long a connector was enabled. A connector enabled for a full 30-day month accrues 720 task hours."
        >
            <IconButton
                ref={ref}
                aria-label="How task hours are calculated"
                sx={{ p: 0.5, ml: 0.5 }}
            >
                <HelpCircle width={14} height={14} />
            </IconButton>
        </Tooltip>
    );
}
