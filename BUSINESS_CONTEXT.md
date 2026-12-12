# BUSINESS_CONTEXT — Stockroom's Business, in My Words

> Round 1 of the [implementation roadmap](IMPLEMENTATION_ROADMAP.md): define the
> client problem in business terms before any code. Every later deliverable
> traces back to something in this file.
>
> Sources: the root README's "Your client: Stockroom" section, each step's
> 🏬 **Stockroom's ask**, and the Agent Factory Stack guide. Nothing here is
> invented; where I add my own framing it is marked *(my read)*.

## Who is Stockroom

**Stockroom is a fictional startup that sells AI-native back-office software to
small distributors and retailers.** It has hired me as its **Forward Deployed
Engineer (FDE)**: I build inside the client's domain, close to the real data,
so that what ships solves the customer's actual job.

Key facts that shape every technical decision:

| Fact | Consequence |
| --- | --- |
| Stockroom's customers are **companies** (small distributors, retailers), each with its own staff and data | The product must serve **many companies at once** — multi-tenancy is not an extra, it is the product. One server, many tenants, kept apart (steps 4, 6, 7) |
| Stockroom's staff use it **from Claude and ChatGPT**, not from an app they install | The product is a **remote MCP server** at a URL: no client to install, one deployment serves every user and every host. Portability to both clients is a hard requirement, not a nice-to-have |
| The intelligence (deciding what to show, what to do) comes from the **model** | We build the **business capabilities** (data, tools, skills, governance) and let the host provide the intelligence. Generative UI: the model composes the screen at runtime from approved widgets |
| Stockroom **charges for** the product | There is a plan, usage limits per company, and a billing step (Stripe test mode, step 20) — a server that counts and checks |

## The two products

1. **The sales assistant (steps 1–20).** Stockroom's first product: its
   customers' staff talk to their company's sales data through Claude or
   ChatGPT — account notes for reps, sales numbers, search across documents
   with citations, a dashboard the model assembles. It grows in stages:
   one tool → notes in KV → signed-in with companies and roles → Neon sales
   data with row-level security → multi-tenant → semantic search → widgets,
   skills, background work, hardening, billing.
2. **Stockroom Inventory (step 21 capstone).** Stockroom's next product,
   built from a client brief instead of ready-made prompts: required core
   plus at least two extras I justify, with a commercial proposal, demo and
   defence.

## Why a sales assistant on Claude/ChatGPT has commercial value

*(my read, from the maturity model in the book and the Agent Factory Stack
guide)*

- **No new UI to build or maintain.** The interface already exists — it is
  the chat where the customer's staff already live. Stockroom ships
  capabilities (MCP tools) instead of screens; the host renders what the
  model decides is useful. That is why the same server works in claude.ai
  and ChatGPT unchanged.
- **The customer's data stays in the customer's system of record.** The
  assistant reads Stockroom's data in Neon (or the customer's), governed by
  row-level security. We are not moving their data into a chat product; we
  are exposing their business to the AI clients they already trust.
- **It sells the work, not the software.** *(my read, from "Sell the work,
  not the software" — the required reading the book names; I have not read
  the original text yet, see the open question in BOOK_ANALYSIS.md.)* The
  commercial offer is a **result** (the customer's sales team answers
  questions from their own data, in their existing tools, with citations)
  that Stockroom can charge for per company, per usage — which is exactly
  what steps 11 and 20 build: counting calls per company and checking the
  plan before acting.
- **For me personally:** this is training for the CCDV-F/PCDV-F
  certification and for international FDE work — the bootcamp is the
  portfolio, Stockroom is the standing client, and the capstone is the
  client-ready artifact.

## The FDE framing

I am Stockroom's FDE. That means, per step:

1. **Read the ask first.** Each step README opens with 🏬 **Stockroom's
   ask** — the business reason. Every technical decision in the step must
   serve that ask.
2. **Build inside the client's world.** Tools, names and schemas are
   written for the model *and* for Stockroom's customers: a tool is a
   prompt, its description is sales copy the model reads.
3. **Governance is the product.** Multi-tenant isolation, audit, least
   privilege and "the tenant comes from the token, never from input" are
   not compliance afterthoughts — they are what lets Stockroom serve many
   companies from one server at all.
4. **The proof is live.** A step is done when the deployed `/mcp` URL
   answers in Claude **and** ChatGPT, with screenshots, and the cross-tenant
   suite passes. That is how Stockroom "pays" for the step.

## Constraints I am working under

- **Multi-tenant, forced RLS** on every business row (`org_id` +
  row-level security), shared tier by default, dedicated Neon for
  enterprise.
- **Portable:** standard MCP + MCP Apps APIs only; works in claude.ai and
  ChatGPT; no client-specific behaviour.
- **Free-tier cloud:** Cloudflare free plan, Neon free plan (one branch per
  step, deleted once graded), Stripe test mode, Workers AI free allowance.
- **Student rules:** work in my fork only; I review and commit (GitHub
  Desktop), Claude never commits/pushes; secrets never in git; a cross-tenant
  leak fails a step outright.
