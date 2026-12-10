# Semantic UI events

`src/context/SemanticTree.tsx` configures `react-semantic-tree` and sends events through `src/services/analyticsClient.ts`. The provider surrounds the outer error boundary so recovery controls can also emit events. Route page views are tracked separately; query parameters and URL hashes are excluded.

UI events describe user intent and navigation. Business outcomes (publication success, creation, deletion, authentication success, etc.) belong on the backend. Do not infer outcomes from a click or add duplicate outcome events here.

## Coverage

- Entity lists: search interaction, sort, pagination, row selection, details/edit navigation, exports, and bulk actions.
- Connector selection: cards, protocol filters, search, and documentation.
- Task workflows: discovery, testing, publishing, confirmations, bindings, field selection, source/resource settings, and naming strategy.
- Transformations and schemas: language, SQL generation/application, source selection, schema/key editing, and uploads.
- Entity monitoring: tabs, statistics filters, logs, data previews, history/diffs, status details, and notifications.
- Configuration forms: selectors, projection editing/redaction, OAuth, secret entry/reveal/clear/upload/save, and date/time controls.
- Authentication: provider selection, magic links/OTP, SSO, application consent, and marketplace subscription submission.
- Shared controls: menus, help, table columns, form options, clipboard actions, legal section links, and error recovery. Existing navigation, administration, billing, onboarding, and support instrumentation remains in place.

## Adding controls

Use `useLeaf` on the actual interactive DOM element. Give each repeated item its own component/hook instance; a single ref attached to a mapped list only tracks one item. The wrappers in `src/components/shared/Semantic/Controls.tsx` provide this for common MUI controls.

Use stable action labels and narrow metadata such as entity type, catalog name, connector ID, column, selected count, or an enumerated setting. Never include entered search text, email input, credentials, secret values, authorization tickets, copied values, documents, SQL, schema bodies, or raw errors. Text/secret inputs may track focus or interaction without recording their contents. Hover and visibility follow the provider defaults unless overridden on a leaf.

Native event collection follows DOM ancestry. Use `SemanticDialog`, `SemanticMenuSurface`, or a `Branch` inside other portals to preserve the semantic path. Nested leaves take precedence over parent click leaves, so clicking connector documentation does not also emit connector selection.

The clipboard components supply a generic event when no ref is provided. Callers that provide a semantic ref own the more specific event; do not attach two semantic refs to the same node.

The tests in `src/components/shared/Semantic/__tests__/` cover portal paths, nested clicks, independent mapped refs, confirmation metadata, and secret/clipboard privacy. OAuth consent tests also verify that analytics excludes request tickets and session tokens.
