import type { ReactNode } from 'react';
import type { BillingPlan } from 'src/api/gql/billing';
import type {
    CapabilityBundle,
    TenantBillingPlanQuery,
} from 'src/gql-types/graphql';

import {
    act,
    configure,
    fireEvent,
    render,
    screen,
    waitFor,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { SemanticConfig } from 'react-semantic-tree';
import { beforeEach, expect, onTestFinished, test, vi } from 'vitest';

import AdminBilling from 'src/components/admin/Billing';
import { ActivePlan } from 'src/components/admin/Billing/ActivePlan';
import ContentProvider from 'src/context/Content';
import { UrqlConfigProvider } from 'src/context/URQL';
import * as pageVisibility from 'src/hooks/usePageVisibility';
import { useTenantStore } from 'src/stores/Tenant';
import {
    billing,
    billingGraphql,
    completeContact,
    contactData,
    paymentMethodsData,
    setupIntent,
} from 'src/test/billing';
import { HttpResponse, server } from 'src/test/server/test-server';
import { dropFetchSignals } from 'src/test/shared';

vi.mock('src/components/graphs/UsageByMonthGraph', () => ({
    default: () => null,
}));
vi.mock('@stripe/stripe-js', () => ({
    loadStripe: () => Promise.resolve(null),
}));

// The page runs several queries before the history shows, which can take
// longer than the default wait on a busy machine.
configure({ asyncUtilTimeout: 3000 });

const invoice = (month: string, overrides = {}) => ({
    __typename: 'Invoice' as const,
    dateStart: `2026-${month}-01`,
    dateEnd: `2026-${month}-28`,
    invoiceType: 'FINAL' as const,
    subtotal: 100,
    lineItems: [
        {
            description: `Usage in ${month}`,
            count: 1,
            rate: 100,
            subtotal: 100,
        },
    ],
    extra: { processed_data_gb: 1, task_usage_hours: 1 },
    amountDue: null,
    status: null,
    invoicePdf: null,
    hostedInvoiceUrl: null,
    ...overrides,
});

const invoicesData = (
    nodes: ReturnType<typeof invoice>[] = [],
    endCursor: string | null = null
) => ({
    tenant: {
        __typename: 'Tenant',
        billing: {
            __typename: 'TenantBilling',
            invoices: {
                __typename: 'InvoiceConnection',
                edges: nodes.map((node) => ({
                    __typename: 'InvoiceEdge',
                    node,
                })),
                pageInfo: {
                    __typename: 'PageInfo',
                    hasNextPage: Boolean(endCursor),
                    endCursor,
                },
            },
        },
    },
});

const track = vi.fn();
const wrapper = ({ children }: { children: ReactNode }) => (
    <SemanticConfig adapter={track}>
        <MemoryRouter>
            <ContentProvider>
                <UrqlConfigProvider>{children}</UrqlConfigProvider>
            </ContentProvider>
        </MemoryRouter>
    </SemanticConfig>
);

const expectRow = (name: string) => {
    expect(screen.getByRole('row', { name })).toBeTruthy();
};

const findCollapsedInvoice = (name: string | RegExp) =>
    screen.findByRole('button', { name, expanded: false });

const clickLink = (name: RegExp, href: string) => {
    const link = screen.getByRole('link', { name });
    expect(link.getAttribute('href')).toBe(href);
    link.addEventListener('click', (event) => event.preventDefault(), {
        once: true,
    });
    track.mockClear();
    fireEvent.click(link);
    expect(track).toHaveBeenCalledTimes(1);
};

const expectNoInvoiceLinks = () => {
    expect(screen.queryByRole('link', { name: /invoice|PDF/i })).toBeNull();
};

// Each GraphQL operation the page sent, with its tenant, which the capabilities query sends as its only prefix.
let operations: string[];
server.events.on('request:start', ({ request }) => {
    void request
        .clone()
        .json()
        .then(({ operationName, variables }) =>
            operations.push(
                `${operationName} ${variables.tenant ?? variables.prefixes[0]}`
            )
        );
});
const billingReads = () =>
    operations.filter((name) => !name.startsWith('Capabilities '));

// The server returns the row at the requested tenant, if a grant lands there.
const capabilities = (bundles?: CapabilityBundle[]) => ({
    prefixes: {
        __typename: 'PrefixRefConnection',
        edges: bundles
            ? [
                  {
                      __typename: 'PrefixRefEdge',
                      node: { __typename: 'PrefixRef', capabilities: bundles },
                  },
              ]
            : [],
    },
});

const grant = (grants: Record<string, CapabilityBundle[]>) =>
    server.use(
        billingGraphql.query('Capabilities', ({ variables }) =>
            HttpResponse.json({
                data: capabilities(grants[variables.prefixes[0]]),
            })
        )
    );

const freeTier = {
    __typename: 'SelfServePlan',
    phase: 'FREE',
    collectionMethod: 'CHARGE_DEFAULT_PAYMENT_METHOD',
    trial: null,
    dataTiers: [{ __typename: 'PricingTier', rateCents: 50, quantity: null }],
    usageTiers: [],
} satisfies BillingPlan;

const planResponse = (plan: BillingPlan) =>
    HttpResponse.json<{ data: TenantBillingPlanQuery }>({
        data: {
            tenant: {
                __typename: 'Tenant',
                billing: { __typename: 'TenantBilling', plan },
            },
        },
    });

beforeEach(() => {
    dropFetchSignals();
    track.mockClear();
    operations = [];
    useTenantStore.setState({ selectedTenant: 'acme/' });
    server.use(
        billingGraphql.query('Capabilities', () =>
            HttpResponse.json({
                data: capabilities(['ViewBilling', 'EditBilling']),
            })
        ),
        billingGraphql.query('TenantBillingInvoices', () =>
            HttpResponse.json({ data: invoicesData() })
        ),
        billingGraphql.query('TenantBillingContact', () =>
            HttpResponse.json({ data: contactData(completeContact) })
        ),
        billingGraphql.query('TenantBillingPlan', () => planResponse(freeTier)),
        billingGraphql.query('TenantBillingPaymentMethods', () =>
            HttpResponse.json({ data: paymentMethodsData() })
        ),
        billingGraphql.mutation('CreateBillingSetupIntent', () => setupIntent())
    );
});

test('a viewer can open and close a preview with the keyboard', async () => {
    vi.setSystemTime(new Date('2026-09-28T00:00:00Z'));
    onTestFinished(() => {
        vi.useRealTimers();
    });
    const user = userEvent.setup();
    grant({ 'acme/': ['ViewBilling'] });
    const preview = invoice('09', {
        invoiceType: 'PREVIEW',
        dateEnd: '2026-09-30',
        subtotal: 62823,
        // Preview invoices never offer Stripe actions, even with URLs.
        hostedInvoiceUrl: 'https://pay/preview',
        invoicePdf: 'https://pdf/preview',
        extra: { processed_data_gb: 1.5, task_usage_hours: 4500 },
        lineItems: [
            {
                description: 'Data processing (at $0.50/GB)',
                count: 2,
                rate: 50,
                subtotal: 100,
            },
            {
                description: 'Task usage (first 4464 hours at $0.14/hour)',
                count: 4464,
                rate: 14,
                subtotal: 62496,
            },
            {
                description: 'Task usage (at $0.07/hour)',
                count: 36,
                rate: 7,
                subtotal: 252,
            },
            { description: null, count: 1, rate: -25, subtotal: -25 },
        ],
    });
    server.use(
        billingGraphql.query('TenantBillingInvoices', () =>
            HttpResponse.json({ data: invoicesData([preview]) })
        )
    );
    render(<AdminBilling />, { wrapper });

    const button = await findCollapsedInvoice(
        /September 2026 Sep 1.*28 \$628\.23 In progress/
    );
    expect(screen.getByRole('heading', { name: 'Invoices' })).toBeTruthy();
    expect(screen.queryByText(/1\.5 GB/)).toBeNull();
    expectNoInvoiceLinks();
    button.focus();
    track.mockClear();
    await user.keyboard('{Enter}');
    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(track).toHaveBeenCalledWith(
        expect.arrayContaining(['Select Invoice']),
        expect.objectContaining({
            dateStart: preview.dateStart,
            dateEnd: preview.dateEnd,
            invoiceType: 'PREVIEW',
        })
    );
    expectRow('Data processing 2 GB × $0.50/GB $1.00');
    expectRow('Task usage, first 4,464 task hours 4,464 h × $0.14/h $624.96');
    expectRow('Task usage, over 4,464 task hours 36 h × $0.07/h $2.52');
    expectRow('Credit -$0.25');
    expect(
        screen.getByText(/Sep 1.*28, 2026.*1\.5 GB.*4,500 task hours.*-\$0\.25/)
    ).toBeTruthy();
    expectNoInvoiceLinks();

    await user.keyboard(' ');
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByText('Data processing')).toBeNull();
    expect(track).toHaveBeenCalledTimes(1);
});

test('opens invoices independently and clears their details while paging', async () => {
    const next = Promise.withResolvers<void>();
    const reads: unknown[] = [];
    server.use(
        billingGraphql.query('TenantBillingInvoices', async ({ variables }) => {
            reads.push(variables);
            if (variables.after) {
                await next.promise;
            }
            return HttpResponse.json({
                data: variables.after
                    ? invoicesData([
                          invoice('05', {
                              status: 'paid',
                              amountDue: 0,
                              hostedInvoiceUrl: 'https://view/05',
                              invoicePdf: 'https://pdf/05',
                          }),
                      ])
                    : invoicesData(
                          [
                              invoice('09', {
                                  status: 'open',
                                  amountDue: 125,
                                  invoicePdf: 'https://pdf/09',
                                  hostedInvoiceUrl: 'https://pay/09',
                              }),
                              invoice('08'),
                              invoice('07', {
                                  hostedInvoiceUrl: 'https://view/07',
                                  invoicePdf: 'https://pdf/07',
                              }),
                              // Shares its period with the final invoice.
                              invoice('07', {
                                  invoiceType: 'MANUAL',
                                  subtotal: 50000,
                                  extra: null,
                                  lineItems: [
                                      {
                                          description: 'Manual charge',
                                          subtotal: 50000,
                                      },
                                  ],
                                  hostedInvoiceUrl: 'https://view/manual',
                                  invoicePdf: 'https://pdf/manual',
                              }),
                          ],
                          'cursor-manual'
                      ),
            });
        })
    );
    render(<AdminBilling />, { wrapper });

    const september = await findCollapsedInvoice('September 2026 $1.25 Open');
    expectNoInvoiceLinks();
    fireEvent.click(september);
    clickLink(/View invoice for Sep/, 'https://pay/09');
    clickLink(/Download PDF for Sep/, 'https://pdf/09');
    expect(september.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByText('Usage in 09')).toBeTruthy();
    expect(screen.getByText('Subtotal $1.00')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /Jul.*\$1\.00/ }));
    fireEvent.click(screen.getByRole('button', { name: /Manual/ }));
    fireEvent.click(september);
    expect(screen.getByText('Usage in 07')).toBeTruthy();
    expectRow('Manual charge $500.00');
    clickLink(/View invoice for Jul 1.*28, 2026 \(final\)/, 'https://view/07');
    clickLink(/Download PDF for Jul 1.*28, 2026 \(final\)/, 'https://pdf/07');
    clickLink(
        /View invoice for Jul 1.*28, 2026 \(manual\)/,
        'https://view/manual'
    );
    clickLink(
        /Download PDF for Jul 1.*28, 2026 \(manual\)/,
        'https://pdf/manual'
    );

    fireEvent.click(screen.getByRole('button', { name: 'Go to next page' }));
    await waitFor(() => expect(reads).toHaveLength(3));
    expect(
        screen.getByRole('status', { name: 'Loading invoices' })
    ).toBeTruthy();
    // Only paged history requests Stripe details. The graph reads its months at once.
    const page = { tenant: 'acme/', first: 4, withStripe: true };
    expect(reads).toEqual(
        expect.arrayContaining([
            page,
            { ...page, after: 'cursor-manual' },
            { tenant: 'acme/', filter: expect.any(Object), withStripe: false },
        ])
    );
    expect(screen.queryByText('Manual charge')).toBeNull();
    expectNoInvoiceLinks();
    next.resolve();

    const may = await findCollapsedInvoice('May 2026 $0.00 Paid');
    expectNoInvoiceLinks();
    fireEvent.click(may);
    clickLink(/View invoice for May/, 'https://view/05');
    clickLink(/Download PDF for May/, 'https://pdf/05');
    expect(screen.getByText('Usage in 05')).toBeTruthy();
    expect(screen.getByText('5–5 of 5')).toBeTruthy();

    fireEvent.click(
        screen.getByRole('button', { name: 'Go to previous page' })
    );
    await findCollapsedInvoice(/Manual/);
    expect(screen.queryByText('Usage in 05')).toBeNull();
});

test('starts each tenant at its newest invoices, including on return', async () => {
    server.use(
        billingGraphql.query('TenantBillingInvoices', ({ variables }) =>
            HttpResponse.json({
                data: variables.after
                    ? invoicesData([invoice('05')])
                    : invoicesData([invoice('09')], 'cursor-09'),
            })
        )
    );
    const select = (selectedTenant: string) =>
        act(() => useTenantStore.setState({ selectedTenant }));
    const nextPage = async () => {
        await findCollapsedInvoice(/Sep/);
        fireEvent.click(
            screen.getByRole('button', { name: 'Go to next page' })
        );
        fireEvent.click(await findCollapsedInvoice(/May/));
        expect(screen.getByText('Usage in 05')).toBeTruthy();
    };
    render(<AdminBilling />, { wrapper });
    await nextPage();
    select('other/');
    await nextPage();

    // acme/'s reads are cached, so only the remount resets its page.
    select('acme/');
    await findCollapsedInvoice(/Sep/);
    const previous = screen.getByRole('button', {
        name: 'Go to previous page',
    });
    expect(previous.hasAttribute('disabled')).toBe(true);
});

test.each([
    // The history and the usage graph share this read.
    'TenantBillingInvoices',
    'TenantBillingPaymentMethods',
    'TenantBillingContact',
])('replaces the details with one error when %s fails', async (operation) => {
    server.use(
        billingGraphql.query(operation, () =>
            // `billing` is non-null, so its error nulls the tenant.
            HttpResponse.json({
                data: { tenant: null },
                errors: [
                    {
                        message: 'Stripe unavailable',
                        path: ['tenant', 'billing'],
                    },
                ],
            })
        )
    );
    render(<AdminBilling />, { wrapper });

    await screen.findByRole('heading', { name: 'Free tier' });
    await screen.findByText(
        /There was an error loading your billing information/
    );
    expect(screen.queryByText('Invoices')).toBeNull();
});

test('reads no billing data until access loads', async () => {
    let requested = false;
    let release!: () => void;
    const pending = new Promise<void>((resolve) => {
        release = resolve;
    });
    server.use(
        billingGraphql.query('Capabilities', async () => {
            requested = true;
            await pending;
            return HttpResponse.json({
                data: capabilities(['ViewBilling']),
            });
        })
    );
    render(<AdminBilling />, { wrapper });

    expect(screen.queryByText('Payment Information')).toBeNull();
    await waitFor(() => expect(requested).toBe(true));
    expect(billingReads()).toEqual([]);

    release();
    await screen.findByText('Acme card');
});

test.each([
    {
        state: 'a permission error',
        body: { errors: [{ message: 'Capabilities unavailable' }] },
        message:
            'There was an error loading your billing permissions. Please try again later.',
    },
    {
        state: 'EditBilling but not ViewBilling',
        body: { data: capabilities(['EditBilling']) },
        message: "You don't have permission to view billing for acme/.",
    },
])('reads no billing data with $state', async ({ body, message }) => {
    server.use(
        billingGraphql.query('Capabilities', () => HttpResponse.json(body))
    );
    render(<AdminBilling />, { wrapper });

    await screen.findByText(message);
    expect(billingReads()).toEqual([]);
});

test('hides edit actions on switching to a view-only tenant', async () => {
    grant({
        'acme/': ['ViewBilling', 'EditBilling'],
        'viewer/': ['ViewBilling'],
    });
    render(<AdminBilling showAddPayment />, { wrapper });

    // Editors get the add-payment form from the route, and every action.
    await screen.findByRole('dialog');
    await screen.findByText('Acme card');
    const actions = ['Add Payment Method', 'Delete', 'Make Primary', 'Edit'];
    actions.forEach((name) =>
        expect(screen.getByRole('button', { name })).toBeTruthy()
    );

    // Viewers on the same route get no actions, setup or form.
    act(() => useTenantStore.setState({ selectedTenant: 'viewer/' }));

    await screen.findByRole('row', { name: /Acme card/ });
    actions.forEach((name) =>
        expect(screen.queryByRole('button', { name })).toBeNull()
    );
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(operations).not.toContain('CreateBillingSetupIntent viewer/');
});

test('shows marketplace and overage settings separately without a saved card', async () => {
    server.use(
        billingGraphql.query('TenantBillingPlan', () =>
            planResponse({
                __typename: 'ContractPlan',
                paymentProvider: 'SNOWFLAKE_MARKETPLACE',
                collectionMethod: 'CHARGE_DEFAULT_PAYMENT_METHOD',
                dataTiers: [],
                usageTiers: [
                    { __typename: 'PricingTier', rateCents: 0, quantity: 1440 },
                    {
                        __typename: 'PricingTier',
                        rateCents: 14,
                        quantity: null,
                    },
                ],
            })
        ),
        billingGraphql.query('TenantBillingPaymentMethods', () =>
            HttpResponse.json({ data: paymentMethodsData(billing([])) })
        )
    );
    render(<AdminBilling />, { wrapper });
    await screen.findByText('Snowflake Marketplace');
    expect(screen.getByText('Monthly task usage')).toBeTruthy();
    expect(screen.getByText('Overage billing')).toBeTruthy();
    expect(screen.getByText('Automatic payment')).toBeTruthy();
    expect(
        screen.queryByText(/Billed through|charged to your default/i)
    ).toBeNull();
});

const trial = {
    __typename: 'TrialPeriod',
    start: '2026-10-21',
    end: '2026-11-21',
} as const;

test('shows monthly rates to trial viewers and clears them when switching tenants', async () => {
    vi.useFakeTimers({
        toFake: ['Date'],
        now: new Date('2026-11-20T00:01:00Z'),
    });
    onTestFinished(() => {
        vi.useRealTimers();
    });
    grant({ 'acme/': ['ViewBilling'], 'other/': ['ViewBilling'] });
    server.use(
        billingGraphql.query('TenantBillingPlan', ({ variables }) =>
            planResponse(
                variables.tenant === 'acme/'
                    ? { ...freeTier, phase: 'TRIAL', trial }
                    : freeTier
            )
        )
    );
    render(<AdminBilling />, { wrapper });

    await screen.findByText('Your trial ends at 00:00 UTC on Nov 21, 2026.');
    expect(
        screen.getByText(
            'Trial usage is free and counts toward monthly pricing tiers.'
        )
    ).toBeTruthy();
    expect(screen.getByText('Monthly data processing')).toBeTruthy();
    expect(screen.getByText('$0.50/GB')).toBeTruthy();
    expect(screen.queryByText('Monthly task usage')).toBeNull();

    act(() => useTenantStore.setState({ selectedTenant: 'other/' }));
    expect(screen.queryByText('$0.50/GB')).toBeNull();
    await screen.findByRole('heading', { name: 'Free tier' });
    expect(
        screen.getByText(
            'Up to 10 GB of data processing per month, with daily and monthly limits on task hours.'
        )
    ).toBeTruthy();
    expect(screen.queryByText('$0.50/GB')).toBeNull();
    expect(screen.queryByText('Start Free Trial')).toBeNull();

    // A missing tenant on return must not bring back its old rates.
    server.use(
        billingGraphql.query('TenantBillingPlan', () =>
            HttpResponse.json({ data: { tenant: null } })
        )
    );
    act(() => useTenantStore.setState({ selectedTenant: 'acme/' }));
    await screen.findByText(/Unable to load your billing plan/);
    expect(screen.queryByText('$0.50/GB')).toBeNull();
});

function setPlanClock(now: string) {
    vi.useFakeTimers({
        toFake: ['Date', 'setTimeout', 'clearTimeout'],
        now: new Date(now),
    });
    onTestFinished(() => {
        vi.useRealTimers();
    });
}

const advanceClock = (ms: number) =>
    act(async () => {
        await vi.advanceTimersByTimeAsync(ms);
    });

test('refreshes the plan at midnight UTC and hides expired terms until the response arrives', async () => {
    setPlanClock('2026-10-21T00:00:00Z');
    let finish!: () => void;
    const pending = new Promise<void>((resolve) => {
        finish = resolve;
    });
    let reads = 0;
    server.use(
        billingGraphql.query('TenantBillingPlan', async () => {
            if (++reads === 1) {
                return planResponse({ ...freeTier, phase: 'TRIAL', trial });
            }
            await pending;
            return planResponse({ ...freeTier, phase: 'PAID', trial });
        })
    );
    render(<ActivePlan tenant="acme/" />, { wrapper });
    await advanceClock(0);
    // A full month exceeds the maximum delay for a single browser timer.
    await advanceClock(Date.parse('2026-11-21T00:00:00Z') - Date.now() - 1);
    expect(reads).toBe(1);
    expect(screen.getByText('Free trial')).toBeTruthy();
    await advanceClock(1);
    expect(screen.queryByText('Free trial')).toBeNull();
    expect(screen.getByText('Updating your plan…')).toBeTruthy();
    await act(async () => {
        finish();
        await vi.advanceTimersByTimeAsync(0);
    });
    expect(screen.getByText('Cloud')).toBeTruthy();
    expect(reads).toBe(2);
});

test('rechecks a scheduled start on tab resume and rejects a stale response', async () => {
    setPlanClock('2026-10-20T23:59:00Z');
    const visible = vi
        .spyOn(pageVisibility, 'usePageVisibility')
        .mockReturnValue(false);
    onTestFinished(() => {
        visible.mockRestore();
    });
    let reads = 0;
    server.use(
        billingGraphql.query('TenantBillingPlan', () => {
            reads++;
            return planResponse({ ...freeTier, trial });
        })
    );
    const { rerender } = render(<ActivePlan tenant="acme/" />, { wrapper });
    await advanceClock(0);
    expect(
        screen.getByText('Your free trial starts at 00:00 UTC on Oct 21, 2026.')
    ).toBeTruthy();
    await advanceClock(120_000);
    expect(reads).toBe(1);
    visible.mockReturnValue(true);
    rerender(<ActivePlan tenant="acme/" />);
    await advanceClock(0);
    expect(screen.getByText(/Unable to load your billing plan/)).toBeTruthy();
    expect(screen.queryByText('Free tier')).toBeNull();
    expect(reads).toBe(2);
    server.use(
        billingGraphql.query('TenantBillingPlan', () =>
            planResponse({ ...freeTier, phase: 'TRIAL', trial })
        )
    );
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    await advanceClock(0);
    expect(screen.getByText('Free trial')).toBeTruthy();
});

test('retries the plan without interrupting the rest of billing', async () => {
    const error = {
        message: 'Plan unavailable',
        path: ['tenant', 'billing', 'plan'],
    };
    server.use(
        billingGraphql.query(
            'TenantBillingPlan',
            () =>
                HttpResponse.json({ data: { tenant: null }, errors: [error] }),
            { once: true }
        )
    );
    render(<AdminBilling />, { wrapper });

    await screen.findByText('Acme card');
    fireEvent.click(await screen.findByRole('button', { name: 'Retry' }));
    await screen.findByRole('heading', { name: 'Free tier' });
    expect(screen.getByText('Acme card')).toBeTruthy();
});
