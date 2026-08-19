import { Hono } from "hono";
import { renderToolsPage } from "../layout";
import type { ToolEntry } from "../index";

const app = new Hono();

app.get("/", (c) =>
  c.html(
    renderToolsPage(
      "My Feed",
      `
    <a class="tool-back-link" href="/tools">&larr; Tools</a>
    <span class="section-tag">My Feed</span>
    <h1 class="section-heading">My Feed — coming soon</h1>
    <p class="section-subheading">Top articles from people I follow — coming soon.</p>`,
    ),
  ),
);

export const myFeed: ToolEntry = {
  slug: "my-feed",
  app,
  meta: {
    name: "My Feed",
    description: "Top articles from people I follow — coming soon.",
  },
};
