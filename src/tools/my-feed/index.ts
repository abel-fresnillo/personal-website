import { Hono } from "hono";
import type { ToolEntry } from "../index";

const app = new Hono();

app.get(
  "/",
  (c) => c.html(`<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>My Feed</title>
  </head>
  <body>
    <h1>My Feed — coming soon</h1>
  </body>
</html>`),
);

export const myFeed: ToolEntry = {
  slug: "my-feed",
  app,
  meta: {
    name: "My Feed",
    description: "Top articles from people I follow — coming soon.",
  },
};
