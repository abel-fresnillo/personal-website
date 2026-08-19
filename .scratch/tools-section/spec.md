**Status:** ready-for-agent

# Tools Section — Structural Scaffold

## Problem Statement

Abel has a static personal website he's happy with (design and content) and wants a private area only he can reach, where he can deploy small personal utilities ("Tools") he builds with Claude Code over time — starting with a placeholder for "My Feed" (a future tool that will surface top articles from people he follows). Today the site is pure static HTML/CSS/JS with no Worker script running at all (Cloudflare just serves files), so there is no place for dynamic, authenticated behavior to live, and no established pattern for how a new tool gets added, secured, or discovered.

## Solution

Introduce a single Worker script that serves both the existing static Site (unchanged) and a new authenticated Tools section under `/tools/*`. Cloudflare Access gates the entire `/tools/*` path at the edge. Inside the Worker, a Hono root app mounts each Tool as its own Hono sub-app at `/tools/<tool-name>` and falls through to the existing static-assets binding for every other path. A `/tools` index page lists all registered tools. This spec covers the platform/scaffold itself, proven end-to-end with one minimal stub tool (My Feed) — not My Feed's real functionality.

Domain terms used below (`Site`, `Tools`, `Tool`, `Tools index`) are defined in `CONTEXT.md`. Architectural decisions referenced below are recorded in `docs/adr/0001`–`0004`.

## User Stories

1. As Abel, I want the existing Site to keep behaving and looking exactly as it does today, so my current design work isn't put at risk by this change.
2. As Abel, I want a single Worker to serve both the Site and the Tools section, so I only have one project to build and deploy.
3. As Abel, I want any request outside `/tools/*` to be served exactly as it is today (via the static-assets binding), so the marketing site continues to work identically.
4. As Abel, I want `/tools/*` protected by Cloudflare Access, so only I can ever reach any Tool.
5. As Abel, I want unauthenticated requests to `/tools/*` to never reach Worker/Tool code, so Access enforcement is the sole gate and nothing in the code path assumes auth is optional.
6. As Abel, I want to visit `/tools` and see a list of the Tools I've built, so I can find them without memorizing every URL.
7. As Abel, I want each Tool reachable at a predictable `/tools/<tool-name>` URL, so the structure stays consistent as more Tools are added.
8. As Abel, I want to add a new Tool by writing one small, self-contained module, so extending the Tools section over time is cheap and doesn't require touching unrelated code.
9. As Abel, I want each Tool to declare its own name and short description, so the Tools index can list it automatically with no manual duplication elsewhere.
10. As Abel, I want each Tool to render its own server-side HTML, so no separate client-side build pipeline is needed for tools like this.
11. As Abel, I want a Tool to be able to add its own storage (KV/D1/etc.) independently when it needs one, so tools with different persistence needs don't force shared infrastructure onto tools that don't need it.
12. As Abel, I want the repo's source, config, and docs files (e.g. `src/`, `package.json`, `tsconfig.json`, `docs/`, `CONTEXT.md`) to never be servable as public static assets, so nothing beyond the actual site is accidentally exposed.
13. As Abel, I want a minimal "My Feed" stub registered at `/tools/my-feed`, so the Tools structure is proven end-to-end with a real (if placeholder) example before I build its real functionality.
14. As Abel, I want the Worker written in TypeScript, so I get type safety while building Tools with Claude Code.
15. As Claude Code extending this repo later, I want the Tool contract (a Hono sub-app + `{name, description}` metadata) documented and consistently followed, so adding Tool #2, #3, etc. follows an established pattern instead of reinventing structure each time.
16. As Abel, I want to run the site and Tools locally via `wrangler dev`, so I can preview changes before deploying.
17. As Abel, I want deploys to keep happening through Cloudflare's existing git-connected build (Workers Builds), so pushing to the connected branch still produces a working deployment without new manual steps.
18. As Abel, I want `/tools/my-feed` to render without errors even though the real feed-fetching logic doesn't exist yet, so the stub proves the contract without pulling in out-of-scope work.
19. As Abel, I want a request to an unregistered `/tools/<unknown-name>` to 404 cleanly, so the routing behaves predictably as the tool set grows.
20. As a maintainer, I want the Worker's routing/mounting behavior covered by tests that don't require a live Workers runtime, so regressions in fallthrough or tool mounting are caught cheaply and fast.

## Implementation Decisions

- **`wrangler.jsonc`**: add `"main": "src/worker.ts"`. Keep `"assets": {"directory": "."}` but add an explicit binding name (`"binding": "ASSETS"`) so the Worker script can reference `env.ASSETS` for fallthrough.
- **`.assetsignore`** (new, repo root): excludes everything that isn't part of the public Site — `src/`, `docs/`, `.scratch/`, `package.json`, `package-lock.json`, `tsconfig.json`, `wrangler.jsonc`, `CONTEXT.md`, `node_modules/`. Keeps the entire existing Site (ADR-0001: "Site stays static, untouched") reachable at the same paths with zero file moves.
- **`package.json`** (new): `hono` as a dependency; `typescript` and `wrangler` as dev dependencies. Scripts: `dev` (`wrangler dev`), `deploy` (`wrangler deploy`), `test` (`vitest run`).
- **`tsconfig.json`** (new): targets the Workers runtime; includes `@cloudflare/workers-types`.
- **`src/worker.ts`** (new): the Worker entry point. Exports a root Hono app that mounts the Tools sub-app (from `src/tools/index.ts`) at `/tools`, and falls through to `env.ASSETS.fetch(request)` for every unmatched path (per ADR-0001).
- **Tool contract**: a Tool is a module exporting a Hono sub-app plus `{ name: string, description: string }` metadata (per ADR-0003, ADR-0004, and `CONTEXT.md`'s `Tool` definition). This is the shape every future tool follows.
- **`src/tools/index.ts`** (new): holds the registry of Tools (an array of `{ slug, app, meta }`), mounts each tool's sub-app at `/tools/<slug>`, and serves `/tools` itself by rendering the registry as the Tools index page (per `CONTEXT.md`'s `Tools index` definition).
- **`src/tools/my-feed/index.ts`** (new): the My Feed stub — a Hono sub-app whose only route (`GET /`) renders a static placeholder page (e.g. "My Feed — coming soon"), plus its `{name, description}` metadata for the index. No feed-fetching, no external requests, no storage.
- **Cloudflare Access**: enforced entirely outside this repo's code, via a Zero Trust Access application/policy scoping `abelfresnillo.com/tools*` to Abel's identity (email OTP or equivalent). Not configurable from code — a manual dashboard step (see Further Notes).
- No KV/D1/Durable Object bindings are added in this change (per the earlier interview decision — storage is added per-tool, only when a tool actually needs it).

## Testing Decisions

- **Framework**: Vitest — no test framework exists in the repo yet (this introduces the first tests), and Vitest is the natural fit for a TypeScript/Hono Worker project.
- **Seam**: the root Hono app exported from `src/worker.ts`, exercised via Hono's built-in `app.request(path, init, env)` helper — the same `fetch` contract Cloudflare invokes in production, run in-process with no live Workers runtime required. `env.ASSETS` is stubbed as a fake `Fetcher` whose `fetch()` returns a recognizable sentinel `Response`, so tests can assert that fallthrough happened without needing real static files on disk.
- **What's covered at this seam**:
  - A request to a path outside `/tools/*` is passed through to the stubbed `ASSETS` fetcher.
  - `GET /tools` returns 200 and its body lists every registered tool's name (currently just My Feed).
  - `GET /tools/my-feed` returns 200 from the My Feed sub-app.
  - `GET /tools/<unregistered-name>` returns 404.
- **Good tests here** assert on response status/body content (external behavior of the routing layer), not on internal Hono wiring or the registry's internal shape.
- **Explicitly not covered by automated tests** (see Out of Scope): Cloudflare Access enforcement (edge/dashboard-configured, not part of the Worker's code); the existing Site's static content/markup (unchanged, already working); My Feed's real feed-fetching behavior (doesn't exist yet).
- **Prior art**: none in this repo — this establishes the pattern (test the exported root Hono app via `app.request()`) that future tool-specific tests should also follow.

## Out of Scope

- My Feed's real functionality — fetching, ranking, and rendering actual articles from followed people. Placeholder-only in this spec; a future spec.
- Configuring the Cloudflare Access application/policy itself in the Zero Trust dashboard — a manual ops step, not code in this repo.
- Any redesign of the existing Site's look, content, or markup.
- Client-side interactivity or a client-side JS framework for Tools (per ADR-0004, Tools are server-rendered).
- Provisioning any shared KV/D1/storage (per the earlier interview decision — added per-tool, on demand).
- Any CI/CD changes beyond what's needed for Cloudflare's existing git-connected build to keep working (no GitHub Actions or other pipeline introduced).
- Any Tool other than the My Feed stub.

## Further Notes

- After this ships, Abel needs to manually create a Cloudflare Access application/policy scoping `abelfresnillo.com/tools*` to his own identity in the Zero Trust dashboard — this cannot be done via code in this repo, and the Tools section is *not* actually secured until that manual step is done.
- Relevant ADRs: `docs/adr/0001` (single Worker for Site + Tools), `0002` (Cloudflare Access for auth), `0003` (Hono for routing), `0004` (server-rendered Tools).
- Relevant `CONTEXT.md` terms: `Site`, `Tools`, `Tool`, `Tools index`.
