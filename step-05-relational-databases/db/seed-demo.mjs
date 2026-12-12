#!/usr/bin/env node
// db/seed-demo.mjs — copy the demo company's sales into YOUR company.
//
// The migrations load the normalized tables for org 'demo-org' so the
// read-only tools always have data to show. This script copies those same
// facts into the org_id you pass, so your signed-in account (the company you
// created in step 4) sees its own rows too.
//
// Usage:
//   node db/seed-demo.mjs               # seeds your default org (my-org)
//   node db/seed-demo.mjs acme-corp     # seeds a specific org_id
//
// It is idempotent: ON CONFLICT DO NOTHING on every insert, so running it
// twice for the same org changes nothing.

import { readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { neon } from "@neondatabase/serverless";

const here = dirname(fileURLToPath(import.meta.url));

// Pick up NEON_DATABASE_URL from .dev.vars when it is not already in the
// environment, so `npm run db:seed` just works after a local setup.
if (!process.env.NEON_DATABASE_URL && existsSync(join(here, "..", ".dev.vars"))) {
  for (const line of readFileSync(join(here, "..", ".dev.vars"), "utf-8").split(/\r?\n/)) {
    const m = line.match(/^NEON_DATABASE_URL=(.*)$/);
    if (m) process.env.NEON_DATABASE_URL = m[1];
  }
}

const databaseUrl = process.env.NEON_DATABASE_URL;
if (!databaseUrl) {
  console.error(
    "NEON_DATABASE_URL is not set. Create .dev.vars from .dev.vars.example " +
      "first (your step-05 Neon branch connection string)."
  );
  process.exit(1);
}

// Your org_id: the first argument, otherwise the default "my-org". When your
// step 4 company is in Better Auth (organization plugin), seed with that
// company's org_id instead, e.g. `npm run db:seed -- my-company-slug`.
const orgId = process.argv[2] || "my-org";

const sql = neon(databaseUrl);

// Copy table by table with explicit column lists, so every line is readable.
// The numeric ids stay the same (customer 1..5, product 1..8, ...) because the
// foreign keys inside the copy must line up with each other; only org_id
// changes, re-keying the company part of every primary key.
await sql`
  INSERT INTO customers (org_id, customer_id, name, email, city)
  SELECT ${orgId}, customer_id, name, email, city
  FROM customers WHERE org_id = 'demo-org'
  ON CONFLICT (org_id, customer_id) DO NOTHING`;

await sql`
  INSERT INTO categories (org_id, category_id, name)
  SELECT ${orgId}, category_id, name
  FROM categories WHERE org_id = 'demo-org'
  ON CONFLICT (org_id, category_id) DO NOTHING`;

await sql`
  INSERT INTO products (org_id, product_id, name, category_id, price, stock_qty)
  SELECT ${orgId}, product_id, name, category_id, price, stock_qty
  FROM products WHERE org_id = 'demo-org'
  ON CONFLICT (org_id, product_id) DO NOTHING`;

await sql`
  INSERT INTO orders (org_id, order_id, customer_id, order_date)
  SELECT ${orgId}, order_id, customer_id, order_date
  FROM orders WHERE org_id = 'demo-org'
  ON CONFLICT (org_id, order_id) DO NOTHING`;

await sql`
  INSERT INTO order_items (org_id, order_id, item_no, product_id, unit_price, quantity)
  SELECT ${orgId}, order_id, item_no, product_id, unit_price, quantity
  FROM order_items WHERE org_id = 'demo-org'
  ON CONFLICT (org_id, order_id, item_no) DO NOTHING`;

const [customers, orders, items] = await Promise.all([
  sql`SELECT count(*)::int AS n FROM customers WHERE org_id = ${orgId}`,
  sql`SELECT count(*)::int AS n FROM orders WHERE org_id = ${orgId}`,
  sql`SELECT count(*)::int AS n FROM order_items WHERE org_id = ${orgId}`,
]);

console.log(
  `Seeded ${orgId}: ${customers[0].n} customers, ${orders[0].n} orders, ` +
    `${items[0].n} order items (copied from demo-org). ` +
    `Sign in as a user of this company and the sales tools will show these rows.`
);
await sql.end();
