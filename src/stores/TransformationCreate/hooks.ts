import type { TransformCreateState } from 'src/stores/TransformationCreate/types';

import { useZustandStore } from 'src/context/Zustand/provider';
import { TransformCreateStoreNames } from 'src/stores/names';

export const useTransformationCreate_language = () => {
    return useZustandStore<
        TransformCreateState,
        TransformCreateState['language']
    >(TransformCreateStoreNames.TRANSFORM_CREATE, (state) => state.language);
};

export const useTransformationCreate_setLanguage = () => {
    return useZustandStore<
        TransformCreateState,
        TransformCreateState['setLanguage']
    >(TransformCreateStoreNames.TRANSFORM_CREATE, (state) => state.setLanguage);
};

export const useTransformationCreate_name = () => {
    return useZustandStore<TransformCreateState, TransformCreateState['name']>(
        TransformCreateStoreNames.TRANSFORM_CREATE,
        (state) => state.name
    );
};

export const useTransformationCreate_setName = () => {
    return useZustandStore<
        TransformCreateState,
        TransformCreateState['setName']
    >(TransformCreateStoreNames.TRANSFORM_CREATE, (state) => state.setName);
};

export const useTransformationCreate_sourceCollections = () => {
    return useZustandStore<
        TransformCreateState,
        TransformCreateState['sourceCollections']
    >(
        TransformCreateStoreNames.TRANSFORM_CREATE,
        (state) => state.sourceCollections
    );
};

export const useTransformationCreate_transformConfigs = () => {
    return useZustandStore<
        TransformCreateState,
        TransformCreateState['transformConfigs']
    >(
        TransformCreateStoreNames.TRANSFORM_CREATE,
        (state) => state.transformConfigs
    );
};

export const useTransformationCreate_migrations = () => {
    return useZustandStore<
        TransformCreateState,
        TransformCreateState['migrations']
    >(TransformCreateStoreNames.TRANSFORM_CREATE, (state) => state.migrations);
};

export const useTransformationCreate_catalogName = () => {
    return useZustandStore<
        TransformCreateState,
        TransformCreateState['catalogName']
    >(TransformCreateStoreNames.TRANSFORM_CREATE, (state) => state.catalogName);
};

export const useTransformationCreate_setCatalogName = () => {
    return useZustandStore<
        TransformCreateState,
        TransformCreateState['setCatalogName']
    >(
        TransformCreateStoreNames.TRANSFORM_CREATE,
        (state) => state.setCatalogName
    );
};

export const useTransformationCreate_resetState = () => {
    return useZustandStore<
        TransformCreateState,
        TransformCreateState['resetState']
    >(TransformCreateStoreNames.TRANSFORM_CREATE, (state) => state.resetState);
};
