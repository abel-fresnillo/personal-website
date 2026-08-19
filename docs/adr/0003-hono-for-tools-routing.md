# Hono routes requests within the Tools Worker

The Worker needs to dispatch `/tools/*` requests to individual Tools, and more Tools will be added over time. We considered a hand-rolled `fetch` handler with an if/switch on `url.pathname`, keeping the site dependency-free as it is today.

We chose Hono instead — a router built specifically for Cloudflare Workers' constraints (no heavy framework/cold-start cost). Each Tool is a Hono sub-app mounted at `/tools/<tool-name>`, giving every future tool the same routing/param-parsing contract instead of reinventing it per tool.
