import type {
    ChipProps,
    IconButtonProps,
    ListItemButtonProps,
    TableRowProps,
} from '@mui/material';
import type { ElementType } from 'react';
import type { JsonObject } from 'react-semantic-tree';

import { Chip, IconButton, ListItemButton, TableRow } from '@mui/material';

import { useLeaf } from 'react-semantic-tree';

type SemanticProps = { semantic: { label: string; metadata?: JsonObject } };

// Separate component instances keep leaf refs independent inside mapped lists.
export function SemanticListItemButton({
    semantic,
    ...props
}: ListItemButtonProps & SemanticProps & { component?: ElementType }) {
    const { ref } = useLeaf(semantic.label, semantic.metadata);
    return <ListItemButton {...props} ref={ref} />;
}

export function SemanticIconButton({
    semantic,
    ...props
}: IconButtonProps & SemanticProps) {
    const { ref } = useLeaf(semantic.label, semantic.metadata);
    return <IconButton {...props} ref={ref} />;
}

export function SemanticChip({
    semantic,
    ...props
}: ChipProps & SemanticProps) {
    const { ref } = useLeaf(semantic.label, semantic.metadata);
    return <Chip {...props} ref={ref} />;
}

export function SemanticTableRow({
    semantic,
    ...props
}: TableRowProps & SemanticProps) {
    const { ref } = useLeaf(semantic.label, semantic.metadata, {
        hover: false,
        visible: false,
    });
    return <TableRow {...props} ref={ref} />;
}
