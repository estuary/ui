# What is flow-web doing in here?

We could install this from https://github.com/estuary/flow/releases/tag/dev-next directly and it could be okay. However, it _might_ cause an issue during a `npm ci` build when that changes sha.

Until we have a way to pin to a specific version we are inlining it.

# Where did data-plane-gateway go?

The `data-plane-gateway` client used to be vendored here as a tarball. Its source now lives in `src/services/gazette/`; see `docs/INTEGRATIONS.md`.
