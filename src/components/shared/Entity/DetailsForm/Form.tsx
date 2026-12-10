import type { Props } from 'src/components/shared/Entity/DetailsForm/types';

import { Box, Stack, Typography } from '@mui/material';

import { JsonForms } from '@jsonforms/react';

import { useLeaf } from 'react-semantic-tree';

import { useEditorStore_isSaving } from 'src/components/editor/Store/hooks';
import AlertBox from 'src/components/shared/AlertBox';
import useFormFields from 'src/components/shared/Entity/DetailsForm/useFormFields';
import { jsonFormsPadding } from 'src/context/Theme';
import { useEntityWorkflow_Editing } from 'src/context/Workflow';
import { CONNECTOR_IMAGE_SCOPE } from 'src/forms/renderers/Connectors';
import { jsonFormsDefaults } from 'src/services/jsonforms/defaults';
import { showValidation } from 'src/services/jsonforms/shared';
import { useDetailsFormStore } from 'src/stores/DetailsForm/Store';
import {
    useFormStateStore_displayValidation,
    useFormStateStore_isActive,
} from 'src/stores/FormState/hooks';

export const CONFIG_EDITOR_ID = 'endpointConfigEditor';

const formCopy = {
    capture: {
        create: {
            instructions:
                'Provide a unique name and specify a source system for your capture. Fill in the required details and click "Next" to test the connection.',
            missingConnectors:
                'No connectors are installed. You must install a source connector to create a capture.',
        },
        edit: {
            instructions: 'The name and destination of your existing capture.',
            missingConnectors:
                'No connectors are installed. You must install a source connector to edit a capture.',
        },
    },
    materialization: {
        create: {
            instructions:
                'Provide a unique name and specify a destination system for your materialization. Fill in the required details and click "Next".',
            missingConnectors:
                'No connectors installed. A materialization connector must be installed before a materialization can be created.',
        },
        edit: {
            instructions:
                'The name and destination of your existing materialization.',
            missingConnectors:
                'No connectors installed. A materialization connector must be installed before a materialization can be edited.',
        },
    },
};

function DetailsFormForm({ entityType, readOnly }: Props) {
    const { ref } = useLeaf('Configure Task Details');
    const isEdit = useEntityWorkflow_Editing();
    const { instructions, missingConnectors } =
        formCopy[entityType][isEdit ? 'edit' : 'create'];

    // Details Form Store
    const formData = useDetailsFormStore((state) => state.details.data);

    // Draft Editor Store
    const isSaving = useEditorStore_isSaving();

    // Form State Store
    const displayValidation = useFormStateStore_displayValidation();

    const isActive = useFormStateStore_isActive();

    // TODO: Create a new component to render the form.
    const { schema, uiSchema, updateDetails } = useFormFields(entityType);

    return (
        <>
            {readOnly ? (
                <Box sx={{ mb: 2 }}>
                    <AlertBox
                        sx={{
                            maxWidth: 'fit-content',
                        }}
                        short
                        severity="info"
                    >
                        The details form cannot be edited at this time.
                    </AlertBox>
                </Box>
            ) : null}

            <Typography sx={{ mb: 2 }}>{instructions}</Typography>

            <Stack direction="row" spacing={2}>
                {schema.properties[CONNECTOR_IMAGE_SCOPE].oneOf.length > 0 ? (
                    <Box ref={ref} sx={{ ...jsonFormsPadding, flexGrow: 1 }}>
                        <JsonForms
                            {...jsonFormsDefaults}
                            schema={schema}
                            uischema={uiSchema}
                            data={formData}
                            readonly={readOnly ?? (isSaving || isActive)}
                            validationMode={showValidation(displayValidation)}
                            onChange={updateDetails}
                        />
                    </Box>
                ) : (
                    <AlertBox severity="warning" short>
                        {missingConnectors}
                    </AlertBox>
                )}
            </Stack>
        </>
    );
}

export default DetailsFormForm;
