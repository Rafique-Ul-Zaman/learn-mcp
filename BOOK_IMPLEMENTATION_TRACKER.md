# BOOK_IMPLEMENTATION_TRACKER

> One row per book topic / step deliverable. Status advances only with
> evidence — never mark **Verified** without a test result, screenshot, or live
> URL. Evidence column must be filled before the status can be Verified.
>
> Statuses: `Not Started` → `Studying` → `Planned` → `Implementing` →
> `Implemented` → `Tested` → `Verified` (or `Not Applicable`).
>
> **Global status: `Not Started`** — research complete; no application code
> built yet. All rows below begin at `Not Started` (the relevant book lessons
> are read via the step's `Learn first`, which is `Studying` once started).

## How to use this tracker (per book topic, Phases 4–5)

For each row, when you work it:
1. Find the exact chapter/section (Book Lesson column).
2. Read the original material (flag if you only have the repo summary).
3. Explain the concept in Roman Urdu + its engineering purpose + the Stockroom
   connection (record in the step's `NOTES.md`).
4. Identify the bootcamp step (Step column).
5. Implement where required.
6. Test.
7. Fill **Evidence** (test name / screenshot / URL) — only then set Verified.

---

## Tracker

| ID | Book Lesson | Topic | Step | Status | Evidence (fill before Verified) |
|---|---|---|---|---|---|
| T-12.1 | 12.1 | Driving Claude Code (plan-before-code) | 01, all | Not Started | — |
| T-12.2 | 12.2 | The workspace / folder-scoped agent | 00, 01 | Not Started | — |
| T-12.3 | 12.3 | Permissions & least privilege | 00, all | Not Started | — |
| T-12.6 | 12.6 | Threads vs subagents | 00, all | Not Started | — |
| T-12.7 | 12.7 | Agent outside the app (CLI) | 00 | Not Started | — |
| T-12.8 | 12.8 | Claude projects & skill loading | 00, 10 | Not Started | — |
| T-13.1 | 13.1 | Reading code (predict-then-check) | 00 | Not Started | — |
| T-13.3 | 13.3 | Values/types/variables | 00 | Not Started | — |
| T-13.6 | 13.6 | Function signatures | 00 | Not Started | — |
| T-14.2 | 14.2 | Explicit object types | 01 | Not Started | — |
| T-14.4 | 14.4 | Zod schemas / safeParse | 00, 02 | Not Started | — |
| T-14.5 | 14.5 | Schema rules (int/positive/enums) | 02 | Not Started | — |
| T-14.7 | 14.7 | JSON & REST (MCP = JSON/HTTP) | 01 | Not Started | — |
| T-14.8 | 14.8 | async/await | 12, 14 | Not Started | — |
| T-14.9 | 14.9 | Reading SDK-shaped code | 00 | Not Started | — |
| T-15.1 | 15.1 | Git through the agent | 00, all | Not Started | — |
| T-15.2 | 15.2 | GitHub & the fork/PR workflow | 00, all | Not Started | — |
| T-16.1 | 16.1 | From a prompt to a skill | 00, 10 | Not Started | — |
| T-16.x | 16 | Installing is a trust decision | 10, 16 | Not Started | — |
| T-17.1 | 17.1 | MCP in one picture | 01, 03 | Not Started | — |
| T-17.2 | 17.2 | A tool is its description | 02, 03 | Not Started | — |
| T-17.3 | 17.3 | Recoverable errors | 02, 12 | Not Started | — |
| T-17.4 | 17.4 | Stateless servers (no in-memory state) | 01, 11, 12 | Not Started | — |
| T-17.7 | 17.7 | Untrusted tool output | 02, 16, 20 | Not Started | — |
| T-17.8 | 17.8 | Secrets / staging / Origin | 00, 16, 18 | Not Started | — |
| T-17.9 | 17.9 | Charging for a connector (per-call count) | 11, 20 | Not Started | — |
| T-17.x | 17 | Resources & prompts (two more primitives) | 03 | Not Started | — |
| T-18.1 | 18.1 | Who is calling (why not a shared key) | 04 | Not Started | — |
| T-18.2 | 18.2 | OAuth sign-in flow | 04 | Not Started | — |
| T-18.3 | 18.3 | Protected-resource discovery | 04 | Not Started | — |
| T-18.4 | 18.4 | Two independent checks (defense in depth) | 16 | Not Started | — |
| T-18.6 | 18.6 | Token audience check | 04, 16 | Not Started | — |
| T-18.7 | 18.7 | Permission per tool (scopes/403/step-up) | 04, 16 | Not Started | — |
| T-18.8 | 18.8 | Reading sign-in records (optional) | 05 | Not Applicable | optional study only |
| T-18.9 | 18.9 | What a tenant is | 04, 07, 21 | Not Started | — |
| T-18.10 | 18.10 | Where the tenant comes from (token, not input) | 07 | Not Started | — |
| T-18.11 | 18.11 | One order slip per request (rate limits) | 11 | Not Started | — |
| T-18.12 | 18.12 | What still leaks (keys/caches/logs/bg work) | 07, 12–15 | Not Started | — |
| T-18.13 | 18.13 | Prove companies stay apart (cross-tenant suite) | 17 | Not Started | — |
| T-18.14 | 18.14 | A company's life (lifecycle) | 07 | Not Started | — |
| T-18.16 | 18.16 | Audit logs (who did what) | 16, 17 | Not Started | — |
| T-19.1 | 19.1 | Why a database now | 05 | Not Started | — |
| T-19.2 | 19.2 | Tables, rows, keys | 05 | Not Started | — |
| T-19.3 | 19.3 | Reading SQL an agent wrote | 05 | Not Started | — |
| T-19.5 | 19.5 | 3NF (where each fact belongs) | 05 | Not Started | — |
| T-19.6 | 19.6 | Numbered migrations (apply once, in order) | 05 | Not Started | — |
| T-19.7 | 19.7 | Three isolation models (shared/dedicated) | 07, 21 | Not Started | — |
| T-19.8 | 19.8 | Row-level security enforced | 06 | Not Started | — |
| T-19.9 | 19.9 | One company per transaction (set_config) | 06, 07 | Not Started | — |
| T-19.10 | 19.10 | What can still leak (7 gaps) | 06 | Not Started | — |
| T-19.11 | 19.11 | Per-company rules without per-company code | 07 | Not Started | — |
| T-19.12 | 19.12 | Prove data stays apart (data matrix/planted bugs) | 06, 07, 17 | Not Started | — |
| T-19.13 | 19.13 | Search by meaning (pgvector tenant-scoped) | 08 | Not Started | — |
| T-19.14 | 19.14 | Where semantic search goes wrong | 08 | Not Started | — |
| T-19.15 | 19.15 | Cite or abstain (threshold + citation) | 08 | Not Started | — |
| T-19.16 | 19.16 | Measure retrieval (question set in CI) | 08, 17 | Not Started | — |
| T-19.17 | 19.17 | DB slow/asleep (Hyperdrive pooling) | 06, 12 | Not Started | — |
| T-20.1 | 20.1 | What is an MCP extension (stages/fallback) | 09, 14, 15 | Not Started | — |
| T-20.2 | 20.2 | When a screen beats text | 09, 19 | Not Started | — |
| T-20.3 | 20.3 | How a tool gets a screen (ui://, sandbox) | 09 | Not Started | — |
| T-20.4 | 20.4 | Who a click acts as | 19 | Not Started | — |
| T-20.5 | 20.5 | Hidden is not protected | 16 | Not Started | — |
| T-20.6 | 20.6 | What the page can reach (sandbox) | 09 | Not Started | — |
| T-20.7 | 20.7 | Untrusted text on the screen | 09, 16, 19 | Not Started | — |
| T-20.9 | 20.9 | Text answer behind every screen (fallback) | 09 | Not Started | — |
| T-20.10 | 20.10 | Should the AI design the screen (generative UI) | 19 | Not Started | — |
| T-20.11 | 20.11 | Skills travel with the connector | 10 | Not Started | — |
| T-20.12 | 20.12 | Who approves a skill from a server | 10 | Not Started | — |
| T-20.13 | 20.13 | Enterprise-Managed Auth / SSO (optional) | 04, 21 | Not Applicable | only if an enterprise client demands it |
| T-20.14 | 20.14 | Machines with no person (Tasks; service identity) | 13, 14, 15 | Not Started | — |
| T-20.15 | 20.15 | Where the "paid" check goes (server-side) | 20, 21 | Not Started | — |
| T-20.16 | 20.16 | Directory listing + today's products | 18, 20 | Not Started | — |

## Steps (build artifacts)

| Step | Deliverable | Status | Evidence |
|---|---|---|---|
| 00 | Readiness self-test (NOTES.md of results) | Not Started | — |
| 01 | `greet` + `get_time` remote MCP server on Workers | Not Started | — |
| 02 | Tool design (KV notes) | Not Started | — |
| 03 | Resources + prompts | Not Started | — |
| 04 | Better Auth + D1, orgs & roles | Not Started | — |
| 05 | Neon 3NF sales schema, read-only tools | Not Started | — |
| 06 | Hyperdrive + forced RLS | Not Started | — |
| 07 | Multi-tenant architecture + tenant module | Not Started | — |
| 08 | pgvector semantic search, cite/abstain | Not Started | — |
| 09 | MCP Apps React widgets | Not Started | — |
| 10 | Skills over MCP (shared + per-company) | Not Started | — |
| 11 | Durable Objects (drafts, rate limits) | Not Started | — |
| 12 | Queues (idempotent bulk import) | Not Started | — |
| 13 | Cloudflare Workflows (durable jobs) | Not Started | — |
| 14 | Tasks extension | Not Started | — |
| 15 | Events extension | Not Started | — |
| 16 | Security hardening + elicitation | Not Started | — |
| 17 | Tests, evals, observability | Not Started | — |
| 18 | Deploy + cross-client test | Not Started | — |
| 19 | Generative-UI intent dashboard | Not Started | — |
| 20 | Stripe billing + usage limits + directory | Not Started | — |
| 21 | Capstone (Stockroom Inventory or own client) | Not Started | — |

## Cross-cutting invariants (checked in every step from 07 onward)

| Invariant | Status | Evidence |
|---|---|---|
| Tenant comes only from the verified token, never tool input | Not Started | cross-tenant suite |
| Every business row carries `org_id`; RLS `USING`/`WITH CHECK` | Not Started | RLS "not found" test |
| No `BYPASSRLS` on the connector role; Hyperdrive caching off | Not Started | step 6 checklist |
| Per-transaction `set_config('app.tenant_id', $1, true)` | Not Started | step 6/7 |
| KV/DO/cache/log keys are tenant-prefixed (`org:<orgId>:...`) | Not Started | step 7+ |
| Background work re-checks membership/role before consequential action | Not Started | steps 12–16 |
| Cross-tenant suite passes; a leak auto-fails the step | Not Started | step 17 |
| No secrets committed; `.dev.vars.example` only | Not Started | every step |

## Unconfirmed book items (blockers to confirm against the original book)

- Chapter 1–11 content — not read (out of bootcamp scope; no action needed to build).
- Lesson **19.4** and **20.8** — not referenced by the bootcamp; unconfirmed.
- In-chapter labs (e.g. Lab 20b) and "Sell the work, not the software" full text — not read.
- **Ask:** please provide the original book file (PDF/EPUB/HTML) so these can be
  confirmed before the capstone commercial proposal (Round 7).
