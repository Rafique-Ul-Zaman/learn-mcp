-- Migration 002: the normalized 3NF design, populated from staging.flat_sales.
--
-- What each normal form removed, on our table:
--  1NF — Order 402 stored two products in ONE cell ("Steel Sheet 3mm, Paint
--        Blue 20L") and order 403 listed the same bolt line twice.
--        We split both: one row per order line, one value per cell.
--  2NF — The order number alone did not determine the customer's city or the
--        product's category (those depend on the customer / the product).
--        Each fact moved to the table that identifies its subject.
--  3NF — customer_city depended on customer_name via the customer, and
--        category / price on product_name via the product: transitively, not
--        on the key. Splitting into customers, categories and products
--        removes the drift, so one customer ends up with exactly one city.
--
-- Every primary key includes org_id (the company from step 4), and every
-- foreign key carries org_id as its first column, so no row can ever point
-- at another company's row.
--
-- The one copy we keep ON PURPOSE: order_items.unit_price breaks 3NF
-- deliberately, because the price the customer actually paid must survive
-- any later catalog change (order 406 was sold at 900 while the catalog
-- later stood at 950).
--
-- products.price is the CURRENT catalog price. "Steel Sheet 3mm" sold at 900
-- until May and at 950 from June, so its current price is 950; the earlier
-- order lines keep 900 on order_items, on purpose.
--
-- The load below is idempotent (ON CONFLICT DO NOTHING), so re-running it on
-- the same branch is safe; a fresh branch only ever runs it once.

CREATE TABLE IF NOT EXISTS customers (
  org_id        TEXT NOT NULL,
  customer_id   INT  NOT NULL,
  name          TEXT NOT NULL,
  email         TEXT,
  city          TEXT,
  PRIMARY KEY (org_id, customer_id),
  CONSTRAINT customers_email_format CHECK (email IS NULL OR email ~ '^[^@]+@[^@]+\.[^@]+$'),
  CONSTRAINT customers_name_not_blank CHECK (btrim(name) <> '')
);

CREATE TABLE IF NOT EXISTS categories (
  org_id      TEXT NOT NULL,
  category_id INT  NOT NULL,
  name        TEXT NOT NULL,
  PRIMARY KEY (org_id, category_id),
  CONSTRAINT categories_name_not_blank CHECK (btrim(name) <> '')
);

CREATE TABLE IF NOT EXISTS products (
  org_id      TEXT NOT NULL,
  product_id  INT  NOT NULL,
  name        TEXT NOT NULL,
  category_id INT  NOT NULL REFERENCES categories (org_id, category_id),
  price       NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
  stock_qty   INT  NOT NULL DEFAULT 0 CHECK (stock_qty >= 0),
  PRIMARY KEY (org_id, product_id)
);

CREATE TABLE IF NOT EXISTS orders (
  org_id       TEXT NOT NULL,
  order_id     INT  NOT NULL,
  customer_id  INT  NOT NULL,
  order_date   DATE NOT NULL,
  PRIMARY KEY (org_id, order_id),
  CONSTRAINT orders_customer_exists
    FOREIGN KEY (org_id, customer_id) REFERENCES customers (org_id, customer_id)
);

CREATE TABLE IF NOT EXISTS order_items (
  org_id      TEXT NOT NULL,
  order_id    INT  NOT NULL,
  item_no     INT  NOT NULL,
  product_id  INT  NOT NULL,
  unit_price  NUMERIC(10, 2) NOT NULL CHECK (unit_price >= 0), -- copy on purpose
  quantity    INT  NOT NULL CHECK (quantity > 0),
  PRIMARY KEY (org_id, order_id, item_no),
  CONSTRAINT order_items_order_exists
    FOREIGN KEY (org_id, order_id) REFERENCES orders (org_id, order_id),
  CONSTRAINT order_items_product_exists
    FOREIGN KEY (org_id, product_id) REFERENCES products (org_id, product_id)
);

-- ── 1NF: one row per customer, one row per category, one row per product ────
-- Ayesha's city spelling drifted ("Delhi", "New Delhi", "delhi"): we count
-- the rows per spelling and keep the most frequent one, so a customer ends
-- up with exactly one city.
WITH city_votes AS (
  SELECT f.org_id,
         btrim(f.customer_name) AS name,
         btrim(f.customer_city) AS city,
         COUNT(*) AS rows_in_city
  FROM staging.flat_sales f
  WHERE btrim(f.customer_name) <> ''
  GROUP BY f.org_id, btrim(f.customer_name), btrim(f.customer_city)
),
city_winners AS (
  SELECT org_id, name, city,
         ROW_NUMBER() OVER (PARTITION BY org_id, name ORDER BY rows_in_city DESC, city) AS rn
  FROM city_votes
),
emails AS (
  SELECT f.org_id, btrim(f.customer_name) AS name,
         MAX(NULLIF(btrim(f.customer_email), '')) AS email
  FROM staging.flat_sales f
  WHERE btrim(f.customer_name) <> ''
  GROUP BY f.org_id, btrim(f.customer_name)
)
INSERT INTO customers (org_id, customer_id, name, email, city)
SELECT
  w.org_id,
  ROW_NUMBER() OVER (PARTITION BY w.org_id ORDER BY w.name)::int,
  w.name,
  e.email,
  w.city
FROM city_winners w
LEFT JOIN emails e ON e.org_id = w.org_id AND e.name = w.name
WHERE w.rn = 1
ON CONFLICT (org_id, customer_id) DO NOTHING;

INSERT INTO categories (org_id, category_id, name)
SELECT
  f.org_id,
  ROW_NUMBER() OVER (PARTITION BY f.org_id ORDER BY lower(btrim(f.category)))::int,
  btrim(f.category)
FROM staging.flat_sales f
GROUP BY f.org_id, btrim(f.category)
ON CONFLICT (org_id, category_id) DO NOTHING;

-- price = the current catalog price: the last observed price after the June
-- change (steel went 900 -> 950). Products whose price never changed just use
-- their only observed price. Earlier order lines keep the price they were
-- actually sold at, on order_items.
INSERT INTO products (org_id, product_id, name, category_id, price, stock_qty)
SELECT
  p.org_id,
  ROW_NUMBER() OVER (PARTITION BY p.org_id ORDER BY p.name)::int,
  p.name,
  c.category_id,
  COALESCE(p.price_since_june, p.any_price),
  0
FROM (
  SELECT f.org_id,
         btrim(f.product_name) AS name,
         btrim(f.category)     AS category,
         MAX(f.unit_price) FILTER (WHERE f.ordered_on >= '2025-06-01') AS price_since_june,
         MAX(f.unit_price) AS any_price
  FROM staging.flat_sales f
  WHERE btrim(f.product_name) <> ''
  GROUP BY f.org_id, btrim(f.product_name), btrim(f.category)
) p
JOIN categories c ON c.org_id = p.org_id AND c.name = p.category
ON CONFLICT (org_id, product_id) DO NOTHING;

-- Low stock on purpose, so the low_stock_items question has an answer.
UPDATE products SET stock_qty = 2 WHERE org_id = 'demo-org' AND name = 'Steel Sheet 3mm';
UPDATE products SET stock_qty = 4 WHERE org_id = 'demo-org' AND name = 'Hinge 150mm';

-- ── 2NF + 3NF: one row per order, one row per order line ────────────────────
-- The order row carries only who ordered and when. The customer's city lives
-- in customers; the product's category and current price live in
-- products/categories — each fact in exactly one place.
INSERT INTO orders (org_id, order_id, customer_id, order_date)
SELECT
  f.org_id,
  f.order_no,
  c.customer_id,
  f.ordered_on
FROM staging.flat_sales f
JOIN customers c ON c.org_id = f.org_id AND c.name = btrim(f.customer_name)
GROUP BY f.org_id, f.order_no, c.customer_id, f.ordered_on
ON CONFLICT (org_id, order_id) DO NOTHING;

-- The duplicated bolt line of order 403 is spreadsheet noise: keep the line
-- once (MAX collapses the duplicate), and order 402's two-product cell
-- becomes two proper rows.
WITH lines AS (
  SELECT
    f.org_id,
    f.order_no,
    btrim(f.product_name) AS product_name,
    f.unit_price,
    MAX(f.quantity) AS quantity
  FROM staging.flat_sales f
  GROUP BY f.org_id, f.order_no, btrim(f.product_name), f.unit_price
)
INSERT INTO order_items (org_id, order_id, item_no, product_id, unit_price, quantity)
SELECT
  l.org_id,
  l.order_no,
  ROW_NUMBER() OVER (PARTITION BY l.org_id, l.order_no ORDER BY l.product_name)::int,
  p.product_id,
  l.unit_price,
  l.quantity
FROM lines l
JOIN products p ON p.org_id = l.org_id AND p.name = l.product_name
ON CONFLICT (org_id, order_id, item_no) DO NOTHING;
