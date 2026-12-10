import type { CollectionQueryWithStats } from 'src/api/liveSpecsExt';
import type { TableStats } from 'src/hooks/catalogStats/useTableStats';
import type { ShardEntityTypes } from 'src/stores/ShardDetail/types';

import { TableRow, useTheme } from '@mui/material';

import { authenticatedRoutes } from 'src/app/routes';
import EntityNameLink from 'src/components/tables/cells/EntityNameLink';
import RowSelect from 'src/components/tables/cells/RowSelect';
import Bytes from 'src/components/tables/cells/stats/Bytes';
import Docs from 'src/components/tables/cells/stats/Docs';
import TimeStamp from 'src/components/tables/cells/TimeStamp';
import useRowsWithStatsState from 'src/components/tables/hooks/useRowsWithStatsState';
import { selectKeyValueName } from 'src/components/tables/shared';
import { getEntityTableRowSx } from 'src/context/Theme';
import useDetailsNavigator from 'src/hooks/useDetailsNavigator';
import { SelectTableStoreNames } from 'src/stores/names';

const COLLECTION_STATUS_TYPES: ShardEntityTypes[] = [
    'collection',
    'derivation',
];

interface RowProps {
    isSelected: boolean;
    row: CollectionQueryWithStats;
    setRow: any;
    showEntityStatus: boolean;
    stats?: TableStats;
    statsFailed?: boolean;
}

interface RowsProps {
    data: CollectionQueryWithStats[];
    showEntityStatus: boolean;
}

function Row({
    isSelected,
    setRow,
    row,
    stats,
    statsFailed,
    showEntityStatus,
}: RowProps) {
    const theme = useTheme();
    const { generatePath } = useDetailsNavigator(
        authenticatedRoutes.collections.details.overview.fullPath
    );

    return (
        <TableRow
            key={`Entity-${row.id}`}
            selected={isSelected}
            onClick={() => setRow(row.id, row[selectKeyValueName], !isSelected)}
            sx={getEntityTableRowSx(theme)}
        >
            <RowSelect isSelected={isSelected} name={row.catalog_name} />

            <EntityNameLink
                name={row.catalog_name}
                showEntityStatus={showEntityStatus}
                detailsLink={generatePath(row)}
                entityStatusTypes={COLLECTION_STATUS_TYPES}
            />

            <Bytes
                failed={statsFailed}
                val={
                    stats ? stats[row.catalog_name]?.bytes_written_to_me : null
                }
            />

            <Bytes
                read
                failed={statsFailed}
                val={stats ? stats[row.catalog_name]?.bytes_read_from_me : null}
            />

            <Docs
                failed={statsFailed}
                val={stats ? stats[row.catalog_name]?.docs_written_to_me : null}
            />

            <Docs
                read
                failed={statsFailed}
                val={stats ? stats[row.catalog_name]?.docs_read_from_me : null}
            />

            <TimeStamp time={row.updated_at} />

            {/*            <MaterializeCollection
                liveSpecId={row.id}
                name={row.catalog_name}
            />*/}
        </TableRow>
    );
}

function Rows({ data, showEntityStatus }: RowsProps) {
    const { stats, selected, setRow, statsFailed } = useRowsWithStatsState(
        SelectTableStoreNames.COLLECTION,
        data
    );

    return (
        <>
            {data.map((row) => (
                <Row
                    isSelected={selected.has(row.id)}
                    key={row.id}
                    row={row}
                    setRow={setRow}
                    showEntityStatus={showEntityStatus}
                    stats={stats}
                    statsFailed={statsFailed}
                />
            ))}
        </>
    );
}

export default Rows;
