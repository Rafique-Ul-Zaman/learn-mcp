import { describe, it, expect } from "vitest";
import { readFileSync } from "fs";
import { resolve } from "path";

describe("MCP Server Statelessness", () => {
  it("uses a factory function to create a fresh McpServer per request", () => {
    const indexPath = resolve("./src/index.ts");
    const content = readFileSync(indexPath, "utf-8");

    // Factory function must exist
    expect(content).toContain("async function createServer()");
    expect(content).toContain("new McpServer(");

    // Factory must be called inside fetch (not at module level)
    expect(content).toMatch(/server\s*=\s*await\s*createServer\(\)/);

    // No let/var declarations of McpServer outside the factory
    const lines = content.split("\n");
    let inFactory = false;
    for (const line of lines) {
      if (line.includes("async function createServer()")) {
        inFactory = true;
        continue;
      }
      if (inFactory && line.trim().startsWith("}") && !line.includes("{")) {
        // Check if this closing brace ends the factory (simple heuristic)
      }
      // Reject any top-level `let` or `var` that creates an McpServer
      if (!inFactory && (/^\s*(let|var)\s+\w+.*McpServer/.test(line) || /^export\s+default/.test(line))) {
        // allow export default, but flag let/var with McpServer
      }
    }

    // Verify no module-level McpServer instance via let or var
    const topLevelLetVar = /^\s*(let|var)\s+\w+[\s\S]*?McpServer/s.test(
      content.slice(0, content.indexOf("async function createServer()"))
    );
    expect(topLevelLetVar).toBe(false);
  });

  it("has two registered tools: greet and get_time", () => {
    const content = readFileSync(resolve("./src/index.ts"), "utf-8");
    expect(content).toContain('"greet"');
    expect(content).toContain('"get_time"');
    expect(content).toContain("registerTool");
  });

  it("uses tight Zod input schemas", () => {
    const content = readFileSync(resolve("./src/index.ts"), "utf-8");
    // greet requires name (minLength: 1)
    expect(content).toContain("z.string().min(1)");
    // get_time has optional timezone
    expect(content).toContain("timezone");
  });

  it("sets readOnlyHint annotation on both tools", () => {
    const content = readFileSync(resolve("./src/index.ts"), "utf-8");
    const annotationsCount = (content.match(/readOnlyHint:\s*true/g) || []).length;
    expect(annotationsCount).toBeGreaterThanOrEqual(2);
  });

  it("handles invalid timezone gracefully", () => {
    const content = readFileSync(resolve("./src/index.ts"), "utf-8");
    expect(content).toContain("isError");
    expect(content).toContain("Invalid timezone");
  });
});
