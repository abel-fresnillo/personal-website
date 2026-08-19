# Tools render server-side HTML, not a client-rendered API

Each Tool needs to produce a page. We considered exposing a JSON API per tool with a separate client-side bundle (React/vanilla) fetching and rendering it, which would allow richer future interactivity.

We chose server-rendered HTML instead: each Tool's Hono handler returns HTML directly, computed in the Worker. Nothing in the current or planned tools (e.g. My Feed: "show top 5 articles") needs client-side interactivity, and this keeps the whole stack to one build step — the Worker's own TypeScript bundling. A future tool that genuinely needs a rich interactive UI can introduce a client bundle for itself without requiring the others to restructure.
