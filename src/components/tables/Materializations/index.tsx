import { Box } from '@mui/material';

import EntityTable from 'src/components/tables/EntityTable';
import { useEntityTableQuery } from 'src/components/tables/hooks/useEntityTableQuery';
import MaterializationExportButton from 'src/components/tables/Materializations/Export';
import Rows from 'src/components/tables/Materializations/Rows';
import useMaterializationColumns from 'src/components/tables/Materializations/useMaterializationColumns';
import RowSelector from 'src/components/tables/RowActions/RowSelector';
import { TableStatsProvider } from 'src/components/tables/TableStatsContext';
import { ENTITY_SETTINGS } from 'src/settings/entity';
import { SelectTableStoreNames } from 'src/stores/names';
import { useTableState } from 'src/stores/Tables/hooks';
import TableHydrator from 'src/stores/Tables/Hydrator';

const selectableTableStoreName = SelectTableStoreNames.MATERIALIZATION;

function MaterializationsTable() {
    const tableState = useTableState('mat', 'updated_at', 'desc');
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
    const tableColumns = useMaterializationColumns();
    const query = useEntityTableQuery('materialization', tableState);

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
                        ExportComponent={MaterializationExportButton}
                        noExistingDataContentIds={
                            ENTITY_SETTINGS.materialization.table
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
                        header={
                            ENTITY_SETTINGS.materialization.table.headerIntlKey
                        }
                        filterLabel={
                            ENTITY_SETTINGS.materialization.table.filterIntlKey
                        }
                        showEntityStatus={true}
                        selectableTableStoreName={selectableTableStoreName}
                        showToolbar
                        toolbar={
                            <RowSelector
                                selectableTableStoreName={
                                    selectableTableStoreName
                                }
                            />
                        }
                    />
                </TableStatsProvider>
            </TableHydrator>
        </Box>
    );
}

export default MaterializationsTable;
