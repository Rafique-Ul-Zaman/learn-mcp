// Drives the local step-03 MCP server's full surface: tools, resources, prompts.
// Usage: node check.mjs
const BASE = "http://127.0.0.1:8787/mcp";

async function rpc(id, method, params) {
  const res = await fetch(BASE, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
    },
    body: JSON.stringify({ jsonrpc: "2.0", id, method, params }),
  });
  const text = await res.text();
  // Streamable HTTP may answer as an SSE event; extract the JSON payload.
  const m = text.match(/data:\s*(\{.*\})/);
  return JSON.parse(m ? m[1] : text);
}

function show(label, obj) {
  console.log(`\n== ${label} ==`);
  console.log(JSON.stringify(obj.result ?? obj.error, null, 2).slice(0, 1500));
}

// 1. initialize
show("initialize", await rpc(1, "initialize", {
  protocolVersion: "2025-03-26",
  capabilities: {},
  clientInfo: { name: "run-check", version: "1.0" },
}));

// 2. list the three primitives
const tools = await rpc(2, "tools/list", {});
console.log(`\ntools: ${tools.result.tools.map((t) => t.name).join(", ")}`);
show("resources/list", await rpc(3, "resources/list", {}));
const prompts = await rpc(4, "prompts/list", {});
console.log(`\nprompts: ${prompts.result.prompts.map((p) => p.name).join(", ")}`);

// 3. round trip: create a note, confirm it appears as a resource, read it, delete it
const created = await rpc(5, "tools/call", {
  name: "create_note",
  arguments: { title: "Run check", content: "Created by the /run skill check", tags: ["run"] },
});
show("create_note", created);
const newUri = created.result.content.find((c) => c.type === "resource")?.resource?.uri;
if (!newUri) throw new Error("no resource in create_note result");

show("resources/list after create", await rpc(6, "resources/list", {}));
show(`resources/read ${newUri}`, await rpc(7, "resources/read", { uri: newUri }));

// 4. the prompt
show("prompts/get summarize_notes", await rpc(8, "prompts/get", {
  name: "summarize_notes",
  arguments: { tag: "run" },
}));

// 5. delete it again
show("delete_note", await rpc(9, "tools/call", {
  name: "delete_note",
  arguments: { id: newUri.replace("note://", "") },
}));

console.log("\nAll checks complete.");
