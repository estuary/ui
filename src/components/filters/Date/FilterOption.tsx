import type { StatsFilter } from 'src/api/stats';

import { MenuItem } from '@mui/material';

import { useLeaf } from 'react-semantic-tree';

export const statsFilterLabels: Record<StatsFilter, string> = {
    today: 'Today',
    yesterday: 'Yesterday',
    lastWeek: 'Last Week',
    thisWeek: 'This Week',
    lastMonth: 'Last Month',
    thisMonth: 'This Month',
    allTime: 'All Time',
};

interface Props {
    currentOption: StatsFilter;
    onClick: (option: StatsFilter) => void;
    option: StatsFilter;
}

export function DateFilterOption({ currentOption, onClick, option }: Props) {
    const { ref } = useLeaf('Select Stats Range', { range: option });
    return (
        <MenuItem
            ref={ref}
            onClick={() => onClick(option)}
            selected={Boolean(currentOption === option)}
        >
            {statsFilterLabels[option]}
        </MenuItem>
    );
}
