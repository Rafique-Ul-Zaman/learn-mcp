import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { z } from "zod";

/**
 * Factory function that builds a fresh MCP server with tool registrations
 * for every request. This keeps the server stateless — nothing is held
 * in module scope between requests.
 */
async function createServer() {
  const server = new McpServer(
    {
      name: "learn-mcp-step-01",
      version: "0.1.0",
    },
    {
      instructions: "You are a helpful assistant talking to the Stockroom sales assistant.",
    }
  );

  // Tool 1: greet — returns a friendly greeting
  server.registerTool(
    "greet",
    {
      title: "Greet",
      description: "Return a friendly greeting to the given name.",
      inputSchema: {
        name: z.string().min(1).describe("The name of the person to greet."),
      },
      annotations: {
        readOnlyHint: true,
        openWorldHint: false,
      },
    },
    async ({ name }) => {
      return {
        content: [
          {
            type: "text",
            text: `Hello, ${name}! Welcome to Stockroom's sales assistant.`,
          },
        ],
      };
    }
  );

  // Tool 2: get_time — returns current time in an optional timezone
  server.registerTool(
    "get_time",
    {
      title: "Get Time",
      description: "Return the current date and time, optionally in a specific IANA timezone.",
      inputSchema: {
        timezone: z
          .string()
          .optional()
          .describe(
            "IANA timezone string such as 'UTC', 'America/New_York', or 'Asia/Karachi'. Defaults to UTC."
          ),
      },
      annotations: {
        readOnlyHint: true,
        openWorldHint: false,
      },
    },
    async ({ timezone }) => {
      const tz = timezone || "UTC";
      try {
        const now = new Date();
        const formatted = new Intl.DateTimeFormat("en-US", {
          timeZone: tz,
          hour: "numeric",
          minute: "numeric",
          second: "numeric",
          hour12: true,
          timeZoneName: "short",
        }).format(now);

        return {
          content: [
            {
              type: "text",
              text: `The current time in ${tz} is ${formatted}.`,
            },
          ],
        };
      } catch (err) {
        return {
          isError: true,
          content: [
            {
              type: "text",
              text: `Invalid timezone '${tz}'. Please use a valid IANA timezone (e.g., 'UTC', 'America/New_York').`,
            },
          ],
        };
      }
    }
  );

  return server;
}

/**
 * Handle incoming MCP requests using the stateless Streamable HTTP transport.
 * A fresh transport and server are created per request so no state leaks.
 */
export default {
  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);

    // Only serve POST /mcp (GET is for SSE resumability, not needed here)
    if (url.pathname !== "/mcp") {
      return new Response("Not Found", { status: 404 });
    }

    if (request.method !== "POST") {
      return new Response("Method Not Allowed", { status: 405 });
    }

    // Build a fresh server for this request (stateless)
    const server = await createServer();
    const transport = new WebStandardStreamableHTTPServerTransport({
      sessionIdGenerator: undefined, // stateless mode — no session ID
    });

    // Clean up on client disconnect
    request.signal?.addEventListener("abort", () => {
      void transport.close();
    });

    // Connect the server to the transport and handle the request
    await server.connect(transport);
    return transport.handleRequest(request);
  },
};
