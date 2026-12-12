import { describe, it, expect } from "vitest";
import { readFileSync } from "fs";
import { resolve } from "path";

const content = readFileSync(resolve("./src/index.ts"), "utf-8");
const authContent = readFileSync(resolve("./src/auth.ts"), "utf-8");

describe("Step 04: Auth with Better Auth + D1", () => {
  it("still exposes the four notes tools", () => {
    for (const t of ["list_notes", "get_note", "create_note", "delete_note"]) {
      expect(content).toContain(`"${t}"`);
    }
  });

  it("adds an admin-only list_company_members tool", () => {
    expect(content).toContain('"list_company_members"');
    expect(content).toMatch(/role\s*!==\s*"admin"/);
  });

  it("scopes KV keys to the verified company and user", () => {
    // No tool may take a company or user ID as input: keys are built from
    // the session, never from arguments.
    expect(content).toMatch(/org:\$\{orgId\}:user:\$\{userId\}:note:/);
  });

  it("authenticates /mcp requests through Better Auth", () => {
    expect(content).toContain("getSession");
    // Unauthenticated requests get 401 with OAuth discovery headers
    expect(content).toMatch(/401/);
    expect(content).toMatch(/WWW-Authenticate/);
  });

  it("configures Better Auth on D1 with the organization plugin", () => {
    expect(authContent).toContain("better-auth");
    expect(authContent).toContain("organization");
    expect(authContent).toContain("AUTH_DB");
  });

  it("routes Better Auth's own API endpoints", () => {
    expect(content).toMatch(/pathname\.startsWith\("\/api\/auth"\)/);
  });
});
