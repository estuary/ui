import type {
    CheckboxProps,
    ChipProps,
    IconButtonProps,
    ListItemButtonProps,
    MenuItemProps,
    TableRowProps,
} from '@mui/material';
import type { ElementType, HTMLAttributes } from 'react';
import type { JsonObject } from 'react-semantic-tree';

import { forwardRef } from 'react';

import {
    Checkbox,
    Chip,
    IconButton,
    ListItemButton,
    MenuItem,
    TableRow,
} from '@mui/material';
import { useForkRef } from '@mui/material/utils';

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

export function SemanticCheckbox({
    semantic,
    ...props
}: CheckboxProps & SemanticProps) {
    const { ref } = useLeaf(semantic.label, semantic.metadata);
    return <Checkbox {...props} ref={ref} />;
}

export const SemanticMenuItem = forwardRef<
    HTMLLIElement,
    MenuItemProps & SemanticProps
>(function SemanticMenuItem({ semantic, ...props }, forwardedRef) {
    const { ref } = useLeaf(semantic.label, semantic.metadata);
    const mergedRef = useForkRef(ref, forwardedRef);
    return <MenuItem {...props} ref={mergedRef} />;
});

export const SemanticOption = forwardRef<
    HTMLLIElement,
    HTMLAttributes<HTMLLIElement> & SemanticProps
>(function SemanticOption({ semantic, ...props }, forwardedRef) {
    const { ref } = useLeaf(semantic.label, semantic.metadata);
    const mergedRef = useForkRef(ref, forwardedRef);
    return <li {...props} ref={mergedRef} />;
});
