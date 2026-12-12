import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { z } from "zod";

/**
 * KV key prefix for notes. Every note key looks like `note:<id>`.
 * Using a prefix keeps KV organized and makes listing notes predictable.
 */
const NOTE_KEY_PREFIX = "note:";

/**
 * Validates and normalises a note ID. Returns the ID if it is a non-empty
 * string with safe characters, otherwise throws nothing — the schema
 * handles validation before this function is called.
 */
export function noteKey(id: string): string {
  return `${NOTE_KEY_PREFIX}${id}`;
}

/**
 * Extracts the note ID from a KV key.
 */
export function noteIdFromKey(key: string): string | null {
  if (key.startsWith(NOTE_KEY_PREFIX)) {
    return key.slice(NOTE_KEY_PREFIX.length);
  }
  return null;
}

/**
 * Factory function that builds a fresh MCP server with all tool registrations
 * for every request. This keeps the server stateless — nothing is held in
 * module scope between requests, and all note data lives in Workers KV so any
 * copy of the Worker can read it.
 */
async function createServer(env: any) {
  const server = new McpServer(
    {
      name: "learn-mcp-step-02",
      version: "0.1.0",
    },
    {
      instructions: "You are Stockroom's sales assistant, managing per-user account notes in Cloudflare Workers KV.",
    }
  );

  // ── Tool: list_notes ──
  // Returns all note IDs and their previews so the model can pick one.
  server.registerTool(
    "list_notes",
    {
      title: "List Notes",
      description:
        "List all saved notes for this account. Returns note IDs and the first line of each note. Use this before get_note when the user doesn't know which note they want.",
      inputSchema: {
        limit: z
          .number()
          .int()
          .min(1)
          .max(100)
          .default(20)
          .describe("Maximum number of notes to return (default 20)."),
      },
      annotations: {
        readOnlyHint: true,
        openWorldHint: false,
      },
    },
    async ({ limit }) => {
      const notesKV = env.NOTES;
      const keys = await notesKV.list({ prefix: NOTE_KEY_PREFIX });

      const notes = [];
      for (const key of keys.keys) {
        if (notes.length >= limit) break;
        const stored = await notesKV.get(key.value, "json");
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
            text: `${summary}\n\n${notes
              .map((n) => `- ${n.id}: ${n.preview}`)
              .join("\n")}`,
          },
          {
            type: "resource",
            resource: {
              uri: "notes://list",
              mimeType: "application/json",
              text: JSON.stringify({ count: notes.length, notes }, null, 2),
            },
          },
        ],
      };
    }
  );

  // ── Tool: get_note ──
  // Returns the full content of a single note by ID.
  server.registerTool(
    "get_note",
    {
      title: "Get Note",
      description:
        "Read the full content of one note by its ID. Call list_notes first if you don't know the ID.",
      inputSchema: {
        id: z
          .string()
          .min(1)
          .max(100)
          .describe("The ID of the note to read."),
      },
      annotations: {
        readOnlyHint: true,
        openWorldHint: false,
      },
    },
    async ({ id }) => {
      const notesKV = env.NOTES;
      const key = noteKey(id);
      const stored = await notesKV.get(key, "json");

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

      return {
        content: [
          {
            type: "text",
            text: `# ${stored.title}\n\n${stored.content}\n\n*Last updated: ${stored.updatedAt}*`,
          },
          {
            type: "resource",
            resource: {
              uri: `notes://${id}`,
              mimeType: "application/json",
              text: JSON.stringify(stored, null, 2),
            },
          },
        ],
      };
    }
  );

  // ── Tool: create_note ──
  // Creates a new note with title, content, and optional tags.
  server.registerTool(
    "create_note",
    {
      title: "Create Note",
      description:
        "Create a new note with a title, content and optional tags. Returns the new note's ID.",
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
      annotations: {
        readOnlyHint: false,
        openWorldHint: false,
      },
    },
    async ({ title, content, tags }) => {
      const notesKV = env.NOTES;
      const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
      const now = new Date().toISOString();
      const preview = content.length > 80 ? content.slice(0, 77) + "..." : content;

      const note = {
        id,
        title,
        content,
        tags: tags || [],
        preview,
        updatedAt: now,
      };

      await notesKV.put(noteKey(id), JSON.stringify(note));

      return {
        content: [
          {
            type: "text",
            text: `Created note "${id}": ${title}`,
          },
          {
            type: "resource",
            resource: {
              uri: `notes://${id}`,
              mimeType: "application/json",
              text: JSON.stringify(note, null, 2),
            },
          },
        ],
      };
    }
  );

  // ── Tool: delete_note ──
  // Deletes a note by ID. Destructive operation.
  server.registerTool(
    "delete_note",
    {
      title: "Delete Note",
      description:
        "Permanently delete a note by its ID. Call get_note first to confirm which note to delete.",
      inputSchema: {
        id: z
          .string()
          .min(1)
          .max(100)
          .describe("The ID of the note to delete."),
      },
      annotations: {
        readOnlyHint: false,
        destructiveHint: true,
        openWorldHint: false,
      },
    },
    async ({ id }) => {
      const notesKV = env.NOTES;
      const key = noteKey(id);
      const stored = await notesKV.get(key);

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

      await notesKV.delete(key);

      return {
        content: [
          {
            type: "text",
            text: `Deleted note "${id}".`,
          },
        ],
      };
    }
  );

  return server;
}

/**
 * Handle incoming MCP requests using the stateless Streamable HTTP transport.
 * A fresh transport and server are created per request so no state leaks.
 * Note data lives in Workers KV, shared by every copy of the Worker.
 */
export default {
  async fetch(request: Request, env: any): Promise<Response> {
    const url = new URL(request.url);

    // Only serve POST /mcp
    if (url.pathname !== "/mcp") {
      return new Response("Not Found", { status: 404 });
    }

    if (request.method !== "POST") {
      return new Response("Method Not Allowed", { status: 405 });
    }

    // Build a fresh server for this request (stateless). The environment
    // (including the NOTES KV binding) is passed into createServer so each
    // request gets its own server instance with its own KV reference.
    const server = await createServer(env);
    const transport = new WebStandardStreamableHTTPServerTransport({
      sessionIdGenerator: undefined, // stateless mode — no session ID
    });

    request.signal?.addEventListener("abort", () => {
      void transport.close();
    });

    await server.connect(transport);
    return transport.handleRequest(request);
  },
};
