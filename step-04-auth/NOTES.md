# Step 04: Auth with Better Auth + D1

## Live `/mcp` URL

_Not deployed yet. Fill in after `npm run deploy`: `https://learn-mcp-step-04.<your-account>.workers.dev/mcp`_

## What was built

- The step 03 notes server, now behind sign-in: Better Auth (organization plugin: companies + roles, member/admin) with Cloudflare D1 as the auth database.
- `/mcp` requires a valid Better Auth session; unauthenticated requests get a 401 with OAuth discovery headers, and Better Auth's own API lives at `/api/auth/*` so Claude and ChatGPT can complete the OAuth sign-in when the connector is added.
- Every note KV key is prefixed `org:<orgId>:user:<userId>:note:<noteId>`, built only from the verified session (never from a tool argument).
- `list_company_members` is admin-only; a `member` gets a 403-style error.

## Client registration note

Which of Client ID Metadata Documents vs Dynamic Client Registration Claude/ChatGPT use on connect: _record after connecting in each client._

## What to do next

1. Create the D1 database: `npx wrangler d1 create AUTH_DB` and put its `database_id` in `wrangler.jsonc`
2. Generate the Better Auth schema migration and apply it: `npm run d1:migrate`
3. Create `.dev.vars` from `.dev.vars.example` (generate a real `BETTER_AUTH_SECRET`)
4. `npm test`, then deploy and sign in from claude.ai, Claude Desktop and ChatGPT
5. Record the project defence (milestone step — checklist item above)
