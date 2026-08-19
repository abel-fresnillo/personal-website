# Personal Website

Abel Fresnillo's personal site: a static marketing/consulting site plus a private, authenticated area ("Tools") for personal utilities he builds with Claude Code.

## Language

**Site**:
The existing static marketing pages (`index.html`, `css/`, `js/`) — hand-written HTML/CSS/JS, no framework, no build step. Stays static; not rebuilt as part of the Tools work.
_Avoid_: "the app" (ambiguous with Tools), "the frontend"

**Tools**:
The private, dynamic subtree of the site, reachable under `/tools/*`, accessible only to Abel. Distinct from Site — Tools is the part that becomes a "web application"; Site does not.
_Avoid_: "the app" alone (ambiguous with Site+Tools together), "dashboard"

**Tool**:
A single personal utility living at `/tools/<tool-name>` inside the Tools section (e.g. My Feed at `/tools/my-feed`), implemented as a Hono sub-app mounted at that path that renders its own server-side HTML. Declares a name and short description, used on the Tools index page. Implementation is tool-specific; routing contract, auth, and rendering model are shared across all Tools.

**Tools index**:
The landing page at `/tools` listing every registered Tool (name, description, link). Not a Tool itself.
