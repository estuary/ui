import type { ReactNode } from 'react';

import {
    act,
    fireEvent,
    render,
    screen,
    waitFor,
    within,
} from '@testing-library/react';
import { ErrorBoundary } from 'react-error-boundary';
import { SemanticConfig } from 'react-semantic-tree';
import { beforeEach, describe, expect, test, vi } from 'vitest';

import { Payment } from 'src/components/admin/Billing/Payment';
import { usePayment } from 'src/components/admin/Billing/usePayment';
import ContentProvider from 'src/context/Content';
import { UrqlConfigProvider } from 'src/context/URQL';
import { fireGtmEvent } from 'src/services/gtm';
import {
    austin,
    billing,
    billingGraphql,
    completeContact,
    contactData,
    freeTier,
    handleContactSaves,
    incompleteContact,
    paymentMethod,
    paymentMethodsData,
    setupIntent,
} from 'src/test/billing';
import { HttpResponse, server } from 'src/test/server/test-server';
import { dropFetchSignals } from 'src/test/shared';

const tenant = vi.hoisted(() => ({ selectedTenant: 'acme/' }));
const stripe = vi.hoisted(() => ({
    confirmSetup: vi.fn(),
    update: vi.fn(),
    getValue: vi.fn(),
}));
vi.mock('@posthog/react', () => ({ usePostHog: () => ({ capture: vi.fn() }) }));
vi.mock('src/services/gtm', () => ({ fireGtmEvent: vi.fn() }));
vi.mock('@stripe/stripe-js', () => ({
    loadStripe: () => Promise.resolve(null),
}));
vi.mock('@stripe/react-stripe-js', () => ({
    Elements: ({
        children,
        options,
    }: {
        children: ReactNode;
        options: { clientSecret: string };
    }) => (
        <div data-testid="stripe-form" data-secret={options.clientSecret}>
            {children}
        </div>
    ),
    AddressElement: () => null,
    PaymentElement: () => null,
    useStripe: () => stripe,
    useElements: () => ({
        getElement: () => ({
            update: stripe.update,
            on: vi.fn(),
            getValue: stripe.getValue,
        }),
    }),
}));

const payload = (value = billing()) => ({
    ...value,
    __typename: 'BillingPaymentMethodPayload' as const,
});
const primarySet = (method = paymentMethod) => ({
    setBillingPaymentMethod: payload(billing([method], method.id)),
});
const failure = () =>
    HttpResponse.json<{ errors: { message: string }[] }>({
        errors: [{ message: 'Payment provider unavailable' }],
    });
const change = async () => {
    fireEvent.click(await screen.findByRole('button', { name: 'Change' }));
    return screen.findByRole('list', { name: 'Saved payment methods' });
};
const add = async () => {
    fireEvent.click(
        await screen.findByRole('button', { name: 'Add Payment Method' })
    );
};

function PaymentView({
    autoOpen = false,
    canEdit = true,
}: {
    autoOpen?: boolean;
    canEdit?: boolean;
}) {
    const payment = usePayment({
        tenant: tenant.selectedTenant,
        canEdit,
        plan: { ...freeTier, phase: 'PAID' },
        loading: false,
        consumeAddRequest: autoOpen ? consume : undefined,
    });
    return <Payment {...payment} />;
}
const consume = vi.fn();
const view = (autoOpen = false) => (
    <PaymentView key={tenant.selectedTenant} autoOpen={autoOpen} />
);
const wrapper = ({ children }: { children: ReactNode }) => (
    <SemanticConfig adapter={() => {}}>
        <ContentProvider>
            <UrqlConfigProvider>{children}</UrqlConfigProvider>
        </ContentProvider>
    </SemanticConfig>
);

beforeEach(() => {
    dropFetchSignals();
    tenant.selectedTenant = 'acme/';
    stripe.confirmSetup.mockResolvedValue({
        setupIntent: { payment_method: 'pm_saved' },
    });
    server.use(
        billingGraphql.query('TenantBillingPaymentMethods', () =>
            HttpResponse.json({ data: paymentMethodsData() })
        ),
        billingGraphql.query('TenantBillingContact', () =>
            HttpResponse.json({ data: contactData(completeContact) })
        ),
        billingGraphql.mutation('CreateBillingSetupIntent', () =>
            setupIntent()
        ),
        billingGraphql.mutation('SetBillingPaymentMethod', () =>
            HttpResponse.json({ data: primarySet() })
        )
    );
});

describe('billing payments', () => {
    test.each([
        ['Make Primary', false],
        ['Make Primary', true],
        ['Delete', false],
        ['Delete', true],
    ] as const)(
        'blocks other actions during %s and restores them afterward (fails: %s)',
        async (action, fails) => {
            const otherMethod = {
                ...paymentMethod,
                id: 'pm_other',
                billingDetails: {
                    ...paymentMethod.billingDetails,
                    name: 'Other card',
                },
            };
            let release!: () => void;
            const pending = new Promise<void>((resolve) => {
                release = resolve;
            });
            const updated =
                action === 'Delete'
                    ? billing([otherMethod], otherMethod.id)
                    : billing([paymentMethod, otherMethod], paymentMethod.id);
            let mutations = 0;
            let setups = 0;
            const mutate = async (field: string) => {
                mutations++;
                await pending;
                if (fails) return failure();
                return HttpResponse.json<{
                    data: Record<string, ReturnType<typeof payload>>;
                }>({
                    data: { [field]: payload(updated) },
                });
            };
            server.use(
                billingGraphql.mutation('CreateBillingSetupIntent', () => {
                    setups++;
                    return setupIntent();
                }),
                billingGraphql.query('TenantBillingPaymentMethods', () =>
                    HttpResponse.json({
                        data: paymentMethodsData(
                            billing(
                                [paymentMethod, otherMethod],
                                otherMethod.id
                            )
                        ),
                    })
                ),
                billingGraphql.mutation('SetBillingPaymentMethod', () =>
                    mutate('setBillingPaymentMethod')
                ),
                billingGraphql.mutation('DeleteBillingPaymentMethod', () =>
                    mutate('deleteBillingPaymentMethod')
                )
            );
            render(view(), { wrapper });
            const list = await change();
            const actions = () =>
                within(list).getAllByRole('button', {
                    name: /^(Delete|Make Primary)$/,
                });
            try {
                await screen.findByText('Acme card');
                const row = screen
                    .getAllByRole('listitem')
                    .find((item) => within(item).queryByText('Acme card'))!;
                fireEvent.click(
                    within(row).getByRole('button', { name: action })
                );
                await within(row).findByRole('progressbar');
                await waitFor(() => expect(mutations).toBe(1));
                expect(actions()).toHaveLength(3);
                for (const button of actions()) {
                    expect(button.hasAttribute('disabled')).toBe(true);
                    fireEvent.click(button);
                }
                expect(within(list).getAllByRole('progressbar')).toHaveLength(
                    1
                );
            } finally {
                await act(async () => release());
            }
            if (fails) await screen.findByText('Payment provider unavailable');
            await waitFor(() => {
                expect(within(list).queryByRole('progressbar')).toBeNull();
                expect(
                    actions().every(
                        (button) => !button.hasAttribute('disabled')
                    )
                ).toBe(true);
            });
            expect(mutations).toBe(1);
            expect(setups).toBe(0);
            expect(screen.getByText('Other card')).toBeTruthy();
            expect(screen.queryByText('Acme card') !== null).toBe(
                fails || action === 'Make Primary'
            );
        }
    );

    test('updates the payment summary after making a method primary and deleting it', async () => {
        let paymentReads = 0;
        server.use(
            billingGraphql.query('TenantBillingPaymentMethods', () => {
                paymentReads++;
                return HttpResponse.json({ data: paymentMethodsData() });
            }),
            billingGraphql.mutation('DeleteBillingPaymentMethod', () =>
                HttpResponse.json({
                    data: { deleteBillingPaymentMethod: payload(billing([])) },
                })
            )
        );
        render(view(), { wrapper });
        await screen.findByText('No primary payment method');
        await change();
        expect(screen.getByText('•••• 0042')).toBeTruthy();
        fireEvent.click(screen.getByRole('button', { name: 'Make Primary' }));
        await waitFor(() =>
            expect(
                screen.queryByRole('button', { name: 'Make Primary' })
            ).toBeNull()
        );
        fireEvent.click(screen.getByRole('button', { name: 'Done' }));
        expect(screen.getByText('•••• 0042')).toBeTruthy();
        await change();
        fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
        await screen.findByText('No payment methods available.');
        fireEvent.click(screen.getByRole('button', { name: 'Done' }));
        await screen.findByText('None yet');
        expect(paymentReads).toBe(1);
    });

    test('shows the explicit primary even when it is outside the saved list', async () => {
        const other = {
            ...paymentMethod,
            id: 'pm_other',
            card: { ...paymentMethod.card, last4: '1234' },
        };
        server.use(
            billingGraphql.query('TenantBillingPaymentMethods', () =>
                HttpResponse.json({
                    data: paymentMethodsData({
                        ...billing([other]),
                        primaryPaymentMethod: paymentMethod,
                    }),
                })
            )
        );
        render(<PaymentView canEdit={false} />, { wrapper });
        await screen.findByText('•••• 0042');
        expect(screen.queryByText('•••• 1234')).toBeNull();
        fireEvent.click(screen.getByRole('button', { name: 'View' }));
        const list = within(
            screen.getByRole('list', { name: 'Saved payment methods' })
        );
        expect(list.getByText('•••• 1234')).toBeTruthy();
        expect(list.queryByRole('button')).toBeNull();
    });

    test('shows mutation and setup failures', async () => {
        server.use(
            billingGraphql.mutation('CreateBillingSetupIntent', () =>
                failure()
            ),
            billingGraphql.mutation('SetBillingPaymentMethod', () => failure()),
            billingGraphql.mutation('DeleteBillingPaymentMethod', () =>
                failure()
            )
        );
        render(view(), { wrapper });
        await change();
        fireEvent.click(screen.getByRole('button', { name: 'Make Primary' }));
        await screen.findByText('Payment provider unavailable');
        expect(
            screen.getByRole('button', { name: 'Make Primary' })
        ).toBeTruthy();
        fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
        await screen.findByText('Payment provider unavailable');
        await add();
        await screen.findByText(/Unable to start payment setup/);
        server.use(
            billingGraphql.mutation('CreateBillingSetupIntent', () =>
                setupIntent('retry')
            )
        );
        fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
        expect(
            (await screen.findByTestId('stripe-form')).getAttribute(
                'data-secret'
            )
        ).toBe('retry');
    });

    test('starts one fresh setup for each Add and ignores late responses from a closed form', async () => {
        let release!: () => void;
        const pending = new Promise<void>((resolve) => {
            release = resolve;
        });
        let setups = 0;
        server.use(
            billingGraphql.mutation('CreateBillingSetupIntent', async () => {
                const attempt = ++setups;
                if (attempt === 1) await pending;
                return setupIntent(`secret_${attempt}`);
            })
        );
        render(view(true), { wrapper });
        await screen.findByRole('dialog');
        await waitFor(() => expect(setups).toBe(1));
        expect(consume).toHaveBeenCalledTimes(1);
        expect(screen.queryByTestId('stripe-form')).toBeNull();
        try {
            fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
            await change();
            await add();
            expect(
                (await screen.findByTestId('stripe-form')).getAttribute(
                    'data-secret'
                )
            ).toBe('secret_2');
        } finally {
            await act(async () => release());
        }
        expect(
            screen.getByTestId('stripe-form').getAttribute('data-secret')
        ).toBe('secret_2');
        fireEvent.click(screen.getByRole('button', { name: 'Submit' }));
        await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
        expect(setups).toBe(2);
        const returnUrl = new URL(
            stripe.confirmSetup.mock.calls[0][0].confirmParams.return_url
        );
        expect(returnUrl.pathname).toBe('/admin/billing');
        expect(returnUrl.searchParams.get('prefix')).toBe('acme/');
        expect(fireGtmEvent).toHaveBeenCalledWith('Payment_Entered', {
            tenant: 'acme/',
        });
        await add();
        expect(
            (await screen.findByTestId('stripe-form')).getAttribute(
                'data-secret'
            )
        ).toBe('secret_3');
    });

    test('closes the form and refreshes saved methods when a new method fails to become primary', async () => {
        const savedMethod = {
            ...paymentMethod,
            id: 'pm_saved',
            billingDetails: {
                ...paymentMethod.billingDetails,
                name: 'Saved card',
            },
        };
        let saved = false;
        server.use(
            billingGraphql.query('TenantBillingPaymentMethods', () =>
                HttpResponse.json({
                    data: paymentMethodsData(
                        billing(saved ? [savedMethod] : [paymentMethod])
                    ),
                })
            ),
            billingGraphql.mutation('SetBillingPaymentMethod', () => {
                saved = true;
                return failure();
            })
        );
        render(view(), { wrapper });
        await change();
        await add();
        await screen.findByTestId('stripe-form');
        fireEvent.click(screen.getByRole('button', { name: 'Submit' }));
        await screen.findByText('Payment provider unavailable');
        await screen.findByText('Saved card');
        await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    });

    test('shows a failed read again after switching tenants and back', async () => {
        let failedReads = 0;
        server.use(
            billingGraphql.query(
                'TenantBillingPaymentMethods',
                ({ variables }) => {
                    if (variables.tenant !== 'acme/') {
                        return HttpResponse.json({
                            data: paymentMethodsData(),
                        });
                    }
                    failedReads++;
                    // `billing` is non-null, so its error nulls the tenant.
                    return HttpResponse.json({
                        data: { tenant: null },
                        errors: [
                            {
                                message: 'Payment provider unavailable',
                                path: ['tenant', 'billing'],
                            },
                        ],
                    });
                }
            )
        );
        const paymentMethods = () => (
            <ErrorBoundary
                key={tenant.selectedTenant}
                fallbackRender={({ error }) => <div>{error.message}</div>}
            >
                {view()}
            </ErrorBoundary>
        );
        const { rerender } = render(paymentMethods(), { wrapper });
        await screen.findByText(/Payment provider unavailable/);

        tenant.selectedTenant = 'other/';
        rerender(paymentMethods());
        await screen.findByText('No primary payment method');
        tenant.selectedTenant = 'acme/';
        rerender(paymentMethods());

        await screen.findByText(/Payment provider unavailable/);
        expect(failedReads).toBe(2);
    });
});

describe('billing contact', () => {
    // The payment method is billed to the address entered in Stripe's form.
    const billedToAustin = {
        name: 'Acme Texas',
        email: 'billing@acme.co',
        address: { ...austin.value.address, line2: '' },
    };
    const billingDetails = () =>
        stripe.confirmSetup.mock.calls[0][0].confirmParams.payment_method_data
            .billing_details;

    beforeEach(() => {
        stripe.getValue.mockResolvedValue(austin);
    });

    test('is finished before adding a payment method and bills it', async () => {
        server.use(
            billingGraphql.query('TenantBillingContact', () =>
                HttpResponse.json({ data: contactData(incompleteContact) })
            )
        );
        handleContactSaves();
        render(view(), { wrapper });
        await change();
        await add();

        const contactDialog = await screen.findByRole('dialog');
        expect(within(contactDialog).getByText('Billing contact')).toBeTruthy();
        fireEvent.click(
            within(contactDialog).getByRole('button', {
                name: 'Save and continue',
            })
        );

        await screen.findByText('Add a payment method');
        fireEvent.click(screen.getByRole('button', { name: 'Submit' }));
        await waitFor(() =>
            expect(stripe.confirmSetup).toHaveBeenCalledTimes(1)
        );
        expect(billingDetails()).toEqual(billedToAustin);
        // Only the contact dialog read the address form. The payment form
        // billed the saved contact.
        expect(stripe.getValue).toHaveBeenCalledTimes(1);
    });

    test('can be replaced by a different address for one payment method', async () => {
        render(view(), { wrapper });
        await change();
        await add();

        const dialog = await screen.findByRole('dialog');
        fireEvent.click(
            within(dialog).getByRole('checkbox', {
                name: 'Use a different billing address',
            })
        );
        fireEvent.click(within(dialog).getByRole('button', { name: 'Submit' }));

        await waitFor(() =>
            expect(stripe.confirmSetup).toHaveBeenCalledTimes(1)
        );
        expect(billingDetails()).toEqual(billedToAustin);
    });

    test('is asked for first by the add-payment route', async () => {
        server.use(
            billingGraphql.query('TenantBillingContact', () =>
                HttpResponse.json({ data: contactData(incompleteContact) })
            )
        );
        render(view(true), { wrapper });

        const dialog = await screen.findByRole('dialog');
        expect(
            within(dialog).getByRole('button', { name: 'Save and continue' })
        ).toBeTruthy();
    });
});
