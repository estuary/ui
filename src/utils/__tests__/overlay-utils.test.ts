import type { OpsLogFlowDocument } from 'src/types';

import vectors from 'src/utils/__tests__/fixtures/overlay-merge.json?raw';
import { mergeOverlay, splitSealedOverlay } from 'src/utils/overlay-utils';

interface Vector {
    name: string;
    base: any;
    overlay: any;
    merged: any;
}

describe('mergeOverlay', () => {
    // Copied from crates/overlay/testdata/merge.json of estuary/flow, which
    // every implementation of the merge is tested against.
    test.each<Vector>(JSON.parse(vectors))(
        '$name',
        ({ base, overlay, merged }) => {
            // Compare as JSON, because toEqual ignores a `__proto__` property.
            const sorted = (value: any) =>
                JSON.stringify(value, (_key, val) =>
                    val && typeof val === 'object' && !Array.isArray(val)
                        ? Object.fromEntries(Object.entries(val).sort())
                        : val
                );

            expect(sorted(mergeOverlay(base, overlay))).toBe(sorted(merged));
        }
    );
});

test('the sealed overlay of a log is split from it', () => {
    const log: OpsLogFlowDocument = {
        _meta: { uuid: 'uuid' },
        ts: '',
        level: 'error',
        message: 'document failed schema validation',
        fields: { error: 'invalid', encryptedOverlay: 'sealed' } as any,
    };

    const plain = { ...log, fields: { error: 'invalid' } };

    expect(splitSealedOverlay(log)).toEqual({ log: plain, sealed: 'sealed' });
    expect(splitSealedOverlay(plain as any).sealed).toBeUndefined();
});
