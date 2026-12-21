# AGENTS.md

Guidance for coding agents in this repository. Setup and local run: see `README.md`.

## Tests and documentation

- During development, do not add, update, or suggest changes to tests or documentation unless the user explicitly asks. This includes draft PRs opened for self-review. You can still run existing tests and read the docs.
- Once the implementation has settled and the PR is nearly ready for peer review, suggest an update only if you can point to a specific gap, such as untested behavior or outdated instructions. If there’s no gap, skip the suggestion. Wait for the user’s go-ahead before making edits.

## Docs Index

Read the matching doc before you work in an area:

- `docs/STATE.md` — Zustand store composition, hydration, workflow state machines
- `docs/REACT.md` — context, hooks, code splitting, error boundaries
- `docs/GRAPHQL.md` — URQL patterns; PostgREST → GraphQL migration status
- `docs/ROUTING.md` — routes (`src/app/routes.ts`), guards, URL param conventions
- `docs/JSONFORMS.md` — connector form renderer pipeline, custom annotations, AJV
- `docs/ERROR_HANDLING.md` — error flow, display components
- `docs/INTEGRATIONS.md` — Supabase, Data-Plane-Gateway, Monaco, LogRocket; initialization order
- `docs/BUILD.md` — Vite plugins
- `docs/TESTING.md` — test scenarios; Vitest unit tests in `src/**/__tests__/`, Playwright E2E in `playwright-tests/`
- `docs/ENV.md` — env var files and load order
- `docs/INFINITE_LOOP_PATTERNS.md` — Zustand selector patterns that cause infinite renders

## Conventions / Gotchas

- Read auth state from `useUserStore` (`src/context/User/useUserContextStore.ts`), not `supabaseClient.auth.getUser()`.
- Encrypted fields break discriminator matching. Use the matcher in `src/forms/shared.ts`.
- Hydrated stores: `setActive(true)` on mount, `setActive(false)` on unmount. Hydration setters silently discard writes while inactive; this stops late fetches from writing stale data into the global store. (This all becomes less relevant as we depend more on graphcache for server data instead of copying into our own stores.)
- On data-plane errors, check `shouldRefreshToken()` and re-authenticate before retry.
- Trial collections cannot be deleted; `useTrialCollections()` handles them.
- Use the correct binding index mapping when you cross-reference client and server errors — see the comments on `ResourceConfig.meta` in `src/stores/Binding/types.ts`.
- After adding a workflow or changing a `uses:` line, run `gh actions-lock` and commit `.github/workflows/actions.lock` with the change. Install it with `gh extension install github/gh-actions-lock --pin v0.5.1`, the version CI pins. Reference actions by exact release, such as `actions/checkout@v4.4.0`.

## In-Flight Migrations

- New code uses named exports; use a default export only where the consumer requires one
- PostgREST → GraphQL (`docs/GRAPHQL.md`)
- The intent is to remove `react-intl`: no new message keys in `src/lang/en-US/`; write new copy as plain strings. When you touch a component that uses react-intl, ask if you should remove the dependency.
- Design tokens: global tokens (values two unrelated components would consume — palette, spacing, radii, z-indexes) go in the augmented MUI theme; component-scoped styling colocates with its component and composes theme tokens rather than raw values. The loose exported consts in `src/context/Theme.tsx` migrate accordingly: theme keys if global, colocation if single-consumer. See header comments in `Theme.tsx`.
- Store narrowing: stores hold client editing/UI state only — server data belongs to URQL graphcache. When you touch a store that mirrors copies results (hydration slices, `useEffect` copies), take the opportunity to narrow its responsibilities rather than extend the pattern.
- Store selectors: select one value per store hook call; multi-field or derived selections live in named hooks in the store's `hooks.ts` (`docs/STATE.md`). When you touch an inline `useShallow` selector, ask if you should migrate it.
- `src/components/inputs/PrefixedName/` is freeze-and-replace: do not modify it, even for small fixes; migrate consumers to simpler replacements, then delete it
