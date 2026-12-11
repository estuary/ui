import type { TabProps } from '@mui/material';

import { forwardRef } from 'react';

import { Tab, useForkRef } from '@mui/material';

import { useLeaf } from 'react-semantic-tree';

export const SemanticTab = forwardRef<HTMLButtonElement, TabProps>(
    function SemanticTab(props, forwardedRef) {
        const { ref } = useLeaf(
            typeof props.label === 'string' ? props.label : 'Select Tab'
        );
        const combinedRef = useForkRef(ref, forwardedRef);
        return <Tab {...props} ref={combinedRef} />;
    }
);
