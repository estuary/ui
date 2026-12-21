import { useMemo } from 'react';

import { Box } from '@mui/material';

import { getLiveSpecs_captures } from 'src/api/liveSpecsExt';
import CaptureExportButton from 'src/components/tables/Captures/Export';
import Rows from 'src/components/tables/Captures/Rows';
import useCaptureColumns from 'src/components/tables/Captures/useCaptureColumns';
import EntityTable from 'src/components/tables/EntityTable';
import RowSelector from 'src/components/tables/RowActions/RowSelector';
import { selectKeyValueName } from 'src/components/tables/shared';
import { TableStatsProvider } from 'src/components/tables/TableStatsContext';
import { ENTITY_SETTINGS } from 'src/settings/entity';
import { SelectTableStoreNames } from 'src/stores/names';
import { useTableState } from 'src/stores/Tables/hooks';
import TableHydrator from 'src/stores/Tables/Hydrator';

const selectableTableStoreName = SelectTableStoreNames.CAPTURE;

function CapturesTable() {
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
    } = useTableState('cap', 'updated_at', 'desc');
    const tableColumns = useCaptureColumns();

    const query = useMemo(() => {
        return getLiveSpecs_captures(pagination, searchQuery, [
            {
                col: columnToSort,
                direction: sortDirection,
            },
        ]);
    }, [columnToSort, pagination, searchQuery, sortDirection]);

    return (
        <Box>
            <TableHydrator
                query={query}
                selectableTableStoreName={selectableTableStoreName}
            >
                <TableStatsProvider
                    selectableTableStoreName={selectableTableStoreName}
                >
                    <EntityTable
                        ExportComponent={CaptureExportButton}
                        noExistingDataContentIds={
                            ENTITY_SETTINGS.capture.table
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
                        header={ENTITY_SETTINGS.capture.table.headerIntlKey}
                        filterLabel={
                            ENTITY_SETTINGS.capture.table.filterIntlKey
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
                            />
                        }
                    />
                </TableStatsProvider>
            </TableHydrator>
        </Box>
    );
}

export default CapturesTable;
