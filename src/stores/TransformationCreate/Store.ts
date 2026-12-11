import type { TransformCreateStoreNames } from 'src/stores/names';
import type { TransformCreateState } from 'src/stores/TransformationCreate/types';
import type { NamedSet } from 'zustand/middleware';

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

import produce from 'immer';

import { devtoolsOptions } from 'src/utils/store-utils';

const getInitialStateData = (): Pick<
    TransformCreateState,
    | 'catalogName'
    | 'language'
    | 'migrations'
    | 'name'
    | 'sourceCollections'
    | 'transformConfigs'
> => ({
    catalogName: '',
    language: 'sql',
    migrations: {},
    name: '',
    sourceCollections: [],
    transformConfigs: {},
});

const getInitialState = (
    set: NamedSet<TransformCreateState>
): TransformCreateState => ({
    ...getInitialStateData(),

    setLanguage: (val) => {
        set(
            produce((state: TransformCreateState) => {
                state.language = val;
            }),
            false,
            'Transform Create Language Set'
        );
    },

    setName: (value) => {
        set(
            produce((state: TransformCreateState) => {
                state.name = value;
            }),
            false,
            'Transform Create Derivation Name Set'
        );
    },

    setCatalogName: (value) => {
        set(
            produce((state: TransformCreateState) => {
                state.catalogName = value;
            }),
            false,
            'Transform Create Catalog Name Set'
        );
    },

    resetState: () => {
        set(getInitialStateData(), false, 'Transform Create State Reset');
    },
});

export const createTransformationCreateStore = (
    key: TransformCreateStoreNames
) => {
    return create<TransformCreateState>()(
        devtools((set) => getInitialState(set), devtoolsOptions(key))
    );
};
