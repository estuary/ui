import type { ColumnProps } from 'src/components/tables/EntityTable/types';

import { useMemo } from 'react';

import StatsHeader from 'src/components/tables/cells/stats/Header';

const defaultColumns: ColumnProps[] = [
    {
        field: null,
        headerIntlKey: '',
    },
    {
        field: 'catalog_name',
        headerIntlKey: 'entityTable.data.entity',
    },
    {
        field: null,
        cols: 2,
        renderHeader: (index, selectableTableStoreName, sort) => {
            return (
                <StatsHeader
                    hideFilter
                    key={`collection-docsStatsHeader-${index}`}
                    columns={[
                        {
                            field: 'bytes_written_to_me',
                            label: 'Data In',
                        },
                        {
                            field: 'bytes_read_from_me',
                            label: 'Data Out',
                        },
                    ]}
                    selectableTableStoreName={selectableTableStoreName}
                    sort={sort}
                />
            );
        },
    },
    {
        field: null,
        cols: 2,
        renderHeader: (index, selectableTableStoreName, sort) => {
            return (
                <StatsHeader
                    key={`collection-docsStatsHeader-${index}`}
                    columns={[
                        {
                            field: 'docs_written_to_me',
                            label: 'Docs In',
                        },
                        {
                            field: 'docs_read_from_me',
                            label: 'Docs Out',
                        },
                    ]}
                    selectableTableStoreName={selectableTableStoreName}
                    sort={sort}
                />
            );
        },
    },
    {
        field: 'updated_at',
        headerIntlKey: 'entityTable.data.lastPublished',
    },
];

const useCollectionColumns = (): ColumnProps[] => {
    return useMemo(() => defaultColumns, []);
};

export default useCollectionColumns;
