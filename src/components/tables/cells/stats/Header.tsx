import type { StatsHeaderProps } from 'src/components/tables/cells/stats/types';
import type { SelectableTableStore } from 'src/stores/Tables/Store';

import {
    Stack,
    TableCell,
    TableSortLabel,
    tableSortLabelClasses,
} from '@mui/material';

import { ArrowDown } from 'iconoir-react';

import { toCatalogStat } from 'src/api/stats';
import DateFilter from 'src/components/filters/Date';
import useHideStatsColumnsSx from 'src/components/tables/hooks/useHideStatsColumnsSx';
import { useTableStatsContext } from 'src/components/tables/TableStatsContext';
import { useUserInfoSummaryStore } from 'src/context/UserInfoSummary/useUserInfoSummaryStore';
import { useZustandStore } from 'src/context/Zustand/provider';
import { selectableTableStoreSelectors } from 'src/stores/Tables/Store';

const StatsHeader = ({
    columns,
    hideFilter,
    selectableTableStoreName,
    sort: { columnToSort, headerClick, restart, sortDirection },
}: StatsHeaderProps) => {
    const hasAnyAccess = useUserInfoSummaryStore((state) => state.hasAnyAccess);
    const { filter, setFilter } = useTableStatsContext();

    const hideStatsColumnsSX = useHideStatsColumnsSx();

    const isValidating = useZustandStore<
        SelectableTableStore,
        SelectableTableStore['query']['loading']
    >(selectableTableStoreName, selectableTableStoreSelectors.query.loading);

    const networkFailed = useZustandStore<
        SelectableTableStore,
        SelectableTableStore['query']['networkFailed']
    >(
        selectableTableStoreName,
        selectableTableStoreSelectors.query.networkFailed
    );

    const queryCount = useZustandStore<
        SelectableTableStore,
        SelectableTableStore['query']['count']
    >(selectableTableStoreName, selectableTableStoreSelectors.query.count);

    return (
        <>
            {columns.map(({ field, label }, index) => {
                const active = columnToSort === field;

                return (
                    <TableCell
                        key={field}
                        sortDirection={active ? sortDirection : false}
                        sx={hideStatsColumnsSX}
                    >
                        <Stack
                            direction="row"
                            spacing={1}
                            sx={{ alignItems: 'center' }}
                        >
                            <TableSortLabel
                                IconComponent={ArrowDown}
                                active={active}
                                direction={active ? sortDirection : 'desc'}
                                disabled={!headerClick}
                                onClick={headerClick?.(field)}
                                sx={{
                                    whiteSpace: 'nowrap',
                                    [`& .${tableSortLabelClasses.icon}`]: {
                                        fontSize: 10,
                                    },
                                }}
                            >
                                {label}
                            </TableSortLabel>

                            {!hideFilter && index === columns.length - 1 ? (
                                <DateFilter
                                    disabled={
                                        !hasAnyAccess ||
                                        isValidating ||
                                        networkFailed ||
                                        queryCount === 0
                                    }
                                    filter={filter}
                                    onChange={(option) => {
                                        setFilter(option);

                                        if (
                                            option !== filter &&
                                            columnToSort &&
                                            toCatalogStat(columnToSort)
                                        ) {
                                            restart?.();
                                        }
                                    }}
                                />
                            ) : null}
                        </Stack>
                    </TableCell>
                );
            })}
        </>
    );
};

export default StatsHeader;
