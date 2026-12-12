# Bad vs Good Tool Design: A Comparison

This file pairs a deliberately badly designed version of one tool with the
well-designed version in `src/index.ts`, and explains why the good version
gets called correctly more often.

## The bad version (`bad-design-example.ts`, not wired into the server)

```ts
server.registerTool(
  "save",
  {
    description: "save thing",
    inputSchema: {
      x: z.any(),
    },
  },
  async ({ x }) => {
    return { content: [{ type: "text", text: "ok" }] };
  }
);
```

## Why each part fails

| Problem | What the model experiences |
|---|---|
| **Vague name** (`save`) | "Save" what? The model cannot distinguish it from other write tools. It may call it when the user means to list, read or delete. |
| **Vague description** ("save thing") | The description is the only contract the model has. "save thing" tells it nothing about inputs, outputs, or when to use the tool. |
| **Loose schema** (`z.any()`) | No validation: typos, missing fields and wrong types reach the handler. The model has no hints about what shape the input should have. |
| **No annotations** | The host can't offer safe auto-approval for reads or confirmation for writes. |
| **Opaque output** ("ok") | The model can't confirm what was actually saved, or reference the saved item later — no ID is returned. |

## What the good version does instead (the `create_note` tool)

- **Specific name**: `create_note` states exactly which action it performs and on which entity.
- **Specific description**: "Create a new note with a title, content and optional tags. Returns the new note's ID." — says what it does, what it takes, and what it returns.
- **Tight schema**: required `title` (1–200 chars), required `content` (1–10,000 chars), optional `tags` (max 10, each ≤ 50 chars). Bad input fails early with a clear validation error.
- **Annotations**: `readOnlyHint: false` tells the host this tool writes data; `delete_note` adds `destructiveHint: true` so hosts can ask for confirmation.
- **Recoverable errors**: "Note X not found. Use list_notes to see available notes, or create_note to add a new one." turns a dead end into a next step.
- **Structured output**: returns the new note's ID so the model can reference it in follow-up calls.

## The principle

Tool schemas land directly in the model's context window. Every word of a
description, every constraint in a schema, is prompt engineering: the model
chooses and calls tools from names, descriptions and schemas alone, and never
reads your code. Tight tools = fewer wrong calls, fewer wasted tokens, safer
confirmations.
