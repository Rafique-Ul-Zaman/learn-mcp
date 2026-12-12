# Step 03: Resources and Prompts — Notes as Resources + One Prompt

## Live `/mcp` URL

`https://learn-mcp-step-03.rafique-mcp.workers.dev/mcp`

---

## What was built

The step-02 notes server now offers the same data three ways:

| Primitive | What it is here | Who decides |
|-----------|-----------------|-------------|
| **Tools** | `list_notes`, `get_note`, `create_note`, `delete_note` (unchanged) | the **model**, at runtime |
| **Resources** | `note://{id}` (a template covering every note) + `note://list` (a static summary) | the **app or user**, by attaching |
| **Prompt** | `summarize_notes` (optional `tag` argument) | the **user**, by picking it |

### Resources

- **`note://{id}`** — registered with `new ResourceTemplate("note://{id}", { list })`.
  The `list` callback makes `resources/list` enumerate every current note; the
  read callback serves one note's markdown body for `resources/read`.
- **`note://list`** — a static resource returning a JSON summary of all notes.
- **List-changed notifications** — `create_note` and `delete_note` call
  `server.sendResourceListChanged()` after mutating KV, so clients that keep
  an open resource stream (GET SSE) are told to re-list.

  > Why only mid-stream clients hear it: our transport is stateless — a
  > fresh server is built per request. The notification is only delivered to
  > the transport that is currently connected, i.e. a client with an open
  > SSE stream *on that same request*. That is fine for this step: it is a
  > best-effort hint. The next time any client calls `resources/list`, the
  > list is re-read from KV and correct. (From step 11, Durable Objects will
  > give us durable per-user state where push notifications matter.)

### The `summarize_notes` prompt

```
args: { tag?: string }   // MCP prompt arguments are string-only
→ user message: "Summarize my notes [only for tag X]. First call list_notes,
   then get_note for each note, and produce a short summary grouped by theme.
   If a note can't be found, say so and move on."
```

### Why prompts are rarely used today, and how skills differ

MCP prompts are still in the 2026-07-28 spec and not deprecated, but most
servers no longer rely on them: they are picked by a **person** from a menu,
and only some clients surface them. The modern way to ship reusable
procedures is **skills over MCP** (step 10): the **model** loads a skill
when it needs it, via `skill://` resources read with `resources/read`, which
works across clients without any client-specific menu. A prompt is a canned
message; a skill is procedural knowledge the agent can use at runtime. We
keep one prompt here for contrast, and move on to skills in step 10.

### Tool, resource or prompt? — the decision

| Feature | Chosen primitive | Why |
|---|---|---|
| Create / delete a note | **Tool** | Side effects; the model should decide *when* to write |
| Read one note by ID | **Tool** and **Resource** | The model-driven path is `get_note`; the user-driven "attach this note to the chat" path is the `note://{id}` resource |
| Browse all notes | **Resource** (`note://list`) + **Tool** (`list_notes`) | Reference data a user may want to attach → resource; a parameterised fetch for the model → tool |
| "Summarise my week's notes" | **Prompt** (today) / **Skill** (step 10) | A repeated, user-initiated workflow; the prompt's message tells the model to drive the tools |

Nothing needs to move: reads are available both as tools (model-driven) and
as resources (user-driven), writes stay tools, and the one repeated workflow
is a prompt that we will re-do as a skill in step 10.

## Setup (one-time, needs a Cloudflare account)

```bash
npx wrangler kv namespace create NOTES   # create the namespace
# paste the returned id into wrangler.jsonc (kv_namespaces[0].id),
# replacing TODO_KV_NAMESPACE_ID
```

## Running locally

```bash
npm install
npm run dev          # http://localhost:8787/mcp (or 8788+ if earlier steps run)
npm test
npm run typecheck
```

## How to test in a client

- **Attach a note as a resource**: in the MCP Inspector (or a client that
  surfaces resources), browse `resources/list` → you should see
  `note://list` and each `note://{id}`; open one and the note text loads.
- **Run the prompt**: open the prompt menu, pick `summarize_notes`, and fill
  in an optional tag. The resulting message should make the model call
  `list_notes` / `get_note` and produce a grouped summary.
- **Check a client that doesn't show resources/prompts yet**: use the
  [MCP Inspector](https://modelcontextprotocol.io/docs/2026-07-28/tools/inspector)
  — select Streamable HTTP, paste the URL, and look at the Resources and
  Prompts tabs.

## Deployment

```bash
npx wrangler login   # once
npm run deploy
```

Test in claude.ai / Claude Desktop and ChatGPT (custom MCP server). Save
`claude.png` and `chatgpt.png` showing a note attached as a resource and the
prompt being run.

## Submission checklist

- [ ] Fork synced with the bootcamp repo
- [ ] All step-03 code is in `step-03-resources-and-prompts/` and pushed
- [ ] No secrets committed (`.dev.vars.example` only)
- [ ] Deployed to your own Cloudflare account; `/mcp` URL works
- [ ] Works in claude.ai or Claude Desktop
- [ ] Works in ChatGPT (or NOTES.md records how ChatGPT shows resources/prompts)
- [ ] `claude.png` and `chatgpt.png` screenshots in this folder
- [ ] This NOTES.md starts with the live `/mcp` URL (fill in above)
- [ ] Tagged `step-03-done` and pushed via GitHub Desktop

---
*Built with the Panaversity AI Method: plan → build → test → review → commit by hand.*
