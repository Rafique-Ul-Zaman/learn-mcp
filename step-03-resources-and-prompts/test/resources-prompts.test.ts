import { describe, it, expect } from "vitest";
import { readFileSync } from "fs";
import { resolve } from "path";

const content = readFileSync(resolve("./src/index.ts"), "utf-8");

describe("Step 03: Resources and Prompts", () => {
  it("still exposes the four notes tools", () => {
    for (const t of ["list_notes", "get_note", "create_note", "delete_note"]) {
      expect(content).toContain(`"${t}"`);
    }
  });

  it("registers a note://{id} resource template via ResourceTemplate", () => {
    expect(content).toContain("ResourceTemplate");
    expect(content).toContain("new ResourceTemplate(");
  });

  it("provides a resources/list callback on the template", () => {
    // The template's list callback enumerates all notes
    expect(content).toMatch(/list:\s*async\s*\(\)\s*=>/);
  });

  it("registers a static note://list resource", () => {
    expect(content).toContain('"note://list"');
  });

  it("registers the summarize_notes prompt with an optional tag argument", () => {
    expect(content).toContain('"summarize_notes"');
    expect(content).toContain("registerPrompt");
    // Prompt args must be string-only in MCP
    expect(content).toMatch(/tag:\s*z\.string\(\)\.optional\(\)/);
  });

  it("sends a resource-list-changed notification after create/delete", () => {
    expect(content).toContain("sendResourceListChanged()");
    const occurrences = (content.match(/sendResourceListChanged\(\)/g) || []).length;
    expect(occurrences).toBeGreaterThanOrEqual(2);
  });

  it("keeps the server stateless (factory per request, KV for data)", () => {
    expect(content).toContain("async function createServer(env");
    expect(content).toMatch(/server\s*=\s*await\s*createServer\(env\)/);
  });
});
