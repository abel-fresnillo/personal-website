# 02 — Tools index and empty routing contract

**What to build:** The Tools routing skeleton, with no real Tool registered yet. `src/tools/index.ts` holds the Tools registry (an array of `{ slug, app, meta }`) and mounts each entry's sub-app at `/tools/<slug>` in the root Hono app from ticket 01. It also serves `/tools` itself, rendering the registry as the Tools index page. With the registry empty, `/tools` renders an (empty) index and any `/tools/<name>` request 404s. This proves the routing/mounting contract — the shape every future Tool (including My Feed in ticket 03) plugs into — independent of any specific Tool's implementation.

**Blocked by:** 01 — Worker scaffold serves the Site unchanged

**Status:** ready-for-agent

- [x] Given the Tools registry is empty, when a request is made to `GET /tools`, then it returns 200 with a Tools index page body.
- [x] Given no tool is registered under a given slug, when a request is made to `GET /tools/<unregistered-name>`, then it returns 404.
- [x] Given a request to any path outside `/tools/*`, when it is made, then it still falls through to the stubbed `ASSETS` fetcher exactly as in ticket 01 (fallthrough behavior is unaffected by mounting the Tools sub-app).
- [x] Given the registry's `{ slug, app, meta }` shape, when a new entry is added to it, then its sub-app becomes reachable at `/tools/<slug>` with no other code changes required (verified by a test-only fixture tool in this ticket's test suite, not a real Tool).

## Comments

Implemented on branch `tools-section/02-tools-index-and-empty-routing-contract`. `src/tools/index.ts` exports `createToolsApp(registry)`, which mounts each entry at `/<slug>` and adds its own trailing `app.all("*", notFound)` — needed because Hono flattens `.route()`-mounted sub-apps into the parent's router, so without an explicit catch-all inside the sub-app, an unmatched `/tools/<name>` would fall through to the root app's own `app.all("*")` (the `ASSETS` fetcher) instead of 404ing. Code review (medium) flagged that `renderIndex` interpolated tool `slug`/`name`/`description` into HTML unescaped; fixed with an `escapeHtml` helper and a regression test, since this rendering path is the contract every future tool's metadata flows through.
