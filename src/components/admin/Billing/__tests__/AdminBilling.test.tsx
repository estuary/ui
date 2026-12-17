import type { ReactNode } from 'react';
import type { BillingPlan } from 'src/api/gql/billing';
import type {
    CapabilityBundle,
    RedeemCouponMutation,
    TenantBillingPlanQuery,
} from 'src/gql-types/graphql';

import {
    act,
    configure,
    fireEvent,
    render,
    screen,
    waitFor,
    within,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { SemanticConfig } from 'react-semantic-tree';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';

import AdminBilling from 'src/components/admin/Billing';
import ContentProvider from 'src/context/Content';
import { UrqlConfigProvider } from 'src/context/URQL';
import * as pageVisibility from 'src/hooks/usePageVisibility';
import { sanitizeRecordedValue } from 'src/services/sanitize';
import { useTenantStore } from 'src/stores/Tenant';
import {
    billing,
    billingGraphql,
    completeContact,
    contactData,
    freeTier,
    marketplacePlan,
    paymentMethod,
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

const planQuery = (
    getPlan: (tenant: string) => BillingPlan | null | Promise<BillingPlan>
) =>
    billingGraphql.query('TenantBillingPlan', async ({ variables }) => {
        const plan = await getPlan(variables.tenant);
        const tenant: TenantBillingPlanQuery['tenant'] = plan && {
            __typename: 'Tenant',
            billing: { __typename: 'TenantBilling', plan },
        };
        return HttpResponse.json({ data: { tenant } });
    });

const planReads = () =>
    operations.filter((op) => op.startsWith('TenantBillingPlan'));
const planShortcut = () =>
    within(screen.getByRole('region', { name: 'Plan' })).queryByRole('button', {
        name: 'Add Payment Method',
    });
const methodsQuery = (methods: ReturnType<typeof billing>) =>
    billingGraphql.query('TenantBillingPaymentMethods', () =>
        HttpResponse.json({ data: paymentMethodsData(methods) })
    );

afterEach(() => vi.useRealTimers());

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
        planQuery(() => freeTier),
        methodsQuery(billing([paymentMethod], paymentMethod.id)),
        billingGraphql.mutation('CreateBillingSetupIntent', () => setupIntent())
    );
});

test('a viewer can open and close a preview with the keyboard', async () => {
    vi.setSystemTime(new Date('2026-09-28T00:00:00Z'));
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
    expect(screen.queryByText('Have a coupon code?')).toBeNull();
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

    expect(screen.queryByRole('region', { name: 'Payment' })).toBeNull();
    await waitFor(() => expect(requested).toBe(true));
    expect(billingReads()).toEqual([]);

    release();
    await screen.findByText('•••• 0042');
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

    await screen.findByRole('dialog');
    await waitFor(() =>
        expect(operations).toContain('CreateBillingSetupIntent acme/')
    );
    const actions = [
        'Add Payment Method',
        'Change',
        'Delete',
        'Make Primary',
        'Edit',
    ];

    // Viewers on the same route get no actions, setup or form.
    act(() => useTenantStore.setState({ selectedTenant: 'viewer/' }));

    await screen.findByText('•••• 0042');
    actions.forEach((name) =>
        expect(screen.queryByRole('button', { name })).toBeNull()
    );
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(operations).not.toContain('CreateBillingSetupIntent viewer/');

    // Returning to the same route must not reopen the form.
    act(() => useTenantStore.setState({ selectedTenant: 'acme/' }));
    await screen.findByRole('button', { name: 'Change' });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(
        operations.filter((op) => op.startsWith('CreateBillingSetupIntent'))
    ).toEqual(['CreateBillingSetupIntent acme/']);
});

function expectInPlan(...lines: string[]) {
    const plan = within(screen.getByRole('region', { name: 'Plan' }));
    for (const line of lines) expect(plan.getByText(line)).toBeTruthy();
}

test('shows marketplace and overage settings separately without a saved card', async () => {
    server.use(
        planQuery(() => marketplacePlan),
        methodsQuery(billing([]))
    );
    render(<AdminBilling />, { wrapper });
    await screen.findByText('Snowflake Marketplace');
    expectInPlan('Monthly task usage', 'Overage billing', 'Automatic payment');
    expect(
        screen.queryByText(/Billed through|charged to your default/i)
    ).toBeNull();
});

const trial = {
    __typename: 'TrialPeriod',
    start: '2026-10-21',
    end: '2026-11-21',
} as const;
const trialPlan = { ...freeTier, phase: 'TRIAL', trial } satisfies BillingPlan;

test('shows monthly rates to trial viewers and clears them when switching tenants', async () => {
    vi.setSystemTime('2026-11-20T00:01:00Z');
    grant({ 'acme/': ['ViewBilling'], 'other/': ['ViewBilling'] });
    server.use(
        planQuery((tenant) => (tenant === 'acme/' ? trialPlan : freeTier))
    );
    render(<AdminBilling />, { wrapper });

    await screen.findByText('Your trial ends at 00:00 UTC on Nov 21, 2026.');
    expectInPlan(
        'Trial usage is free and counts toward monthly pricing tiers.',
        'Monthly data processing',
        '$0.50/GB'
    );
    expect(screen.queryByText('Monthly task usage')).toBeNull();

    act(() => useTenantStore.setState({ selectedTenant: 'other/' }));
    expect(screen.queryByText('$0.50/GB')).toBeNull();
    await screen.findByRole('heading', { name: 'Free tier' });
    expectInPlan(
        'Up to 10 GB of data processing per month, with daily and monthly limits on task hours.'
    );
    expect(screen.queryByText('$0.50/GB')).toBeNull();
    expect(screen.queryByText('Start Free Trial')).toBeNull();

    // A missing tenant on return must not bring back its old rates.
    server.use(planQuery(() => null));
    act(() => useTenantStore.setState({ selectedTenant: 'acme/' }));
    await screen.findByText(/Unable to load your billing plan/);
    expect(screen.queryByText('$0.50/GB')).toBeNull();
});

const advanceClock = (ms = 0) => act(() => vi.advanceTimersByTimeAsync(ms));

async function renderPlanAt(plan: BillingPlan, now: string) {
    vi.useFakeTimers({
        toFake: ['Date', 'setTimeout', 'clearTimeout'],
        now: new Date(now),
    });
    server.use(planQuery(() => plan));
    const view = render(<AdminBilling />, { wrapper });
    await advanceClock();
    return view;
}

test('hides expired terms while refreshing at midnight UTC', async () => {
    server.use(methodsQuery(billing([])));
    await renderPlanAt(trialPlan, trial.start);
    const pending = Promise.withResolvers<BillingPlan>();
    server.use(planQuery(() => pending.promise));

    // A full month exceeds the maximum delay for a single browser timer.
    await advanceClock(Date.parse(trial.end) - Date.now() - 1);
    expect(planReads()).toHaveLength(1);
    expectInPlan('Free trial');
    expect(planShortcut()).toBeTruthy();
    await advanceClock(1);
    expect(planShortcut()).toBeNull();
    expect(screen.queryByText('Free trial')).toBeNull();
    expectInPlan('Updating your plan…');

    pending.resolve({ ...trialPlan, phase: 'PAID' });
    await advanceClock();
    expectInPlan('Cloud');
    expect(planShortcut()).toBeNull();
    expect(
        screen.getByRole('button', { name: 'Add Payment Method' })
    ).toBeTruthy();
    expect(planReads()).toHaveLength(2);
});

test('rechecks a scheduled start on tab resume and rejects a stale response', async () => {
    const visible = vi.spyOn(pageVisibility, 'usePageVisibility');
    visible.mockReturnValue(false);
    const scheduled = { ...freeTier, trial };
    const { rerender } = await renderPlanAt(scheduled, '2026-10-20T23:59:00Z');
    expectInPlan('Your free trial starts at 00:00 UTC on Oct 21, 2026.');
    await advanceClock(120_000);
    expect(planReads()).toHaveLength(1);

    visible.mockReturnValue(true);
    rerender(<AdminBilling />);
    await advanceClock();
    expect(screen.getByText(/Unable to load your billing plan/)).toBeTruthy();
    expect(screen.queryByText('Free tier')).toBeNull();
    expect(planReads()).toHaveLength(2);

    server.use(planQuery(() => trialPlan));
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    await advanceClock();
    expectInPlan('Free trial');
});

test('retries the plan without interrupting the rest of billing', async () => {
    const path = ['tenant', 'billing', 'plan'];
    const errors = [{ message: 'Plan unavailable', path }];
    const data = { tenant: null };
    server.use(
        billingGraphql.query(
            'TenantBillingPlan',
            () => HttpResponse.json({ data, errors }),
            { once: true }
        )
    );
    render(<AdminBilling />, { wrapper });

    await screen.findByText('•••• 0042');
    fireEvent.click(await screen.findByRole('button', { name: 'Retry' }));
    await screen.findByRole('heading', { name: 'Free tier' });
    expect(screen.getByText('•••• 0042')).toBeTruthy();
});

test('opens the same contact-first Add flow from Plan and Payment on a trial', async () => {
    vi.setSystemTime(trial.start);
    server.use(
        planQuery(() => trialPlan),
        methodsQuery(billing([])),
        billingGraphql.query('TenantBillingContact', () =>
            HttpResponse.json({
                data: contactData({ ...completeContact, name: null }),
            })
        )
    );
    render(<AdminBilling />, { wrapper });
    for (const name of ['Plan', 'Payment']) {
        const region = await screen.findByRole('region', { name });
        fireEvent.click(
            await within(region).findByRole('button', {
                name: 'Add Payment Method',
            })
        );
        const dialog = await screen.findByRole('dialog');
        expect(
            within(dialog).getByText(/before adding a payment method/)
        ).toBeTruthy();
        fireEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }));
        await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    }
    expect(planReads()).toEqual(['TenantBillingPlan acme/']);
    expect(operations).not.toContain('CreateBillingSetupIntent acme/');
});

const creditQuery = (creditBalance: number) =>
    methodsQuery({ ...billing(), creditBalance });
const planRegion = () => within(screen.getByRole('region', { name: 'Plan' }));
const couponCode = () => screen.getByLabelText<HTMLInputElement>('Coupon code');
const openRedeem = async () =>
    fireEvent.click(
        await screen.findByRole('button', { name: 'Redeem coupon' })
    );
const redeemCode = (code: string) => {
    fireEvent.change(couponCode(), { target: { value: code } });
    fireEvent.submit(couponCode());
};
const redeemed = (creditBalance: number) =>
    HttpResponse.json<{ data: RedeemCouponMutation }>({
        data: {
            redeemCoupon: {
                __typename: 'RedeemCouponPayload',
                creditBalance,
            },
        },
    });

test.each([
    ['an editor without credit', 0, 'Have a coupon code?', true],
    ['an editor with credit', 150000, 'Available credit', true],
    ['a viewer with credit', 150000, 'Available credit', false],
    ['a viewer without credit', 0, undefined, false],
])('shows the credit row for %s', async (who, credit, row, canRedeem) => {
    if (who.startsWith('a viewer')) grant({ 'acme/': ['ViewBilling'] });
    server.use(creditQuery(credit));
    render(<AdminBilling />, { wrapper });
    await screen.findByText('Billing contact');

    const label = planRegion().queryByText(/coupon code\?|Available credit/);
    expect(label?.textContent).toBe(row);
    expect(planRegion().queryByText('$1,500.00') !== null).toBe(credit > 0);
    expect(
        planRegion().queryByRole('button', { name: 'Redeem coupon' }) !== null
    ).toBe(canRedeem);
});

test('redeems a code once, updates the balance and never exposes the code', async () => {
    const user = userEvent.setup();
    const code = 'ACME-SAMPLE-CODE';
    const requests: { variables: Record<string, string> }[] = [];
    const logs = (['log', 'warn', 'error'] as const).map((level) =>
        vi.spyOn(console, level)
    );
    server.use(
        creditQuery(150000),
        billingGraphql.mutation('RedeemCoupon', (request) => {
            requests.push({ variables: request.variables });
            return redeemed(350000);
        })
    );
    render(<AdminBilling />, { wrapper });
    await openRedeem();

    expect(document.activeElement).toBe(couponCode());
    expect(couponCode().hasAttribute('data-private')).toBe(true);
    expect(couponCode().classList.contains('ph-no-capture')).toBe(true);
    expect(couponCode().getAttribute('autocomplete')).toBe('off');
    expect(couponCode().getAttribute('spellcheck')).toBe('false');

    await user.keyboard(` ${code} {Enter}`);
    await screen.findByText('$3,500.00');
    expect(screen.queryByLabelText('Coupon code')).toBeNull();
    expect(document.activeElement).toBe(
        screen.getByRole('button', { name: 'Redeem coupon' })
    );
    expect(
        operations.filter((name) =>
            name.startsWith('TenantBillingPaymentMethods')
        )
    ).toHaveLength(1);

    expect(requests.map(({ variables }) => Object.values(variables))).toEqual([
        ['acme/', code],
    ]);
    // What LogRocket, semantic tracking and the console would record.
    const recorded = [
        sanitizeRecordedValue(requests),
        track.mock.calls,
        logs.map((log) => log.mock.calls),
    ];
    expect(JSON.stringify(recorded)).not.toContain(code);
});

test('keeps a rejected code to correct, and skips the request for an empty one', async () => {
    const invalid = "This code isn't valid or has already been used.";
    let message = invalid;
    server.use(
        billingGraphql.mutation('RedeemCoupon', () =>
            HttpResponse.json({ data: null, errors: [{ message }] })
        )
    );
    render(<AdminBilling />, { wrapper });
    await openRedeem();

    redeemCode('  ');
    await screen.findByText('Enter a code.');
    expect(operations).not.toContain('RedeemCoupon acme/');

    redeemCode('acme-typo');
    await screen.findByText(invalid);
    expect(couponCode().value).toBe('acme-typo');

    message = 'internal details';
    redeemCode('acme-typo');
    await screen.findByText('Unable to redeem the code. Please try again.');
    expect(screen.queryByText(message)).toBeNull();

    fireEvent.keyDown(couponCode(), { key: 'Escape' });
    expectInPlan('Have a coupon code?');
    expect(document.activeElement).toBe(
        screen.getByRole('button', { name: 'Redeem coupon' })
    );
});

test('sends a double submit once and credits only the tenant that redeemed', async () => {
    const response = Promise.withResolvers<void>();
    server.use(
        billingGraphql.mutation('RedeemCoupon', async () => {
            await response.promise;
            return redeemed(200000);
        })
    );
    render(<AdminBilling />, { wrapper });
    await openRedeem();
    redeemCode('acme-sample');
    fireEvent.submit(couponCode());
    expect(screen.getByRole('button', { name: 'Redeeming…' })).toHaveProperty(
        'disabled',
        true
    );
    await waitFor(() => expect(operations).toContain('RedeemCoupon acme/'));

    const select = (selectedTenant: string) =>
        act(() => useTenantStore.setState({ selectedTenant }));
    select('other/');
    await screen.findByText('Have a coupon code?');
    await act(async () => response.resolve());
    // Returning reads the cache, which holds the result for acme/ alone.
    expect(screen.queryByText('$2,000.00')).toBeNull();
    select('acme/');
    await screen.findByText('$2,000.00');
    expect(
        operations.filter((name) => name.startsWith('RedeemCoupon'))
    ).toEqual(['RedeemCoupon acme/']);
});

test.each(['view only', 'invoice', 'saved method', 'unavailable contact'])(
    'omits the trial shortcut for %s',
    async (state) => {
        vi.setSystemTime(trial.start);
        if (state === 'view only') grant({ 'acme/': ['ViewBilling'] });
        server.use(
            planQuery(() =>
                state === 'invoice'
                    ? { ...trialPlan, collectionMethod: 'SEND_INVOICE' }
                    : trialPlan
            ),
            methodsQuery(state === 'saved method' ? billing() : billing([]))
        );
        const unavailable = state === 'unavailable contact';
        if (unavailable) {
            server.use(
                billingGraphql.query('TenantBillingContact', () =>
                    HttpResponse.json({ data: { tenant: null } })
                )
            );
        }
        render(<AdminBilling showAddPayment={unavailable} />, { wrapper });
        await screen.findByText(
            unavailable
                ? /error loading your billing information/
                : 'Billing contact'
        );
        expectInPlan('Free trial');
        expect(planShortcut()).toBeNull();
        expect(screen.queryByRole('dialog')).toBeNull();
        expect(operations).not.toContain('CreateBillingSetupIntent acme/');
    }
);

test('skips the payment section and setup entirely for internal tenants', async () => {
    server.use(planQuery(() => ({ __typename: 'InternalPlan' })));
    render(<AdminBilling showAddPayment />, { wrapper });
    await screen.findByRole('heading', { name: 'Internal' });
    expect(screen.queryByRole('region', { name: 'Payment' })).toBeNull();
    expect(screen.queryByText('Have a coupon code?')).toBeNull();
    expect(operations).not.toContain('TenantBillingContact acme/');
    expect(operations).not.toContain('TenantBillingPaymentMethods acme/');
    expect(operations).not.toContain('CreateBillingSetupIntent acme/');
});
