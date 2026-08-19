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
});
