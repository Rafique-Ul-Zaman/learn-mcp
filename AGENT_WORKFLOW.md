# AGENT_WORKFLOW — The Repeatable Per-Step Loop (Round 3)

> Round 3 of the [roadmap](IMPLEMENTATION_ROADMAP.md): the agentic workflow
> itself — *how* we build, not *what*. This makes the workflow repeatable
> and documented, and each step's first completion becomes the template for
> the rest. The five-step Panaversity AI Method lives in
> `docs/panaversity-ai-method.md` (learner-facing, keep in sync with the
> root README's "How we work" and `AGENTS.md` — all three stay consistent).

## The loop, one step at a time

For step `NN`, work **inside `step-NN-<name>/`** in a **new thread** of the
bootcamp's Claude project. Never across step folders.

1. **Define the problem.** Read the step's 🏬 **Stockroom's ask** and its
   *Submission checklist* first. The ask is the business reason; the
   checklist is the definition of done.
2. **Study `Learn first`.** Read the named book lessons (chapters 12–20) and
   skim the *Official docs* list. Record anything in the step's `NOTES.md`.
3. **Set up the environment.** `cd step-NN-<name>`; `npm install` (step's
   own folder — no root workspace). From step 5: the Neon branch `step-NN`
   is copied from `step-(NN-1)`. From step 1 on: the previous step's code
   was already copied in by its first prompt (skipping `README.md`,
   `NOTES.md`, `node_modules/`, `.wrangler/`, `dist/`, `.dev.vars`; Worker
   renamed to `learn-mcp-step-NN`).
4. **Write the brief → plan → build.** Paste the step's numbered prompts.
   Every big change starts with Claude proposing a plan and file layout; I
   read the plan before approving. Tooling standard: GitHub Desktop for my
   Git work; Claude never commits or pushes; least privilege — narrow
   permissions for `npm install/test/dev`, human approval for anything
   sensitive or irreversible (`wrangler deploy`, `wrangler secret put`),
   never `git push`.
5. **Test before review.** `npm run typecheck` (TypeScript 7, `noEmit`,
   after `wrangler types`), `npm test` (Vitest + Workers test pool; from
   step 7 the cross-tenant suite must pass; from step 8 the retrieval
   question set must pass), MCP Inspector against the local `/mcp`, then
   the step's *Submission checklist* line by line.
6. **Dr. Gilsdorf rounds.** Improve in graded rounds toward 9.5 with
   evidence. A failed test **always outweighs a grade**. The second AI's
   review: open the same folder in Codex (review-only) or use the zip
   Claude makes for ChatGPT on the web.
7. **Check & commit (human).** I read the diff in GitHub Desktop, commit
   with a small focused message (`step-03: add Better Auth with D1` style),
   tag `step-NN-done`, push to my fork. Nothing reaches GitHub unread.
8. **Document.** `NOTES.md` in the step folder: the live `/mcp` URL first,
   then my own-words explanation of what I built, my choices, and how to
   run/test/deploy. Milestone steps (4, 8, 10, 15, 18, 21): record the
   project defence (≤5 min, capstone ≤10) and link it in `NOTES.md`.

## Standing rules (from `AGENTS.md`, non-negotiable)

- **Never** edit bootcamp-owned files: step `README.md`, `AGENTS.md`,
  `SUBMITTING.md`, `.claude/skills/`. Write-ups only in `NOTES.md`.
- **No cross-step imports.** Each step is self-contained and starts from a
  copy of the previous step.
- **Secrets** live in `.dev.vars` / `wrangler secret put` only; commit
  `.dev.vars.example` with placeholders. A committed secret = rotate first.
- **Deploy only when asked** — it publishes a public URL. One Neon branch
  per step; delete a branch once the step is graded.
- **Portable:** standard MCP + MCP Apps APIs only; the plain-tool fallback
  works in both Claude and ChatGPT even where an extension is unsupported.

## Verification ledger (evidence, per tracker rule)

| Evidence type | Where it lives |
|---|---|
| Test results (`npm test` output) | pasted in `NOTES.md` or the step's CI |
| Screenshots (`claude.png`, `chatgpt.png`) | the step folder, cropped of private data |
| Live `/mcp` URL | first line of the step's `NOTES.md` |
| Cross-tenant suite + retrieval set | green in CI from step 7 / 8 |
| Defence link | the milestone step's `NOTES.md` + the submission form |

No tracker row in `BOOK_IMPLEMENTATION_TRACKER.md` advances past
`Implemented` without one of these; `Verified` needs a test result,
screenshot, or live URL in its Evidence column.

## First template instance

**Step 01** is the first step completed end-to-end this way (see
`step-01-hello-world/`). If its loop worked, steps 02+ repeat it verbatim,
adding their new tech and their checklist items.
