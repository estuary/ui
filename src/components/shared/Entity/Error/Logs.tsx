import type { ErrorLogsProps } from 'src/components/shared/Entity/Error/types';

import { useState } from 'react';

import { Button, Collapse, Stack, useTheme } from '@mui/material';

import { NavArrowDown } from 'iconoir-react';
import { useLeaf } from 'react-semantic-tree';

import Logs from 'src/components/logs';
import ErrorBoundryWrapper from 'src/components/shared/ErrorBoundryWrapper';
import { linkButtonSx } from 'src/context/Theme';

function ErrorLogs({
    logToken,
    defaultOpen,
    height,
    logProps,
}: ErrorLogsProps) {
    const { ref: toggleErrorLogsRef } = useLeaf('Toggle Error Logs');

    const theme = useTheme();

    const heightVal = height ?? 250;
    const [showLogs, setShowLogs] = useState(defaultOpen ?? false);

    const toggleLogs = () => {
        setShowLogs(!showLogs);
    };

    if (logToken) {
        return (
            <Stack spacing={2}>
                <Button
                    ref={toggleErrorLogsRef}
                    variant="text"
                    sx={{ ...linkButtonSx, width: 'max-content' }}
                    onClick={toggleLogs}
                    endIcon={
                        <NavArrowDown
                            style={{
                                fontSize: 14,
                                color: theme.palette.primary.main,
                                transform: `rotate(${
                                    showLogs ? '180' : '0'
                                }deg)`,
                                transition: `${theme.transitions.duration.shortest}ms`,
                            }}
                        />
                    }
                >
                    {showLogs ? 'Hide logs' : 'View logs'}
                </Button>
                <Collapse in={showLogs} unmountOnExit>
                    <ErrorBoundryWrapper>
                        <Logs
                            {...logProps}
                            token={logToken}
                            height={heightVal}
                        />
                    </ErrorBoundryWrapper>
                </Collapse>
            </Stack>
        );
    } else {
        return null;
    }
}

export default ErrorLogs;
