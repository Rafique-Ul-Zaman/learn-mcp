# BOOK_BOOTCAMP_MAPPING — Book ↔ CCDV-F Bootcamp Part I

> Maps every book topic the bootcamp relies on to the step that implements it,
> the engineering principle, the concrete implementation, and the verification
> that proves it. Evidence comes from each step's `Learn first` book lessons
> and the `Submission checklist`. Nothing is marked "implemented" without a
> step folder that builds it.
>
> **Status legend (matches BOOK_IMPLEMENTATION_TRACKER.md):**
> Not Started · Studying · Planned · Implementing · Implemented · Tested ·
> Verified · Not Applicable.

---

## How to read this table

For each book lesson, one row shows where it is implemented. **Implementation**
names the step (and, where useful, the sub-artifact). **Verification** names the
check that proves the lesson is actually built — a test, the cross-tenant suite,
the CI retrieval set, a live screenshot in Claude/ChatGPT, etc. A lesson whose
only evidence is "the step's prompt tells you to study it" is marked
**Studying** or **Planned**, not Implemented, until the step folder proves it.

---

## Chapter 12 — Agentic coding (the workflow used in every step)

| Book Lesson | Topic | Engineering Principle | Bootcamp Step | Implementation | Verification | Status |
|---|---|---|---|---|---|---|
| 12.1 From a chat to a coding agent | Driving Claude Code | Plan-before-code; agent edits files locally | 01 (all steps) | Each step's "Build it with Claude Code" prompts ask Claude to plan, then scaffold | Prompt 1 in every step says "propose a plan and file layout before writing code" | Not Started |
| 12.2 The workspace | Where the agent works | Folder-scoped agent, commands run in CWD | 00, 01 | Step 00 check 2; every step runs in its own folder | Step 00 "you're ready if" terminal check | Not Started |
| 12.3 Permissions & plan | Human-in-the-loop, least privilege | Approve before acting; narrow permissions | 00, 01 (item 6 in README) | Project instruction: "never commit or push"; least-privilege tool access | Step 00 "which commands need a pause" check | Not Started |
| 12.6 Many sessions | Threads vs subagents | One thread per step | All | "Start a new thread for this step" (first instruction of every step) | Prompt structure in each step | Not Started |
| 12.7 Agent outside the app | Terminal / CLI fallback | `claude` CLI as fallback | 00 | Step 00 check 5 (working with Claude) | Step 00 readiness check | Not Started |
| 12.8 How today's tools realize it | Claude projects & threads details | Skills load in cloud sessions, not threads | 00, 10 | README "Built-in skills"; cloud-session note | Step 00 check 7 | Not Started |

## Chapter 13–14 — Fundamentals & structuring (prerequisite knowledge)

| Book Lesson | Topic | Engineering Principle | Bootcamp Step | Implementation | Verification | Status |
|---|---|---|---|---|---|---|
| 13.1 You read, the agent writes | Reading code | Predict-then-check | 00 | Step 00 check 3 (reading TypeScript) | Self-test in step 00 | Not Started |
| 13.3 Values/types/variables | Language basics | Type discipline | 00 | Step 00 check 3 | Self-test | Not Started |
| 13.6 Functions | Reading signatures | Read inputs/return | 00 | Step 00 check 3 | Self-test | Not Started |
| 14.2 Types you write down | Explicit object types | `moduleResolution: bundler`, strict TS | 01 | Scaffolding prompt pins TypeScript 7, strict | `npm run typecheck` passes | Not Started |
| 14.4 Data models & schemas | Zod schemas, safeParse | Validate all tool input | 00, 02 | Step 00 check 4; step 2 input validation | Step 00 self-test; step 2 checklist "inputs validated" | Not Started |
| 14.5 What a schema holds | Schema rules (.int, .positive) | Tight required fields, enums, limits | 02 | Tool design with Zod | Step 2 "Design and code quality" (1pt) | Not Started |
| 14.7 JSON & REST | MCP = JSON over HTTP | Read requests/responses, status codes | 01 | Streamable HTTP at `/mcp` | Step 1 MCP Inspector test | Not Started |
| 14.8 Async & await | Waiting on long work | Tools use async/await | 12, 14 | Queue consumers, Task handles | Step 12/14 checklist | Not Started |
| 14.9 Reading SDK-shaped code | Reading MCP SDK | Read unfamiliar library code | 00 | Step 00 check 3 | Self-test | Not Started |

## Chapter 15 — Code review

| Book Lesson | Topic | Engineering Principle | Bootcamp Step | Implementation | Verification | Status |
|---|---|---|---|---|---|---|
| 15.1 Git through the agent | Commits/branches/tags, read diffs | Human commits; agent never pushes | 00, all | GitHub Desktop commit/tag workflow; `.dev.vars` gitignored | Step 00 check 1; each step's tag `step-NN-done` | Not Started |
| 15.2 GitHub & PR | Remotes, sync fork | Never PR to the bootcamp repo | 00, all | Fork + sync workflow in SUBMITTING.md | SUBMITTING section 3 | Not Started |

## Chapter 16 — Skills & plugins

| Book Lesson | Topic | Engineering Principle | Bootcamp Step | Implementation | Verification | Status |
|---|---|---|---|---|---|---|
| 16.1 From a prompt to a skill | Reusable procedures as skills | Agent-picked or user-named skill | 00, 10 | `build-mcp-server`, `build-mcp-app` skills | Step 00 check 7; step 10 | Not Started |
| — Installing is a trust decision | Trust when installing skills/plugins | Security of trust decisions | 10, 16 | Vendor the mcp-server-dev skills | Step 10 checklist | Not Started |
| — Watching it run | Observe a skill | Debug agent behaviour | 16, 17 | Observability/audit | Step 17 | Not Started |

## Chapter 17 — Connectors & MCP (the protocol)

| Book Lesson | Topic | Engineering Principle | Bootcamp Step | Implementation | Verification | Status |
|---|---|---|---|---|---|---|
| 17.1 How an app asks a connector | MCP in one picture | Host→client→server→tool | 01, 03 | First remote MCP server | Step 1 "Works in Claude" (2pt) + "Works in ChatGPT" (2pt) | Not Started |
| 17.2 Model picks the right tool | A tool is its description | Names/descriptions/schemas = prompts | 02, 03 | Tool design | Step 2 "Design and code quality"; step 17 eval set | Not Started |
| 17.3 What to say when it fails | Recoverable errors | Clear, actionable error strings | 02, 12 | Tool error design | Step 2 checklist; step 17 eval | Not Started |
| 17.4 Stateless servers | No state in memory | Anything lasting → a store | 01, 02, 11, 12 | 20-concurrent test in step 1; Durable Objects step 11 | Step 1 statelessness test; step 11 checklist | Not Started |
| 17.7 Untrusted output | Records may instruct the AI | Sanitize tool output | 02, 16, 20 | Tool output handling | Step 16 security checklist | Not Started |
| 17.8 Put a connector online safely | Secrets, staging, Origin | Secrets in `.dev.vars`/wrangler, not git | 00, 16, 18 | Secret handling; deploy | Step 16 "no secrets in git" (2pt) | Not Started |
| 17.9 Charge for a connector | Plan check per call | Per-user call counts | 11, 20 | Rate limits (DOs step 11); Stripe step 20 | Step 11 checklist; step 20 | Not Started |
| 14.5/17.x Resources & prompts | Two more MCP primitives | When to use resource vs tool vs prompt | 03 | Resources + prompts | Step 3 checklist | Not Started |
| Field guide F1/F2/F8 | Cloudflare from zero; Inspector; protocol detail | Local run + test before client | 01, 03 | Inspector test; deploy | Step 1 "MCP Inspector" test | Not Started |

## Chapter 18 — Securing connectors (auth & multi-tenancy)

| Book Lesson | Topic | Engineering Principle | Bootcamp Step | Implementation | Verification | Status |
|---|---|---|---|---|---|---|
| 18.1 Who is calling | Why not a shared key | Per-user revocable access | 04 | Better Auth sign-in | Step 4 "Security and tenant isolation" (2pt) | Not Started |
| 18.2 Sign-in becomes a token | OAuth flow, 401 first | Standard OAuth | 04 | Better Auth OAuth + D1 | Step 4 checklist | Not Started |
| 18.3 Where to sign in | Protected-resource discovery | Client finds the door | 04 | Better Auth OAuth provider | Step 4 checklist | Not Started |
| 18.4 Two guards for the code | Two independent checks | Defense in depth | 16 | Security hardening | Step 16 checklist | Not Started |
| 18.6 Token made for one door | Token audience check | Verify audience | 04, 16 | Audience validation | Step 16 "Security" (2pt) | Not Started |
| 18.7 Permission per tool | Scopes, 403, step-up | Least-privilege tools | 04, 16 | Role-based tool gating | Step 16 checklist | Not Started |
| 18.8 Read sign-in records | Reading D1 | Read depth | 05 (optional) | — | Optional study | Not Applicable |
| 18.9 What a tenant is | One connector, many companies | Multi-tenancy invariant | 04, 07, 21 | Better Auth org plugin (companies/roles) | Step 7 cross-tenant suite | Not Started |
| 18.10 Where the tenant comes from | From token, never tool input | Tenant context per request | 07 | Step 7 tenant module | Step 7 "Tenant isolation" checklist item | Not Started |
| 18.11 One order slip per request | Nothing on a shared note | Call counts / rate limits | 11 | Durable Object state | Step 11 checklist | Not Started |
| 18.12 What still leaks | Keys, caches, logs, background | Carrying the company everywhere | 07, 12–15 | Tenant-prefixed keys; envelope on background work | Step 7 cross-tenant suite | Not Started |
| 18.13 Prove companies stay apart | Cross-tenant tests | Tests that try to cross the line | 17 | Cross-tenant test suite | Step 17 "Testing" (direct); fails a step if leak | Not Started |
| 18.14 A company's life | Create/invite/remove/close | Tenant lifecycle | 07 | Organization lifecycle tools | Step 7 checklist | Not Started |
| 18.16 Who did what | Audit logs | Answer "who did this?" | 16, 17 | OpenTelemetry + audit records | Step 17 observability | Not Started |

## Chapter 19 — Business data & retrieval

| Book Lesson | Topic | Engineering Principle | Bootcamp Step | Implementation | Verification | Status |
|---|---|---|---|---|---|---|
| 19.1 Why a database now | Move business data out of code | System of record | 05 | Neon connection + sales schema | Step 5 checklist | Not Started |
| 19.2 Tables, rows, keys | PK/FK, three query shapes | Relational design | 05 | Schema design | Step 5 "Design" | Not Started |
| 19.3 Read SQL an agent wrote | Read before trusting | SQL literacy | 05 | Read-only schema tools | Step 5 checklist | Not Started |
| 19.5 3NF in detail | Where each fact belongs | 1NF→3NF normalization | 05 | customers/categories/products/orders/order_items | Step 5 checklist + NOTES Mermaid ER | Not Started |
| 19.6 Change tables safely | Numbered migrations | Apply once, in order | 05 | Migration files | Step 5 checklist | Not Started |
| 19.7 Shared or per-company DB | Three isolation models | Shared RLS + dedicated option | 07 | Tenant router | Step 7 checklist | Not Started |
| 19.8 Row-level security | DB enforces whose rows | RLS policies on tenant_id | 06 | `USING`/`WITH CHECK` on `current_setting('app.tenant_id')` | Step 6 "Security" (2pt) | Not Started |
| 19.9 One company per transaction | set_config scoped to txn | No cross-call leak on pooled conn | 06, 07 | `set_config(..., $1, true)` helper | Step 6 checklist | Not Started |
| 19.10 What can still leak | 7 gaps (keys, errors, roles, exports, caches, logs) | Close each gap | 06 | No BYPASSRLS, no cache, no rows in logs | Step 6 checklist | Not Started |
| 19.11 Per-company rules | Rules without per-company code | Config table | 07 | Per-company settings in KV | Step 7 checklist | Not Started |
| 19.12 Prove data stays apart | Data matrix, planted bugs | Try every table cross-tenant | 06, 07, 17 | Cross-tenant test suite | Fails step outright on leak | Not Started |
| 19.13 Search finds by meaning | Passages, embeddings, similarity | pgvector tenant-scoped | 08 | bge-m3 embeddings + HNSW index | Step 8 CI question set | Not Started |
| 19.14 Where semantic search goes wrong | Cosine distance, misses | Embeddings depth | 08 | Cosine threshold; word search fallback | Step 8 question set | Not Started |
| 19.15 Cite or abstain | Threshold + citation | Don't answer when docs don't | 08 | Citation + abstention | Step 8 checklist | Not Started |
| 19.16 Measure retrieval | Fixed question set in CI | Fail build before user sees wrong cite | 08, 17 | Retrieval eval in CI | Step 8 "Testing" (direct) | Not Started |
| 19.17 DB slow/asleep | Connection pooling | Hyperdrive | 06, 12 | Hyperdrive in front of Neon | Step 6 checklist | Not Started |
| Field guide F1/F2/F3/F5 | Postgres/Neon/Hyperdrive/SQL from zero | Setup | 05, 06 | Neon branches, Hyperdrive | Steps 5–6 | Not Started |

## Chapter 20 — MCP Apps & extensions

| Book Lesson | Topic | Engineering Principle | Bootcamp Step | Implementation | Verification | Status |
|---|---|---|---|---|---|---|
| 20.1 What is an MCP extension | Stages, fallbacks | Adopt optional extensions one at a time | 09, 14, 15 | Extension scaffolding + fallback | Step 9 checklist | Not Started |
| 20.2 When a screen beats text | Widget worth it | UX decision | 09, 19 | React widget | Step 9 "Works in Claude/ChatGPT" | Not Started |
| 20.3 How a tool gets a screen | `ui://` resource, tool pointer, sandbox, messaging | MCP Apps | 09 | `@modelcontextprotocol/ext-apps` widget | Step 9 checklist + `claude.png`/`chatgpt.png` | Not Started |
| 20.4 Who a click acts as | Widget action identity | Security of UI actions | 19 | Dashboard actions scoped to tenant | Step 19 checklist | Not Started |
| 20.5 Hidden is not protected | Never rely on hiding a tool | Least privilege, not obscurity | 16 | Security hardening | Step 16 checklist | Not Started |
| 20.6 What the page can reach | Iframe sandbox | Restrict widget reach | 09 | Sandboxed frame | Step 9 checklist | Not Started |
| 20.7 Untrusted text on screen | Sanitize data→page | No injection via widget | 09, 16, 19 | React escaping; text-answer fallback | Step 16 checklist | Not Started |
| 20.9 Text answer behind every screen | Fallback when no screen | Portability Claude+ChatGPT | 09 | Widget + text summary | Step 9 "Works in ChatGPT" | Not Started |
| 20.10 Should the AI design the screen | Fixed / approved-parts / open | Generative UI | 19 | Approved-parts dashboard | Step 19 checklist | Not Started |
| 20.11 Skill travels with the connector | Skills over MCP | `skill://` resources + `resources/read` | 10 | Shared + per-company skills | Step 10 checklist | Not Started |
| 20.12 Who approves a skill | Trust & approval | Approval flow | 10 | Skill approval | Step 10 checklist | Not Started |
| 20.13 Company decides who connects | Enterprise-Managed Auth / SSO | `@better-auth/sso` | 04 (optional), 21 | SSO plugin | Capstone (if enterprise tier) | Not Applicable |
| 20.14 Machines with no person | Tasks extension; service identity | Background work runs unattended | 13, 14, 15 | Workflows behind Tasks | Step 13/14 checklist | Not Started |
| 20.15 How the pieces fit | Where the "paid" check goes | Server-side billing check | 20, 21 | Stripe plan check per call | Step 20 checklist | Not Started |
| 20.16 How today's products do this | Product reference, directory listing | Claude/ChatGPT rules | 18, 20, 21 | Directory listing + screenshots | Step 20 "directory listing" item | Not Started |
| — Lab 20b (review workspace) | In-chapter lab | Practice | 21 (capstone) | Capstone build | Capstone grading | Not Started |

---

## Classification of book topics

### Topics already implemented by the bootcamp (evidence in step folders)
Chapters 17, 18, 19, 20 map 1:1 to steps 1–21. The `Learn first` lessons are
the bootcamp's own syllabus; each step's "What you will build" + "Submission
checklist" is the implementation contract. Until the step folder is built in
**your fork**, every row above is *Not Started / Planned*, not Implemented.

### Topics that need additional implementation (beyond the step prompt)
- **Cross-tenant suite** (18.13, 19.12): must be written as a test suite in
  step 17, not just described.
- **Retrieval question set in CI** (19.16): a committed eval set that runs in
  step 8's CI.
- **Audit + OpenTelemetry** (18.16): a logs/traces/audit pipeline in step 17.
- **Commercial proposal / CLIENT.md / demo video / defence** (capstone):
  business artifacts, not code — step 21.

### Topics that are conceptual only (study, no build artifact)
- 18.8 (read sign-in records), 18.13 as a *concept*, 20.13 (SSO — optional),
  12.x workflow lessons (you use the workflow; the step doesn't "implement" it).

### Topics requiring separate exercises
- 13.x / 14.x fundamentals → step 00 self-tests only.
- 15.x git/code-review → step 00 check 1.
- 19.16 question-set and 18.13/19.12 cross-tenant suites → standalone test
  files.

### Topics outside the hackathon scope
- Chapters 1–11 (`managing-ai-workers`, `claude-and-chatgpt-2`,
  `ai-worker-paradigm`) — management / methodology, not MCP building.
- 20.13 Enterprise SSO unless an enterprise client demands it.
- Part II content (self-improving AI Workers) — explicitly out of scope
  per `AGENTS.md`.

---

## No-invented-content note
No lesson, lab, or chapter above was invented. Every numbered lesson comes
from a step README's `Learn first` reference or the book sitemap. Two slugs
(19.4, 20.8) are not referenced by the bootcamp and are marked unconfirmed in
`BOOK_ANALYSIS.md`; they are **not** mapped here because the bootcamp does not
depend on them.
