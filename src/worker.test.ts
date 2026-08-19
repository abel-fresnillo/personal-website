import { describe, expect, it } from "vitest";
import app from "./worker";

const SENTINEL_BODY = "sentinel-asset-response";

function stubEnv() {
  const fetch = async (_request: Request) =>
    new Response(SENTINEL_BODY, { status: 200 });

  return { ASSETS: { fetch } };
}

describe("root Hono app", () => {
  it.each(["/", "/index.html", "/css/site.css"])(
    "falls through %s to the ASSETS fetcher unchanged",
    async (path) => {
      const env = stubEnv();
      const res = await app.request(path, {}, env);

      expect(res.status).toBe(200);
      expect(await res.text()).toBe(SENTINEL_BODY);
    },
  );

  it("serves the Tools index at /tools with 200", async () => {
    const env = stubEnv();
    const res = await app.request("/tools", {}, env);

    expect(res.status).toBe(200);
    expect(await res.text()).toContain("Tools");
  });

  it("404s a request to an unregistered /tools/<name>", async () => {
    const env = stubEnv();
    const res = await app.request("/tools/does-not-exist", {}, env);

    expect(res.status).toBe(404);
  });

  it("serves the My Feed placeholder at /tools/my-feed with 200", async () => {
    const env = stubEnv();
    const res = await app.request("/tools/my-feed", {}, env);

    expect(res.status).toBe(200);
    expect(await res.text()).toContain("My Feed");
  });

  it("lists My Feed's name and description on the Tools index", async () => {
    const env = stubEnv();
    const res = await app.request("/tools", {}, env);
    const body = await res.text();

    expect(body).toContain("My Feed");
    expect(body).toContain("coming soon");
  });

  it("404s a request to an unhandled route under /tools/my-feed/*", async () => {
    const env = stubEnv();
    const res = await app.request("/tools/my-feed/settings", {}, env);

    expect(res.status).toBe(404);
  });
});
