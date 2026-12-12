# REQUIREMENTS — What the Bootcamp Must Deliver

> Round 1. Traces every requirement to the step that implements it.
> Companion to [BUSINESS_CONTEXT.md](BUSINESS_CONTEXT.md) (the *why*) and
> [ACCEPTANCE_CRITERIA.md](ACCEPTANCE_CRITERIA.md) (the pass/fail gates).
>
> **Rule:** every later round's deliverable must trace to a line below. If a
> requirement isn't here, it isn't built.

## 1. Product requirements (Stockroom's asks, steps 1–20)

The running example: a **notes server in Workers KV** (steps 2–4, per-user
from step 4) grows into a **sales-data server on Neon** (step 5 on) and ends
as a **generative-UI sales dashboard** (step 19). Never keep data in a
Worker's memory between requests (book 17.4).

| # | Requirement | Source step | Verification |
|---|---|---|---|
| R-01 | Minimal remote MCP server: `greet` + `get_time` tools, stateless `createMcpHandler`, Streamable HTTP at `/mcp`, Worker `learn-mcp-step-01` | step 01 | Works in Claude + ChatGPT; 20-concurrent statelessness test |
| R-02 | Good tool design: KV notes tools with Zod-validated tight input schemas, correct annotations, recoverable errors | step 02 | Design-quality check (rubric: Design and code quality, 1pt) |
| R-03 | Resources and prompts, the other two MCP primitives, with tool-vs-resource-vs-prompt decisions | step 03 | Step 03 checklist |
| R-04 | Better Auth (OAuth) + D1, with the organization plugin: companies (tenants) and roles; notes become per-user, company-scoped | step 04 | Sign-in works; per-user notes; **project defence (milestone)** |
| R-05 | Neon connection: 3NF sales schema (customers, categories, products, orders, order_items), numbered migrations, read-only schema tools | step 05 | Migration applied on a `step-05` Neon branch; ER diagram in NOTES |
| R-06 | Production data tools: Hyperdrive (query caching off), paginated + transactional tools, row-level security forced (`USING`/`WITH CHECK` on `app.tenant_id`, connector role without `BYPASSRLS`) | step 06 | RLS "not found" behavior; no leak |
| R-07 | Multi-tenant architecture: tenant module (one context per request, from the verified token), shared + dedicated DBs behind a router, tenant-scoped helpers, cross-tenant test suite | step 07 | Cross-tenant suite green |
| R-08 | Semantic search: pgvector on Neon, `bge-m3` embeddings on Workers AI (1,024 dims), tenant-scoped search that cites or abstains below a threshold, retrieval question set in CI | step 08 | CI question set passes; **project defence (milestone)** |
| R-09 | MCP Apps: React widgets bundled into `ui://` resources, host theming respected, text-answer fallback, renders in Claude + ChatGPT | step 09 | `claude.png` / `chatgpt.png` screenshots |
| R-10 | Skills over MCP: a shared skill + per-company skills, listed/served only to that company, `cacheScope: "private"` where caller-dependent | step 10 | Skill served to the right tenant only; **project defence (milestone)** |
| R-11 | Durable Objects: per-user state (draft orders, rate limits), object names from verified company+user IDs, never from tool input | step 11 | Strong-consistency check |
| R-12 | Queues: background bulk imports, at-least-once so every consumer write is idempotent, dead-letter queue; messages carry the tenant envelope | step 12 | Idempotency demonstrated |
| R-13 | Cloudflare Workflows: durable multi-step jobs with waits and per-step retries, status checkable by the model | step 13 | Job status tool works |
| R-14 | Tasks extension: long-running work backed by the step 13 Workflow, with a two-call plain-tool fallback for clients without Tasks | step 14 | Task handle + `input_required` |
| R-15 | Events extension, with fallback documented; support status noted in the step | step 15 | Event delivery; **project defence (milestone)** |
| R-16 | Security hardening: token audience check, least-privilege tools, elicitation confirmations (form mode; URL mode for payments) with HMAC-sealed `requestState` bound to company/user/tool/args/expiry + two-call fallback, injection defence, secrets audit, audit logs | step 16 | Threat-model doc; no secrets in git |
| R-17 | Testing + observability: Vitest tests in the Workers runtime, a tool-selection eval set (via the Claude API's MCP connector), OpenTelemetry logs/traces, the cross-tenant suite kept passing | step 17 | Suite + eval set green in CI |
| R-18 | Production deploy + cross-client test: live on claude.ai, Claude Desktop and ChatGPT | step 18 | Live in both clients; **project defence (milestone)** |
| R-19 | Generative-UI dashboard: the model composes a screen from approved widgets, filled with Neon data; widget actions scoped to the signed-in tenant | step 19 | Model composes from approved parts only |
| R-20 | Billing: Stripe test mode, per-company plans, usage limits checked per call, directory listing in Claude and ChatGPT | step 20 | Test-mode charge + usage cap enforced |
| R-21 | Capstone (Stockroom Inventory or own client): required core + ≥2 justified extras, `CLIENT.md` with acceptance tests, architecture + handover notes, 3-min demo video, defence; NOTES.md ends with the "Sell the work, not the software" paragraph (which service to sell first, to whom, at what price per result) | step 21 | Graded /20, passes at **14 with ≥7 of the first 10** |

## 2. Cross-cutting invariants (every step, from the relevant point on)

- **X-1 Tenant source.** The company comes only from the verified token; no tool, resource or prompt ever takes a company or user ID as input (from step 4, enforced structurally from step 7).
- **X-2 RLS on everything.** Every business row carries `org_id`; RLS `USING` + `WITH CHECK` on `current_setting('app.tenant_id', true)`, set per transaction through one helper; Hyperdrive query caching off (from step 6).
- **X-3 Names carry the company.** KV keys, DO names, cache entries, log fields: `org:<orgId>:...` via the tenant helpers (from step 7).
- **X-4 Background work re-checks authority.** Every queue message / Workflow run / task / event carries the tenant envelope (`orgId`, `userId`, `requestId`); a handler re-checks the user's current membership and role right before each consequential action; no-person work runs under its own least-scope service identity and the audit log says so (from step 12; tested 12–16).
- **X-5 Elicitation is sealed.** An elicitation's `requestState` is sealed and bound to the company and user who started the call; a retry from anyone else is refused (from step 16).
- **X-6 Portable.** Standard MCP + MCP Apps APIs only; both Claude and ChatGPT work; extension steps (10, 14, 15) document the plain-tool fallback.
- **X-7 Evidence over claims.** No step is "done" without test results, screenshots (`claude.png`/`chatgpt.png`) and the live `/mcp` URL in NOTES.md. No fabricated results.

## 3. Hard constraints (non-negotiable)

- **C-1** A cross-tenant leak fails a step outright (rubric, SUBMITTING §9).
- **C-2** A committed secret that wasn't rotated fails a step.
- **C-3** An unreachable live URL fails a step.
- **C-4** No `git push` ever by Claude; human commits via GitHub Desktop; student work stays in the fork — never a PR to the bootcamp repo.
- **C-5** Free-tier cloud only: bootcamp-only Cloudflare/Neon/Stripe (test mode) accounts; one Neon branch per step from step 5, deleted once graded.
- **C-6** TypeScript strict, ES modules, Zod on every tool input, no unexplained `any`, minimal pinned dependencies per step folder.
- **C-7** Each step is self-contained: own `package.json`, wrangler config, tsconfig, lockfile; starts from a copy of the previous step; never imports across step folders.
- **C-8** Deploy only on explicit approval; a deploy publishes a public URL.

## 4. Explicitly out of scope

- AI Worker topics (bootcamp Part II).
- Self-hosted front ends (AG-UI, CopilotKit, A2UI renderers).
- Client-specific APIs (`window.openai` etc.) without a standard fallback.
- A separate vector database; SSO (20.13) unless an enterprise client demands it.
- Renaming or removing step folders; the Skills/Tasks/Events steps stay in the roadmap even where client support is rolling out.
