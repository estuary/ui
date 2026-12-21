import { Box } from '@mui/material';

import CollectionExportButton from 'src/components/tables/Collections/Export';
import Rows from 'src/components/tables/Collections/Rows';
import useCollectionColumns from 'src/components/tables/Collections/useCollectionColumns';
import EntityTable from 'src/components/tables/EntityTable';
import { useEntityTableQuery } from 'src/components/tables/hooks/useEntityTableQuery';
import RowSelector from 'src/components/tables/RowActions/RowSelector';
import { selectKeyValueName } from 'src/components/tables/shared';
import { TableStatsProvider } from 'src/components/tables/TableStatsContext';
import { ENTITY_SETTINGS } from 'src/settings/entity';
import { SelectTableStoreNames } from 'src/stores/names';
import { useTableState } from 'src/stores/Tables/hooks';
import TableHydrator from 'src/stores/Tables/Hydrator';

const selectableTableStoreName = SelectTableStoreNames.COLLECTION;

function CollectionsTable() {
    const tableState = useTableState('col', 'updated_at', 'desc');
    const {
        pagination,
        setPagination,
        rowsPerPage,
        setRowsPerPage,
        searchQuery,
        setSearchQuery,
        sortDirection,
        setSortDirection,
        columnToSort,
        setColumnToSort,
        statsFilter,
        setStatsFilter,
    } = tableState;
    const tableColumns = useCollectionColumns();
    const query = useEntityTableQuery('collection', tableState);

    return (
        <Box>
            <TableHydrator
                query={query}
                selectableTableStoreName={selectableTableStoreName}
            >
                <TableStatsProvider
                    selectableTableStoreName={selectableTableStoreName}
                    filter={statsFilter}
                    setFilter={setStatsFilter}
                >
                    <EntityTable
                        ExportComponent={CollectionExportButton}
                        noExistingDataContentIds={
                            ENTITY_SETTINGS.collection.table
                                .noExistingDataContentIds
                        }
                        columns={tableColumns}
                        renderTableRows={(data, showEntityStatus) => (
                            <Rows
                                data={data}
                                showEntityStatus={showEntityStatus}
                            />
                        )}
                        rowsPerPage={rowsPerPage}
                        setRowsPerPage={setRowsPerPage}
                        pagination={pagination}
                        setPagination={setPagination}
                        searchQuery={searchQuery}
                        setSearchQuery={setSearchQuery}
                        sortDirection={sortDirection}
                        setSortDirection={setSortDirection}
                        columnToSort={columnToSort}
                        setColumnToSort={setColumnToSort}
                        header={ENTITY_SETTINGS.collection.table.headerIntlKey}
                        filterLabel={
                            ENTITY_SETTINGS.collection.table.filterIntlKey
                        }
                        showEntityStatus
                        selectableTableStoreName={selectableTableStoreName}
                        showToolbar
                        toolbar={
                            <RowSelector
                                selectableTableStoreName={
                                    selectableTableStoreName
                                }
                                selectKeyValueName={selectKeyValueName}
                                showMaterialize={true}
                                showTransform
                            />
                        }
                    />
                </TableStatsProvider>
            </TableHydrator>
        </Box>
    );
}

export default CollectionsTable;
