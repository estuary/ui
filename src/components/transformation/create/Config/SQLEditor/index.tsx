import { useMemo } from 'react';

import { withBranch } from 'react-semantic-tree';

import MonacoEditor from 'src/components/editor/MonacoEditor';
import { MonacoEditorSkeleton } from 'src/components/editor/MonacoEditor/EditorSkeletons';
import { useEditorStore_queryResponse_isValidating } from 'src/components/editor/Store/hooks';
import EmptySQLEditor from 'src/components/transformation/create/Config/SQLEditor/Empty';
import useSQLEditor from 'src/components/transformation/create/Config/SQLEditor/useSQLEditor';
import { useTransformationCreate_selectedAttribute } from 'src/stores/TransformationCreate/hooks';

interface Props {
    entityName: string;
    disabled?: boolean;
    editorHeight?: number;
    editorLabel?: string;
}

function SQLEditor({ entityName, disabled, editorHeight, editorLabel }: Props) {
    // Draft Editor Store
    const draftSpecValidating = useEditorStore_queryResponse_isValidating();

    // Transformation Config Store
    const selectedAttribute = useTransformationCreate_selectedAttribute();

    const { draftSpec, onChange, defaultValue } = useSQLEditor(entityName);

    const editorSchemaScope = useMemo(
        () =>
            selectedAttribute.includes('lambda')
                ? 'derive.transforms'
                : 'derive.using.sqlite.migrations',
        [selectedAttribute]
    );

    if (draftSpec && selectedAttribute) {
        return (
            <MonacoEditor
                localZustandScope={false}
                height={editorHeight}
                toolbarHeight={29}
                disabled={disabled}
                path={selectedAttribute}
                defaultLanguage="sql"
                defaultValue={defaultValue}
                editorSchemaScope={editorSchemaScope}
                editorLabel={editorLabel ?? selectedAttribute}
                onChange={onChange}
            />
        );
    } else if (draftSpecValidating) {
        return <MonacoEditorSkeleton editorHeight={editorHeight} />;
    } else {
        return <EmptySQLEditor editorHeight={editorHeight} />;
    }
}

export default withBranch('SQL Editor')(SQLEditor);
