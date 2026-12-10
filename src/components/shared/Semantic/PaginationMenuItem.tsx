import type { MenuItemProps } from '@mui/material';

import { forwardRef } from 'react';

import { MenuItem, useForkRef } from '@mui/material';

import { useLeaf } from 'react-semantic-tree';

export const PaginationMenuItem = forwardRef<
    HTMLLIElement,
    MenuItemProps & { 'data-value'?: number }
>(function PaginationMenuItem(props, forwardedRef) {
    const { ref } = useLeaf('Rows Per Page', {
        rowsPerPage: props['data-value'] ?? null,
    });
    const combinedRef = useForkRef(ref, forwardedRef);

    return <MenuItem {...props} ref={combinedRef} />;
});
