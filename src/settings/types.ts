import type { OptionalColumn } from 'src/components/collection/Selector/Table/useCollectionsSelectorColumns';
import type { TableIntlConfig } from 'src/types';
import type { AlertDetails } from 'src/types/gql';

interface TableSettings {
    noExistingDataContentIds: TableIntlConfig;
    filterIntlKey: string;
    headerIntlKey: string;
}

export type AlertSetting = {
    detailKey: keyof Pick<AlertDetails, 'error' | 'evaluation_interval'> | null;
    docLink: string;
} & (
    | { label: string; humanReadableIntlKey?: never }
    | { label?: never; humanReadableIntlKey: string }
);

export interface EntitySetting {
    Icon: React.ForwardRefExoticComponent<
        Omit<React.SVGProps<SVGSVGElement>, 'ref'>
    >;
    background: { light: string; dark: string };
    backgroundNesting: { light: string | undefined; dark: string | undefined };
    pluralId: string;
    routes: {
        connectorSelect: string;
        createNew: string;
        details: string;
        logs: string;
        viewAll: string;
    };
    details: {
        relatedEntitiesContentIds: {
            writtenBy: string | undefined;
            collections: string | undefined;
            readBy: string | undefined;
        };
    };
    selector: {
        noExistingDataContentIds: TableIntlConfig;
        filterIntlKey: string;
        headerIntlKey: string | null;
        disableMultiSelect?: boolean;
        optionalColumns?: OptionalColumn;
    };
    workFlows: {
        bindingsEmptyTitleIntlKey: string;
        bindingsEmptyMessageIntlKey: string;
    };
    table: TableSettings;
    termId: string;
}
