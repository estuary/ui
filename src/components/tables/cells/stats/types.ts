import type { StatsColumn } from 'src/api/stats';
import type { ColumnSort } from 'src/components/tables/EntityTable/types';
import type { SelectTableStoreNames } from 'src/stores/names';

export interface BaseStatsProps {
    failed?: boolean;
    read?: boolean;
    val?: number | null | undefined;
}

export interface StatsCellProps extends BaseStatsProps {
    formatter: (val: number) => string;
    statType: 'bytes' | 'docs';
}

export interface StatsHeaderProps {
    columns: { field: StatsColumn; label: string }[];
    selectableTableStoreName: SelectTableStoreNames;
    sort: ColumnSort;
    hideFilter?: boolean;
}
