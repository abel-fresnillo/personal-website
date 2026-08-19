import { Hono } from "hono";
import { renderToolsPage } from "./layout";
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
      return `<li>
        <a class="tool-card" href="/tools/${slug}">
          <span class="tool-card-name">${name}</span>
          <span class="tool-card-description">${description}</span>
        </a>
      </li>`;
    })
    .join("");

  const body = `
    <span class="section-tag">Tools</span>
    <h1 class="section-heading">Tools</h1>
    <p class="section-subheading tools-intro">Personal utilities, private to Abel.</p>
    <ul class="tools-list">${items}</ul>`;

  return renderToolsPage("Tools", body);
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
