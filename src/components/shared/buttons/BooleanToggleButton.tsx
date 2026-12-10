import type {
    BooleanString,
    OutlinedToggleButtonProps,
} from 'src/components/shared/buttons/types';

import { useMemo } from 'react';

import { Check } from 'iconoir-react';
import { useLeaf } from 'react-semantic-tree';

import OutlinedToggleButton from 'src/components/shared/buttons/OutlinedToggleButton';

function BooleanToggleButton({
    children,
    selected,
    ...props
}: Omit<OutlinedToggleButtonProps, 'value'>) {
    const { ref } = useLeaf(
        typeof children === 'string' ? children : 'Toggle Setting',
        { selected: Boolean(selected) }
    );
    const value: BooleanString = useMemo(
        () => (selected ? 'true' : 'false'),
        [selected]
    );

    return (
        <OutlinedToggleButton
            ref={ref}
            {...props}
            selected={selected}
            value={value}
        >
            {children}

            {selected ? (
                <Check style={{ marginLeft: 8, fontSize: 13 }} />
            ) : null}
        </OutlinedToggleButton>
    );
}

export default BooleanToggleButton;
