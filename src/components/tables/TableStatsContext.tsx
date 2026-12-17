import type { StatsFilter } from 'src/api/stats';
import type { SelectTableStoreNames } from 'src/stores/names';
import type { SelectableTableStore } from 'src/stores/Tables/Store';
import type { BaseComponentProps } from 'src/types';

import { createContext, useContext, useMemo } from 'react';

import { useUserInfoSummaryStore } from 'src/context/UserInfoSummary/useUserInfoSummaryStore';
import { useZustandStore } from 'src/context/Zustand/provider';
import { useTableStats } from 'src/hooks/catalogStats/useTableStats';
import { selectableTableStoreSelectors } from 'src/stores/Tables/Store';

interface TableStatsFilterProps {
    filter: StatsFilter;
    setFilter: (filter: StatsFilter) => void;
}

type TableStatsContextValue = ReturnType<typeof useTableStats> &
    TableStatsFilterProps;

const TableStatsContext = createContext<TableStatsContextValue | null>(null);

interface TableStatsQueryProps
    extends BaseComponentProps,
        TableStatsFilterProps {
    catalogNames: string[];
    pause: boolean;
}

// The query runs in its own component, apart from the store reads in
// `TableStatsProvider`. urql sets state while rendering when its variables
// change. A store read whose value changed in that same render then stops
// re-rendering its component when the value changes back.
const TableStatsQuery = ({
    catalogNames,
    children,
    filter,
    pause,
    setFilter,
}: TableStatsQueryProps) => {
    const stats = useTableStats(catalogNames, filter, pause);
    const value = useMemo(
        () => ({ ...stats, filter, setFilter }),
        [filter, setFilter, stats]
    );

    return (
        <TableStatsContext.Provider value={value}>
            {children}
        </TableStatsContext.Provider>
    );
};

interface TableStatsProviderProps
    extends BaseComponentProps,
        TableStatsFilterProps {
    selectableTableStoreName: SelectTableStoreNames;
}

// Provides stats for the rows the table shows, over the window of `filter`
const TableStatsProvider = ({
    children,
    filter,
    selectableTableStoreName,
    setFilter,
}: TableStatsProviderProps) => {
    const hasAnyAccess = useUserInfoSummaryStore((state) => state.hasAnyAccess);

    const queryResponse = useZustandStore<
        SelectableTableStore,
        SelectableTableStore['query']['response']
    >(selectableTableStoreName, selectableTableStoreSelectors.query.response);

    const catalogNames = useMemo<string[]>(
        () =>
            queryResponse?.map(
                (row: { catalog_name: string }) => row.catalog_name
            ) ?? [],
        [queryResponse]
    );

    return (
        <TableStatsQuery
            catalogNames={catalogNames}
            filter={filter}
            pause={!hasAnyAccess}
            setFilter={setFilter}
        >
            {children}
        </TableStatsQuery>
    );
};

const useTableStatsContext = () => {
    const context = useContext(TableStatsContext);

    if (context === null) {
        throw new Error(
            'useTableStatsContext must be used within a TableStatsProvider'
        );
    }

    return context;
};

export { TableStatsProvider, useTableStatsContext };
