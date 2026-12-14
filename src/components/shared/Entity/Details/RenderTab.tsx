import { Branch } from 'react-semantic-tree';

import EntityAlerts from 'src/components/shared/Entity/Alerts';
import { useDetailsPage } from 'src/components/shared/Entity/Details/context';
import History from 'src/components/shared/Entity/Details/History';
import Status from 'src/components/shared/Entity/Details/Logs/Status';
import Ops from 'src/components/shared/Entity/Details/Ops';
import Overview from 'src/components/shared/Entity/Details/Overview';
import Spec from 'src/components/shared/Entity/Details/Spec';

function RenderTab() {
    const page = useDetailsPage();

    switch (page) {
        case 'spec':
            return (
                <Branch label="Spec">
                    <Spec />
                </Branch>
            );

        case 'history':
            return (
                <Branch label="History">
                    <History />
                </Branch>
            );

        case 'alerts':
            return (
                <Branch label="Alerts">
                    <EntityAlerts />
                </Branch>
            );

        case 'ops':
            return (
                <Branch label="Operations">
                    <Ops />

                    <Status />
                </Branch>
            );

        default:
            return (
                <Branch label="Overview">
                    <Overview />
                </Branch>
            );
    }
}

export default RenderTab;
