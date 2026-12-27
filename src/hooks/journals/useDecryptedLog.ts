import type { OpsLogFlowDocument } from 'src/types';

import { useEffect, useMemo } from 'react';

import useSWR from 'swr';

import { singleCallSettings } from 'src/context/SWR';
import useJournalStore from 'src/stores/JournalData/Store';
import {
    decryptOverlay,
    mergeOverlay,
    splitSealedOverlay,
} from 'src/utils/overlay-utils';

interface DecryptedLog {
    log: OpsLogFlowDocument;
    // Whether the row has an overlay, which is or may later be merged into the log.
    hasOverlay: boolean;
    failed: boolean;
}

// Decrypts the encrypted overlay of a log row, if it has one, and merges it into the
// log. The log is returned without its overlay until then, or if that fails.
export const useDecryptedLog = (row: OpsLogFlowDocument): DecryptedLog => {
    const reactorAddress = useJournalStore((state) => state.taskReactorAddress);
    const brokerToken = useJournalStore((state) => state.taskBrokerToken);

    const { log, sealed } = useMemo(() => splitSealedOverlay(row), [row]);

    const { data, error, mutate } = useSWR(
        sealed && reactorAddress && brokerToken
            ? ['decrypt-overlay', row._meta.uuid]
            : null,
        () => decryptOverlay(reactorAddress, brokerToken, sealed ?? ''),
        {
            ...singleCallSettings,
            errorRetryCount: 2,
            // Rows mount again as they scroll into view. Unset the global default,
            // so that a row which was already decrypted uses the cached overlay.
            revalidateOnMount: undefined,
        }
    );

    // An expired token is refreshed by the journal store. Retry with the new token.
    useEffect(() => {
        if (error) {
            void mutate();
        }
        // Only a change of token should cause a retry here.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [brokerToken]);

    return useMemo(
        () => ({
            log: data === undefined ? log : mergeOverlay(log, data),
            hasOverlay: sealed !== undefined,
            failed:
                sealed !== undefined &&
                data === undefined &&
                (Boolean(error) || !reactorAddress),
        }),
        [data, error, log, reactorAddress, sealed]
    );
};
