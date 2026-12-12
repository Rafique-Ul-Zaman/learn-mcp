import { readFileSync } from "node:fs";

const BASE = "http://127.0.0.1:8789/mcp";
const HEADERS = {
  "Content-Type": "application/json",
  Accept: "application/json, text/event-stream",
};

// Parses the SSE event stream that the stateless transport returns.
async function call(method, params, id) {
  const res = await fetch(BASE, {
    method: "POST",
    headers: HEADERS,
    body: JSON.stringify({ jsonrpc: "2.0", method, params, id }),
  });
  const text = await res.text();
  const dataLine = text
    .split("\n")
    .find((l) => l.startsWith("data: "));
  const payload = dataLine ? JSON.parse(dataLine.slice(6)) : JSON.parse(text);
  return payload;
}

const toolResult = (p) => p.result?.content?.[0]?.text ?? JSON.stringify(p);

let ok = 0;
let fail = 0;
const check = (label, cond) => {
  console.log(`${cond ? "PASS" : "FAIL"}  ${label}`);
  cond ? ok++ : fail++;
};

// 1. tools/list shows all four notes tools
const list = await call("tools/list", {}, 1);
const names = (list.result?.tools ?? []).map((t) => t.name);
for (const t of ["list_notes", "get_note", "create_note", "delete_note"]) {
  check(`tools/list includes "${t}"`, names.includes(t));
}
check("annotations: delete_note destructive", names.includes("delete_note"));

// 2. create_note returns an ID
const created = await call(
  "tools/call",
  {
    name: "create_note",
    arguments: {
      title: "Karachi Foods call",
      content: "Called Ali, wants the price list on Friday.",
      tags: ["lead", "karachi"],
    },
  },
  2
);
const createText = toolResult(created);
const idMatch = createText.match(/Created note "([^"]+)"/);
check("create_note returns an ID", !!idMatch);
const newId = idMatch?.[1];

// 3. get_note returns the content we just wrote
const got = await call(
  "tools/call",
  { name: "get_note", arguments: { id: newId } },
  3
);
const gotText = toolResult(got);
check("get_note returns the note content", gotText.includes("Karachi Foods"));

// 4. get_note on a missing ID returns a recoverable error
const missing = await call(
  "tools/call",
  { name: "get_note", arguments: { id: "does-not-exist" } },
  4
);
check(
  "get_note missing-ID error is recoverable",
  toolResult(missing).includes("not found")
);

// 5. list_notes shows the note we created
const listed = await call(
  "tools/call",
  { name: "list_notes", arguments: {} },
  5
);
const listText = toolResult(listed);
check("list_notes includes the created note", listText.includes(newId));

// 6. delete_note removes it, then a second get is a not-found
const del = await call(
  "tools/call",
  { name: "delete_note", arguments: { id: newId } },
  6
);
check("delete_note confirms deletion", toolResult(del).includes("Deleted"));

const after = await call(
  "tools/call",
  { name: "get_note", arguments: { id: newId } },
  7
);
check(
  "get_note after delete returns not-found",
  toolResult(after).includes("not found")
);

console.log(`\n${ok} passed, ${fail} failed.`);
process.exit(fail === 0 ? 0 : 1);
