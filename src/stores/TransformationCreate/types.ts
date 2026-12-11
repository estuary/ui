import type { Transform_Shuffle } from 'src/types';

type DerivationLanguage = 'sql' | 'typescript';

export interface TransformConfig {
    filename: string;
    name: string;
    lambda: string;
    sqlTemplate: string;
    collection: string;
    shuffle: Transform_Shuffle;
}

interface TransformConfigDictionary {
    [transformationId: string]: TransformConfig;
}

interface MigrationDictionary {
    [migrationId: string]: string;
}

export interface TransformCreateState {
    // What language the transform will be written in
    language: DerivationLanguage;
    setLanguage: (val: TransformCreateState['language']) => void;

    // Derivation Name
    name: string;
    setName: (val: TransformCreateState['name']) => void;

    catalogName: string;
    setCatalogName: (val: TransformCreateState['catalogName']) => void;

    // Transformation Config
    sourceCollections: string[];
    transformConfigs: TransformConfigDictionary;

    // Migration Config
    migrations: MigrationDictionary;

    resetState: () => void;
}
