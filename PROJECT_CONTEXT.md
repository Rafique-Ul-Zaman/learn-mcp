# PROJECT_CONTEXT — Persistent Knowledge for Any Session

> Round 2. Read this first in a new session to know exactly what to build
> next and how to verify it. Companion to [ARCHITECTURE.md](ARCHITECTURE.md)
> (the *why* for each tech choice) and [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md)
> (the step-by-step build order).
>
> If you're a new agent or a returning session: start here, then read the
> current step's README and its prompts.

## Repository layout (source of truth)

```
.
├── AGENTS.md                 # Instructions for AI agents (this project's CLAUDE.md imports it)
├── CLAUDE.md                 # Imports AGENTS.md; read by every Claude project thread
├── README.md                 # Bootcamp overview, roadmap, how we work
├── SUBMITTING.md             # How students fork, tag, submit; grading rubric
├── LICENSE                   # MIT
├── .gitignore                # node_modules, .wrangler, .dev.vars
├── .claude/skills/           # Vendored mcp-server-dev skills (build-mcp-server, build-mcp-app, build-mcpb) — do not edit
├── assets/                   # Hero images, stack diagrams (light/dark PNGs + SVG sources)
├── docs/                     # Student guides (panaversity-ai-method.md, agent-factory-stack.md, etc.)
└── step-NN-<name>/           # One folder per step (00 through 21)
    ├── README.md             # What to build, prompts, references (bootcamp-owned, never edit)
    ├── package.json          # Step's own deps
    ├── wrangler.json         # Step's own Worker config
    ├── tsconfig.json         # Step's own TS config
    └── NOTES.md              # Student's notes (committed, in own words)
```

## The 21-step dependency chain (must build in order)

| Step | Folder | What it adds (cumulative) |
|------|--------|---------------------------|
| 00 | `step-00-readiness-check` | Fork + Claude project + tool checks + `NOTES.md` |
| 01 | `step-01-hello-world` | Minimal remote MCP server (`greet`, `get_time`), stateless `createMcpHandler`, Streamable HTTP at `/mcp`, Worker `learn-mcp-step-01` |
| 02 | `step-02-tool-design` | KV notes tools (`list_notes`, `get_note`, `create_note`, `delete_note`) with Zod, annotations, structured output |
| 03 | `step-03-resources-and-prompts` | Notes as `note://{id}` resources + `summarize_notes` prompt |
| 04 | `step-04-auth` | Better Auth + D1 (OAuth), org plugin (companies/roles), per-user KV notes `org:<orgId>:user:<userId>:note:<id>` |
| 05 | `step-05-relational-databases` | Neon Postgres; 3NF sales schema (`customers`, `categories`, `products`, `orders`, `order_items` all with `org_id`); numbered migrations; read-only tools replace KV notes |
| 06 | `step-06-neon-production` | Hyperdrive (caching off); paginated/transactional tools (`list_orders`, `get_sales_summary`, `create_order`); RLS forced on every business table |
| 07 | `step-07-multi-tenancy` | Tenant module (one context per request from token); tenant router (shared RLS + dedicated Neon); company tools; `TENANCY.md` decision record |
| 08 | `step-08-semantic-search-pgvector` | pgvector + `bge-m3` embeddings (Workers AI); `policy_documents`/`policy_passages` with 1024-d vectors; `search_sales_policy` (cite/abstain); `find_products`; CI retrieval question set |
| 09 | `step-09-generative-ui-mcp-apps` | React MCP Apps widgets (orders table, sales chart, order-entry form) as `ui://` resources; text-answer fallback |
| 10 | `step-10-skills-over-mcp` | Shared `monthly-sales-review` skill + per-company `company-playbook` skill (from Neon settings, `cacheScope: "private"`); admin `update_company_playbook` |
| 11 | `step-11-durable-objects` | `UserState` DO (draft order + rate limit); tools `add_to_draft`...`submit_draft`; alarm clears stale drafts |
| 12 | `step-12-queues` | `bulk_import_orders` → `order-imports` queue; idempotent consumer; `get_import_status`; DLQ; tenant envelope on every message |
| 13 | `step-13-cloudflare-workflows` | `generate_sales_report` Workflow (paged, saves to Neon); `start_sales_report`/`get_report_status`/`approve_report` tools |
| 14 | `step-14-tasks` | Step 13 Workflow exposed as MCP Task; task handle + `tasks/get`; plain-tool fallback for clients without Tasks |
| 15 | `step-15-events` | Events extension (subscriptions, poll/push/webhook); fallback documented |
| 16 | `step-16-security-hardening` | Threat model (`SECURITY.md`); audience check; injection defence; elicitation HMAC-sealed + bound to company/user/tool/args/expiry + two-call fallback; secrets audit |
| 17 | `step-17-testing-and-observability` | Vitest (Workers runtime) + integration + isolation tests; eval set (30 prompts, expected tool/widget, results per client); OpenTelemetry logs/traces; CI runs tests + eval + cross-tenant suite |
| 18 | `step-18-deploy-and-test` | Custom domain; staging/prod envs; CI/CD pipeline gating deploy; release checklist with rollback; cross-client test plan |
| 19 | `step-19-generative-ui-dashboard` | Intent-driven dashboard: model composes from approved widgets only; widget actions scoped to tenant |
| 20 | `step-20-billing-and-distribution` | Stripe test mode; 3 plans in Neon; per-company usage limits in DO; `get_my_plan` tool+widget; `DISTRIBUTION.md` |
| 21 | `step-21-capstone-mcp-app` | Stockroom Inventory (or own client): required core (3) + ≥2 justified extras; `CLIENT.md`, architecture notes, demo video, defence |

## The Stockroom running example (keeps changing)

- **Steps 1–3:** Notes in Workers KV (per-user from step 4).
- **Steps 4–8:** Sales data in Neon (3NF, RLS, pgvector search).
- **Steps 9–10:** Widgets and skills on top of sales data.
- **Steps 11–15:** Background/long work (DOs, Queues, Workflows, Tasks, Events).
- **Steps 16–20:** Hardening, testing, deploy, generative-UI dashboard, billing.
- **Step 21:** New product (Stockroom Inventory) from a brief.

**Key invariant:** Never keep data in a Worker's memory between requests (book 17.4). Anything lasting goes in KV, D1, Neon, or a Durable Object.

## The Agent Factory Stack (prescribed tech, step where it lands)

| Layer | Technology | Step |
|-------|------------|------|
| Language | TypeScript (strict), ES modules | 01 |
| Build | TypeScript 7 for type-checking (`noEmit`), Wrangler/esbuild bundles | 01 |
| Host | Cloudflare Workers (deployed with Wrangler) | 01 |
| MCP transport | Streamable HTTP at `/mcp` | 01 |
| MCP server | `createMcpHandler` (`agents/mcp/server`) with MCP SDK v2, factory pattern | 01 |
| Search by meaning | pgvector on Neon; `bge-m3` embeddings on Workers AI (`@cf/baai/bge-m3`, 1024 dims) | 08 |
| Tenancy | Shared tables + RLS (default); dedicated Neon for enterprise | 07 |
| Auth | Better Auth (OAuth) + D1; org plugin for companies/roles; optional `@better-auth/sso` | 04 |
| Notes store | Workers KV (steps 2–4) | 02 |
| Auth database | D1 (auth data only) | 04 |
| Business database | Neon serverless Postgres (Hyperdrive + RLS from 06) | 05 |
| UI | React MCP Apps widgets (bundled to `ui://` resources) | 09 |
| Per-user state | Durable Objects (`UserState`) | 11 |
| Background work | Queues (`order-imports`) | 12 |
| Durable jobs | Cloudflare Workflows | 13 |
| Long-running work | MCP Tasks (backed by Workflows) | 14 |
| Events | MCP Events extension | 15 |
| Evals | Automated via Claude API MCP connector + manual pass in each client | 17 |
| Payments | Stripe test mode | 20 |

**Why this stack?** See [ARCHITECTURE.md](ARCHITECTURE.md) and `docs/agent-factory-stack.md`.

## Where the tenant invariant lives

The **tenant module** (created in step 07, file `tenant.ts` or equivalent) is the single source of truth for:
- Resolving `{ orgId, userId, role, tier }` **once per request** from the verified token
- Handing that context to every handler (tools, resources, prompts, background work)
- Providing helpers: `tenantKey()` for KV, `tenantObjectName()` for DOs, `TenantEnvelope` type for queue/Workflow/Task/Event payloads
- The tenant router: shared-tier → shared Hyperdrive + RLS; enterprise → dedicated Hyperdrive + dedicated Neon

**Rule:** no tool, resource, or prompt ever takes a company or user ID as input. The company comes only from the verified token, chosen when the user connects. Membership and role are re-checked against the database on every request.

## How the copy-previous-step convention works

Each step's first prompt tells you to:
1. Copy the previous step's code into the new step folder
2. Skip: `README.md`, `NOTES.md`, `node_modules/`, `.wrangler/`, `dist/`, `.dev.vars`
3. Rename the Worker to `learn-mcp-step-NN`
4. Update `package.json`, `wrangler.json`, `tsconfig.json` as needed
5. If from step 5 on: create a new Neon branch `step-NN` from the previous step's branch

This is why each step is self-contained and runnable on its own.

## The Panaversity AI Method (how we work)

From `docs/panaversity-ai-method.md` — five steps per step:

1. **Define the problem** (read the 🏬 Stockroom's ask + submission checklist)
2. **Set up the environment** (cd into step folder, ensure fork + Claude project ready)
3. **Write the brief** (paste the step's numbered prompts into a new thread)
4. **Improve via Dr. Gilsdorf** (graded rounds toward 9.5; a failed test always outweighs a grade; second AI review = open in Codex or zip for ChatGPT)
5. **Check & commit** (human reviews diff in GitHub Desktop, commits, tags `step-NN-done`, pushes)

**Key rules:**
- One thread per step in the Claude project
- Plan-before-code: each prompt asks Claude to propose a plan and file layout first
- Claude never commits or pushes; least privilege permissions (narrow for `npm install/test/dev`; human approves `wrangler deploy`/`secret put`)
- Human-in-the-loop eval for steps 16–20: run tests + checklist, grade /10 with evidence