# 03 — My Feed stub proves the Tool contract end-to-end

**What to build:** The first real Tool, registered through the contract established in ticket 02, proving the whole platform (scaffold → routing → Tool contract) end-to-end. `src/tools/my-feed/index.ts` exports a minimal Hono sub-app with `{ name, description }` metadata and a single `GET /` route that renders a static placeholder page (e.g. "My Feed — coming soon"). It is added to the registry from ticket 02. No feed-fetching, no external requests, no storage — that's out of scope, per the spec.

**Blocked by:** 02 — Tools index and empty routing contract

**Status:** ready-for-agent

- [ ] Given My Feed is registered in the Tools registry, when a request is made to `GET /tools/my-feed`, then it returns 200 with the placeholder page body.
- [ ] Given My Feed is registered, when a request is made to `GET /tools`, then the Tools index page body includes My Feed's name and description.
- [ ] Given the My Feed sub-app has only its placeholder route, when any request other than `GET /` is made to `/tools/my-feed/*`, then it behaves per Hono's normal sub-app routing (no feed-fetching or storage logic exists).
- [ ] Given this ticket is complete, when `wrangler dev` is run locally, then `/tools/my-feed` renders the placeholder without errors, proving the stub end-to-end.
