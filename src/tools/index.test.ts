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
});
