import { useRef, useState } from 'react';

import {
    Button,
    Checkbox,
    FormControl,
    FormControlLabel,
    FormHelperText,
    FormLabel,
    MenuItem,
    Select,
    Stack,
    TextField,
    Toolbar,
    Typography,
} from '@mui/material';

import { usePostHog } from '@posthog/react';
import { Controller, useForm } from 'react-hook-form';
import { useLeaf } from 'react-semantic-tree';
import { useQuery } from 'urql';

import { LEGAL_TERMS } from 'src/api/gql/legalTerms';
import { usePublicDataPlanes } from 'src/api/gql/publicDataPlanes';
import { useTenantCreate } from 'src/api/gql/tenant';
import { unauthenticatedRoutes } from 'src/app/routes';
import Logo from 'src/components/navigation/Logo';
import { OnboardingSurvey } from 'src/components/onboarding/Survey';
import { validateTenantName } from 'src/components/onboarding/tenantName';
import AlertBox from 'src/components/shared/AlertBox';
import ExternalLink from 'src/components/shared/ExternalLink';
import { useUserInfoSummaryStore } from 'src/context/UserInfoSummary/useUserInfoSummaryStore';
import { fireGtmEvent } from 'src/services/gtm';
import { logRocketEvent } from 'src/services/shared';
import { supabaseClient } from 'src/services/supabaseClient';
import { CustomEvents } from 'src/services/types';
import { getUrls } from 'src/utils/env-utils';

const urls = getUrls();
const NAME_TAKEN_MESSAGE = 'is already in use';
// A taken name often means the user meant to join an existing organization,
// which takes an invite link from its admin, not a new organization.
const NAME_TAKEN_HINT =
    "If you're trying to join an organization that already exists, don't create a new one. Ask an admin of that organization to create an invite link under Admin > Account Access and share it with you.";
const EVENT_NAME = 'Tenant:Create';

export const TenantCreate = () => {
    const { ref: acceptTermsRef } = useLeaf('Accept Terms');
    const { ref: cancelRef } = useLeaf('Cancel');
    const { ref: continueRef } = useLeaf('Continue');
    const rawTenantName = useRef('');
    const refreshUserInfo = useUserInfoSummaryStore((state) => state.mutate);
    const postHog = usePostHog();
    const [creation, createTenant] = useTenantCreate();
    const {
        data: dataPlanes,
        loading: dataPlanesLoading,
        error: dataPlanesError,
    } = usePublicDataPlanes();
    const [
        { data: termsData, fetching: termsFetching, error: termsError },
        refetchTerms,
    ] = useQuery({
        query: LEGAL_TERMS,
        variables: { type: 'MSA' },
        requestPolicy: 'network-only',
    });
    const termsId = termsData?.legalTerms?.id;
    const termsReady = Boolean(termsId && !termsFetching && !termsError);
    const methods = useForm({
        defaultValues: {
            name: '',
            dataPlane: '',
            origin: '',
            acceptedDocuments: '',
        },
        mode: 'onChange',
        reValidateMode: 'onChange',
    });
    const {
        control,
        getValues,
        handleSubmit,
        watch,
        formState: { isSubmitting, isValid },
    } = methods;

    const [serverError, setServerError] = useState<string | null>(null);
    const saving = isSubmitting || creation.data?.tenantCreate === true;

    const acceptedTermsId = watch('acceptedDocuments');
    const selectedDataPlane = watch('dataPlane');
    const dataPlaneReady =
        !dataPlanesLoading &&
        !dataPlanesError &&
        dataPlanes.some((plane) => plane.name === selectedDataPlane);

    const submit = handleSubmit(
        async ({
            name: requestedTenant,
            dataPlane,
            origin,
            acceptedDocuments,
        }) => {
            setServerError(null);

            if (!dataPlaneReady) {
                setServerError('Please select an available data plane.');
                return;
            }

            if (!termsReady || acceptedDocuments !== termsId) {
                setServerError(
                    'Please read and accept the current terms before continuing.'
                );
                return;
            }

            const { data, error } = await createTenant({
                name: requestedTenant,
                dataPlane,
                submittingUserAgreesToTermsId: acceptedDocuments,
                survey: { origin, details: '' },
            });

            if (error || !data?.tenantCreate) {
                const message =
                    error?.message ?? 'Unable to create organization';
                const tenantTaken = message.includes(NAME_TAKEN_MESSAGE);

                fireGtmEvent('RegisterFailed', {
                    tenantAlreadyTaken: tenantTaken,
                    tenant: requestedTenant,
                    ignore_referrer: true,
                });
                postHog.capture(EVENT_NAME, {
                    status: 'failure',
                    tenantAlreadyTaken: tenantTaken,
                    tenant: requestedTenant,
                });
                setServerError(message);
                refetchTerms({ requestPolicy: 'network-only' });
                return;
            }

            fireGtmEvent('Register', {
                tenant: requestedTenant,
                ignore_referrer: true,
            });
            postHog.capture(EVENT_NAME, {
                status: 'success',
                tenant: requestedTenant,
            });
            await refreshUserInfo?.();
        },
        (validationErrors) => {
            setServerError(null);
            logRocketEvent(CustomEvents.ONBOARDING, {
                nameMissing: !getValues('name'),
                surveyMissing: Boolean(validationErrors.origin),
            });
        }
    );

    return (
        <>
            <Stack
                spacing={3}
                sx={{
                    mt: 1,
                    mb: 2,
                    display: 'flex',
                    alignItems: 'left',
                }}
            >
                <Stack spacing={2} sx={{ alignItems: 'center' }}>
                    <Logo width={25} />
                    <Typography
                        component="h1"
                        align="center"
                        style={{ fontSize: 28, fontWeight: 300 }}
                        variant="h5"
                    >
                        Get started with Estuary
                    </Typography>
                </Stack>
            </Stack>

            <form
                noValidate
                onSubmit={(event) => {
                    if (saving) {
                        event.preventDefault();
                        return;
                    }
                    void submit(event);
                }}
            >
                <Stack
                    spacing={4}
                    sx={{
                        width: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'left',
                        justifyContent: 'center',
                        mt: 5,
                    }}
                >
                    {serverError ? (
                        <AlertBox severity="error" short>
                            {serverError}
                            {serverError.includes(NAME_TAKEN_MESSAGE) ? (
                                <Typography variant="inherit" sx={{ mt: 1 }}>
                                    {NAME_TAKEN_HINT}
                                </Typography>
                            ) : null}
                        </AlertBox>
                    ) : null}

                    <Controller
                        name="name"
                        control={control}
                        rules={{
                            required: true,
                            validate: () =>
                                validateTenantName(rawTenantName.current),
                        }}
                        render={({
                            field: { ref, ...field },
                            fieldState: { error },
                        }) => (
                            <FormControl>
                                <FormLabel
                                    htmlFor="organization-name"
                                    required
                                    sx={{ mb: 1, fontSize: 20 }}
                                >
                                    Organization Name
                                </FormLabel>
                                <TextField
                                    {...field}
                                    id="organization-name"
                                    inputRef={ref}
                                    placeholder="acmeCo"
                                    autoComplete="organization"
                                    autoFocus
                                    required
                                    disabled={saving}
                                    size="small"
                                    onChange={(event) => {
                                        // Check before normalization discards non-ASCII look-alikes.
                                        rawTenantName.current =
                                            event.target.value;
                                        const value = event.target.value
                                            .normalize('NFD')
                                            .replace(/\s/g, '_')
                                            .replace(/[^a-zA-Z0-9._-]/g, '');
                                        field.onChange(value);
                                    }}
                                    error={Boolean(error?.message)}
                                    variant="outlined"
                                    helperText={
                                        error?.message ??
                                        (field.value
                                            .toLowerCase()
                                            .includes('test')
                                            ? 'Organization names are permanent. Consider a name without the word "test".'
                                            : undefined)
                                    }
                                    slotProps={{
                                        formHelperText: {
                                            'sx': {
                                                color: error?.message
                                                    ? 'error.main'
                                                    : 'warning.main',
                                            },
                                            'aria-live': 'polite',
                                        },
                                    }}
                                    sx={{
                                        '& .MuiOutlinedInput-root': {
                                            'bgcolor': 'background.default',
                                            'borderRadius': 3,
                                            '& fieldset': { border: 'none' },
                                        },
                                    }}
                                />
                            </FormControl>
                        )}
                    />

                    <Controller
                        name="dataPlane"
                        control={control}
                        rules={{ required: true }}
                        render={({ field: { ref, ...field } }) => (
                            <FormControl required fullWidth>
                                <FormLabel
                                    id="data-plane-label"
                                    sx={{ mb: 1, fontSize: 20 }}
                                >
                                    Data plane
                                </FormLabel>
                                <Select
                                    {...field}
                                    inputRef={ref}
                                    labelId="data-plane-label"
                                    id="data-plane"
                                    value={
                                        dataPlanes.some(
                                            (plane) =>
                                                plane.name === field.value
                                        )
                                            ? field.value
                                            : ''
                                    }
                                    disabled={
                                        saving ||
                                        dataPlanesLoading ||
                                        Boolean(dataPlanesError) ||
                                        !dataPlanes.length
                                    }
                                    displayEmpty
                                    size="small"
                                    variant="outlined"
                                    sx={{
                                        'bgcolor': 'background.default',
                                        'borderRadius': 3,
                                        '& fieldset': { border: 'none' },
                                        '&.Mui-focused fieldset': {
                                            border: '2px solid',
                                            borderColor: 'primary.main',
                                        },
                                    }}
                                >
                                    <MenuItem value="" disabled>
                                        {dataPlanesLoading
                                            ? 'Loading data planes…'
                                            : 'Select a data plane'}
                                    </MenuItem>
                                    {dataPlanes.map((plane) => (
                                        <MenuItem
                                            key={plane.name}
                                            value={plane.name}
                                        >
                                            {plane.cloudProvider} —{' '}
                                            {plane.region}
                                        </MenuItem>
                                    ))}
                                </Select>
                                <FormHelperText>
                                    Choose where your organization’s data
                                    processing runs.
                                </FormHelperText>
                            </FormControl>
                        )}
                    />

                    {dataPlanesError ? (
                        <AlertBox severity="error" short>
                            Unable to load data planes. Please reload the page
                            to try again.
                        </AlertBox>
                    ) : !dataPlanesLoading && !dataPlanes.length ? (
                        <AlertBox severity="error" short>
                            No data planes are currently available. Please try
                            again later.
                        </AlertBox>
                    ) : null}

                    <Controller
                        name="origin"
                        control={control}
                        rules={{ required: true }}
                        render={({ field }) => (
                            <OnboardingSurvey
                                disabled={saving}
                                value={field.value}
                                onChange={field.onChange}
                            />
                        )}
                    />

                    {termsError || (!termsFetching && !termsId) ? (
                        <AlertBox severity="error" short>
                            Unable to load the current terms. Please reload the
                            page to try again.
                        </AlertBox>
                    ) : null}

                    <Controller
                        name="acceptedDocuments"
                        control={control}
                        rules={{ required: true }}
                        render={({ field }) => (
                            <FormControlLabel
                                control={
                                    <Checkbox
                                        ref={acceptTermsRef}
                                        name={field.name}
                                        inputRef={field.ref}
                                        checked={Boolean(
                                            termsReady &&
                                                field.value === termsId
                                        )}
                                        onChange={(_event, checked) =>
                                            field.onChange(
                                                checked ? (termsId ?? '') : ''
                                            )
                                        }
                                        disabled={saving || !termsReady}
                                        required
                                    />
                                }
                                label={
                                    <>
                                        I have read and accept the
                                        <br />
                                        <ExternalLink
                                            link={urls.privacyPolicy}
                                            label="Privacy Policy"
                                        />
                                        {' and '}
                                        <ExternalLink
                                            link={
                                                unauthenticatedRoutes.terms.path
                                            }
                                            label="Terms of Service"
                                        />
                                    </>
                                }
                            />
                        )}
                    />

                    <Toolbar
                        disableGutters
                        sx={{ justifyContent: 'space-between', width: '100%' }}
                    >
                        <Button
                            ref={cancelRef}
                            disabled={saving}
                            variant="outlined"
                            onClick={async () => {
                                await supabaseClient.auth.signOut();
                            }}
                        >
                            Cancel
                        </Button>
                        <Button
                            ref={continueRef}
                            type="submit"
                            variant="contained"
                            loading={saving}
                            disabled={
                                saving ||
                                !isValid ||
                                !dataPlaneReady ||
                                !termsReady ||
                                acceptedTermsId !== termsId
                            }
                        >
                            Continue
                        </Button>
                    </Toolbar>
                </Stack>
            </form>
        </>
    );
};
