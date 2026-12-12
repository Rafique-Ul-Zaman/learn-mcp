# ACCEPTANCE_CRITERIA — Pass/Fail Gates for Every Step

> Round 1. Complements [REQUIREMENTS.md](REQUIREMENTS.md) (what) and
> [BUSINESS_CONTEXT.md](BUSINESS_CONTEXT.md) (why). A step is **Done** only
> when every gate below is green. No partial credit; a single red gate = step
> not done.
>
> Sources: SUBMITTING.md §9 (rubric), each step's "Submission checklist", the
> root README roadmap table, and the grading rules.

## Universal gates (every step, from the step where they apply)

| Gate | Applies from | Evidence required |
|------|--------------|-------------------|
| G-1 Live URL reachable | step 01 | The deployed `/mcp` URL in `NOTES.md` returns 200 and lists tools |
| G-2 Works in claude.ai / Claude Desktop | step 01 | `claude.png` screenshot in the step folder showing a tool call |
| G-3 Works in ChatGPT (custom MCP server) | step 01 | `chatgpt.png` screenshot showing a tool call; if an extension is unsupported, the plain-tool fallback works and `NOTES.md` records the support status |
| G-4 No secrets in git | step 01 | `.gitignore` excludes `.dev.vars`; only `.dev.vars.example` committed; no connection strings, tokens, keys in history |
| G-5 Step code self-contained | step 01 | Own `package.json`, `wrangler.json`, `tsconfig.json`, lockfile; `cd step-NN-<name> && npm install && npm run dev` works |
| G-6 Tagged `step-NN-done` and pushed | step 01 | Tag visible on the fork's GitHub page; code at the tag matches the live server |
| G-7 `NOTES.md` with live URL + how to run | step 01 | First line = live `/mcp` URL; short run/test/deploy instructions |
| G-8 Fork synced with bootcamp repo | step 01 | No missing upstream commits |
| G-9 Form submitted/updated | step 01 | Fork URL, last step completed, its live server URL in the [submission form](https://forms.gle/u1m8F7UjDJxk3J9M6) |

## Cross-tenant isolation (step 7 on — automatic fail if violated)

| Gate | Applies from | Evidence required |
|------|--------------|-------------------|
| G-10 Cross-tenant suite passes | step 07 | A test suite in the step that attempts cross-tenant reads/writes; all green; if any leak is found, the step fails outright |
| G-11 Tenant from token, never input | step 07 | No tool/resource/prompt accepts a company or user ID as an argument; tenant module resolves `orgId` from the verified token per request |
| G-12 Background work carries envelope | step 12 | Every queue message / Workflow param / task / event includes `{ orgId, userId, requestId }`; handlers re-check membership/role before consequential actions |

## Per-step acceptance (traces REQUIREMENTS.md R-01..R-21)

| Step | Requirement | Acceptance criteria (beyond universal) |
|------|-------------|----------------------------------------|
| 00 | Readiness check | Seven checks passed (or lessons read + re-passed); `NOTES.md` committed, tagged `step-00-done` |
| 01 | R-01 | `greet` + `get_time` tools; 20-concurrent statelessness test passes (Vitest + Workers test pool); stateless `createMcpHandler` at module level, factory builds fresh `McpServer` per request |
| 02 | R-02 | Notes toolset (`list_notes`, `get_note`, `create_note`, `delete_note`) in KV; Zod schemas tight; descriptions clear; structured output; annotations correct; no state in Worker memory |
| 03 | R-03 | Each note as `note://{id}` resource; `summarize_notes` prompt (optional tag); tool-vs-resource-vs-prompt decisions justified in `NOTES.md` |
| 04 | R-04 + Milestone 1 defence | Better Auth + D1; org plugin (companies, roles); per-user KV notes under `org:<orgId>:user:<userId>:note:<id>`; `list_company_members` (admin only); **defence recorded** (≤5 min) |
| 05 | R-05 | Neon branch `step-05`; 3NF schema (`customers`, `categories`, `products`, `orders`, `order_items`, all with `org_id`); numbered migrations; three read-only tools (`describe_schema`, `answer_business_question`, `compare_designs`); ER diagram in `NOTES.md` |
| 06 | R-06 | Hyperdrive config (query caching off); `list_orders` (filters, cursor pagination); `get_sales_summary`; `create_order` (validated, transactional); RLS policies on every business table with `USING`/`WITH CHECK` on `current_setting('app.tenant_id')`; connector role without `BYPASSRLS` |
| 07 | R-07 + G-10..G-12 | `TENANCY.md` decision record; tenant module (`{ orgId, userId, role, tier }` per request); `tenantKey()`, `tenantObjectName()`, `TenantEnvelope`; tenant router (shared RLS + dedicated Neon for enterprise); company tools (`list_my_companies`, `get/update_company_settings`, `invite/remove_member`); **defence recorded** |
| 08 | R-08 + Milestone 2 defence | pgvector enabled; `policy_documents`, `policy_passages` (`org_id`, `embedding vector(1024)`); `bge-m3` embeddings via Workers AI; `search_sales_policy` (cites or `abstained: true`); `find_products`; `add_policy_document` (admin); CI retrieval question set passes; **defence recorded** |
| 09 | R-09 | React widgets (orders table, sales chart, order-entry form) as `ui://` resources; model picks widget; host theming; text-answer fallback; `claude.png` + `chatgpt.png` |
| 10 | R-10 + Milestone 3 defence | Shared `monthly-sales-review` skill; per-company `company-playbook` skill (built from Neon settings, `cacheScope: "private"`); `update_company_playbook` (admin); skill served only to owning company; **defence recorded** |
| 11 | R-11 | `UserState` DO (draft order + rate-limit counter); tools `add_to_draft`, `view_draft`, `clear_draft`, `submit_draft` → `create_order`; rate limit checked on every write; alarm clears stale drafts; DO names from verified `orgId` + `userId` |
| 12 | R-12 + G-12 | `bulk_import_orders` (CSV → batches → `order-imports` queue); consumer idempotent by `import_id` + row number; `get_import_status` from Neon; DLQ for repeated failures; tenant envelope on every message; mid-run removal/demotion tested |
| 13 | R-13 | `generate_sales_report` Workflow (paged reads, summaries, saves to Neon); tools `start_sales_report`, `get_report_status`, `approve_report`; status checkable by model |
| 14 | R-14 | Step 13 Workflow exposed as MCP Task; `start_sales_report` returns task handle; `tasks/get` for progress/result; `cancel` terminates Workflow; `TaskStatus` widget; plain-tool fallback (`start_sales_report` + `get_report_status`) for clients without Tasks |
| 15 | R-15 + Milestone 4 defence | Events extension with delivery + subscriptions; fallback documented; support status noted in step; **defence recorded** |
| 16 | R-16 | `SECURITY.md` threat model + fixes + tests; token audience refused; cross-tenant reads blocked; injection in data rejected; oversized/malformed input rejected; secrets never in logs or tool output; elicitation `requestState` HMAC-sealed + bound to company/user/tool/args/expiry + two-call fallback |
| 17 | R-17 + G-10 | Unit, integration, isolation tests in Workers runtime; `evals/` folder (30 prompts, expected tool/widget, results per client); OpenTelemetry logs/traces/metrics; CI runs tests + eval set; cross-tenant suite still passes |
| 18 | R-18 + Milestone 5 defence | Custom domain; staging/prod environments; secrets per env; CI pipeline gates deploy; release checklist with rollback; cross-client test plan; **defence recorded** |
| 19 | R-19 | Intent-driven dashboard: model composes from approved widgets only; widget actions scoped to signed-in tenant; governance via auth/annotations/confirmations |
| 20 | R-20 | Three plans in Neon; Stripe Checkout + webhook; per-plan monthly limits in DO (named from company ID); `get_my_plan` tool+widget with usage + upgrade link (outside chat); `DISTRIBUTION.md` with directory checklist + screenshots + test account |
| 21 | R-21 | **Capstone**: Required core (3 rows) + ≥2 justified extras from the requirements table; `CLIENT.md` with client's acceptance tests; architecture + handover notes; 3-min demo video; defence (≤10 min); `NOTES.md` ends with "Sell the work, not the software" paragraph (which service, to whom, price per result); **passes at 14/20 with ≥7 of first 10** |

## Grading rubric recap (SUBMITTING §9)

| Criterion | Points | Must-have evidence |
|-----------|--------|--------------------|
| Works in Claude | 2 | `claude.png` shows tool/widget call |
| Works in ChatGPT | 2 | `chatgpt.png` shows tool/widget call (or fallback) |
| Builds what the step asks | 2 | Everything in "What you will build" + checklist is present |
| Design and code quality | 1 | Clear names, schemas, annotations, recoverable errors, no in-memory state, readable |
| Security and tenant isolation | 2 | No secrets in git; inputs validated; data scoped to user+company; from step 7: cross-tenant suite passes + tenant-isolation checklist item |
| NOTES.md | 1 | Own words: what built, choices, how to run |
| **Milestone defence** | **pass/fail** | Recorded, in own words, covers the four required points |

**Automatic fail (any step):** cross-tenant leak, unrotated committed secret, unreachable live URL, copied code.
**Capstone automatic fail:** any above + one company changing another's plan/usage or being charged for another's usage.