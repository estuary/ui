import { useShallow } from 'zustand/react/shallow';

import { useLeaf } from 'react-semantic-tree';

import OutlinedToggleButton from 'src/components/shared/buttons/OutlinedToggleButton';
import OutlinedToggleButtonGroup from 'src/components/shared/OutlinedToggleButtonGroup';
import { useDetailsUsageStore } from 'src/stores/DetailsUsage/useDetailsUsageStore';

function StatTypeSelector() {
    const { ref: showDataVolumeRef } = useLeaf('Show Data Volume');

    const { ref: showDocumentCountRef } = useLeaf('Show Document Count');

    const [statType, setStatType] = useDetailsUsageStore(
        useShallow((state) => [state.statType, state.setStatType])
    );

    return (
        <OutlinedToggleButtonGroup size="small" exclusive>
            <OutlinedToggleButton
                ref={showDataVolumeRef}
                size="small"
                value="bytes"
                selected={statType === 'bytes'}
                onClick={() => setStatType('bytes')}
            >
                Data
            </OutlinedToggleButton>

            <OutlinedToggleButton
                ref={showDocumentCountRef}
                size="small"
                value="docs"
                selected={statType === 'docs'}
                onClick={() => setStatType('docs')}
            >
                Docs
            </OutlinedToggleButton>
        </OutlinedToggleButtonGroup>
    );
}

export default StatTypeSelector;
