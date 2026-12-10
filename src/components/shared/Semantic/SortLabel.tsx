import type { TableSortLabelProps } from '@mui/material';

import { TableSortLabel } from '@mui/material';

import { useLeaf } from 'react-semantic-tree';

export function SemanticSortLabel({
    column,
    ...props
}: TableSortLabelProps & { column: string }) {
    const { ref } = useLeaf('Sort', {
        column,
        direction: props.active && props.direction === 'asc' ? 'desc' : 'asc',
    });

    return <TableSortLabel {...props} ref={ref} />;
}
