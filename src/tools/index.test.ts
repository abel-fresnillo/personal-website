import { Hono } from "hono";
import { describe, expect, it } from "vitest";
import { createToolsApp } from "./index";

describe("createToolsApp", () => {
  it("mounts a registered entry's sub-app at /<slug> with no other wiring", async () => {
    const fixtureApp = new Hono();
    fixtureApp.get("/", (c) => c.text("fixture tool response"));

    const toolsApp = createToolsApp([
      {
        slug: "fixture-tool",
        app: fixtureApp,
        meta: { name: "Fixture Tool", description: "A test-only fixture" },
      },
    ]);

    const res = await toolsApp.request("/fixture-tool");

    expect(res.status).toBe(200);
    expect(await res.text()).toBe("fixture tool response");
  });

  it("escapes tool metadata when rendering the index", async () => {
    const fixtureApp = new Hono();
    fixtureApp.get("/", (c) => c.text("fixture tool response"));

    const toolsApp = createToolsApp([
      {
        slug: "fixture-tool",
        app: fixtureApp,
        meta: {
          name: '<script>alert("xss")</script>',
          description: "Tom & Jerry's \"cartoon\"",
        },
      },
    ]);

    const res = await toolsApp.request("/");
    const body = await res.text();

    expect(body).not.toContain("<script>alert(\"xss\")</script>");
    expect(body).toContain("&lt;script&gt;");
    expect(body).toContain("Tom &amp; Jerry&#39;s &quot;cartoon&quot;");
  });
});
