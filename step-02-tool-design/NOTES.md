# Step 02: Designing Good Tools — Notes Toolset on Workers KV

## Live `/mcp` URL

`https://learn-mcp-step-02.rafique-mcp.workers.dev/mcp`

---

## What was built

The step 1 demo tools (`greet`, `get_time`) were replaced with a **notes
toolset** — four tools that manage per-user account notes stored in
Cloudflare Workers KV:

| Tool | Action | Annotations |
|------|--------|-------------|
| `list_notes` | List note IDs with title/preview | `readOnlyHint: true` |
| `get_note` | Read the full content of one note | `readOnlyHint: true` |
| `create_note` | Create a note with title, content, tags | `readOnlyHint: false` |
| `delete_note` | Permanently delete a note | `destructiveHint: true` |

### Design decisions

- **KV, not memory.** Cloudflare runs many copies of a Worker; anything kept
  in module-scope memory can vanish between calls. Notes live in a KV
  namespace bound as `NOTES`, which every copy can read. KV is
  eventually consistent (up to a minute across regions) — fine for notes;
  business data moves to Postgres in step 5.
- **Stateless server.** A fresh `McpServer` is built per request via the
  factory function, and `env` is passed in — nothing persists in module
  scope.
- **Tight schemas.** Required fields, min/max lengths, enum-like constraints
  (`tags` is an array of strings, max 10 items, 50 chars each). Bad input
  fails at the schema with a clear validation error.
- **Structured output.** Every tool returns a human-readable text summary
  plus a `resource` block with the JSON payload, so both the model and any
  UI can use the result.
- **Recoverable errors.** `get_note` / `delete_note` on a missing ID
  return `isError: true` with a hint ("use list_notes to see available
  notes"), turning a dead end into a next step.
- **Bad-vs-good comparison.** `src/bad-design-example.ts` (a deliberately
  broken tool, not registered) plus `src/design-comparison.md` explain why
  the good design gets called correctly more often.

## Files

```
step-02-tool-design/
├── src/
│   ├── index.ts                # MCP server with the four notes tools
│   ├── bad-design-example.ts   # Deliberately bad tool (for comparison)
│   └── design-comparison.md    # Good vs bad design, explained
├── test/
│   └── tool-design.test.ts     # Static checks: annotations, schemas, statelessness
├── .dev.vars.example
├── package.json
├── tsconfig.json
├── wrangler.jsonc              # Worker: learn-mcp-step-02, KV binding NOTES
├── NOTES.md                    # This file
└── README.md                   # (bootcamp-owned, do not edit)
```

## Setup (one-time, needs a Cloudflare account)

1. Create the KV namespace:

   ```bash
   npx wrangler kv namespace create NOTES
   ```

2. Copy the `id` from the output into `wrangler.jsonc` in place of
   `TODO_KV_NAMESPACE_ID` (and optionally into `kv_namespaces[0].id`).
   Locally, `wrangler dev` syncs the namespace; in production the binding
   resolves to the real namespace ID.

## Running locally

```bash
npm install
npm run dev          # http://localhost:8787/mcp
```

Quick checks with curl (note the `Accept` header — the transport responds
with SSE unless it sees both content types):

```bash
# Create a note
curl -X POST http://localhost:8787/mcp \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","method":"tools/call","params":{"name":"create_note","arguments":{"title":"Karachi Foods call","content":"Called Ali, wants the price list on Friday.","tags":["lead","karachi"]}},"id":1}'

# List notes
curl -X POST http://localhost:8787/mcp \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","method":"tools/call","params":{"name":"list_notes","arguments":{}},"id":2}'

# Read a note (use the ID the create call returned)
curl -X POST http://localhost:8787/mcp \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","method":"tools/call","params":{"name":"get_note","arguments":{"id":"<id>"}},"id":3}'
```

Also: `npm run typecheck` and `npm test`.

## Five prompts to test tool selection (in Claude and ChatGPT)

1. *"Make a note called 'Lahore Traders' with the content: wants a quote
   for 500 units of SKU 204 by next week. Tag it 'quote'."*
   → should call `create_note`
2. *"What notes do I have on hand?"*
   → should call `list_notes`
3. *"Read the note titled 'Karachi Foods call' in full."*
   → should call `list_notes` first (IDs aren't guessable), then `get_note`
4. *"Delete the old follow-up note for Karachi Foods."*
   → should confirm which note via `list_notes` / `get_note`, then
   `delete_note` (hosts may show a confirmation because of
   `destructiveHint`)
5. *"Add a note but I forgot the title — just the content 'check stock of
   SKU 204'."*
   → the schema requires a title; the model should ask for one or derive a
   title rather than calling with invalid input

## Deploy

```bash
npx wrangler login        # once
npm run deploy
```

Then test in claude.ai / Claude Desktop (Settings → Connectors) and in
ChatGPT Plugins (custom MCP server). Save `claude.png` and `chatgpt.png`
screenshots showing the model picking the right notes tool.

## Submission checklist

- [ ] Fork synced with the bootcamp repo
- [ ] All step-02 code is in `step-02-tool-design/` and pushed
- [ ] No secrets committed (`.dev.vars.example` only)
- [ ] Deployed to your own Cloudflare account; `/mcp` URL works
- [ ] Works in claude.ai or Claude Desktop
- [ ] Works in ChatGPT (custom MCP server)
- [ ] `claude.png` and `chatgpt.png` screenshots in this folder
- [ ] This NOTES.md starts with the live `/mcp` URL (fill in above)
- [ ] Tagged `step-02-done` and pushed via GitHub Desktop

---
*Built with the Panaversity AI Method: plan → build → test → review → commit by hand.*
