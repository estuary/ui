import type { StatsFilter } from 'src/api/stats';

import { MenuItem } from '@mui/material';

import { useLeaf } from 'react-semantic-tree';

import messages from 'src/lang/en-US';

interface Props {
    currentOption: StatsFilter;
    onClick: (option: StatsFilter) => void;
    option: StatsFilter;
}

function DateFilterOption({ currentOption, onClick, option }: Props) {
    const { ref: selectStatsRangeRef } = useLeaf('Select Stats Range', {
        range: option,
    });

    return (
        <MenuItem
            ref={selectStatsRangeRef}
            onClick={() => onClick(option)}
            selected={Boolean(currentOption === option)}
        >
            {messages[`filter.time.${option}`]}
        </MenuItem>
    );
}

export default DateFilterOption;
