# IMPLEMENTATION_ROADMAP — Build & Sell MCP Apps (CCDV-F Bootcamp Part I)

> Companion to `BOOK_ANALYSIS.md` and `BOOK_BOOTCAMP_MAPPING.md`.
> Follows the user's 8-round plan (Rounds 0–7). Every round lists its
> inputs, its concrete tasks, and its exit criteria. Nothing here is code yet.
>
> **Governing rule (from the user):** work incrementally — read, understand,
> review existing code, plan, identify risks *before* implementing; run tests,
> review, fix, update docs *after*. Never skip acceptance criteria. Never
> fabricate test results. Human commits via GitHub Desktop; Claude never
> commits/pushes/deploys.

---

## Round 0 — Research & Readiness

**Inputs:** this repo (cloned), the four analysis docs, `AGENTS.md`, the
official docs (MCP spec 2026-07-28, Cloudflare, Better Auth, Neon).

**Tasks:**
1. **Book & repo analysis** — DONE (this doc set).
2. **Fork & clone** — fork `panaversity/learn-mcp` → your own fork; clone
   *your fork* (never the original). *(Blocked on your GitHub account.)*
3. **Environment verification** — Node.js ≥24 LTS + npm; Wrangler; Cloudflare
   account; Neon account; Better Auth; a Claude project pointing at the local
   `learn-mcp` folder; ChatGPT that can add a custom MCP server.
4. **Git/GitHub readiness** — GitHub Desktop signed in; understand fork
   clone/tag/sync (SUBMITTING.md §1–3).
5. **TypeScript / SQL / HTTP / JSON readiness** — Step 00's seven checks;
   read the linked book lessons (13.x, 14.x, 15.x, 19.2, 19.3) for any check
   you don't pass.
6. **Claude Code readiness** — Claude project + local folder + fork; the
   `build-mcp-server`/`build-mcp-app` skills installed; project instruction
   "never commit or push."

**Exit criteria:** fork cloned; Step 00's 7/7 checks pass (or you've read the
gaps); Claude project configured; all four analysis docs committed to the fork.

---

## Round 1 — Ground Engineering (business context)

**Goal:** define the client problem in business terms before any code.

**Tasks:**
- Write **BUSINESS_CONTEXT.md** — Stockroom's business, who its customers
  (tenants) are, why a sales assistant on Claude/ChatGPT has commercial value,
  the FDE framing (you are Stockroom's FDE).
- Write **REQUIREMENTS.md** — the sales-assistant capabilities (steps 1–20),
  and the inventory app for the capstone (step 21), with constraints
  (multi-tenant, forced RLS, portable to Claude + ChatGPT, free-tier cloud).
- Write **ACCEPTANCE_CRITERIA.md** — pass/fail gates: works in both clients,
  cross-tenant suite passes, no committed secrets, retrieval question set
  green, capstone "14/20 with ≥7 of first 10."

**Exit criteria:** three docs committed; every later round's deliverable traces
to a line in REQUIREMENTS.md.

---

## Round 2 — Context Engineering

**Goal:** persistent project knowledge so any session can resume.

**Tasks:**
- **PROJECT_CONTEXT.md** — repo layout, the 21-step dependency chain, the
  Stockroom running example, the Agent Factory Stack, where the tenant
  invariant lives.
- **ARCHITECTURE.md** — the prescribed stack (TypeScript, Workers, MCP SDK
  v2 `createMcpHandler`, Better Auth + D1, Neon + Hyperdrive + RLS, pgvector +
  Workers AI bge-m3, Durable Objects, Queues, Workflows, Stripe test-mode,
  React MCP Apps widgets) with the *why* for each and which step adds it.
- **IMPLEMENTATION_PLAN.md** — step-by-step build order, per-step artifacts,
  per-step test/verification, and the "copy previous step" convention.

**Exit criteria:** a new agent can read the three docs and know exactly what
to build next and how to verify it.

---

## Round 3 — Agent Engineering

**Goal:** the agentic workflow itself (this is how we build, not what we build).

**Tasks:**
- Use the **Panaversity AI Method** for every step: define problem → set up
  environment → write the 4-part brief (the step's prompts) → improve via
  Dr. Gilsdorf (graded rounds toward 9.5; a failed test always outweighs a
  grade) → check & commit (human).
- Drive Claude in **threads**, one thread per step; plan-before-code.
- Install the repo's bundled **skills** (`build-mcp-server`, `build-mcp-app`)
  into the Claude account; keep `build-mcpb` available.
- Least-privilege: narrow permissions for `npm install/test/dev`; human
  approves any `wrangler deploy`/`secret put`; never a `git push`.
- **Human-in-the-loop eval** for steps 16–20: ask Claude to run the step's
  tests + submission checklist, grade /10 with evidence.

**Exit criteria:** the workflow is repeatable and documented; at least one
step has been completed end-to-end this way as the template.

---

## Round 4 — Application Engineering (the 21 steps)

Build each step in its own folder, copying the previous step's code,
**one Neon branch per step from step 5 on.** Per step: study the `Learn
first` lessons → read the step README → plan → implement → test → review →
document (NOTES.md with the live `/mcp` URL) → tag `step-NN-done`.

| Step | Builds | Key verification |
|---|---|---|
| 01 | Minimal remote MCP server (`greet`, `get_time`) | Works in Claude + ChatGPT; statelessness test |
| 02 | Good tool design (KV notes) | Design-quality check |
| 03 | Resources + prompts | Tool-vs-resource-vs-prompt decisions |
| 04 | Better Auth + D1, orgs (tenants) + roles | Sign-in works; per-user notes |
| 05 | Neon connection, 3NF sales schema, read-only tools | Migration + ER diagram in NOTES |
| 06 | Hyperdrive, RLS forced, paged/transactional tools | RLS "not found" behavior; no leak |
| 07 | Multi-tenant architecture, tenant module, shared+dedicated | Cross-tenant suite |
| 08 | pgvector semantic search, cite-or-abstain | CI question set |
| 09 | MCP Apps React widgets | Widget in Claude + ChatGPT screenshots |
| 10 | Skills over MCP (shared + per-company) | Skill listed/served to the right tenant |
| 11 | Durable Objects (drafts, rate limits) | Strong-consistency check |
| 12 | Queues (idempotent bulk import, DLQ) | At-least-once idempotency |
| 13 | Cloudflare Workflows (durable multi-step jobs) | Job status checkable by model |
| 14 | Tasks (long-running, backed by 13) | Task handle + `input_required` |
| 15 | Events | Event delivery |
| 16 | Security hardening (audience, least-priv, elicitation, injection, secrets, audit) | No secrets in git; threat-model doc |
| 17 | Testing, evals, observability | Workers-runtime tests + tool-selection eval + logs/traces |
| 18 | Deploy + cross-client test | Live in claude.ai + ChatGPT |
| 19 | Generative-UI intent-driven dashboard | Model composes from approved widgets |
| 20 | Stripe billing, per-company usage limits, directory listing | Test-mode charge + usage cap |
| 21 | Capstone: complete client-ready app (Stockroom Inventory or own client) | 14/20; CLIENT.md; demo video; defence |

**Milestone project defences** (recorded, ≤5 min, capstone ≤10 min): after
steps **4, 8, 10, 15, 18, 21**.

**Exit criteria:** each step's submission checklist green; the step deployed
and reachable at its tagged URL.

---

## Round 5 — Quality Engineering

- Unit tests (Vitest + Workers test pool) per step.
- Integration tests across tools + auth.
- **MCP protocol tests** (Inspector + `server/discover` capabilities).
- Database tests (migrations idempotent; RLS enforced).
- Auth/authorization tests (401/403 paths, step-up).
- **Tenant-isolation tests** (cross-tenant suite, 18.13/19.12) — a leak fails
  the step.
- Security tests (injection, untrusted output, audience).
- **AI evaluation** + **tool-selection eval set** (19.16, step 17) — a
  committed question set run in CI.
- Observability (OpenTelemetry logs/traces/audit, 18.16).

**Exit criteria:** full suite green; eval set committed and passing; a written
evidence report (no fabricated results).

---

## Round 6 — Deployment Engineering

Deploy and verify (to your **own** accounts, bootcamp-only, Stripe test mode):
- Cloudflare Worker per step (`learn-mcp-step-NN`), `/mcp` over Streamable HTTP.
- Neon PostgreSQL with forced RLS, one branch per step; Hyperdrive with
  query caching off.
- Better Auth (D1) with org + roles + (optional) SSO.
- Claude + ChatGPT connectors live; MCP Apps render in both.
- Durable Objects / Queues / Workflows bound to the same Worker.
- Stripe test-mode billing live.

**Exit criteria:** every deployed URL reachable; both clients connected;
secrets only in `.dev.vars`/`wrangler secret`, none in git. **Deploys require
your explicit approval** (Round 7 rule).

---

## Round 7 — FDE & Business Engineering

- **Client discovery** — the Stockroom brief (or a real client) in writing.
- **Business problem analysis** — what the sales assistant / inventory app
  saves or earns.
- **Product positioning** — "build the business capabilities, expose through
  MCP, let AI clients provide the intelligence, keep data in a system of
  record."
- **Commercial proposal** — the required capstone artifact: service to sell
  first, to whom, price per result (per "Sell the work, not the software").
- **Service definition, pricing model, business value.**
- **Product demo** (≤3 min, to a client) + **technical defence** (≤10 min,
  to the grader, at the capstone tag).

**Exit criteria:** `CLIENT.md`, proposal, demo video, and recorded defence all
in the step-21 folder; capstone ≥14/20.

---

## Dependencies & order

```
R0 → R1 → R2 → R3 → R4 (steps 01..21) → R5 → R6 → R7
```
Rounds 4/5 are interleaved per step (build → test immediately). R6 (deploy) and
R7 (business) are gated on explicit user approval. Multi-tenancy is a
first-class invariant from step 4 onward and re-checked in every later step.

## Risk register (Round 0)
| Risk | Mitigation |
|---|---|
| Book text not directly readable (Cloudflare challenge) | Repo lesson refs + sitemap already used; get original book file to confirm ch.1–11 & labs |
| Extensions still rolling out (Skills/Tasks/Events) | Each step documents the plain-tool fallback |
| Free-plan Neon branch limits (10) | Delete a step's branch once graded |
| Cross-tenant leak auto-fails a step | Cross-tenant suite run at every step from 7 onward |
| Secrets committed | `.gitignore` + `.dev.vars.example` only; rotate on any mistake |
| Tooling drift (deprecated `McpAgent`) | Use `createMcpHandler`; don't follow stale Cloudflare skill ref |
