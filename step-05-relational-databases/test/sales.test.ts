import { describe, it, expect } from "vitest";
import { readFileSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, "..");

const content = readFileSync(resolve(root, "src/index.ts"), "utf-8");
const authContent = readFileSync(resolve(root, "src/auth.ts"), "utf-8");
const neonContent = readFileSync(resolve(root, "src/neon.ts"), "utf-8");
const migration002 = readFileSync(
  resolve(root, "db/migrations/002_normalized_sales.sql"),
  "utf-8"
);

describe("Step 05: Relational Databases with Neon", () => {
  it("keeps Better Auth on D1 for sign-in", () => {
    expect(authContent).toContain("better-auth");
    expect(authContent).toContain("AUTH_DB");
    expect(content).toContain("getSession");
  });

  it("connects to Neon through the serverless driver", () => {
    expect(neonContent).toContain("@neondatabase/serverless");
    expect(neonContent).toMatch(/NEON_DATABASE_URL/);
    // A missing secret is a clear, recoverable error, not a crash.
    expect(neonContent).toMatch(/throw new Error/);
  });

  it("exposes the three read-only tools, all scoped to the verified company", () => {
    for (const t of ["describe_schema", "answer_business_question", "compare_designs"]) {
      expect(content).toContain(`"${t}"`);
    }
    // Every tool query filters on the session's orgId, never on a tool argument.
    expect(content).toMatch(/o\.org_id = \$\{orgId\}/);
    // No tool input may carry a company id.
    for (const t of ["describe_schema", "answer_business_question", "compare_designs"]) {
      const block = content.slice(content.indexOf(`"${t}"`), content.indexOf(`"${t}"`) + 2000);
      expect(block).not.toMatch(/orgId:\s*z\./);
      expect(block).not.toMatch(/companyId/);
    }
  });

  it("answers ten NAMED questions with fixed, parameterized SQL — never model SQL", () => {
    const keys = [
      "monthly_revenue",
      "top_products",
      "best_customers",
      "revenue_by_category",
      "orders_this_month",
      "average_order_value",
      "low_stock_items",
      "category_monthly_trend",
      "price_changes",
      "customer_city_check",
    ];
    for (const key of keys) expect(content).toContain(`"${key}"`);
    // The question is an enum; there is no free-text SQL input anywhere.
    expect(content).toMatch(/z\.enum/);
    expect(content).not.toMatch(/sql\(\s*args/);
    expect(content).not.toMatch(/execSQL/i);
  });

  it("marks the tools read-only", () => {
    expect(content).toMatch(/readOnlyHint:\s*true/);
  });

  it("runs fixed SQL for BOTH designs in compare_designs", () => {
    expect(content).toContain("staging.flat_sales");
    expect(content).toMatch(/q\.normalized\(sql, orgId\)/);
    expect(content).toMatch(/q\.flat\(sql, orgId\)/);
  });

  it("migrations create org_id-keyed tables with the 3NF design", () => {
    for (const t of ["customers", "categories", "products", "orders", "order_items"]) {
      expect(migration002).toContain(t);
    }
    // Every key carries the company.
    expect(migration002).toMatch(/PRIMARY KEY \(org_id, customer_id\)/);
    expect(migration002).toMatch(/PRIMARY KEY \(org_id, order_id, item_no\)/);
    expect(migration002).toMatch(/FOREIGN KEY \(org_id, product_id\)/);
    // The copy we keep on purpose.
    expect(migration002).toMatch(/unit_price\s+NUMERIC\(10, 2\)/);
  });

  it("keeps the raw spreadsheet in staging, unnormalized on purpose", () => {
    const migration001 = readFileSync(
      resolve(root, "db/migrations/001_flat_staging.sql"),
      "utf-8"
    );
    expect(migration001).toContain("staging.flat_sales");
    expect(migration001).toContain("products_cell");
  });

  it("has a migration runner that records which files ran", () => {
    const runner = readFileSync(resolve(root, "db/migrate.mjs"), "utf-8");
    expect(runner).toContain("CREATE TABLE IF NOT EXISTS migrations");
    expect(runner).toContain("INSERT INTO migrations");
  });
});
