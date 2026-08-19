import { Hono } from "hono";
import { myFeed } from "./my-feed";

export type ToolEntry = {
  slug: string;
  app: Hono;
  meta: { name: string; description: string };
};

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderIndex(registry: ToolEntry[]) {
  const items = registry
    .map((tool) => {
      const slug = escapeHtml(tool.slug);
      const name = escapeHtml(tool.meta.name);
      const description = escapeHtml(tool.meta.description);
      return `<li><a href="/tools/${slug}">${name}</a> — ${description}</li>`;
    })
    .join("");

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>Tools</title>
  </head>
  <body>
    <h1>Tools</h1>
    <ul>${items}</ul>
  </body>
</html>`;
}

export function createToolsApp(registry: ToolEntry[]) {
  const app = new Hono();

  app.get("/", (c) => c.html(renderIndex(registry)));

  for (const tool of registry) {
    app.route(`/${tool.slug}`, tool.app);
  }

  app.all("*", (c) => c.notFound());

  return app;
}

const registry: ToolEntry[] = [myFeed];

export const toolsApp = createToolsApp(registry);
