# Cloudflare Access secures /tools/*, not custom auth code

Tools is single-user (only Abel) and needs to be unreachable by anyone else. We considered implementing login/session logic (password, passkey, or JWT) inside the Worker itself.

We chose Cloudflare Access (Zero Trust) instead, configured at the edge to gate the `/tools/*` path in front of the Worker: login via one-time email code, no custom auth code. This means there is deliberately no login/session/password logic anywhere in this codebase — a future reader adding a new tool should route it under `/tools/*` and rely on Access, not add its own auth check.
