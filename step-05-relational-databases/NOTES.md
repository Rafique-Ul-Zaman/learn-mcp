# Step 05: Relational Databases and Normal Forms with Neon

## Live `/mcp` URL

_Not deployed yet. After `npm run deploy`: `https://learn-mcp-step-05.<your-account>.workers.dev/mcp`_

## What was built

- The step 04 server, now with **Neon Postgres** as its business database (`@neondatabase/serverless` driver, connection string as the `NEON_DATABASE_URL` secret). D1 is kept for auth only; the KV notes tools and the `NOTES` binding are gone, replaced by sales data.
- Migrations in `db/migrations/` run through a one-file migration runner (`db/migrate.mjs`) that records which files ran in a `migrations` table.
- Migration 001 loads the raw spreadsheet into `staging.flat_sales` (one row per order line, facts repeated on every row, one two-product cell, one duplicated line).
- Migration 002 creates the normalized 3NF design — `customers`, `categories`, `products`, `orders`, `order_items` — every key including `org_id` (lesson 19.7), every fact in one place, `order_items.unit_price` kept on purpose.
- Three read-only tools, each scoped to the signed-in user's company: `describe_schema`, `answer_business_question` (an enum of ten fixed questions), and `compare_designs` (same question against flat and normalized).
- `db/seed-demo.mjs` copies the demo company's (`demo-org`) sales into your own company so your signed-in account sees its own rows.

## The 1NF / 2NF / 3NF walkthrough (recorded for grading)

**Start:** `staging.flat_sales` — one row per order line. The customer's name/email/city and the product's name/category/price repeat on every row; order 402 has two products in one `products_cell`; order 403 lists the same bolt line twice.

**1NF — one value per cell, no repeating groups.**
Order 402's cell `"Steel Sheet 3mm, Paint Blue 20L"` is a repeating group: two products sharing one cell. Split it so each order line holds exactly one product; the duplicated bolt line of 403 is removed. Now every cell is atomic.

**2NF — every non-key fact depends on the WHOLE key.**
The composite row is identified by `(order, product)`. But the customer's city depends only on the customer, and the category only on the product — each fact depends on PART of the key, not the whole. So: a customer's city moves to `customers`, a product's category and current price to `products`/`categories`, and an order line keeps only `(order_id, item_no, product_id, unit_price, quantity)`.

**3NF — no fact depends on another non-key column.**
In the flat table, `customer_city` was determined by `customer_name` (via the customer) — transitively, not through the key. That let Ayesha appear under three city spellings (Delhi / New Delhi / delhi) and made her revenue split across duplicates: there was no single row to update, no single place the fact lived. Splitting into `customers` (one row per customer, one city) and `products` (one row per product, one current price) removes it: an update is one row, an insert can't leave a customer's details on some lines only, and deleting an order line no longer deletes the customer.

**The copy we keep on purpose.** `order_items.unit_price` breaks 3NF deliberately: steel sheet sold at 900 in Jan–May and at 950 from June, while `products.price` (the catalog) now stands at 950. History must keep what the customer actually paid.

**Tenant rule (lesson 19.7).** Every primary key is `(org_id, …)` and every foreign key carries `org_id` first, so a row can never point at another company's row; each row is owned by the company from step 4.

## ER diagram

```mermaid
erDiagram
  customers ||--o{ orders : "places"
  orders ||--|{ order_items : "contains"
  products ||--o{ order_items : "sold as"
  categories ||--o{ products : "groups"

  customers {
    text org_id PK
    int customer_id PK
    text name
    text email
    text city "one city per customer (3NF)"
  }
  categories {
    text org_id PK
    int category_id PK
    text name
  }
  products {
    text org_id PK
    int product_id PK
    text name
    int category_id FK
    numeric price "current catalog price"
    int stock_qty
  }
  orders {
    text org_id PK
    int order_id PK
    int customer_id FK
    date order_date
  }
  order_items {
    text org_id PK
    int order_id PK
    int item_no PK
    int product_id FK
    numeric unit_price "copy kept on purpose"
    int quantity
  }
```

## Ten named questions

`monthly_revenue`, `top_products`, `best_customers`, `revenue_by_category`, `orders_this_month`, `average_order_value`, `low_stock_items`, `category_monthly_trend`, `price_changes`, `customer_city_check` — each a fixed, parameterized query; the model picks the question, never writes SQL.

## What to do next

1. Create your Neon **`step-05`** branch (in later steps each step gets its own branch).
2. `npm run db:migrate` — applies `001_flat_staging.sql` then `002_normalized_sales.sql`.
3. `npm run db:seed` (or `npm run db:seed -- <your-org-id>`) — copies the demo sales into your company.
4. Set `NEON_DATABASE_URL` locally in `.dev.vars`, and as a Worker secret before deploying.
5. `npm test`, then deploy and run the Claude/ChatGPT prompts from prompt 7 in the README.
