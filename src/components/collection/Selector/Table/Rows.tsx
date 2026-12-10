import { useMemo } from 'react';

import { TableCell, TableRow, useTheme } from '@mui/material';

import { useStore } from 'zustand';

import { useLeaf } from 'react-semantic-tree';

import {
    catalogNameColumn,
    publishedColumn,
} from 'src/components/collection/Selector/Table/shared';
import ChipListCell from 'src/components/tables/cells/ChipList';
import RowSelect from 'src/components/tables/cells/RowSelect';
import TimeStamp from 'src/components/tables/cells/TimeStamp';
import { getEntityTableRowSx } from 'src/context/Theme';
import invariableStores from 'src/context/Zustand/invariableStores';

interface RowProps {
    row: any;
    setRow: any;
}

interface RowsProps {
    data: any[];
}

function Row({ row, setRow }: RowProps) {
    const { ref: selectSourceRef } = useLeaf(
        'Select Source',
        { catalogName: row[catalogNameColumn] },
        { hover: false, visible: false }
    );

    const theme = useTheme();

    const disabled = useStore(
        invariableStores['Entity-Selector-Table'],
        (state) => state.disabledRows.includes(row[catalogNameColumn])
    );

    const isSelected = useStore(
        invariableStores['Entity-Selector-Table'],
        (state) => state.selected.has(row.id)
    );

    return (
        <TableRow
            ref={selectSourceRef}
            key={`collection-selector-table-${row.id}`}
            selected={isSelected}
            onClick={
                disabled ? undefined : () => setRow(row.id, row, !isSelected)
            }
            sx={getEntityTableRowSx(theme, disabled)}
        >
            <RowSelect
                disabled={disabled}
                isSelected={isSelected}
                name={row[catalogNameColumn]}
            />
            <TableCell
                sx={{
                    wordBreak: 'break-all',
                }}
            >
                {row[catalogNameColumn]}
            </TableCell>
            {row.writes_to ? (
                <ChipListCell values={row.writes_to} maxChips={5} />
            ) : undefined}
            {row.reads_from ? (
                <ChipListCell values={row.reads_from} maxChips={5} />
            ) : undefined}
            <TimeStamp time={row[publishedColumn]} />
        </TableRow>
    );
}

function Rows({ data }: RowsProps) {
    const setRow = useStore(
        invariableStores['Entity-Selector-Table'],
        (state) => {
            return state.setSelected;
        }
    );

    return useMemo(
        () => (
            <>
                {data.map((row) => (
                    <Row key={row.id} row={row} setRow={setRow} />
                ))}
            </>
        ),
        [data, setRow]
    );
}

export default Rows;
