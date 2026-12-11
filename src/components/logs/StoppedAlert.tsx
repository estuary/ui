import { Button, Collapse } from '@mui/material';

import { useLogsContext } from 'src/components/logs/Context';
import AlertBox from 'src/components/shared/AlertBox';
import { linkButtonSx } from 'src/context/Theme';

function StoppedAlert() {
    const { networkFailure, stopped, reset, fetchingCanSafelyStop } =
        useLogsContext();

    const showAlert = !fetchingCanSafelyStop && stopped;

    return (
        <Collapse in={showAlert}>
            <AlertBox severity="info" short>
                {networkFailure
                    ? 'We encountered a problem streaming logs. Please check your network connection and '
                    : 'Logs for this build may have ended. '}
                <Button variant="text" sx={linkButtonSx} onClick={reset}>
                    click here
                </Button>{' '}
                to start waiting for new logs again.
            </AlertBox>
        </Collapse>
    );
}

export default StoppedAlert;
