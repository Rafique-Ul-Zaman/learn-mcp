# BOOK_ANALYSIS — The AI Agent Factory, Second Edition

> Primary source: https://agentfactory.panaversity.org/
> Companion repo: https://github.com/panaversity/learn-mcp (cloned locally)
> Analysis date: 2026-11-30

## 0. Coverage statement (read first)

The book is published free at `agentfactory.panaversity.org`, but the site is
protected by a Cloudflare challenge, so a direct full-text read was **not
possible** from this environment. Instead this analysis reconstructs the
structure from two reliable, independent sources:

1. **The book's own sitemap** (`sitemap.xml`), which lists every published
   lesson URL. Lesson slugs map 1:1 to the numbered lessons the bootcamp cites
   (e.g. `structuring-programs/json-and-rest-apis` = lesson **14.7**).
2. **The learn-mcp repo's own cross-references** — every step's `Learn first`
   section names its book lessons by number (12.1, 19.9, 20.10 …) with their
   exact titles and the section they live under.

Because both sources agree, the **lesson list below is evidenced, not
invented.** However:

- Chapters 1–11 (the "managing-ai-workers" and "claude-and-chatgpt-2" parts)
  are **outside the bootcamp scope** (the bootcamp draws only on 12–20) and
  are only lightly characterised here.
- **Per-lesson body text, case studies and in-chapter "labs" have NOT been
  read** from the original. Where a later round needs the actual prose
  (e.g. the "Sell the work, not the software" required reading), I will ask
  you to provide the original book file (PDF/EPUB/HTML export) before
  claiming complete text-level coverage.

**Action required from you:** please supply the original book file when it
becomes available so I can verify chapter 1–11 content and the exact lab
exercises. Until then, items below are marked with their evidence source and
any "unconfirmed" flags.

---

## 1. Complete book structure (parts and sections)

The book is organised into thematic parts. The part the bootcamp depends on
is **"Building AI Workers"** (`/building-ai-workers/`), which contains nine
sections that become the book's chapters 12–20 (confirmed by the lesson
numbering used throughout the repo):

| # | Section (URL slug) | What it covers | Bootcamp use |
|---|---|---|---|
| 12 | `agentic-coding` | Driving coding agents (Claude Code, Claude projects/threads, Codex) | Every step (workflow) |
| 13 | `programming-fundamentals` | Reading code, terminal, values/types/variables, functions | Step 00 checks |
| 14 | `structuring-programs` | Types, schemas, JSON/REST, async, reading SDK code | Steps 1, 2, 00 |
| 15 | `code-review` | Git through the agent, GitHub & pull requests | Step 00 checks |
| 16 | `skills-and-plugins` | Skills, plugins, trust, observing | Steps 00, 10 |
| 17 | `connectors-and-mcp` | MCP protocol, tool design, errors, statelessness, security | Steps 1, 2, 3, 16 |
| 18 | `securing-connectors` | Auth (OAuth), tenants, roles, RLS, audit | Steps 4, 6, 7, 16, 17 |
| 19 | `business-data-and-retrieval` | Postgres, normal forms, RLS, pgvector, retrieval | Steps 5, 6, 7, 8, 12 |
| 20 | `mcp-apps` | MCP extensions, generative UI, skills-over-MCP, Tasks, billing | Steps 9, 10, 13, 14, 15, 18, 19, 20, 21 |

Other book parts (out of bootcamp scope, lightly characterised):

| # | Part / section | Characterisation |
|---|---|---|
| — | `managing-ai-workers` (the four-part brief, the review contract) | Pre-12 management concepts; referenced by the Panaversity AI Method |
| — | `claude-and-chatgpt-2` (new way of working, "how the Panaversity team works") | The 5-step Panaversity AI Method; mirrors `docs/panaversity-ai-method.md` |
| — | `ai-worker-paradigm` (the 10-80-10 operating rhythm) | Operating model; not needed for the bootcamp |
| — | `from-skills-to-income` ("sell the work, not the software") | **Required reading** for the capstone (service/pricing) |
| — | `appendices` (PCA/CCDV exam overviews, versions & PRs) | Exam reference |

## 2. All available chapter titles (12–20) with lessons

Lesson titles are taken directly from the bootcamp's `Learn first` references
and the book sitemap. Numbers are confirmed; a few mid-chapter lesson titles
(19.4, 19.11 detail, 20.5/20.7/20.8 detail) are shown where the repo names them.

### Chapter 12 — Agentic coding (how to drive a coding agent)
| Lesson | Title (as cited in repo) |
|---|---|
| 12.1 | From a chat to a coding agent |
| 12.2 | The workspace |
| 12.3 | Permissions, and plan before you act |
| 12.6 | Many sessions at once |
| 12.7 | The same agent outside the app |
| 12.8 | How today's tools realize it (both AI vendors; Claude vs Codex) |

### Chapter 13 — Programming fundamentals
| Lesson | Title |
|---|---|
| 13.1 | You read, the agent writes |
| 13.2 | The workbench (terminal, node/npm/npx) |
| 13.3 | Values, types and variables |
| 13.6 | Functions |

### Chapter 14 — Structuring programs
| Lesson | Title |
|---|---|
| 14.2 | Types you write down |
| 14.4 | Data models and schemas |
| 14.5 | What a schema holds (rules a schema can hold) |
| 14.7 | JSON and REST APIs (parts of a request, status codes, keys/env vars) |
| 14.8 | Async and await |
| 14.9 | Reading SDK-shaped code |

### Chapter 15 — Code review
| Lesson | Title |
|---|---|
| 15.1 | Git through the agent (what git keeps, reading a diff, pause commands) |
| 15.2 | GitHub and the pull request |

### Chapter 16 — Skills and plugins
| Lesson | Title |
|---|---|
| 16.1 | From a prompt you repeat to a skill |
| — | Installing is a trust decision |
| — | Watching it run |

### Chapter 17 — Connectors and MCP (the protocol)
| Lesson | Title |
|---|---|
| 17.1 | How does an AI app ask a connector for help? (MCP in one picture) |
| 17.2 | How does the model pick the right tool? (a tool is its description) |
| 17.3 | What should a tool say when it fails? (errors that say what to do next) |
| 17.4 | What if a different copy answers the next call? (stateless servers) |
| 17.7 | What if a record tells the AI what to do? (untrusted output) |
| 17.8 | How do you put a connector online safely? (secrets, field guide F1/F2/F6/F8) |
| — | Spec-generate-verify; charging for a connector; built-in/custom/skill vs connector; watching a connector |
| Field guide | F0 keys on your computer; F1 Cloudflare/Postgres from zero; F2 MCP Inspector; F6 secrets; F8 the protocol in detail |

### Chapter 18 — Securing connectors (auth & multi-tenancy)
| Lesson | Title |
|---|---|
| 18.1 | Who is calling? |
| 18.2 | How does signing in become a token? (OAuth, one picture) |
| 18.3 | Where does the app send you to sign in? (protected-resource discovery) |
| 18.4 | What if someone copies the code? (two independent checks) |
| 18.6 | Is this token real, and is it for this connector? (token audience) |
| 18.7 | What may each person do? (scopes per tool, 403, step-up) |
| 18.8 | How do you read the sign-in server's records? |
| 18.9 | How does one connector serve many companies? (what a tenant is) |
| 18.10 | Which company is this request for? (where the tenant comes from) |
| 18.11 | Can one company's answer reach another by accident? (one order slip per request) |
| 18.12 | What can still leak after the token is checked? (keys, caches, logs, background work) |
| 18.13 | How do you prove companies stay apart? |
| 18.14 | How does a company come in, change and leave? (a company's life) |
| 18.16 | Who did what, for which company? (audit logs) |
| Field guide | F2 D1; F3 Better Auth from zero; "Going further: SSO" |

### Chapter 19 — Business data and retrieval (Postgres, RLS, pgvector)
| Lesson | Title |
|---|---|
| 19.1 | Why move the data out of the code? / Why a database now |
| 19.2 | What are tables, rows and keys? |
| 19.3 | How do you read SQL an agent wrote? (blocks, joins, group by) |
| 19.5 | Where does each fact belong? (3NF in detail) |
| 19.6 | How do you change tables that are in use? (numbered migrations) |
| 19.7 | Shared tables, or a database per company? (three ways to keep data apart) |
| 19.8 | What if a query forgets its company filter? (row-level security) |
| 19.9 | What if the last call's company is still set? (one company per transaction) |
| 19.10 | What can still leak when the rows are safe? (seven gaps) |
| 19.11 | How does each company keep its own rules and data? (per-company rules without per-company code) |
| 19.12 | How do you prove the data stays apart? (data matrix, planted bugs) |
| 19.13 | How does a search find a rule by its meaning? (retrieval from zero) |
| 19.14 | Where does a search by meaning go wrong? (embeddings & pgvector in depth) |
| 19.15 | What if the policies do not answer the question? (cite or abstain) |
| 19.16 | How do you know the search still works? (measuring retrieval, question set in CI) |
| 19.17 | What if the database is slow or asleep? (a database behind a stateless server) |
| Field guide | F1 Postgres from zero; F2 Neon from zero; F3 Hyperdrive; F5 the SQL in detail |

### Chapter 20 — MCP Apps (extensions, generative UI, skills, Tasks, billing)
| Lesson | Title |
|---|---|
| 20.1 | What is an MCP extension? (stages & fallbacks) |
| 20.2 | When does a screen beat text? |
| 20.3 | How does a tool get a screen? (ui:// resource, tool pointer, sandbox, messaging) |
| 20.4 | Who does a click act as? |
| 20.5 | Does hiding a tool protect it? (hidden is not protected) |
| 20.6 | What can the page reach? (the sandbox) |
| 20.7 | What if the data holds page code? (untrusted text on the screen) |
| 20.9 | What if the AI app shows no screens? (a text answer behind every screen) |
| 20.10 | Should the AI design the screen? (fixed / approved-parts / open) |
| 20.11 | How does a skill travel with the connector? (Skills over MCP) |
| 20.12 | Who approves a skill from a server? |
| 20.13 | How does a company decide which employees connect? (Enterprise-Managed Auth/SSO) |
| 20.14 | How does a program sign in with no person? (machines with no person; Tasks) |
| 20.15 | How do the pieces fit together? (incl. "where does the check of who has paid go") |
| 20.16 | How do today's products do this? (product reference; show a screen in your app) |

> **Gap note:** 20.8 is not named by any step README and is not in the
> extracted slug set — likely an intermediate lesson (possibly "the sandbox /
> how today's tools realize it" detail). **Unconfirmed**; verify against the
> book file. Similarly 19.4 is not cited by the repo; treat as unconfirmed.

---

## 3. Engineering methodologies (from the repo + book cross-refs)

| Methodology | Source | Where used |
|---|---|---|
| **Panaversity AI Method** (5 steps: define problem → set up environment → write 4-part brief → improve via Dr. Gilsdorf → check & commit) | `docs/panaversity-ai-method.md`; book `claude-and-chatgpt-2` | Every step's "Build it with Claude Code" |
| **Learn-by-building, incremental steps** | repo `README.md` | 21-step roadmap |
| **Local-first, human-in-the-loop** | repo `README.md`, `SUBMITTING.md` | Human commits via GitHub Desktop; Claude never commits |
| **Least-privilege agent permissions** | repo `README.md` item 6; book 12.3 | Narrow tool permissions per step |
| **Dr. Gilsdorf method** (graded improve loops; a failed test always outweighs a grade) | book `claude-and-chatgpt-2`; repo end-of-step prompt | Milestone grading |
| **Tenant-isolation invariant** | book 18.x, 19.x; repo `AGENTS.md` | Steps 4–21 |

## 4. Practical exercises / labs (in-book)

The book has in-chapter **"Lab"** exercises (the repo reserves the word "lab"
for these; e.g. "Lab 20b" = `mcp-apps/lab-review-workspace`). The bootcamp
itself is the hands-on companion: **every step is a build+deploy+test exercise**
in Claude and ChatGPT. Retrieval is measured by a "question set in CI"
(19.16). Cross-tenant suites prove isolation (19.12, 18.13).

## 5. Case studies / running example

**Stockroom** — a fictional startup selling AI-native back-office software to
small distributors/retailers. Its customers are the tenants. Steps 1–20 build
Stockroom's **sales assistant**; step 21 builds **Stockroom Inventory**. Each
step opens with a `> 🏬 Stockroom's ask:` blockquote giving the business reason.

## 6. Key technical concepts (implement these)

- **Stateless remote MCP server** on Cloudflare Workers (`createMcpHandler`,
  MCP SDK v2, spec 2026-07-28, no sessions/`initialize`). *(17.4, 17.8)*
- **Tool design**: name + description + tight Zod schema; annotations
  (`readOnlyHint`, `destructiveHint`); recoverable errors. *(17.2, 17.3, 14.5)*
- **Resources & prompts** as the other two MCP primitives. *(17.1)*
- **OAuth sign-in** via Better Auth + D1; organizations (tenants) & roles.
  *(18.1–18.4)*
- **Postgres on Neon**, 1NF–3NF design, migrations. *(19.1–19.6)*
- **Forced Row-Level Security**: `USING`/`WITH CHECK` on
  `current_setting('app.tenant_id')`, set per-transaction with
  `set_config(..., true)`; connector role without `BYPASSRLS`; company in
  every key; Hyperdrive query caching off. *(19.8, 19.9, 19.10)*
- **Multi-tenancy**: tenant from verified token only (never tool input);
  shared tables + optional dedicated DB; re-check membership/role on every
  consequential action. *(18.9–18.14, 19.7)*
- **Semantic search**: pgvector, `bge-m3` embeddings on Workers AI
  (`@cf/baai/bge-m3`, 1024-dim), tenant-scoped, cite-or-abstain, measured by
  a CI question set. *(19.13–19.16)*
- **MCP Apps**: React widgets as `ui://` resources; sandboxed iframe
  (`@modelcontextprotocol/ext-apps`); fixed / approved-parts / open screens.
  *(20.1–20.10)*
- **Skills over MCP**: shared playbook + per-company skills served as
  `skill://` resources; approval; `cacheScope: "private"`. *(20.11, 20.12)*
- **Durable Objects** (drafts, rate limits), **Queues** (idempotent bulk
  imports, DLQ), **Workflows** (ordered durable jobs) — all tenant-enveloped.
- **Tasks & Events** extensions (beta) with plain-tool fallback. *(20.14)*
- **Security hardening**: threat model, token audience, two independent
  checks, least-privilege tools, elicitation confirmations (HMAC-sealed
  `requestState`), prompt-injection resistance, secrets, audit. *(18.4, 18.6,
  20.5, 20.7)*
- **Testing/observability**: Vitest + Workers test pool, tool-selection eval
  set, OpenTelemetry logs/traces, cross-tenant suite. *(18.13, 18.16, 19.12)*
- **Billing**: Stripe test-mode plans, per-company usage limits, directory
  listing. *(20.15, 20.16)*

## 7. Connection to FDE engineering

The end goal (repo `README`, `docs/fde-hackathon.md`) is to become a
**Forward Deployed Engineer** who builds and sells Business MCP Apps. FDE
themes that run through the book/bootcamp:
- **Sell the work, not the software** (required capstone reading) — AI-native
  service firms, pricing per result, 90-day plan.
- **Maturity model** (5 levels; this bootcamp = Level 3 "AI-native service
  firm").
- **Client discovery → business problem → commercial proposal → defence**:
  the capstone requires `CLIENT.md` (client acceptance tests), a demo video,
  an architecture/handover doc, and a recorded project defence.
- **Multi-tenant isolation is the core commercial trust property** a client
  buys (one company's data must never reach another's).

## 8. What must be implemented in our project

See `BOOK_BOOTCAMP_MAPPING.md` and `IMPLEMENTATION_ROADMAP.md` for the
lesson→step→deliverable matrix. The non-negotiable, must-ship set is the
17 items listed in the capstone "Final Deliverable" (multi-tenant auth,
forced RLS, semantic search, MCP Apps, skills-over-MCP, durable background
processing, security architecture, automated testing, observability,
Claude+ChatGPT integration, Stripe test-mode billing, deployed app, full
technical + business documentation, and a project defence).

---

## Evidence & unconfirmed items

- **Confirmed** (repo-cited + sitemap): chapters 12–20 exist; the 70+
  numbered lessons above; the Stockroom client; the 5-step Panaversity AI
  Method; the Agent Factory Stack.
- **Unconfirmed / verify against the book file:**
  - Chapter titles for 1–11 and their lesson content (out of scope, not needed
    to build, but I have not read them).
  - Lessons **19.4** and **20.8** are not referenced by any step — likely
    exist but I cannot confirm their titles.
  - Exact in-chapter "Lab" content (e.g. Lab 20b review-workspace) — not read.
  - "Sell the work, not the software" full text — not read.
- **Blocking ask to you:** provide the original book file (PDF/EPUB/HTML) when
  available so I can (a) confirm chapters 1–11, (b) read labs and case
  studies verbatim, and (c) base the capstone commercial proposal on the
  actual required-reading text rather than the repo's summary of it.
