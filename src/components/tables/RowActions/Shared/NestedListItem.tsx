import type { NestedListItemProps } from 'src/components/tables/RowActions/Shared/types';
import type { SelectableTableStore } from 'src/stores/Tables/Store';

import {
    FormControl,
    FormControlLabel,
    List,
    ListItem,
    ListItemText,
    listItemTextClasses,
} from '@mui/material';

import { SemanticCheckbox as Checkbox } from 'src/components/shared/Semantic/Controls';
import { useZustandStore } from 'src/context/Zustand/provider';
import messages from 'src/lang/en-US';
import { selectableTableStoreSelectors } from 'src/stores/Tables/Store';

function NestedListItem({
    catalogName,
    selectableTableStoreName,
    settings,
}: NestedListItemProps) {
    const actionSettings = useZustandStore<
        SelectableTableStore,
        SelectableTableStore['actionSettings']
    >(
        selectableTableStoreName,
        selectableTableStoreSelectors.actionSettings.get
    );

    const setActionSettings = useZustandStore<
        SelectableTableStore,
        SelectableTableStore['setActionSettings']
    >(
        selectableTableStoreName,
        selectableTableStoreSelectors.actionSettings.set
    );

    return (
        <>
            <ListItem>
                <ListItemText
                    primary={catalogName}
                    sx={{
                        ml: 0.5,
                        [`& .${listItemTextClasses.primary}`]: {
                            fontWeight: 500,
                            whiteSpace: 'nowrap',
                        },
                    }}
                />
            </ListItem>

            <List component="div" disablePadding>
                {settings.map(({ messageId, setting }) => (
                    <ListItem key={setting} dense sx={{ py: 0, pl: 5 }}>
                        <FormControl>
                            <FormControlLabel
                                control={
                                    <Checkbox
                                        semantic={{
                                            label: 'Toggle Related Resource Action',
                                            metadata: { setting, catalogName },
                                        }}
                                        checked={
                                            actionSettings[setting]?.includes(
                                                catalogName
                                            ) ?? false
                                        }
                                        onChange={(event) => {
                                            setActionSettings(
                                                setting,
                                                [catalogName],
                                                event.target.checked
                                            );
                                        }}
                                    />
                                }
                                label={messages[messageId]}
                            />
                        </FormControl>
                    </ListItem>
                ))}
            </List>
        </>
    );
}

export default NestedListItem;
