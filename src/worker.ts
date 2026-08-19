import { Hono } from "hono";
import { toolsApp } from "./tools";

type Bindings = {
  ASSETS: Fetcher;
};

const app = new Hono<{ Bindings: Bindings }>();

app.route("/tools", toolsApp);
app.all("*", (c) => c.env.ASSETS.fetch(c.req.raw));

export default app;
