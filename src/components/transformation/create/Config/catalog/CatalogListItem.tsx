import type { DerivationAttribute } from 'src/stores/TransformationCreate/types';

import { useState } from 'react';

import {
    buttonBaseClasses,
    Collapse,
    IconButton,
    List,
    ListItemButton,
    ListItemText,
    listItemTextClasses,
    Stack,
    useTheme,
} from '@mui/material';

import {
    NavArrowDown,
    NavArrowRight,
    WarningCircle,
    Xmark,
} from 'iconoir-react';
import { useLeaf } from 'react-semantic-tree';

import {
    useEditorStore_removeStaleStatus,
    useEditorStore_setId,
} from 'src/components/editor/Store/hooks';
import { defaultOutline } from 'src/context/Theme';
import {
    useTransformationCreate_removeAttribute,
    useTransformationCreate_selectedAttribute,
    useTransformationCreate_setAttributeType,
    useTransformationCreate_setSelectedAttribute,
} from 'src/stores/TransformationCreate/hooks';

interface Props {
    fixedAttributeType: DerivationAttribute;
    attributeId: string;
    itemLabel: string;
    editorInvalid: boolean;
    nestedItemLabel?: string;
}

function CatalogListItem({
    fixedAttributeType,
    attributeId,
    itemLabel,
    editorInvalid,
    nestedItemLabel,
}: Props) {
    const { ref: toggleCatalogItemRef } = useLeaf('Toggle Catalog Item', {
        attributeType: fixedAttributeType,
    });

    const { ref: editCatalogItemRef } = useLeaf('Edit Catalog Item', {
        attributeType: fixedAttributeType,
    });

    const { ref: selectCatalogItemRef } = useLeaf('Select Catalog Item', {
        attributeType: fixedAttributeType,
    });

    const { ref: removeCatalogItemRef } = useLeaf('Remove Catalog Item', {
        attributeType: fixedAttributeType,
    });

    const theme = useTheme();

    // Draft Editor Store
    const setDraftId = useEditorStore_setId();
    const removeStaleEditorStatus = useEditorStore_removeStaleStatus();

    // Transformation Create Store
    const selectedAttribute = useTransformationCreate_selectedAttribute();
    const setSelectedAttribute = useTransformationCreate_setSelectedAttribute();
    const setAttributeType = useTransformationCreate_setAttributeType();
    const removeAttribute = useTransformationCreate_removeAttribute();

    const [open, setOpen] = useState<boolean>(true);

    const handlers = {
        toggleList: () => {
            setOpen(!open);
        },
        displayAttributeSQL: (id: string) => () => {
            setAttributeType(fixedAttributeType);
            setSelectedAttribute(id);
        },
        removeListItem: (
            event: React.MouseEvent<HTMLButtonElement, MouseEvent>
        ) => {
            event.stopPropagation();
            event.preventDefault();

            removeAttribute(attributeId);
            removeStaleEditorStatus(attributeId);
            setDraftId(null);
        },
    };

    if (nestedItemLabel) {
        return (
            <>
                <ListItemButton
                    ref={toggleCatalogItemRef}
                    selected={selectedAttribute === attributeId}
                    onClick={handlers.toggleList}
                    sx={{
                        'width': '100%',
                        'px': 1,
                        'borderBottom': open
                            ? 'none'
                            : defaultOutline[theme.palette.mode],
                        [`&.${buttonBaseClasses.root}:hover::after`]: {
                            backgroundColor: 'rgba(0, 0, 0, 0.04)',
                        },
                        '&.Mui-selected': {
                            backgroundColor: open
                                ? 'unset'
                                : 'rgba(58, 86, 202, 0.08)',
                            color: open
                                ? theme.palette.primary.main
                                : theme.palette.text.primary,
                            boxShadow: open
                                ? undefined
                                : `inset 0px 0px 0px 1px ${theme.palette.primary.main}`,
                        },
                    }}
                >
                    {open ? <NavArrowDown /> : <NavArrowRight />}

                    <ListItemText
                        primary={itemLabel}
                        sx={{
                            ml: 0.5,
                            [`& .${listItemTextClasses.primary}`]: {
                                fontWeight: 500,
                                whiteSpace: 'nowrap',
                            },
                        }}
                    />
                </ListItemButton>

                <Collapse
                    in={open}
                    timeout="auto"
                    unmountOnExit
                    sx={{
                        width: '100%',
                        borderBottom: defaultOutline[theme.palette.mode],
                    }}
                >
                    <List component="div" disablePadding>
                        <ListItemButton
                            ref={editCatalogItemRef}
                            dense
                            selected={selectedAttribute === attributeId}
                            onClick={handlers.displayAttributeSQL(attributeId)}
                            sx={{
                                'pl': 5,
                                [`&.${buttonBaseClasses.root}:hover::after`]: {
                                    backgroundColor: 'rgba(0, 0, 0, 0.04)',
                                },
                                '&.Mui-selected': {
                                    boxShadow: `inset 0px 0px 0px 1px ${theme.palette.primary.main}`,
                                },
                            }}
                        >
                            <ListItemText
                                primary={nestedItemLabel}
                                sx={{
                                    [`& .${listItemTextClasses.primary}`]: {
                                        whiteSpace: 'nowrap',
                                    },
                                }}
                            />
                        </ListItemButton>
                    </List>
                </Collapse>
            </>
        );
    } else {
        return (
            <Stack
                direction="row"
                sx={{
                    borderBottom: defaultOutline[theme.palette.mode],
                }}
            >
                <ListItemButton
                    ref={selectCatalogItemRef}
                    selected={selectedAttribute === attributeId}
                    onClick={handlers.displayAttributeSQL(attributeId)}
                    sx={{
                        'px': 1,
                        [`&.${buttonBaseClasses.root}:hover::after`]: {
                            backgroundColor: 'rgba(0, 0, 0, 0.04)',
                        },
                        '&.Mui-selected': {
                            boxShadow: `inset 0px 0px 0px 1px ${theme.palette.primary.main}`,
                        },
                    }}
                >
                    {editorInvalid ? (
                        <WarningCircle
                            style={{
                                marginRight: 4,
                                fontSize: 12,
                                color: theme.palette.error.main,
                            }}
                        />
                    ) : null}

                    <ListItemText
                        primary={itemLabel}
                        sx={{
                            [`& .${listItemTextClasses.primary}`]: {
                                whiteSpace: 'nowrap',
                            },
                        }}
                    />

                    <IconButton
                        ref={removeCatalogItemRef}
                        onClick={handlers.removeListItem}
                        sx={{ zIndex: 40 }}
                    >
                        <Xmark />
                    </IconButton>
                </ListItemButton>
            </Stack>
        );
    }
}

export default CatalogListItem;
