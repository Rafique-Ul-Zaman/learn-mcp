import { describe, it, expect } from "vitest";
import { readFileSync } from "fs";
import { resolve } from "path";

describe("MCP Server Tool Design", () => {
  const indexPath = resolve("./src/index.ts");
  const content = readFileSync(indexPath, "utf-8");

  it("registers four note tools", () => {
    expect(content).toContain('"list_notes"');
    expect(content).toContain('"get_note"');
    expect(content).toContain('"create_note"');
    expect(content).toContain('"delete_note"');
  });

  it("uses Workers KV for storage (NOTES binding)", () => {
    expect(content).toContain("env.NOTES");
    expect(content).toContain("NOTES");
  });

  it("marks list_notes and get_note as readOnlyHint: true", () => {
    const readOnlyCount = (content.match(/readOnlyHint:\s*true/g) || []).length;
    expect(readOnlyCount).toBeGreaterThanOrEqual(2);
  });

  it("marks delete_note with destructiveHint: true", () => {
    expect(content).toContain("destructiveHint: true");
  });

  it("marks create_note as not read-only (writes to KV)", () => {
    expect(content).toContain("readOnlyHint: false");
  });

  it("has precise input schemas with required fields and limits", () => {
    expect(content).toContain(".min(1)");
    expect(content).toContain(".max(");
    expect(content).toContain("z.string()");
  });

  it("returns structured content (resource objects) alongside text", () => {
    expect(content).toContain('type: "resource"');
  });

  it("returns clear, recoverable errors instead of throwing", () => {
    expect(content).toContain("isError: true");
    expect(content).toContain("not found");
  });

  it("keeps no state in module scope — server is built per request", () => {
    // The factory function should be called inside fetch, not at module level
    expect(content).toMatch(/server\s*=\s*await\s*createServer\(env\)/);
    expect(content).toContain("async function createServer(env");
  });

  it("uses KV key prefix for notes", () => {
    expect(content).toContain("note:");
  });
});
