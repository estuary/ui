# External Integrations

## Supabase

PostgreSQL database, Edge Functions, and auth.

- Single anonymous client created in `GlobalProviders.tsx`
- Auth state synced to `UserStore` via `onAuthStateChange` listener
- Both Tables and RPCs are consistently used
- REST queries wrapped in `src/api/` for error handling and retry logic
- Integrated with SWR via `@supabase-cache-helpers/postgrest-swr` (LRU cache, 500-entry limit)

**Gotcha:** LogRocket must be initialized before the Supabase client. LogRocket patches `fetch` on init; if Supabase loads first its requests won't be captured. Both are initialized in `GlobalProviders.tsx` — order matters.

---

## GraphQL Server

Real-time catalog data (alerts, live specs, shard status).

- Configured via the `VITE_ESTUARY_API_URL` base URL, with the `/api/graphql` path appended in `src/utils/env-utils.ts`
- URQL client library
- Pagination via before/after cursors
- GraphiQL explorer available at `http://localhost:3000/test/gql` in development

See `docs/GRAPHQL.md` for the full migration status and usage patterns.

---

## Data-Plane-Gateway

Task and shard management.

- Bundled as a local `.tgz` file in `__inline-deps__/`
- Provides `JournalClient` for logs, stats and data previews, and `ShardClient` for shard status
- 3-second timeout on `list()` operations

**Gotcha:** Data-plane tokens expire. Check `shouldRefreshToken()` on errors and re-authenticate before retrying the request.

### Task logs

`src/api/taskLogs/index.ts` uses `authorizeTask` for each page or live connection. The worker reads the authorized task journal directly from the broker. It applies level, event time and literal text filters locally. A narrow time range still requires scanning the intervening bytes because event times can be out of order.

`scan.ts` reads backwards from the journal head until it finds 100 matches or reaches the oldest retained record. A rare or absent term can download the entire journal. `journal.ts` fetches ranges of up to 1 MiB and caches up to 8 MiB of the newest data in the worker. Each search rechecks the retained range.

The toolbar counts bytes read for the current page, including cached ranges. The worker reports partial downloads but checkpoints only complete lines. Stop and retry preserve the remaining row count and byte offset. Follow starts at the original head, even if the user switches to live logs during a search. Changing the task or user terminates the worker.

---

## Monaco Editor

Code editing for JSON/SQL; also used for rendering schemas, data previews, and advanced config views.

- Workers must be configured in `src/index.tsx` **before** React renders — this is already done, do not move it
- Custom worker setup for JSON language services (see `MonacoEnvironment` in `src/index.tsx`)

---

## LogRocket

Session recording for support and debugging.

- **Must initialize before Supabase** to capture network requests (see Supabase section above)
- Initialized in `GlobalProviders.tsx`
- Error boundaries report to LogRocket via `logRocketEvent(CustomEvents.ERROR_BOUNDARY_DISPLAYED)`
