import type { BaseComponentProps, EntityWorkflow as Workflow } from 'src/types';

import { createContext, useContext, useMemo } from 'react';

import { Branch } from 'react-semantic-tree';

interface Props extends BaseComponentProps {
    value: Workflow;
}

const WorkflowContext = createContext<Workflow | null>(null);

const WorkflowContextProvider = ({ children, value }: Props) => {
    return (
        <WorkflowContext.Provider value={value}>
            <Branch
                label={
                    {
                        capture_create: 'Create Capture',
                        capture_edit: 'Edit Capture',
                        collection_create: 'Create Transformation',
                        materialization_create: 'Create Materialization',
                        materialization_edit: 'Edit Materialization',
                        test_json_forms: 'Test Forms',
                    }[value]
                }
                metadata={{ workflow: value }}
            >
                {children}
            </Branch>
        </WorkflowContext.Provider>
    );
};

const useEntityWorkflow = () => {
    return useContext(WorkflowContext);
};

const useEntityWorkflow_Editing = () => {
    const workflow = useContext(WorkflowContext);
    return useMemo(
        () =>
            workflow === 'capture_edit' || workflow === 'materialization_edit',
        [workflow]
    );
};

export {
    WorkflowContextProvider,
    useEntityWorkflow,
    useEntityWorkflow_Editing,
};
