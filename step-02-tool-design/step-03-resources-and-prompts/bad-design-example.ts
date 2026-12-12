// Deliberately badly designed tool, kept separate from the server on purpose.
// See design-comparison.md for why this shape fails.
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

export function registerBadTool(server: McpServer) {
  // Vague name, vague description, loose schema, no annotations,
  // opaque output. Every choice here is the wrong choice:
  // the model has almost no signal for when to call it, with
  // what arguments, or whether the call worked.
  server.registerTool(
    "save",
    {
      description: "save thing",
      inputSchema: {
        // eslint-disable-next-line -- intentional bad design for comparison
        x: z.any(),
      },
    },
    async ({ x }) => {
      // No validation, no ID returned, no hint about what happened.
      void x;
      return { content: [{ type: "text", text: "ok" }] };
    }
  );
}
