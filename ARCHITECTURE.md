# ARCHITECTURE — The Prescribed Stack, and Why

> Round 2. The Agent Factory Stack, with the *why* behind each choice and the
> step that adds it. All choices are fixed by AGENTS.md — **don't introduce
> another language, host, auth library or database without a maintainer
> asking**. `docs/agent-factory-stack.md` is the learner-facing version; keep
> the two in sync.

## 1. Compute: Cloudflare Workers

- **Choice:** Workers + Wrangler, TypeScript strict (TypeScript 7 type-check
  only, `noEmit`; Wrangler bundles with esbuild). `wrangler types` generates
  types; tsconfig uses `moduleResolution: "bundler"`, `isolatedModules`,
  `@types/node`. Each step sets `compatibility_date` to its creation day; no
  `nodejs_compat` flag (Node.js compat is default from 2026-08-04).
- **Why:** remote MCP servers must be reachable by URL from claude.ai and
  ChatGPT — no server to manage, instant start, scales to zero, free plan
  fits a bootcamp. Alternatives (containers, VMs, other serverless) all add
  operational cost the bootcamp doesn't need.
- **MCP server:** Cloudflare's stateless `createMcpHandler` (`agents/mcp/server`)
  with MCP SDK v2, created **once at module level**; the factory builds a
  fresh server per request. **Never the deprecated `McpAgent` class** (the
  vendored Cloudflare skill ref still shows it — the step prompts say so
  explicitly; keep it that way).
- **Transport:** Streamable HTTP at `/mcp`. 2026-07-28 spec: no sessions, no
  `initialize` handshake, no Sampling/Roots/Logging — capabilities ride in
  each request's `_meta`; OpenTelemetry replaces the Logging feature.
- **Adds at:** step 01 (server), grows forever after.

## 2. Auth: Better Auth (from step 4)

- **Choice:** Better Auth with OAuth, backed by **Cloudflare D1** (auth data
  only), with the **organization plugin** for companies (tenants) and roles.
- **Why:** it supports SSO through its open-source `@better-auth/sso` plugin
  (OIDC + SAML), which enterprise clients expect — that is the deciding
  feature. Every request re-checks membership/role in the database, so
  removal/demotion takes effect on the next call.
- **The tenant invariant:** the company comes only from the verified token,
  chosen when the user connects; **no tool ever takes a company or user ID as
  input**. (Book 18.10.)
- **Adds at:** step 04; SSO (optional) for enterprise clients.

## 3. Data: Neon Postgres, one branch per step (from step 5)

- **Choice:** Neon serverless Postgres, own project, **one branch per step**
  (`step-NN`, copied from the previous), deleted once graded (free plan:
  10 branches). Schema changes via committed numbered migration files.
- **Why:** a system of record the code never owns — business data moves out
  of the Worker entirely (book 19.1). Branches isolate each step's schema
  changes so a later migration never breaks an earlier step still being
  graded.
- **Tenancy:** shared tables + **row-level security forced on every
  business row**: `org_id` on the row, policies `USING` and `WITH CHECK` on
  `current_setting('app.tenant_id', true)`, the company set per transaction
  with `set_config(..., $1, true)` through one helper, a connector role
  **without `BYPASSRLS`**, Hyperdrive **query caching off**. Enterprise tier
  may use a dedicated Neon database behind the tenant router (step 7).
- **Hyperdrive:** connection pooling in front of Neon (the DB can be
  asleep), from step 6.
- **Read-only schema tools** (step 5) so the model can describe tables
  without writing.
- **Adds at:** step 05 (connection + schema), 06 (production data tools +
  RLS), 07 (multi-tenant architecture).

## 4. Search: pgvector on the same Neon (from step 8)

- **Choice:** **no separate vector database** — `passages` + embeddings live
  in Neon under the same row-level security; `bge-m3` embeddings
  (`@cf/baai/bge-m3`, 1,024 dimensions) computed on **Workers AI** via the
  `AI` binding.
- **Why:** tenant-scoped search by meaning with citations: tools **cite or
  abstain** below a threshold; a **retrieval question set runs in CI**
  (book 19.15–19.16) so wrong citations fail the build before a user sees
  them.
- **Adds at:** step 08.

## 5. UI: MCP Apps widgets (from step 9)

- **Choice:** React widgets bundled into **self-contained `ui://`
  resources** via `@modelcontextprotocol/ext-apps`; host theming respected;
  payloads kept small; **a text answer behind every screen** (the fallback
  that keeps ChatGPT working).
- **Why:** generative UI is the north star — the model composes the screen
  at runtime from **approved widgets** (step 19), not free-form HTML.
  Iframes are sandboxed; data flowing to the page is untrusted (book 20.6,
  20.7).
- **Adds at:** step 09; dashboard at step 19.

## 6. State and background work: pick the store by the job

| Store | Use | Adds at | Why this, not another |
|---|---|---|---|
| **Workers KV** | small, read-mostly, ≤1 min stale: notes (steps 2–4), per-company config, caches | step 02 | cheapest, right staleness; never the source of truth |
| **D1** | auth data only | step 04 | Better Auth's store; not for business data |
| **Neon** | business records, source of record, forced RLS | step 05 | the system of record |
| **Durable Objects** | small **strongly consistent** per-key state: drafts, rate limits, live sessions. Named `org:<orgId>:user:<userId>` from verified IDs, never tool input | step 11 | strong consistency KV doesn't give; not a business DB |
| **Queues** | many independent pieces of background work / fan-out; **at-least-once → idempotent writes**; dead-letter queue | step 12 | independent, retryable units |
| **Workflows** | one job with ordered steps, `step.sleep`/`step.waitForEvent`, per-step retries, model-checkable status | step 13 | ordered + durable; also the engine behind Tasks (step 14) |

All three run **inside the same Worker that serves `/mcp`**, driven from
tools. Never long work inside a tool call; never state in Worker memory.
Every message/run/task/event carries the tenant envelope, and handlers
**re-check authority before each consequential action** (book 20.14: work
with no person behind it runs under a least-scope service identity, and the
audit log says so).

## 7. Extensions: Tasks and Events (steps 14–15)

- **Choice:** standard MCP extensions only. Tasks = long-running work backed
  by the step-13 Workflow; Events = delivery of results. Both keep their
  steps even where client support is still rolling out — **note the support
  status in the step, and keep a plain-tool fallback** (`input_required`,
  two-call pattern).
- **Never** client-specific APIs (ChatGPT-only `window.openai`,
  Claude-only behavior) without a standard fallback; out of scope: AG-UI,
  CopilotKit, A2UI renderers.

## 8. Money: Stripe test mode (step 20)

- **Choice:** Stripe in test mode; per-company plans and usage counted per
  company (KV-cached); **the plan check goes server-side, per call**
  (book 20.15); directory listing in Claude's and ChatGPT's directories.
- **Why:** a connector charges where the call happens, not at signup —
  step 11's per-company call counts are what makes "charge per use" real.

## 9. Quality and observability (from step 17)

- **Choice:** Vitest + the Workers test pool; an automated **eval script
  through the Claude API's MCP connector** (tool-selection eval set,
  committed); manual passes in both clients; **OpenTelemetry** for logs and
  traces (the spec removed the Logging feature); audit records for who-did-
  what (book 18.16).
- **Why:** evidence over claims — every "done" in the tracker needs a test
  name, a screenshot or a live URL.

## 10. Step-to-artifact map

Every step adds only its column to the same deployed server; the architecture
never changes, it **grows**. See IMPLEMENTATION_PLAN.md §2 for the per-step
artifact lists and §3 for the copy-previous-step convention.
