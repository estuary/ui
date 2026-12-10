import type { CheckboxProps, MenuItemProps } from '@mui/material';
import type { HTMLAttributes } from 'react';
import type { JsonObject } from 'react-semantic-tree';

import { forwardRef } from 'react';

import { Checkbox, MenuItem } from '@mui/material';
import { useForkRef } from '@mui/material/utils';

import { useLeaf } from 'react-semantic-tree';

type SemanticProps = { semantic: { label: string; metadata?: JsonObject } };

// Separate component instances keep leaf refs independent inside mapped lists.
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
