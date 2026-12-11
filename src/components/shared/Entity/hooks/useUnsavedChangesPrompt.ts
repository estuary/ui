import { useUnmount } from 'react-use';

import { usePrompt } from 'src/hooks/useBlocker';

export default function useUnsavedChangesPrompt(
    when: boolean,
    callback: Function
) {
    usePrompt(
        'You have unsaved work. If you continue, you will lose your changes.',
        when
    );
    useUnmount(() => callback());
}
