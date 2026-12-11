import type { RowSelectorProps } from 'src/components/tables/RowActions/types';
import type { SelectableTableStore } from 'src/stores/Tables/Store';

import { useState } from 'react';

import { Badge, Button, ButtonGroup, Menu, MenuItem } from '@mui/material';

import { MinusSquare, NavArrowDown, Square } from 'iconoir-react';
import { useLeaf } from 'react-semantic-tree';

import { SemanticMenuSurface } from 'src/components/shared/Semantic/Select';
import { useZustandStore } from 'src/context/Zustand/provider';
import { SelectTableStoreNames } from 'src/stores/names';
import { selectableTableStoreSelectors } from 'src/stores/Tables/Store';
import { MAX_BINDINGS } from 'src/utils/workflow-utils';

type Props = Pick<
    RowSelectorProps,
    'selectKeyValueName' | 'selectableTableStoreName' | 'showSelectedCount'
>;

function RowSelectorCheckBox({
    selectKeyValueName,
    selectableTableStoreName = SelectTableStoreNames.CAPTURE,
    showSelectedCount,
}: Props) {
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const open = Boolean(anchorEl);

    const selectedRows = useZustandStore<
        SelectableTableStore,
        SelectableTableStore['selected']
    >(selectableTableStoreName, selectableTableStoreSelectors.selected.get);

    const setAll = useZustandStore<
        SelectableTableStore,
        SelectableTableStore['setAllSelected']
    >(selectableTableStoreName, selectableTableStoreSelectors.selected.setAll);

    const { ref: toggleRef } = useLeaf('Toggle Selection', {
        selectedCount: selectedRows.size,
    });
    const { ref: menuRef } = useLeaf('Selection Menu');
    const { ref: allRef } = useLeaf('Select All');
    const { ref: noneRef } = useLeaf('Select None');
    const hasSelections = selectedRows.size > 0;

    const closeMenu = () => {
        setAnchorEl(null);
    };
    const openMenu = (event: React.MouseEvent<HTMLButtonElement>) => {
        setAnchorEl(event.currentTarget);
    };

    const toggleSelection = () => {
        setAll(!hasSelections, selectKeyValueName);
    };

    const updateAll = (val: boolean) => {
        setAll(val, selectKeyValueName);
        closeMenu();
    };

    return (
        <ButtonGroup>
            <Badge
                anchorOrigin={{
                    vertical: 'top',
                    horizontal: 'left',
                }}
                badgeContent={selectedRows.size}
                max={MAX_BINDINGS}
                invisible={!showSelectedCount}
            >
                <Button
                    ref={toggleRef}
                    size="small"
                    variant="text"
                    onClick={toggleSelection}
                >
                    {hasSelections ? <MinusSquare /> : <Square />}
                </Button>
            </Badge>

            <Button
                ref={menuRef}
                id="row-selector-button"
                size="small"
                aria-haspopup="true"
                aria-controls={open ? 'basic-menu' : undefined}
                aria-expanded={open ? 'true' : undefined}
                variant="text"
                onClick={openMenu}
            >
                <NavArrowDown />
            </Button>

            <Menu
                slotProps={{ paper: { component: SemanticMenuSurface } }}
                id="row-selector-menu"
                anchorEl={anchorEl}
                open={open}
                onClose={closeMenu}
                anchorOrigin={{
                    vertical: 'bottom',
                    horizontal: 'left',
                }}
            >
                <MenuItem ref={allRef} onClick={() => updateAll(true)}>
                    All
                </MenuItem>

                <MenuItem ref={noneRef} onClick={() => updateAll(false)}>
                    None
                </MenuItem>
            </Menu>
        </ButtonGroup>
    );
}

export default RowSelectorCheckBox;
