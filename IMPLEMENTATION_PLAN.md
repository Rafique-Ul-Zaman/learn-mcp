# IMPLEMENTATION_PLAN — Step-by-Step Build Order

> Round 2. The order of work, the artifacts each step produces, how each is
> verified, and the conventions that keep steps self-contained. Complements
> [PROJECT_CONTEXT.md](PROJECT_CONTEXT.md) (the map) and
> [ARCHITECTURE.md](ARCHITECTURE.md) (the stack).

## 1. Order of work

```
R0 (research/readiness) → R1 (business context) → R2 (context engineering)
→ R3 (agent workflow) → R4 (build steps 01..21) interleaved with
R5 (quality) → R6 (deploy) → R7 (FDE/business)
```

Rounds 4 and 5 are **interleaved per step** (build → test immediately).
R6 (deploy) and R7 (business) are **gated on explicit user approval**.
Multi-tenancy is a first-class invariant from step 4 and re-checked in every
later step.

Per step (round 4): study the `Learn first` lessons → read the step README →
plan → implement → test → review → document in `NOTES.md` (with the live
`/mcp` URL) → tag `step-NN-done`.

## 2. Per-step artifacts and verification (the copy-previous-step convention)

Each step starts from a **copy of the previous step's code**, skipping
`README.md`, `NOTES.md`, `node_modules/`, `.wrangler/`, `dist/` and
`.dev.vars`, and renames the Worker. Prompts never ask Claude to write or
edit a step's `README.md`; learner write-ups go in `NOTES.md`.

| Step | New artifacts in `step-NN-<name>/` | Key verification (acceptance gate) |
|---|---|---|
| 00 | `NOTES.md` (tool versions + 7-check table) | 7/7 passed or gaps read; tag `step-00-done` |
| 01 | `package.json`, `tsconfig.json`, wrangler config, server entry, `greet`/`get_time`, Vitest statelessness test, `.dev.vars.example` | Works in Claude + ChatGPT; 20-concurrent statelessness test green |
| 02 | KV notes tools, Zod input schemas, annotations, recoverable errors | Design-quality check (rubric) |
| 03 | Resources + prompts with tool-vs-resource-vs-prompt decisions | Step 03 checklist |
| 04 | Better Auth (D1), org plugin (companies + roles), per-user notes, OAuth discovery | Sign-in works; per-user notes; **defence #1** |
| 05 | Neon connection, numbered migration, 3NF sales schema, read-only schema tools, ER diagram in NOTES | Migration on `step-05` branch; ER diagram |
| 06 | Hyperdrive binding, forced-RLS policies, paged/transactional tools | RLS "not found" behavior; no leak |
| 07 | Tenant module, shared + dedicated DB router, tenant-scoped helpers, cross-tenant test suite | Cross-tenant suite green |
| 08 | `passages` + pgvector, bge-m3 embeddings on Workers AI, cite/abstain, retrieval question set in CI | CI question set green; **defence #2** |
| 09 | React widgets, `ui://` resources, `build:widgets` script, text-answer fallback | Widget renders in both clients; screenshots |
| 10 | Shared + per-company skills over MCP, `cacheScope: "private"` | Skill served to right tenant; **defence #3** |
| 11 | Durable Objects (drafts, rate limits), tenant-named objects | Strong-consistency check |
| 12 | Queue consumer, idempotent writes, dead-letter queue, tenant envelope | At-least-once idempotency |
| 13 | Cloudflare Workflow, status tool | Model-checkable job status |
| 14 | Tasks extension backed by the 13 Workflow, two-call fallback | Task handle + `input_required` |
| 15 | Events extension + fallback, support status noted | Event delivery; **defence #4** |
| 16 | Audience check, least-privilege tools, elicitation (HMAC `requestState`, form + URL modes, two-call fallback), injection defence, audit | Threat-model doc; no secrets in git |
| 17 | Workers-runtime tests, tool-selection eval via Claude API MCP connector, OpenTelemetry logs/traces, audit records | Suite + eval green in CI |
| 18 | Production deploy, cross-client test | Live in both clients; **defence #5** |
| 19 | Approved-parts dashboard, tenant-scoped widget actions | Model composes approved widgets only |
| 20 | Stripe test mode, per-company plans + usage limits, directory listing | Test charge + cap enforced |
| 21 | Capstone: required core + ≥2 extras, `CLIENT.md`, architecture + handover notes, 3-min demo video, defence, "Sell the work" paragraph | 14/20 with ≥7 of first 10; **defence #6** |

## 3. Conventions that keep steps self-contained

- **One folder per step**, named `step-NN-<descriptive-name>` (two-digit number).
- **No root workspace**; each step has its own `package.json`, wrangler config, tsconfig, lockfile.
- **No cross-step imports** — ever.
- **Scripts** (same across steps): `dev`, `test`, `deploy`, `build:widgets` (from step 9), `typecheck` (`wrangler types && tsc`).
- **Commands run from inside the step folder**, not the repo root.
- **Local test** with the MCP Inspector against local `/mcp` before deploying.
- **Secrets** via `wrangler secret put` + `.dev.vars`; commit only `.dev.vars.example` with placeholders.
- **Databases:** D1 migrations via Wrangler; Neon changes via committed migration files. Never destructive SQL on a shared DB without asking.
- **Deploy** only when asked (publishes a public URL).
- **Tagging:** `step-NN-done` after everything for the step is committed; tags are final (fixes get `-v2`).

## 4. File ownership (what I may and may not edit)

- **Bootcamp-owned (do not edit):** `README.md`, `AGENTS.md`, `SUBMITTING.md`, `.claude/skills/`, every `step-*/README.md`.
- **Mine:** `NOTES.md` in each step folder, my code, `.dev.vars.example`, tests.
- **My notes are the only place for write-ups** — READMEs are never touched by prompts.

## 5. Per-step prompt discipline (the 4-part brief)

Each step README's `## Build it with Claude Code` is the brief:
1. **Start a new thread** in the bootcamp's Claude project; all code goes in the step folder.
2. **Plan before code** — the prompt asks Claude to propose a plan and file layout first.
3. **Copy previous step** → scaffold → add tools → run locally + Inspector → test → deploy.
4. **End-of-step prompt** writes `NOTES.md` and leaves the commit to me.

Claude never commits or pushes; I review the diff, then commit/tag/push in GitHub Desktop.

## 6. Quality gate before tagging (round 5, per step)

- `npm test` green (Vitest + Workers test pool), including the cross-tenant
  suite from step 7 on.
- Retrieval question set green (from step 8).
- `npm run typecheck` green.
- Step's submission checklist green.
- Review with a second AI (same folder in Codex, review-only, or a zip for
  ChatGPT web).
- Graded round with evidence; a failed test always outweighs a grade.
- Only then: commit, tag `step-NN-done`, push in GitHub Desktop.

## 7. Risk register (round 0, carrying through)

| Risk | Mitigation |
|---|---|
| Book text not directly readable (Cloudflare challenge) | Repo lesson refs + sitemap used; obtain the original book file to confirm ch.1–11 and labs |
| Extensions still rolling out (Skills/Tasks/Events) | Each step documents support status + plain-tool fallback |
| Neon free plan: 10 branches | Delete a step's branch once graded |
| Cross-tenant leak auto-fails a step | Cross-tenant suite run at every step from 7 on |
| Secrets committed | `.gitignore` + `.dev.vars.example` only; rotate on any mistake |
| Tooling drift (deprecated `McpAgent`) | Use `createMcpHandler`; prompts say so explicitly |
| npm network (`ECONNRESET` seen 2026-11-30) | Retry / check proxy before scaffolding step 01 |

## 8. Exit criteria for each round

- **R0:** fork cloned; step 00's 7/7 passed (or gaps read); Claude project configured; all four analysis docs committed.
- **R1:** three docs committed (BUSINESS_CONTEXT, REQUIREMENTS, ACCEPTANCE_CRITERIA); every later deliverable traces to a REQUIREMENTS line.
- **R2:** a new agent can read the three context docs and know what to build next and how to verify it.
- **R3:** workflow repeatable and documented; at least one step completed end-to-end as the template.
- **R4:** each step's submission checklist green; deployed and reachable at its tagged URL.
- **R5:** full suite green; eval set committed and passing; written evidence report.
- **R6:** every deployed URL reachable; both clients connected; no secrets in git.
- **R7:** `CLIENT.md`, proposal, demo video and recorded defence in the step-21 folder; capstone ≥14/20.
