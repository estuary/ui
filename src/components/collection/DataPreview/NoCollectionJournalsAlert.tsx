import { useNavigate } from 'react-router';

import { authenticatedRoutes } from 'src/app/routes';
import MessageWithButton from 'src/components/content/MessageWithButton';

export default function NoCollectionJournalsAlert() {
    const navigate = useNavigate();

    return (
        <MessageWithButton
            before="We were unable to find any data which could mean the capture has not ingested data yet or is not running. Check the status on the "
            after=" to make sure it is running."
            label="Captures page"
            semanticLabel="Open Captures From Empty Preview"
            clickHandler={() => {
                navigate(authenticatedRoutes.captures.fullPath);
            }}
        />
    );
}
