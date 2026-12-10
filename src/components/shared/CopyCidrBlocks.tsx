import { useMemo } from 'react';

import { MenuItem, Stack } from '@mui/material';

import { useLeaf } from 'react-semantic-tree';
import { useLocalStorage } from 'react-use';

import SingleLineCode from 'src/components/content/SingleLineCode';
import { Select } from 'src/components/shared/Semantic/Select';
import useParseCidrBlocks from 'src/hooks/useParseCidrBlocks';
import { LocalStorageKeys } from 'src/utils/localStorage-utils';

interface Props {
    cidrBlocks: null | undefined | string[];
}

// Just hardcoding some stuff for now as I doubt there will be a new IP
//  version released that we'll need to support anytime soon.
const selectOptions = ['4', '6'];

function CopyCidrBlocks({ cidrBlocks }: Props) {
    const { ref: actionRef } = useLeaf('Select IPv4');

    const { ref: alternativeActionRef } = useLeaf('Select IPv6');

    const parseCidrBlocks = useParseCidrBlocks();

    const splitCidrBlocks = useMemo(
        () => parseCidrBlocks(cidrBlocks),
        [cidrBlocks, parseCidrBlocks]
    );

    const [selection, setSelection] = useLocalStorage(
        LocalStorageKeys.CIDR_BLOCK_CHOICE,
        selectOptions[0]
    );

    return (
        <Stack
            direction="row"
            spacing={1}
            sx={{
                minWidth: 'fit-content',
                width: '100%',
            }}
        >
            <Select
                onChange={(event) => {
                    setSelection(event.target.value);
                }}
                required
                size="small"
                value={selection}
                variant="outlined"
                sx={{ borderRadius: 3 }}
            >
                <MenuItem ref={actionRef} value={selectOptions[0]}>
                    IPv4
                </MenuItem>
                <MenuItem ref={alternativeActionRef} value={selectOptions[1]}>
                    IPv6
                </MenuItem>
            </Select>

            <SingleLineCode
                compact
                sx={{
                    flex: '1 0 auto',
                }}
                value={
                    splitCidrBlocks[
                        selection === selectOptions[1] ? 'ipv6' : 'ipv4'
                    ] ?? ''
                }
            />
        </Stack>
    );
}

export default CopyCidrBlocks;
