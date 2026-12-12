# Billing page redesign

**Ship one useful change at a time on the existing Billing page.** Overview should explain the plan, charges, invoices and payment. Usage should answer where those charges came from. Judge every intermediate page by asking “If work stopped here, would this still be an improvement?”

## Pick up here

**2026-12-12 · [Inline invoices #2253](https://github.com/estuary/ui/pull/2253) is a draft against [main at 7c52f6d](https://github.com/estuary/ui/commit/7c52f6d7385083ec3645cb9863df4ebdf2a85351).** The monthly graph sits above the expandable list. Each invoice opens independently. **View invoice** and **Download PDF** are text links in the expanded footer. The hosted page handles payment. The PDF is the invoice. Receipts use a separate payment field. Show the service period because the API has no issue date. Leave unknown payment status blank.

**Verified locally on [5008c93](https://github.com/estuary/ui/commit/5008c936c2a146a980287d049345ef03eef0c7e3).** Compared the original mock and rendered rows at the same width. Checked keyboard access, simultaneous expansion, links, long manual items, credits, pagination and tenant changes in Chrome with synthetic responses in light and dark themes. All 641 tests passed, plus typecheck, lint, formatting, production build and deployed schema check. Live Stripe and production remain unverified. Review [the screenshots and checks](https://github.com/estuary/ui/pull/2253) before merging.

**Next proposed PR — show the plan.** Check deployed plan terms against the approved plan states, including trial, self-serve, contract, internal and marketplace billing. Add the plan summary above the current graph without waiting for payment, forecast, alerts or Usage. Keep [the original draft](https://github.com/estuary/ui/commit/abca44b05edc2ced1b1ac291c96d0fd46006277f) as a reference. Its [schema check failed](https://github.com/estuary/ui/actions/runs/48823780558/job/150120129296) on `Invoice.projection`.

## How to work across sessions

- **Start** by reconciling this page with current main, open PRs including drafts, and the relevant deployed API. State the one visible outcome, what can be deleted and what stays out. Follow the latest product decision when it supersedes this plan. Move unrelated discoveries to the queue.
- **Check every slice against the approved “Billing page, simplified” mock** shared November 9 and approved November 19, 2026. Open it and compare the same states at a similar width. Match the information, hierarchy, interactions and placement. Pixel differences are fine. Record any API limitations or deliberate deviations in the PR. The [Overview](https://github.com/estuary/ui/blob/ca7d18b410fd5dc136d67438750641797d8d083b/overview-contract-dark.png) and [Usage](https://github.com/estuary/ui/blob/ca7d18b410fd5dc136d67438750641797d8d083b/usage-dark.png) screenshots show #2207’s implementation and can drift from the approved design.
- **During review**, show the whole intermediate page. Check keyboard and narrow layouts, light and dark themes, tenant changes, view-only access and error recovery. Run focused tests and the applicable typecheck, lint, build and [schema checks](../docs/GRAPHQL.md).
- **At handoff**, update the date, current work and next concrete step above. Update only the affected rows below. Record the branch or PR, observed result, checks actually run and remaining blocker. Distinguish local, in review, merged and verified in production. If a decision changes, replace it and explain why in one sentence. Git keeps the history.

## Design principles

- **A PR earns its place by making the current page better.** Extract from [#2207](https://github.com/estuary/ui/pull/2207) against main. Retire the UI it replaces in the same change. Avoid a second route, a foundation PR full of unused helpers or a final switch. Reuse existing controls and introduce shared code when there are real consumers.
- **Make the numbers agree.** Use the current UTC PREVIEW invoice subtotal for charges so far, chart actuals and alert progress. Show fees, usage and credits once. Label payable amounts and forecasts separately. Missing data stays unknown. Use the original period’s amounts for history. Leave pricing and extrapolation to Flow.
- **Keep failures and state local.** Keep the tenant-keyed permission gate above both tabs. Separate viewing, billing edits and alert management. Keep server results in URQL and drafts and expansion state local. A Stripe failure should leave charges readable. Never revive a null tenant through a global cache override.
- **Load only what the screen needs.** Overview can show measured GB and task hours without fetching every task. Bound expensive reads, request Stripe details only for visible history pages and make writes follow an explicit action.

## Delivery tracker

The order is a recommendation. Plan and Payment can ship independently. Once actuals are accurate, forecast and alerts can ship in either order. Each Usage row is its own review.

| Status | Change | Scope and exit check |
| --- | --- | --- |
| [Draft #2253](https://github.com/estuary/ui/pull/2253) | Inline invoices | Keep the [four-row Stripe query and separate six-month read](../src/hooks/billing/useBillingInvoices.ts). Check that changing pages or tenants clears the previous invoice and its links. Recheck pagination when [URQL #2250](https://github.com/estuary/ui/pull/2250) lands. |
| Next | Plan | Show [plan terms](https://github.com/estuary/flow/pull/3609), trial dates, tiers, included quantities and collection method. Keep the header independent of payment and forecast reads. Distinguish marketplace and separately invoiced fees. |
| Ready | Payment | Summarize contact and the explicit primary method. Keep contact-first Add, all saved methods, tax and address edits. Prefer this before tabs because [PaymentMethods](../src/components/admin/Billing/PaymentMethods.tsx) creates a setup intent on mount. Returning to Overview must never reopen Add or create another intent. |
| Ready with existing fields | This month and tabs | Filter explicitly for the current PREVIEW so a newer manual bill cannot displace it. Show actuals and move the existing graph intact to Usage. Keep Overview the default and preserve tenant, URL parameters and the add-payment route. Mount only the active tab. If tabs land before Payment, handle setup and deep-link consumption here. |
| Verify deployment | Forecast | Check [Flow #3682](https://github.com/estuary/flow/pull/3682) and [#3779](https://github.com/estuary/flow/pull/3779). Use the [updated mapping](https://github.com/estuary/ui/commit/e6309ea97bc784b4de8fff6247e265e1d53d8bcb) in a preview-only query. Show `projection.subtotal` and cumulative `projection.days`. Preserve actuals if the estimate fails. |
| Verify deployment | Spend alert | Check [Flow #3769](https://github.com/estuary/flow/pull/3769), evaluator parity, [alert management permissions](https://github.com/estuary/flow/pull/3805) and tenant-root recipients. Enforce the recurring-fee minimum in the client on create, edit and re-enable. Keep Disable available and preserve unrelated settings. |
| After tabs | Usage periods | Query tenant totals alone for preset periods. Preserve six-month history and use invoice amounts for historical dollars per [#2172](https://github.com/estuary/ui/issues/2172). Retire the old months query only after replacing both graph and wrapper. |
| After periods | Usage by task | Bound queries. Add search, kind filters, sorting, pagination and the Overview link. Reconcile with tenant totals and identify unattributed usage. |
| After tasks | Export | Match table filters, period, units and granularity. Bound large exports. |
| Open decision | Task costs | In a trial fixture the draft produced $25 monthly and $0 daily for the same usage. Resolve [daily credits](https://github.com/estuary/flow/blob/9a6ebef9d253c61ea74a8f1c2ad86b3538bc7255/crates/billing-types/src/calculate.rs#L86-L179), tiers and rounding before showing dollars. Require daily, monthly and exported totals to reconcile. |

**Open alert boundary.** A warning alone is insufficient. Reject thresholds below the recurring fee. Proposed rule for equality is to require strictly more because [the evaluator fires at equality](https://github.com/estuary/flow/blob/8464371e6e42f46bd2a8c8a145eb100ab05f6a52/crates/agent/src/tenant_controller/billing_threshold.rs#L55-L96). Test $500.24, $500.25 and $500.26 against a $500.25 fee. Validate exact integer cents on Save and Enter. A missing fee differs from a verified zero.

**Finish** when each row has shipped or has an explicit decision to drop or defer it, remaining product requirements have owners, and the draft can be retired without losing work. Move lasting conventions into the relevant docs and remove the active-plan pointer from `AGENTS.md`.
