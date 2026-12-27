import type { OpsLogFlowDocument } from 'src/types';

import { isPlainObject, omit } from 'lodash';

import { client } from 'src/services/client';

// An encrypted overlay is an encrypted part of a task log. Once decrypted, it is
// a JSON value that merges into the log. The `overlay` crate of estuary/flow
// specifies this property and the merge.
const OVERLAY_FIELD = 'encryptedOverlay';

// Mirrors `OverlayDecryptPath` in go/runtime/overlay_http.go of estuary/flow.
const DECRYPT_PATH = '/v1/overlay/decrypt';

// Splits a log from its sealed overlay, if it has one.
export const splitSealedOverlay = (
    log: OpsLogFlowDocument
): { log: OpsLogFlowDocument; sealed: string | undefined } => {
    const sealed = (log.fields as any)?.[OVERLAY_FIELD];

    return typeof sealed === 'string'
        ? { log: { ...log, fields: omit(log.fields, OVERLAY_FIELD) }, sealed }
        : { log, sealed: undefined };
};

// - Two objects merge by property.
// - Two arrays merge by position, and the longer array's remaining items are kept.
// - Otherwise the overlay replaces the base. A null is a value like any other.
export const mergeOverlay = (base: any, overlay: any): any => {
    if (Array.isArray(base) && Array.isArray(overlay)) {
        const merged = overlay.map((value, index) =>
            index < base.length ? mergeOverlay(base[index], value) : value
        );

        return merged.concat(base.slice(overlay.length));
    }

    if (isPlainObject(base) && isPlainObject(overlay)) {
        const merged = new Map<string, any>(Object.entries(base));

        Object.entries(overlay).forEach(([key, value]) => {
            merged.set(
                key,
                merged.has(key) ? mergeOverlay(merged.get(key), value) : value
            );
        });

        // Unlike assignment, this handles a property named `__proto__`.
        return Object.fromEntries(merged);
    }

    return overlay;
};

// The token must be the broker token that reads the log's journal.
export const decryptOverlay = async (
    reactorAddress: string,
    brokerToken: string,
    sealed: string
): Promise<any> => {
    const response = await client<{ overlay: any }, { overlay: string }>(
        new URL(DECRYPT_PATH, reactorAddress).toString(),
        { data: { overlay: sealed } },
        brokerToken
    );

    return response.overlay;
};
