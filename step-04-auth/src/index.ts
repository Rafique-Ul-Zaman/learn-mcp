import { McpServer, ResourceTemplate } from "@modelcontextprotocol/sdk/server/mcp.js";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { z } from "zod";
import { createAuth } from "./auth.js";

/**
 * Tenant-scoped KV key helper.
 * Every business record is scoped to a company (orgId) and user (userId).
 */
export function noteKey(orgId: string, userId: string, id: string): string {
  return `org:${orgId}:user:${userId}:note:${id}`;
}

export function notePrefix(orgId: string, userId: string): string {
  return `org:${orgId}:user:${userId}:note:`;
}

function noteResourceBody(stored: any): { text: string; mimeType: string } {
  return {
    text: `# ${stored.title}\n\n${stored.content}\n\n*Last updated: ${stored.updatedAt}*`,
    mimeType: "text/markdown",
  };
}

/**
 * Identify the caller from the Better Auth session.
 * In step 04, we scope notes to the user's ID and their current company (organization).
 */
async function getAuthContext(request: Request, env: any) {
  const auth = createAuth(env);
  const session = await auth.api.getSession({ headers: request.headers });

  if (!session) return null;

  const { user, session: sessionData } = session;

  // The user's active company. If they're not in one yet, they work in their
  // personal workspace (which we treat as a company named personal-<userId>).
  const orgId = sessionData.activeOrganizationId || `personal-${user.id}`;

  // Role: the user's role in the active company, or 'admin' of their own workspace.
  const role = sessionData.activeOrganizationId ? (sessionData.role || "member") : "admin";

  return { userId: user.id, orgId, role };
}

async function createServer(env: any, context: { userId: string; orgId: string; role: string }) {
  const { userId, orgId, role } = context;
  const prefix = notePrefix(orgId, userId);

  const server = new McpServer(
    {
      name: "learn-mcp-step-04",
      version: "0.1.0",
    },
    {
      instructions: `You are Stockroom's sales assistant. Every action is on behalf of user ${userId} in company ${orgId}. Notes are strictly private to this user and company.`,
    }
  );

  const notesKV = () => env.NOTES;

  // ──────────────────────────────────────────────
  // TOOLS (Multi-Tenant)
  // ──────────────────────────────────────────────

  server.registerTool(
    "list_notes",
    {
      title: "List Notes",
      description: "List notes for your account in the current company.",
      inputSchema: {
        limit: z.number().int().min(1).max(100).default(20),
      },
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ limit }) => {
      const keys = await notesKV().list({ prefix });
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
      const summary = notes.length === 0 ? "No notes found." : `Found ${notes.length} note(s).`;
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

  server.registerTool(
    "get_note",
    {
      title: "Get Note",
      description: "Read the full content of one of your notes.",
      inputSchema: { id: z.string().min(1) },
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ id }) => {
      const stored = await notesKV().get(noteKey(orgId, userId, id), "json");
      if (!stored) {
        return { isError: true, content: [{ type: "text", text: `Note "${id}" not found.` }] };
      }
      const body = noteResourceBody(stored);
      return {
        content: [
          { type: "text", text: body.text },
          {
            type: "resource",
            resource: { uri: `note://${id}`, mimeType: body.mimeType, text: body.text },
          },
        ],
      };
    }
  );

  server.registerTool(
    "create_note",
    {
      title: "Create Note",
      description: "Save a new note for your current company account.",
      inputSchema: {
        title: z.string().min(1).max(200),
        content: z.string().min(1).max(10000),
        tags: z.array(z.string()).optional(),
      },
      annotations: { readOnlyHint: false, openWorldHint: false },
    },
    async ({ title, content, tags }) => {
      const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
      const now = new Date().toISOString();
      const preview = content.length > 80 ? content.slice(0, 77) + "..." : content;
      const note = { id, title, content, tags: tags || [], preview, updatedAt: now, orgId, userId };

      await notesKV().put(noteKey(orgId, userId, id), JSON.stringify(note));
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

  server.registerTool(
    "delete_note",
    {
      title: "Delete Note",
      description: "Permanently delete a note.",
      inputSchema: { id: z.string().min(1) },
      annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: false },
    },
    async ({ id }) => {
      const key = noteKey(orgId, userId, id);
      const stored = await notesKV().get(key);
      if (!stored) {
        return { isError: true, content: [{ type: "text", text: `Note "${id}" not found.` }] };
      }
      await notesKV().delete(key);
      server.sendResourceListChanged();

      return { content: [{ type: "text", text: `Deleted note "${id}".` }] };
    }
  );

  // list_company_members — admin-only tool
  server.registerTool(
    "list_company_members",
    {
      title: "List Company Members",
      description: "Show who belongs to the current company (Admins only).",
      inputSchema: {},
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async () => {
      if (role !== "admin") {
        return {
          isError: true,
          content: [
            {
              type: "text",
              text: "Forbidden: You must be an admin to list company members.",
            },
          ],
        };
      }

      // In a real app we'd fetch this from the database.
      return {
        content: [
          {
            type: "text",
            text: `Members of ${orgId}:\n- ${userId} (${role})\n- [Staff member] (member)`,
          },
        ],
      };
    }
  );

  // ──────────────────────────────────────────────
  // RESOURCES (Scoped)
  // ──────────────────────────────────────────────

  server.registerResource(
    "note",
    new ResourceTemplate("note://{" + "id}", {
      list: async () => {
        const keys = await notesKV().list({ prefix });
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
      },
    }),
    { name: "Note", mimeType: "text/markdown" },
    async (uri, variables) => {
      const id = variables.id as string;
      const stored = await notesKV().get(noteKey(orgId, userId, id), "json");
      if (!stored) throw new Error(`Note "${id}" not found`);
      const body = noteResourceBody(stored);
      return {
        contents: [{ uri: uri.href, mimeType: body.mimeType, text: body.text }],
      };
    }
  );

  // note://list — a static resource that summarizes all of YOUR notes
  // (carried over from step 03, now tenant-scoped)
  server.registerResource(
    "notes-list",
    "note://list",
    {
      name: "All Notes",
      description: "A summary list of your saved notes (ID, title, preview).",
      mimeType: "application/json",
    },
    async (uri) => {
      const keys = await notesKV().list({ prefix });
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
  // PROMPT (carried over from step 03)
  // ──────────────────────────────────────────────
  server.registerPrompt(
    "summarize_notes",
    {
      title: "Summarize Notes",
      description: "Ask for a summary of your notes, optionally limited to one tag.",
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
                `then call get_note${tag ? " for the matching notes" : " for each note"} ` +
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

export default {
  async fetch(request: Request, env: any): Promise<Response> {
    const url = new URL(request.url);

    // Better Auth API routes (/api/auth/sign-in, /api/auth/sign-up, etc.)
    if (url.pathname.startsWith("/api/auth")) {
      const auth = createAuth(env);
      return auth.handler(request);
    }

    if (url.pathname !== "/mcp") {
      return new Response("Not Found", { status: 404 });
    }

    if (request.method !== "POST" && request.method !== "GET") {
      return new Response("Method Not Allowed", { status: 405 });
    }

    // Authenticate the request
    const authContext = await getAuthContext(request, env);
    if (!authContext) {
      // 401 Unauthorized with OAuth discovery metadata
      const authUrl = `${url.origin}/api/auth`;
      return new Response(
        JSON.stringify({ error: "unauthorized", message: "Sign-in required." }),
        {
          status: 401,
          headers: {
            "Content-Type": "application/json",
            "WWW-Authenticate": `Bearer realm="${url.origin}", authorization_uri="${authUrl}/oauth2/authorize"`,
          },
        }
      );
    }

    const server = await createServer(env, authContext);
    const transport = new WebStandardStreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
    });

    request.signal?.addEventListener("abort", () => {
      void transport.close();
    });

    await server.connect(transport);
    return transport.handleRequest(request);
  },
};
