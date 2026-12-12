import { McpServer, ResourceTemplate } from "@modelcontextprotocol/sdk/server/mcp.js";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { z } from "zod";

/**
 * KV key prefix for notes. Every note key looks like `note:<id>`.
 */
const NOTE_KEY_PREFIX = "note:";

export function noteKey(id: string): string {
  return `${NOTE_KEY_PREFIX}${id}`;
}

export function noteIdFromKey(key: string): string | null {
  if (key.startsWith(NOTE_KEY_PREFIX)) {
    return key.slice(NOTE_KEY_PREFIX.length);
  }
  return null;
}

/**
 * Build the resource payload for a stored note (shared by the
 * note://{id} template and the tools' structured output).
 */
function noteResourceBody(stored: any): { text: string; mimeType: string } {
  return {
    text: `# ${stored.title}\n\n${stored.content}\n\n*Last updated: ${stored.updatedAt}*`,
    mimeType: "text/markdown",
  };
}

/**
 * Factory function that builds a fresh MCP server — tools, resources and
 * prompts — for every request. State is kept in Workers KV, so any copy of
 * the Worker can answer.
 */
async function createServer(env: any) {
  const server = new McpServer(
    {
      name: "learn-mcp-step-03",
      version: "0.1.0",
    },
    {
      instructions:
        "You are Stockroom's sales assistant. Notes are available three ways: as tools (create_note, get_note, list_notes, delete_note), as resources (note://{id}, listed under note://list), and as the summarize_notes prompt. Use the note://{id} resource to attach a note's full text to the conversation.",
    }
  );

  const notesKV = () => env.NOTES;

  // ──────────────────────────────────────────────
  // TOOLS (from step 02, unchanged in behaviour)
  // ──────────────────────────────────────────────

  // list_notes — read-only
  server.registerTool(
    "list_notes",
    {
      title: "List Notes",
      description:
        "List all saved notes for this account. Returns note IDs, titles and previews. Use this before get_note when the user doesn't know which note they want.",
      inputSchema: {
        limit: z
          .number()
          .int()
          .min(1)
          .max(100)
          .default(20)
          .describe("Maximum number of notes to return (default 20)."),
      },
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ limit }) => {
      const keys = await notesKV().list({ prefix: NOTE_KEY_PREFIX });
      const notes = [];
      for (const key of keys.keys) {
        if (notes.length >= limit) break;
        const stored = await notesKV().get(key.value, "json");
        if (stored) {
          notes.push({
            id: stored.id,
            title: stored.title,
            preview: stored.preview,
            updatedAt: stored.updatedAt,
          });
        }
      }
      const summary =
        notes.length === 0
          ? "No notes found yet. Use create_note to add one."
          : `Found ${notes.length} note(s).`;
      return {
        content: [
          {
            type: "text",
            text: `${summary}\n\n${notes.map((n) => `- ${n.id}: ${n.preview}`).join("\n")}`,
          },
        ],
      };
    }
  );

  // get_note — read-only
  server.registerTool(
    "get_note",
    {
      title: "Get Note",
      description:
        "Read the full content of one note by its ID. Call list_notes first if you don't know the ID. For attaching a note's text to the chat, the note://{id} resource is preferable.",
      inputSchema: {
        id: z.string().min(1).max(100).describe("The ID of the note to read."),
      },
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ id }) => {
      const stored = await notesKV().get(noteKey(id), "json");
      if (!stored) {
        return {
          isError: true,
          content: [
            {
              type: "text",
              text: `Note "${id}" not found. Use list_notes to see available notes, or create_note to add a new one.`,
            },
          ],
        };
      }
      const body = noteResourceBody(stored);
      return {
        content: [
          { type: "text", text: body.text },
          {
            type: "resource",
            resource: {
              uri: `note://${id}`,
              mimeType: body.mimeType,
              text: body.text,
            },
          },
        ],
      };
    }
  );

  // create_note — writes to KV
  server.registerTool(
    "create_note",
    {
      title: "Create Note",
      description:
        "Create a new note with a title, content and optional tags. Returns the new note's ID. The note is also available as the note://{id} resource.",
      inputSchema: {
        title: z.string().min(1).max(200).describe("The note title."),
        content: z
          .string()
          .min(1)
          .max(10000)
          .describe("The full note content."),
        tags: z
          .array(z.string().max(50))
          .max(10)
          .optional()
          .describe("Optional tags (max 10, each up to 50 characters)."),
      },
      annotations: { readOnlyHint: false, openWorldHint: false },
    },
    async ({ title, content, tags }) => {
      const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
      const now = new Date().toISOString();
      const preview = content.length > 80 ? content.slice(0, 77) + "..." : content;
      const note = { id, title, content, tags: tags || [], preview, updatedAt: now };
      await notesKV().put(noteKey(id), JSON.stringify(note));

      // Tell any client with an open resource stream that the list changed.
      // The SDK's McpServer wrapper is fire-and-forget and returns nothing,
      // and is a no-op when no client is connected, so no await or catch.
      // (In stateless mode this only reaches clients mid-stream on this
      // same request; see NOTES.md for why that is acceptable here.)
      server.sendResourceListChanged();

      return {
        content: [
          { type: "text", text: `Created note "${id}": ${title}` },
          {
            type: "resource",
            resource: {
              uri: `note://${id}`,
              mimeType: "text/markdown",
              text: noteResourceBody(note).text,
            },
          },
        ],
      };
    }
  );

  // delete_note — destructive
  server.registerTool(
    "delete_note",
    {
      title: "Delete Note",
      description:
        "Permanently delete a note by its ID. Call get_note first to confirm which note to delete.",
      inputSchema: {
        id: z.string().min(1).max(100).describe("The ID of the note to delete."),
      },
      annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: false },
    },
    async ({ id }) => {
      const stored = await notesKV().get(noteKey(id));
      if (!stored) {
        return {
          isError: true,
          content: [
            {
              type: "text",
              text: `Note "${id}" not found. Nothing was deleted. Use list_notes to see available notes.`,
            },
          ],
        };
      }
      await notesKV().delete(noteKey(id));

      // The resource list changed: drop any clients still watching this note.
      server.sendResourceListChanged();

      return {
        content: [{ type: "text", text: `Deleted note "${id}".` }],
      };
    }
  );

  // ──────────────────────────────────────────────
  // RESOURCES — data with a fixed address that the
  // host (not the model) decides to read
  // ──────────────────────────────────────────────

  // note://{id} — one resource per note, via a URI template
  server.registerResource(
    "note",
    new ResourceTemplate("note://{" + "id}", { list: async () => {
      // resources/list enumerates every current note
      const keys = await notesKV().list({ prefix: NOTE_KEY_PREFIX });
      const resources = [];
      for (const key of keys.keys) {
        const stored = await notesKV().get(key.value, "json");
        if (stored) {
          resources.push({
            uri: `note://${stored.id}`,
            name: stored.title,
            description: stored.preview,
            mimeType: "text/markdown",
          });
        }
      }
      return { resources };
    }}),
    {
      name: "Note",
      description: "A single account note, identified by its ID.",
      mimeType: "text/markdown",
    },
    async (uri, variables) => {
      const id = variables.id as string;
      const stored = await notesKV().get(noteKey(id), "json");
      if (!stored) {
        throw new Error(`Note "${id}" not found`);
      }
      const body = noteResourceBody(stored);
      return {
        contents: [{ uri: uri.href, mimeType: body.mimeType, text: body.text }],
      };
    }
  );

  // note://list — a static resource that summarizes all notes
  server.registerResource(
    "notes-list",
    "note://list",
    {
      name: "All Notes",
      description: "A summary list of every saved note (ID, title, preview).",
      mimeType: "application/json",
    },
    async (uri) => {
      const keys = await notesKV().list({ prefix: NOTE_KEY_PREFIX });
      const notes = [];
      for (const key of keys.keys) {
        const stored = await notesKV().get(key.value, "json");
        if (stored) {
          notes.push({
            id: stored.id,
            title: stored.title,
            preview: stored.preview,
            uri: `note://${stored.id}`,
            updatedAt: stored.updatedAt,
          });
        }
      }
      return {
        contents: [
          {
            uri: uri.href,
            mimeType: "application/json",
            text: JSON.stringify({ count: notes.length, notes }, null, 2),
          },
        ],
      };
    }
  );

  // ──────────────────────────────────────────────
  // PROMPT — a named message template the user picks
  // (prompt arguments are string-only in MCP)
  // ──────────────────────────────────────────────
  server.registerPrompt(
    "summarize_notes",
    {
      title: "Summarize Notes",
      description:
        "Ask for a summary of this account's notes, optionally limited to one tag.",
      argsSchema: {
        tag: z.string().optional().describe("Optional tag to filter the summary by."),
      },
    },
    ({ tag }) => {
      const filter = tag ? ` only for notes tagged "${tag}"` : "";
      return {
        messages: [
          {
            role: "user" as const,
            content: {
              type: "text" as const,
              text:
                `Summarize my notes${filter}. ` +
                "First call list_notes to see what exists (and the tag field of each entry), " +
                `then call get_note${tag ? ' for the matching notes' : " for each note"} ` +
                "to read their content, and produce a short summary grouped by theme. " +
                "If a note can't be found, say so and move on.",
            },
          },
        ],
      };
    }
  );

  return server;
}

/**
 * Stateless Streamable HTTP handler. A fresh server + transport per request;
 * note data lives in Workers KV so every copy of the Worker sees the same.
 */
export default {
  async fetch(request: Request, env: any): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname !== "/mcp") {
      return new Response("Not Found", { status: 404 });
    }

    // GET is how clients open the SSE stream that carries notifications
    // (like resources/list_changed); POST carries the JSON-RPC messages.
    if (request.method !== "POST" && request.method !== "GET") {
      return new Response("Method Not Allowed", { status: 405 });
    }

    const server = await createServer(env);
    const transport = new WebStandardStreamableHTTPServerTransport({
      sessionIdGenerator: undefined, // stateless — no session ID
    });

    request.signal?.addEventListener("abort", () => {
      void transport.close();
    });

    await server.connect(transport);
    return transport.handleRequest(request);
  },
};
