# 01 — Worker scaffold serves the Site unchanged

**What to build:** Introduce the Worker script itself and the project scaffolding around it (`package.json`, `tsconfig.json`, Vitest), while keeping the existing Site's behavior byte-for-byte identical. `wrangler.jsonc` gains a `main` script and an explicit `ASSETS` binding name. `.assetsignore` excludes everything that isn't part of the public Site (`src/`, `docs/`, `.scratch/`, `package.json`, `package-lock.json`, `tsconfig.json`, `wrangler.jsonc`, `CONTEXT.md`, `node_modules/`). `src/worker.ts` exports a root Hono app whose only behavior right now is falling through every request to `env.ASSETS.fetch(request)`. No `/tools/*` routes exist yet — that's ticket 02.

This ticket establishes the test seam (Hono's `app.request()` against the exported root app, with `env.ASSETS` stubbed as a fake `Fetcher`) that every later ticket's tests build on.

**Blocked by:** None — can start immediately

**Status:** ready-for-agent

- [x] Given the repo before this change, when `wrangler.jsonc` and `src/worker.ts` are added, then `wrangler dev` still serves `index.html`, `css/`, `js/`, and `images/` exactly as before, with no visible change to the Site.
- [x] Given the root Hono app exported from `src/worker.ts`, when a request is made to any path (e.g. `/`, `/index.html`, `/css/site.css`), then it is passed through to the stubbed `ASSETS` fetcher and that fetcher's response is returned unchanged.
- [x] Given `.assetsignore` is in place, when the static-assets binding resolves a request, then `src/`, `docs/`, `.scratch/`, `package.json`, `package-lock.json`, `tsconfig.json`, `wrangler.jsonc`, and `CONTEXT.md` are never servable as public files.
- [x] Given the new `test` script (`vitest run`), when it is run, then it passes and exercises the root Hono app via `app.request()` with no live Workers runtime required.

## Comments

Implemented on branch `tools-section/01-worker-scaffold`. Code review (medium) surfaced that `.assetsignore` also needed `CLAUDE.md` and `vitest.config.ts` — both new repo-root files not itemized in spec.md's Implementation Decisions list, but in scope of User Story 12's intent (no source/config/docs file publicly servable). Verified via `wrangler dev`: those paths now 404, `index.html`/`css/`/`js/` are byte-identical to before. Also verified empirically that Cloudflare's default asset-router precedence serves matching static paths directly without invoking the Worker (confirmed with a temporary `console.log` in the handler) — this is not a defect; it's exactly the desired behavior per ADR-0001, achieved without `assets.run_worker_first`, and unmatched paths (e.g. future `/tools/*`) do reach the Worker.
