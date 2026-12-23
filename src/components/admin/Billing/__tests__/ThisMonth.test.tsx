import type { ReactNode } from 'react';
import type {
    BillingPlan,
    Invoice,
    InvoiceLineItem,
} from 'src/api/gql/billing';
import type {
    TenantBillingInvoicesQuery,
    TenantBillingInvoicesQueryVariables,
    TenantBillingPlanQuery,
    TenantBillingProjectionQuery,
} from 'src/gql-types/graphql';

import {
    act,
    configure,
    fireEvent,
    render,
    screen,
    within,
} from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { SemanticConfig } from 'react-semantic-tree';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';

import AdminBilling from 'src/components/admin/Billing';
import { ThisMonth } from 'src/components/admin/Billing/ThisMonth';
import ContentProvider from 'src/context/Content';
import { UrqlConfigProvider } from 'src/context/URQL';
import { useTenantStore } from 'src/stores/Tenant';
import {
    billingGraphql,
    completeContact,
    contactData,
    freeTier,
    marketplacePlan,
    paymentMethodsData,
    tier,
} from 'src/test/billing';
import { HttpResponse, server } from 'src/test/server/test-server';
import { dropFetchSignals } from 'src/test/shared';

vi.mock('src/components/graphs/UsageByMonthGraph', () => ({
    default: () => null,
}));
vi.mock('@stripe/stripe-js', () => ({
    loadStripe: () => Promise.resolve(null),
}));

configure({ asyncUtilTimeout: 3000 });

const line = (description: string | null, count: number, rate: number) => ({
    description,
    count,
    rate,
    subtotal: count * rate,
});

const invoice = (
    dateStart: string,
    dateEnd: string,
    lineItems: InvoiceLineItem[],
    overrides: Partial<Invoice> = {}
): Invoice => ({
    __typename: 'Invoice',
    dateStart,
    dateEnd,
    invoiceType: 'PREVIEW',
    lineItems,
    subtotal: lineItems.reduce((sum, { subtotal }) => sum + subtotal, 0),
    extra: { processed_data_gb: 0, task_usage_hours: 0 },
    ...overrides,
});
const december = (lineItems: InvoiceLineItem[], overrides?: Partial<Invoice>) =>
    invoice('2026-12-01', '2026-12-31', lineItems, overrides);
const january = invoice('2027-01-01', '2027-01-31', [line('January', 1, 900)]);

// Filters like the server, whose dates are exclusive.
const serveInvoices = (
    read: (
        variables: TenantBillingInvoicesQueryVariables
    ) => Invoice[] | Promise<Invoice[]>
) =>
    server.use(
        billingGraphql.query<
            TenantBillingInvoicesQuery,
            TenantBillingInvoicesQueryVariables
        >('TenantBillingInvoices', async ({ variables }) => {
            const { invoiceType, dateStart, dateEnd } = variables.filter ?? {};
            const edges = (await read(variables))
                .filter(
                    (node) =>
                        node.invoiceType ===
                            (invoiceType?.eq ?? node.invoiceType) &&
                        node.dateStart > (dateStart?.gt ?? '') &&
                        node.dateEnd < (dateEnd?.lt ?? '9999')
                )
                .map((node) => ({ __typename: 'InvoiceEdge' as const, node }));
            return HttpResponse.json({
                data: {
                    tenant: {
                        __typename: 'Tenant',
                        billing: {
                            __typename: 'TenantBilling',
                            invoices: {
                                __typename: 'InvoiceConnection',
                                edges,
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

type Projection = NonNullable<
    TenantBillingProjectionQuery['tenant']
>['billing']['invoices']['edges'][number]['node']['projection'];
const serveProjection = (projection: Projection) =>
    server.use(
        billingGraphql.query<TenantBillingProjectionQuery>(
            'TenantBillingProjection',
            () =>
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
                                                projection,
                                            },
                                        },
                                    ],
                                },
                            },
                        },
                    },
                })
        )
    );
// Like Flow, whose projection starts with an estimate for the rest of today.
const projection = (
    cents: (day: number) => number,
    today = 16
): Projection => ({
    __typename: 'InvoiceProjection',
    days: Array.from({ length: 31 }, (_, index) => ({
        __typename: 'InvoiceDay',
        date: `2026-12-${String(index + 1).padStart(2, '0')}`,
        subtotal: cents(index + 1),
        projected: index + 1 >= today,
    })),
});

// A failed billing field nulls the whole tenant.
const failure = {
    data: { tenant: null },
    errors: [{ message: 'Unavailable', path: ['tenant', 'billing'] }],
};

const cloud: BillingPlan = {
    ...freeTier,
    phase: 'PAID',
    usageTiers: [tier(14, 4464), tier(7)],
};
let planReads: string[];
const servePlan = (plan: BillingPlan) =>
    server.use(
        billingGraphql.query<TenantBillingPlanQuery>(
            'TenantBillingPlan',
            ({ variables }) => {
                planReads.push(variables.tenant);
                return HttpResponse.json({
                    data: {
                        tenant: {
                            __typename: 'Tenant',
                            billing: { __typename: 'TenantBilling', plan },
                        },
                    },
                });
            }
        )
    );

const wrapper = ({ children }: { children: ReactNode }) => (
    <SemanticConfig adapter={() => {}}>
        <MemoryRouter>
            <ContentProvider>
                <UrqlConfigProvider>{children}</UrqlConfigProvider>
            </ContentProvider>
        </MemoryRouter>
    </SemanticConfig>
);
const renderCard = (
    plan: BillingPlan | undefined = cloud,
    alertCents: number | null = null
) =>
    render(
        <ThisMonth plan={plan} planLoading={false} alertCents={alertCents} />,
        { wrapper }
    );
const card = () => within(screen.getByRole('region', { name: 'This month' }));
// Each row's label and charge.
const rows = () =>
    card()
        .getAllByRole('listitem')
        .map(({ textContent }) =>
            textContent
                ?.match(/^(.+?)(−?\$[\d,]+\.\d\d)/)
                ?.slice(1, 3)
                .join(' ')
        );
const expectInCard = (...texts: string[]) => {
    for (const text of texts) expect(card().getByText(text)).toBeTruthy();
};

beforeEach(() => {
    dropFetchSignals();
    vi.setSystemTime('2026-12-16T12:00:00Z');
    useTenantStore.setState({ selectedTenant: 'acmeCo/' });
    planReads = [];
    servePlan(cloud);
    serveProjection(null);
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
                                    capabilities: ['ViewBilling'],
                                },
                            },
                        ],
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
});

afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
});

test('puts every line item in one row, and the rows add up to the total', async () => {
    serveInvoices(() => [
        // A newer manual bill and an unfrozen earlier month aren't this month.
        invoice('2026-12-10', '2026-12-31', [line('Support', 1, 99900)], {
            invoiceType: 'MANUAL',
            extra: null,
        }),
        invoice('2026-11-01', '2026-11-30', [line('November', 1, 88800)]),
        december(
            [
                line('Recurring service charge', 1, 25000),
                line('Data processing (first 10 GBs at $0.50/GB)', 10, 50),
                line('Data processing (next 90 GBs at $0.40/GB)', 3, 40),
                line('Data processing (at $0.30/GB)', 0, 30),
                line('Task usage (first 100 hours at $0.14/hour)', 100, 14),
                line('Task usage (at $0.07/hour)', 21, 7),
                line('Data processing refund', 1, -300),
                line('', 1, -25),
                line(null, 1, 40),
                line('Extra support', 1, 1000),
                line('Free trial credit (2026-12-11 - 2027-01-10)', 1, -700),
                line('Free tier credit ending 2026-12-10', 1, -600),
            ],
            { extra: { processed_data_gb: 12.345, task_usage_hours: 120.5 } }
        ),
    ]);
    renderCard({
        ...cloud,
        phase: 'TRIAL',
        trial: {
            __typename: 'TrialPeriod',
            start: '2026-12-11',
            end: '2027-01-11',
        },
    });

    await card().findByText('$265.82');
    expect(
        card().getByRole('heading', { name: 'Charges for December' })
    ).toBeTruthy();
    expect(card().getByText(/^Dec 1.*16$/)).toBeTruthy();
    expect(rows()).toEqual([
        'Data processing $6.20',
        'Task usage $15.47',
        'Recurring fee $250.00',
        'Free tier −$6.00',
        'Free trial −$7.00',
        'Billing credits −$3.25',
        'Other charges $10.40',
    ]);
    const cents = rows().map((row) =>
        Math.round(Number(row?.replace('−', '-').replace(/[^\d.-]/g, '')) * 100)
    );
    expect(cents.reduce((sum, value) => sum + value, 0)).toBe(26582);

    // Rows open to the lines behind them.
    const toggle = (name: RegExp) =>
        fireEvent.click(card().getByRole('button', { name }));
    expect(card().queryByText('Data processing refund')).toBeNull();
    toggle(/Billing credits/);
    expectInCard('Data processing refund', '−$3.00', 'Credit', '−$0.25');
    toggle(/Billing credits/);
    expect(card().queryByText('Data processing refund')).toBeNull();
    toggle(/Other charges/);
    expectInCard('Extra support', '$10.00', 'Charge', '$0.40');
    toggle(/Free trial/);
    expectInCard('Your trial covers all usage until Jan 11.');
});

test('shows a contract’s full subtotal with its fee and included usage', async () => {
    serveInvoices(() => [
        december(
            [
                line('Recurring service charge', 1, 150000),
                line('Data processing (first 1024 GBs at $0.00/GB)', 1024, 0),
                line('Data processing (at $0.50/GB)', 421, 50),
                line('Task usage (first 1440 hours at $0.00/hour)', 820, 0),
                line('Task usage (at $0.14/hour)', 0, 14),
            ],
            { extra: { processed_data_gb: 1444.6, task_usage_hours: 819.7 } }
        ),
    ]);
    renderCard({ ...marketplacePlan, dataTiers: [tier(0, 1024), tier(50)] });

    await card().findByText('$1,710.50');
    expect(rows()).toEqual([
        'Data processing $210.50',
        'Task usage $0.00',
        'Recurring fee $1,500.00',
    ]);
    expectInCard(
        '421 GB over the 1,024 GB included',
        'Billed at $0.50/GB',
        '820 h of 1,440 h included',
        'Billed after 1,440 h'
    );
    expect(
        card().getByText('$0.50/GB · 421 GB').getAttribute('aria-current')
    ).toBe('true');
});

test('shows nothing to bill when credits exceed the charges', async () => {
    serveInvoices(() => [
        december(
            [
                line('Task usage (first 4464 hours at $0.14/hour)', 1, 14),
                line('Service credit', 1, -5000),
            ],
            { extra: { processed_data_gb: 0, task_usage_hours: 1 } }
        ),
    ]);
    renderCard();

    // The total and data processing.
    expect(await card().findAllByText('$0.00')).toHaveLength(2);
    expect(rows()).toEqual([
        'Data processing $0.00',
        'Task usage $0.14',
        'Billing credits −$50.00',
    ]);
});

test('measures the free tier against its limits', async () => {
    serveInvoices(() => [
        december(
            [
                line('Data processing (at $0.50/GB)', 6, 50),
                line('Task usage (at $0.14/hour)', 744, 14),
                line('Free tier credit', 1, -10716),
            ],
            { extra: { processed_data_gb: 5.8, task_usage_hours: 744 } }
        ),
    ]);
    renderCard(freeTier);

    await card().findByText('$0.00');
    expect(rows()).toEqual([
        'Data processing $3.00',
        'Task usage $104.16',
        'Free tier −$107.16',
    ]);
    expectInCard('5.8 of 10 GB', '744 of 1,488 h');
});

test('shows internal tenants their usage as not billed', async () => {
    let projections = 0;
    server.use(
        billingGraphql.query('TenantBillingProjection', () => {
            projections += 1;
            return HttpResponse.json(failure);
        })
    );
    serveInvoices(() => [
        december([line('Data processing (at $0.50/GB)', 12961, 50)], {
            extra: { processed_data_gb: 12960.4, task_usage_hours: 250 },
        }),
    ]);
    renderCard({ __typename: 'InternalPlan' });

    await card().findByRole('heading', { name: 'Data processed in December' });
    expect(card().getAllByText('13 TB')).toHaveLength(2);
    expectInCard('250 h');
    expect(card().getAllByText('Not billed')).toHaveLength(2);
    expect(card().queryByText(/\$/)).toBeNull();
    expect(projections).toBe(0);
});

const paid = () => [
    december([line('Data processing (at $0.50/GB)', 820, 50)], {
        extra: { processed_data_gb: 820, task_usage_hours: 0 },
    }),
];

test('charts today’s actual charges, then projected days', async () => {
    serveInvoices(paid);
    // A credit that exceeds the first day's charges.
    serveProjection(projection((day) => (day === 1 ? -5000 : day * 2600)));
    renderCard();

    await card().findByRole('figure', {
        name: 'Charges by day: $410 to date, about $806 projected by Dec 31',
    });
    const toDate = card().getAllByLabelText(/to date$/);
    expect(toDate).toHaveLength(16);
    expect(toDate[0].getAttribute('aria-label')).toBe('Dec 1 · $0 to date');
    expect(toDate[14].getAttribute('aria-label')).toBe('Dec 15 · $390 to date');
    // Not the $416 that includes the rest of today's estimate.
    expect(toDate[15].getAttribute('aria-label')).toBe('Dec 16 · $410 to date');
    const projected = card().getAllByLabelText(/projected$/);
    expect(projected).toHaveLength(15);
    expect(projected[0].getAttribute('aria-label')).toBe(
        'Dec 17 · about $442 projected'
    );
});

// The tallest bar is $806, and 8% of the scale stays clear above the highest
// of the bars and the line.
test.each([
    ['above the bars', 100000, 'Alert $1,000', '92.5', '74.6'],
    ['among the bars', 50025, 'Alert $500.25', '57.4', '92.5'],
    ['too far above to draw', 241801, 'Alert $2,418.01 ↑', '100', '92.5'],
])(
    'marks an alert %s',
    async (_, alertCents, label, lineBottom, tallestBar) => {
        serveInvoices(paid);
        serveProjection(projection((day) => day * 2600));
        renderCard(cloud, alertCents);

        const line = await card().findByText(label);
        expect(getComputedStyle(line).bottom).toContain(lineBottom);
        const [bar] = card().getByLabelText(/^Dec 31/).children;
        expect(getComputedStyle(bar).height).toContain(tallestBar);
        card().getByRole('figure', { name: /, alert at \$[\d,.]+$/ });
    }
);

test.each([
    ['is missing', () => serveProjection(null)],
    [
        'fails',
        () =>
            server.use(
                billingGraphql.query('TenantBillingProjection', () =>
                    HttpResponse.json(failure)
                )
            ),
    ],
])('leaves out only the chart when the projection %s', async (_, serve) => {
    serveInvoices(paid);
    serve();
    const { container } = renderCard();

    await card().findAllByText('$410.00');
    await vi.waitFor(() =>
        expect(container.querySelector('.MuiSkeleton-root')).toBeNull()
    );
    expect(card().queryByRole('figure')).toBeNull();
    expect(card().queryByText('Projected')).toBeNull();
    expect(rows()).toEqual(['Data processing $410.00', 'Task usage $0.00']);
    expect(card().queryByRole('alert')).toBeNull();
});

test('has no chart when credits cancel every day', async () => {
    const reads = vi.fn();
    server.events.on('response:mocked', reads);
    serveInvoices(() => [
        december(
            [
                line('Data processing (at $0.50/GB)', 820, 50),
                line('Free trial credit (2026-12-01 - 2026-12-31)', 1, -41000),
            ],
            { extra: { processed_data_gb: 820, task_usage_hours: 0 } }
        ),
    ]);
    serveProjection(projection(() => 0));
    renderCard();

    await card().findByText('820 GB at $0.50/GB');
    await vi.waitFor(() => expect(reads).toHaveBeenCalledTimes(2));
    await act(() => new Promise((resolve) => setTimeout(resolve)));
    expect(card().queryByRole('figure')).toBeNull();
    expect(card().queryByText('Projected')).toBeNull();
});

test('shows a zero total with unused rates and no credits', async () => {
    serveInvoices(() => [
        december([
            line('Data processing (at $0.50/GB)', 0, 50),
            line('Free tier credit', 1, 0),
        ]),
    ]);
    renderCard();

    await card().findByText('0 GB at $0.50/GB');
    expect(card().getAllByText('$0.00')).toHaveLength(3);
    expect(rows()).toEqual(['Data processing $0.00', 'Task usage $0.00']);
});

test('does not show a missing preview as zero', async () => {
    serveInvoices(() => []);
    renderCard();

    await card().findByText("This month's charges aren't available yet.");
    expect(card().queryByText(/\$/)).toBeNull();
});

// Each time is in a different month in one of these zones.
test.each([
    ['2026-12-31T23:30:00Z', 'Asia/Tokyo', 'Charges for December', '$5.00'],
    [
        '2027-01-01T00:30:00Z',
        'America/Los_Angeles',
        'Charges for January',
        '$9.00',
    ],
])('at %s in %s, shows %s', async (now, zone, heading, total) => {
    vi.stubEnv('TZ', zone);
    vi.setSystemTime(now);
    expect(new Date().getMonth()).not.toBe(new Date().getUTCMonth());
    serveInvoices(() => [january, december([line('December', 1, 500)])]);
    renderCard();

    await card().findByRole('heading', { name: heading });
    await card().findAllByText(total);
});

test('moves to the new month at midnight UTC without showing the old charges', async () => {
    vi.useFakeTimers({
        toFake: ['Date', 'setInterval', 'clearInterval'],
        now: new Date('2026-12-31T23:59:30Z'),
    });
    const pending = Promise.withResolvers<void>();
    serveInvoices(async ({ filter }) => {
        if (filter?.dateStart?.gt === '2026-12-31') await pending.promise;
        return [january, december([line('December', 1, 500)])];
    });
    renderCard();
    await card().findAllByText('$5.00');

    act(() => {
        vi.advanceTimersByTime(60_000);
    });
    expect(
        card().getByRole('heading', { name: 'Charges for January' })
    ).toBeTruthy();
    expect(card().getByRole('status')).toBeTruthy();
    expect(card().queryByText('$5.00')).toBeNull();

    pending.resolve();
    await card().findAllByText('$9.00');
});

test('keeps a failed read inside the card', async () => {
    const final = invoice('2026-11-01', '2026-11-30', [line('Usage', 1, 100)], {
        invoiceType: 'FINAL',
        amountDue: null,
        status: null,
        invoicePdf: null,
        hostedInvoiceUrl: null,
    });
    serveInvoices(() => [final]);
    server.use(
        billingGraphql.query<
            TenantBillingInvoicesQuery,
            TenantBillingInvoicesQueryVariables
        >('TenantBillingInvoices', ({ variables }) =>
            // Falls through to the handler above for the rest of the page.
            variables.filter?.invoiceType
                ? HttpResponse.json(failure)
                : undefined
        )
    );
    render(<AdminBilling />, { wrapper });

    await screen.findByText(/There was an error loading this month's charges/);
    expect(
        card().getByRole('heading', { name: 'Charges for December' })
    ).toBeTruthy();
    await screen.findByRole('button', { name: /November 2026/ });
    await screen.findByText('Acme card');
    expect(screen.getByRole('heading', { name: 'Cloud' })).toBeTruthy();
    expect(
        screen.queryByText(
            /There was an error loading your billing information/
        )
    ).toBeNull();
});

test('never shows the previous tenant’s charges', async () => {
    const pending = Promise.withResolvers<void>();
    serveInvoices(async ({ tenant }) => {
        if (tenant === 'acmeCo/') return [december([line('Usage', 1, 500)])];
        await pending.promise;
        return [];
    });
    render(<AdminBilling />, { wrapper });
    await screen.findAllByText('$5.00');

    act(() => useTenantStore.setState({ selectedTenant: 'otherCo/' }));
    await screen.findByRole('status', { name: /this month's charges/ });
    expect(screen.queryByText('$5.00')).toBeNull();
    pending.resolve();
    await card().findByText("This month's charges aren't available yet.");
    expect(screen.queryByText('$5.00')).toBeNull();
});

test('reads the plan once, and keeps the charges when that read fails', async () => {
    serveInvoices(paid);
    const { unmount } = render(<AdminBilling />, { wrapper });
    await screen.findByText('820 GB at $0.50/GB');
    expect(planReads).toEqual(['acmeCo/']);
    unmount();

    server.use(
        billingGraphql.query('TenantBillingPlan', () =>
            HttpResponse.json(failure)
        )
    );
    render(<AdminBilling />, { wrapper });
    await screen.findByText(/Unable to load your billing plan/);
    await card().findByText('820 GB used');
    expect(rows()).toEqual(['Data processing $410.00', 'Task usage $0.00']);
});
