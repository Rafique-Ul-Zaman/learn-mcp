# Step 01: Hello World — Minimal Remote MCP Server on Cloudflare

## Live `/mcp` URL

> TODO: Add your deployed URL here after running `wrangler deploy`
> Example: `https://learn-mcp-step-01.<your-account>.workers.dev/mcp`

---

## What was built

A minimal remote MCP server with **two tools**:

| Tool | Purpose |
|------|---------|
| `greet` | Returns a friendly greeting for a given name |
| `get_time` | Returns the current time in an optional IANA timezone |

Both tools are read-only (`readOnlyHint: true`) and use tight Zod input schemas for validation.

## Architecture decisions

- **Stateless server**: A fresh `McpServer` instance is created per request inside the factory function. No state lives in module scope between requests.
- **WebStandardStreamableHTTPServerTransport**: Used directly for Streamable HTTP transport (no `createMcpHandler` wrapper), matching the 2026-07-28 MCP spec.
- **No bindings needed**: This step proves the end-to-end loop works without KV, D1, or other Cloudflare services.
- **Worker name**: `learn-mcp-step-01` so it stays live alongside later steps.
- **TypeScript 7** used for type-checking only; Wrangler bundles with esbuild.

## Files created

```
step-01-hello-world/
├── src/
│   └── index.ts          # MCP server entry point
├── test/
│   └── stateless.test.ts # Statelessness verification
├── package.json
├── tsconfig.json
├── wrangler.jsonc
├── NOTES.md              # Your notes here
└── README.md             # (existing, do not edit)
```

## How to run locally

```bash
cd step-01-hello-world
npm install
npm run dev          # Starts http://localhost:8787/mcp
```

Then open the [MCP Inspector](https://modelcontextprotocol.io/docs/2026-07-28/tools/inspector):
1. Select **Streamable HTTP**
2. Paste `http://localhost:8787/mcp`
3. Click **Connect**
4. Call `greet(name="World")` and `get_time(timezone="Asia/Karachi")`

## How to test locally

### Using curl (JSON response mode)
```bash
# List tools
curl -X POST http://localhost:8787/mcp \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","method":"tools/list","params":{},"id":1}'

# Call greet tool
curl -X POST http://localhost:8787/mcp \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","method":"tools/call","params":{"name":"greet","arguments":{"name":"World"}},"id":1}'

# Call get_time tool (defaults to UTC)
curl -X POST http://localhost:8787/mcp \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","method":"tools/call","params":{"name":"get_time","arguments":{}},"id":1}'

# Call get_time with timezone
curl -X POST http://localhost:8787/mcp \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","method":"tools/call","params":{"name":"get_time","arguments":{"timezone":"America/New_York"}},"id":1}'
```

### Type checking
```bash
npm run typecheck    # Runs wrangler types && tsc
```

## How to deploy

```bash
# Login to Cloudflare (one-time)
npx wrangler login

# Deploy
npm run deploy
```

Wrangler prints the public URL. Copy that URL — you'll need it for Claude and ChatGPT.

## Connecting to clients

### Claude Desktop / claude.ai
1. Open Settings → Connectors
2. Click **Add custom connector**
3. Paste your Worker URL (e.g., `https://learn-mcp-step-01.xxx.workers.dev/mcp`)
4. Test: Ask Claude to "call the greet tool with my name"

### ChatGPT (custom MCP server)
1. Go to Settings → Plugins → Developer mode
2. Click **Create new manifest**
3. Enter your Worker URL
4. Test: Ask ChatGPT to "use @mcp-greet to say hello"

## Next steps

Move on to **[Step 02: Designing Good Tools](../step-02-tool-design/)** where we add KV-backed notes tools with richer schemas and error handling.
