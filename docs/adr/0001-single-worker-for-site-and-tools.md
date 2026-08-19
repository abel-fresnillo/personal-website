# Single Worker serves both the Site and Tools

Today `wrangler.jsonc` is assets-only (no `main` script) — Cloudflare just serves static files. Adding the private Tools section (`/tools/*`) requires a Worker script to run for the first time. We considered giving Tools its own separate Worker service, routed alongside the existing static-assets Worker, so Site and Tools could deploy/rollback independently.

We chose instead to add a `main` script to this same repo/project: it handles `/tools/*` routes and falls through to the `ASSETS` binding for everything else. This is a solo-maintained personal project — independent deployability buys nothing here, while a single repo/config/deploy keeps adding future tools cheap (each is just a new route/module).
