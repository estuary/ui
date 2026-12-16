import type { ReactNode } from 'react';
import type { BillingPlan, Invoice } from 'src/api/gql/billing';
import type {
    AlertType,
    CapabilityBundle,
    TenantBillingInvoicesQuery,
    TenantBillingInvoicesQueryVariables,
} from 'src/gql-types/graphql';
import type { Schema } from 'src/types';

import {
    act,
    fireEvent,
    render,
    screen,
    waitFor,
    within,
} from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import { MemoryRouter } from 'react-router-dom';
import { SemanticConfig } from 'react-semantic-tree';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';

import AdminBilling from 'src/components/admin/Billing';
import { SpendAlert } from 'src/components/admin/Billing/SpendAlert';
import { UrqlConfigProvider } from 'src/context/URQL';
import { useSpendAlert } from 'src/hooks/billing/useSpendAlert';
import { useTenantStore } from 'src/stores/Tenant';
import { handleAlertConfig, unavailable } from 'src/test/alerts';
import {
    billingGraphql,
    completeContact,
    contactData,
    freeTier,
    paymentMethodsData,
} from 'src/test/billing';
import { HttpResponse, server } from 'src/test/server/test-server';
import { dropFetchSignals } from 'src/test/shared';

vi.mock('src/components/graphs/UsageByMonthGraph', () => ({
    default: () => null,
}));
vi.mock('@stripe/stripe-js', () => ({
    loadStripe: () => Promise.resolve(null),
}));

const wrapper = ({ children }: { children: ReactNode }) => (
    <SemanticConfig adapter={() => {}}>
        <IntlProvider locale="en">
            <MemoryRouter>
                <UrqlConfigProvider>{children}</UrqlConfigProvider>
            </MemoryRouter>
        </IntlProvider>
    </SemanticConfig>
);

// A $500.25 recurring fee is part of the $682.40 charged so far.
const preview = (subtotal = 68240): Invoice => ({
    __typename: 'Invoice',
    dateStart: '2026-11-01',
    dateEnd: '2026-11-30',
    invoiceType: 'PREVIEW',
    subtotal,
    lineItems: [],
    extra: { recurring_fee: 50025 },
});

const alertAt = (usdCents: number, enabled = true) => ({
    billingThresholdExceeded: { enabled, condition: { usdCents } },
});

// Other settings in the same row, which every write must keep.
const shardFailed = { enabled: true, condition: { failures: 5, per: '4h' } };

interface Subscription {
    alertTypes: AlertType[];
    catalogPrefix: string;
    email: string | null;
}
const subscription: Subscription = {
    alertTypes: ['shard_failed', 'billing_threshold_exceeded'],
    catalogPrefix: 'acme/',
    email: 'ops@acme.co',
};

const reads = { previews: 0, subscriptions: 0 };

const serve = ({
    config,
    subscriptions = [subscription],
    invoice = preview(),
}: {
    config?: Schema;
    subscriptions?: Subscription[];
    // Null fails the read, which nulls the tenant.
    invoice?: Invoice | null;
} = {}) => {
    server.use(
        billingGraphql.query('AlertSubscriptions', () => {
            reads.subscriptions++;
            return HttpResponse.json({
                data: {
                    alertSubscriptions: subscriptions.map((value) => ({
                        __typename: 'AlertSubscription',
                        ...value,
                    })),
                },
            });
        }),
        billingGraphql.query<
            TenantBillingInvoicesQuery,
            TenantBillingInvoicesQueryVariables
        >('TenantBillingInvoices', ({ variables }) => {
            const isPreview = Boolean(variables.filter?.invoiceType);
            if (isPreview) {
                reads.previews++;
            }
            if (isPreview && !invoice) {
                return HttpResponse.json({
                    data: { tenant: null },
                    errors: [{ message: 'Usage unavailable' }],
                });
            }

            return HttpResponse.json({
                data: {
                    tenant: {
                        __typename: 'Tenant',
                        billing: {
                            __typename: 'TenantBilling',
                            invoices: {
                                __typename: 'InvoiceConnection',
                                edges:
                                    isPreview && invoice
                                        ? [
                                              {
                                                  __typename: 'InvoiceEdge',
                                                  node: invoice,
                                              },
                                          ]
                                        : [],
                                pageInfo: {
                                    __typename: 'PageInfo',
                                    hasNextPage: false,
                                    endCursor: null,
                                },
                            },
                        },
                    },
                },
            });
        })
    );

    return handleAlertConfig(config);
};

const admin: CapabilityBundle[] = [
    'Admin',
    'CatalogRead',
    'TeamAdmin',
    'ViewBilling',
];

function Card({ bundles }: { bundles: CapabilityBundle[] }) {
    const spendAlert = useSpendAlert('acme/', bundles);

    return <SpendAlert tenant="acme/" spendAlert={spendAlert} />;
}

const setup = ({
    bundles = admin,
    ...served
}: Parameters<typeof serve>[0] & { bundles?: CapabilityBundle[] } = {}) => {
    const stored = serve(served);
    render(<Card bundles={bundles} />, { wrapper });

    return stored;
};

const openDialog = async (action: 'Edit' | 'Set Up') => {
    fireEvent.click(await screen.findByRole('button', { name: action }));
    const dialog = within(await screen.findByRole('dialog'));
    const amount = dialog.getByLabelText<HTMLInputElement>('Amount ($)');

    return {
        ...dialog,
        amount,
        enter: (value: string) =>
            fireEvent.change(amount, { target: { value } }),
        click: (name: string) =>
            fireEvent.click(dialog.getByRole('button', { name })),
    };
};

const dialogCloses = () =>
    waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());

beforeEach(() => {
    dropFetchSignals();
    reads.previews = 0;
    reads.subscriptions = 0;
    useTenantStore.setState({ selectedTenant: 'acme/' });
});

afterEach(() => {
    vi.useRealTimers();
});

test('sets an amount and keeps the other alert settings', async () => {
    const stored = setup({ config: { shardFailed } });

    await screen.findByText('Disabled');
    const dialog = await openDialog('Set Up');
    dialog.enter('$2,500');
    dialog.click('Save');
    await dialogCloses();

    expect(stored.config).toEqual({ shardFailed, ...alertAt(250000) });
    await screen.findByText("Email when this month's charges reach $2,500.");
    screen.getByText('$682 of $2,500');
    screen.getByText('Enabled');
});

test('keeps settings changed elsewhere since the page loaded', async () => {
    const stored = setup({ config: alertAt(250000) });
    const dialog = await openDialog('Edit');

    stored.config = { ...alertAt(250000), shardFailed };
    dialog.enter('3000');
    dialog.click('Save');
    await dialogCloses();

    expect(stored.config).toEqual({ shardFailed, ...alertAt(300000) });
});

test.each(['Save', 'Disable'])(
    '%s writes nothing when the config is unreadable',
    async (action) => {
        const stored = setup({ config: alertAt(250000) });
        const dialog = await openDialog('Edit');

        server.use(billingGraphql.query('AlertConfigs', unavailable));
        dialog.click(action);

        await dialog.findByText('Unavailable');
        expect(stored.writes).toBe(0);
    }
);

test('offers no edit when the config fails to load', async () => {
    const stored = setup();
    server.use(billingGraphql.query('AlertConfigs', unavailable));

    await screen.findByText(/error loading your spend alert/);
    expect(screen.queryByRole('button')).toBeNull();
    expect(stored.writes).toBe(0);
});

test.each([
    { from: 'creating', config: {}, action: 'Set Up' as const },
    { from: 'changing', config: alertAt(250000), action: 'Edit' as const },
    {
        from: 'turning back on',
        config: alertAt(50025, false),
        action: 'Set Up' as const,
    },
])('$from needs more than the recurring fee', async ({ config, action }) => {
    const stored = setup({ config });
    const dialog = await openDialog(action);
    const problem = /Enter more than your \$500\.25 recurring fee/;

    dialog.enter('500.24');
    dialog.click('Save');
    dialog.getByText(problem);

    // Enter submits the form without the button.
    dialog.enter('500.25');
    fireEvent.submit(dialog.amount);
    dialog.getByText(problem);
    expect(stored.writes).toBe(0);

    dialog.enter('500.26');
    expect(dialog.queryByText(problem)).toBeNull();
    dialog.click('Save');
    await dialogCloses();
    expect(stored.config).toEqual(alertAt(50026));
});

test('needs the recurring fee to turn on, but not to turn off', async () => {
    const stored = setup({ config: alertAt(250000), invoice: null });
    const dialog = await openDialog('Edit');

    dialog.click('Save');
    dialog.getByText(/Your recurring fee hasn't loaded/);
    expect(stored.writes).toBe(0);

    dialog.click('Disable');
    await dialogCloses();
    expect(stored.config).toEqual(alertAt(250000, false));
});

test('turns off below the fee and keeps the amount and settings', async () => {
    const stored = setup({ config: { shardFailed, ...alertAt(40000) } });
    const dialog = await openDialog('Edit');

    dialog.click('Disable');
    await dialogCloses();

    expect(stored.config).toEqual({ shardFailed, ...alertAt(40000, false) });
    await screen.findByText('Disabled');
    expect((await openDialog('Set Up')).amount.value).toBe('400.00');
});

test.each([
    [249999, 250000, 'Enabled', '$2,499 of $2,500', '$2,499'],
    [250000, 250000, 'Reached', '$2,500 of $2,500', '$2,500'],
    [250025, 250025, 'Reached', '$2,500.25 of $2,500.25', '$2,500'],
    [250024, 250025, 'Enabled', '$2,500.24 of $2,500.25', '$2,500'],
    // Credits exceed the charges, so nothing is billed.
    [-4986, 250000, 'Enabled', '$0 of $2,500', '$0'],
])(
    '%i of %i cents is %s',
    async (subtotal, amount, status, progress, sofar) => {
        setup({ config: alertAt(amount), invoice: preview(subtotal) });

        await screen.findByText(status);
        screen.getByText(progress);
        (await openDialog('Edit')).getByText(`This month so far: ${sofar}.`);
    }
);

test.each([
    { who: 'a tenant subscriber', change: {}, emailed: true },
    {
        who: 'a subscription below the tenant',
        change: { catalogPrefix: 'acme/prod/' },
        emailed: false,
    },
    // Tenant alerts are named under `alerts/`, but aren't matched there.
    {
        who: 'a subscription to the alert name',
        change: { catalogPrefix: 'acme/alerts/' },
        emailed: false,
    },
    {
        who: 'a subscription without this alert type',
        change: { alertTypes: ['shard_failed' as const] },
        emailed: false,
    },
    {
        who: 'a subscription without an email',
        change: { email: null },
        emailed: false,
    },
])('$who is emailed: $emailed', async ({ change, emailed }) => {
    setup({
        config: alertAt(250000),
        subscriptions: [{ ...subscription, ...change }],
    });

    await screen.findByText('Enabled');
    if (emailed) {
        await waitFor(() => expect(reads.subscriptions).toBe(1));
        expect(
            screen.queryByText(/No one gets acme\/ spend alerts yet/)
        ).toBeNull();
        return;
    }

    await screen.findByText(/No one gets acme\/ spend alerts yet/);
    expect(
        screen.getByRole('link', { name: 'Settings' }).getAttribute('href')
    ).toBe('/admin/settings?prefix=acme%2F');
});

test('says so when the subscriptions are unreadable', async () => {
    setup({ config: alertAt(250000) });
    server.use(billingGraphql.query('AlertSubscriptions', unavailable));

    await screen.findByText(/Couldn't check who gets acme\/ spend alerts/);
});

test('is read-only without permission to manage alerts', async () => {
    setup({
        config: alertAt(250000),
        bundles: ['Viewer', 'CatalogRead', 'Billing', 'EditBilling'],
        subscriptions: [],
    });

    await screen.findByText('Admins only');
    screen.getByText('$682 of $2,500');
    expect(screen.queryByRole('button')).toBeNull();
    expect(reads.subscriptions).toBe(0);
});

test('never reports an unreadable alert as off', async () => {
    const stored = setup({ bundles: ['Billing', 'TeamAdmin'] });

    await screen.findByText(
        "You don't have permission to view alert settings for acme/."
    );
    expect(screen.queryByText('Disabled')).toBeNull();
    expect(screen.queryByRole('button')).toBeNull();
    expect(stored.reads).toBe(0);
});

test("drops last month's charges while the new month loads", async () => {
    vi.useFakeTimers({
        toFake: ['Date', 'setInterval', 'clearInterval'],
        now: new Date('2026-11-30T23:59:30Z'),
    });
    setup({ config: alertAt(60000) });
    await screen.findByText('Reached');

    const pending = Promise.withResolvers<void>();
    server.use(
        billingGraphql.query('TenantBillingInvoices', async () => {
            await pending.promise;
            return unavailable();
        })
    );
    act(() => {
        vi.advanceTimersByTime(60_000);
    });

    screen.getByText('Enabled');
    expect(screen.queryByText('$682 of $600')).toBeNull();
    pending.resolve();
});

const renderPage = (plan: BillingPlan) => {
    server.use(
        billingGraphql.query('Capabilities', () =>
            HttpResponse.json({
                data: {
                    prefixes: {
                        __typename: 'PrefixRefConnection',
                        edges: [
                            {
                                __typename: 'PrefixRefEdge',
                                node: {
                                    __typename: 'PrefixRef',
                                    capabilities: admin,
                                },
                            },
                        ],
                    },
                },
            })
        ),
        billingGraphql.query('TenantBillingPlan', () =>
            HttpResponse.json({
                data: {
                    tenant: {
                        __typename: 'Tenant',
                        billing: { __typename: 'TenantBilling', plan },
                    },
                },
            })
        ),
        billingGraphql.query('TenantBillingProjection', () =>
            HttpResponse.json({
                data: {
                    tenant: {
                        __typename: 'Tenant',
                        billing: {
                            __typename: 'TenantBilling',
                            invoices: {
                                __typename: 'InvoiceConnection',
                                edges: [
                                    {
                                        __typename: 'InvoiceEdge',
                                        node: {
                                            __typename: 'Invoice',
                                            projection: {
                                                __typename: 'InvoiceProjection',
                                                days: [
                                                    {
                                                        __typename:
                                                            'InvoiceDay',
                                                        date: '2026-11-30',
                                                        subtotal: 99000,
                                                        projected: true,
                                                    },
                                                ],
                                            },
                                        },
                                    },
                                ],
                            },
                        },
                    },
                },
            })
        ),
        billingGraphql.query('TenantBillingContact', () =>
            HttpResponse.json({ data: contactData(completeContact) })
        ),
        billingGraphql.query('TenantBillingPaymentMethods', () =>
            HttpResponse.json({ data: paymentMethodsData() })
        )
    );
    render(<AdminBilling />, { wrapper });
};
const thisMonth = () =>
    within(screen.getByRole('region', { name: 'This month' }));

test('shares the alert and this month’s preview with the chart', async () => {
    const stored = serve({ config: alertAt(250000) });
    renderPage(freeTier);

    await screen.findByText('$682 of $2,500');
    await thisMonth().findByText('Alert $2,500');
    const regions = screen
        .getAllByRole('region')
        .map((region) => region.getAttribute('aria-label'));
    expect(regions[regions.indexOf('This month') + 1]).toBe('Spend alert');
    expect(reads.previews).toBe(1);
    expect(stored.reads).toBe(1);

    // A change reaches both, and turning the alert off removes the line.
    let dialog = await openDialog('Edit');
    dialog.enter('1,500');
    dialog.click('Save');
    await screen.findByText('$682 of $1,500');
    thisMonth().getByText('Alert $1,500');
    await dialogCloses();
    dialog = await openDialog('Edit');
    dialog.click('Disable');
    await screen.findByText('Disabled');
    expect(thisMonth().queryByText(/^Alert/)).toBeNull();
});

test('is hidden for internal tenants', async () => {
    serve({ config: alertAt(250000) });
    renderPage({ __typename: 'InternalPlan' });

    await screen.findByRole('heading', { name: /^Data processed in/ });
    expect(screen.queryByRole('region', { name: 'Spend alert' })).toBeNull();
    expect(screen.queryByText(/^Alert/)).toBeNull();
});
