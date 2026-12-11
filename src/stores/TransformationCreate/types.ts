type DerivationLanguage = 'sql' | 'typescript';

export interface TransformCreateState {
    // What language the transform will be written in
    language: DerivationLanguage;
    setLanguage: (val: TransformCreateState['language']) => void;

    // Derivation Name
    name: string;
    setName: (val: TransformCreateState['name']) => void;

    catalogName: string;
    setCatalogName: (val: TransformCreateState['catalogName']) => void;

    resetState: () => void;
}
