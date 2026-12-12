-- Migration 001: the raw spreadsheet, exactly the way it arrived.
-- One row per order line; the customer's details and the product's name,
-- category and price repeat on every row, and nothing in the table is
-- guaranteed. This table is INTENTIONALLY unnormalized: it exists so the
-- tools can show the anomalies that the normalized design (migration 002)
-- removes.
CREATE SCHEMA IF NOT EXISTS staging;

CREATE TABLE IF NOT EXISTS staging.flat_sales (
  line_no          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  order_no         INT NOT NULL,
  ordered_on       DATE NOT NULL,
  customer_name    TEXT NOT NULL,
  customer_email   TEXT,
  customer_city    TEXT,
  products_cell    TEXT NOT NULL, -- what the sheet printed; may hold several products
  product_name     TEXT NOT NULL,
  category         TEXT NOT NULL,
  unit_price       NUMERIC(10, 2) NOT NULL CHECK (unit_price >= 0),
  quantity         INT NOT NULL CHECK (quantity > 0),
  org_id           TEXT NOT NULL
);

COMMENT ON TABLE staging.flat_sales IS
'Raw copy of the sales spreadsheet, one row per order line. Unnormalized on '
'purpose: customer and product facts repeat and drift across rows. See '
'migration 002 for the normalized design.';

-- A year of sales for the demo company. Read it and look for the anomalies:
--  * Ayesha's city appears as "Delhi", "New Delhi" and "delhi" for the same
--    customer -> update anomaly: fixing her city cannot be done in one place.
--  * Order 402 recorded two products in a single cell
--    ("Steel Sheet 3mm, Paint Blue 20L") -> 1NF violation: a repeating group.
--  * "Steel Sheet 3mm" is priced 900 in Jan–May and 950 from June on, while
--    the catalog price is 950 -> the price fact drifted, which is why
--    order_items keeps unit_price as a copy on purpose.
--  * Customer "Mehmet Ali" has no email -> the same customer is missing data
--    on some rows and has it on none: insert anomaly.
--  * Order 403 lists the same product twice in one order -> duplicate rows
--    that any total must dedupe or double-count.
--  * Delete the last line of an order and the customer's details vanish with
--    it -> delete anomaly.
INSERT INTO staging.flat_sales
  (order_no, ordered_on, customer_name, customer_email, customer_city,
   products_cell, product_name, category, unit_price, quantity, org_id)
VALUES
  -- 401 · 05 Jan — Ayesha Khan (Delhi)
  (401, '2025-01-05', 'Ayesha Khan',  'ayesha@alifstores.pk', 'Delhi',
   'Steel Sheet 3mm', 'Steel Sheet 3mm', 'Steel', 900.00, 4, 'demo-org'),
  (401, '2025-01-05', 'Ayesha Khan',  'ayesha@alifstores.pk', 'Delhi',
   'Paint Blue 20L',  'Paint Blue 20L',  'Paints', 320.00, 2, 'demo-org'),
  -- 402 · 22 Jan — Farhan Malik (Karachi), two products in one cell
  (402, '2025-01-22', 'Farhan Malik', 'farhan@malikmart.pk', 'Karachi',
   'Steel Sheet 3mm, Paint Blue 20L', 'Steel Sheet 3mm', 'Steel', 900.00, 6, 'demo-org'),
  (402, '2025-01-22', 'Farhan Malik', 'farhan@malikmart.pk', 'Karachi',
   'Steel Sheet 3mm, Paint Blue 20L', 'Paint Blue 20L',  'Paints', 320.00, 3, 'demo-org'),
  -- 403 · 09 Feb — Ayesha, city spelled differently, and the bolt line doubled
  (403, '2025-02-09', 'Ayesha Khan',  'ayesha@alifstores.pk', 'New Delhi',
   'Pipe 10mm', 'Pipe 10mm', 'Pipes & Fittings', 45.00, 50, 'demo-org'),
  (403, '2025-02-09', 'Ayesha Khan',  'ayesha@alifstores.pk', 'New Delhi',
   'Bolt M10', 'Bolt M10', 'Hardware', 12.50, 200, 'demo-org'),
  (403, '2025-02-09', 'Ayesha Khan',  'ayesha@alifstores.pk', 'New Delhi',
   'Bolt M10', 'Bolt M10', 'Hardware', 12.50, 200, 'demo-org'),
  -- 404 · 03 Mar — Bilal Raza (Lahore)
  (404, '2025-03-03', 'Bilal Raza',   'bilal@razahome.pk', 'Lahore',
   'Hinge 150mm', 'Hinge 150mm', 'Hardware', 8.00, 120, 'demo-org'),
  (404, '2025-03-03', 'Bilal Raza',   'bilal@razahome.pk', 'Lahore',
   'Screws Box 100', 'Screws Box 100', 'Hardware', 25.00, 40, 'demo-org'),
  -- 405 · 14 Apr — Ayesha, city spelled lowercase
  (405, '2025-04-14', 'Ayesha Khan',  'ayesha@alifstores.pk', 'delhi',
   'Cable Roll 100m', 'Cable Roll 100m', 'Electrical', 180.00, 8, 'demo-org'),
  -- 406 · 07 May — Farhan, sold at the OLD sheet price of 900
  (406, '2025-05-07', 'Farhan Malik', 'farhan@malikmart.pk', 'Karachi',
   'Steel Sheet 3mm', 'Steel Sheet 3mm', 'Steel', 900.00, 10, 'demo-org'),
  -- 407 · 28 Jun — Sara Iqbal (Islamabad), now the NEW price of 950
  (407, '2025-06-28', 'Sara Iqbal',   'sara@sarahome.pk', 'Islamabad',
   'Steel Sheet 3mm', 'Steel Sheet 3mm', 'Steel', 950.00, 5, 'demo-org'),
  (407, '2025-06-28', 'Sara Iqbal',   'sara@sarahome.pk', 'Islamabad',
   'Paint Red 5L', 'Paint Red 5L', 'Paints', 95.00, 12, 'demo-org'),
  -- 408 · 15 Jul — Mehmet Ali (Lahore), no email recorded
  (408, '2025-07-15', 'Mehmet Ali', NULL, 'Lahore',
   'Pipe 25mm', 'Pipe 25mm', 'Pipes & Fittings', 110.00, 25, 'demo-org'),
  (408, '2025-07-15', 'Mehmet Ali', NULL, 'Lahore',
   'Paint Blue 20L', 'Paint Blue 20L', 'Paints', 320.00, 4, 'demo-org'),
  -- 409 · 08 Sep — Ayesha
  (409, '2025-09-08', 'Ayesha Khan',  'ayesha@alifstores.pk', 'Delhi',
   'Bolt M10', 'Bolt M10', 'Hardware', 12.50, 150, 'demo-org'),
  -- 410 · 30 Nov — Sara
  (410, '2025-11-30', 'Sara Iqbal',   'sara@sarahome.pk', 'Islamabad',
   'Cable Roll 100m', 'Cable Roll 100m', 'Electrical', 180.00, 3, 'demo-org'),
  (410, '2025-11-30', 'Sara Iqbal',   'sara@sarahome.pk', 'Islamabad',
   'Hinge 150mm', 'Hinge 150mm', 'Hardware', 8.00, 60, 'demo-org'),
  -- 411 · 21 Dec — Bilal, a big year-end order
  (411, '2025-12-21', 'Bilal Raza',   'bilal@razahome.pk', 'Lahore',
   'Pipe 25mm', 'Pipe 25mm', 'Pipes & Fittings', 110.00, 40, 'demo-org'),
  (411, '2025-12-21', 'Bilal Raza',   'bilal@razahome.pk', 'Lahore',
   'Steel Sheet 3mm', 'Steel Sheet 3mm', 'Steel', 950.00, 8, 'demo-org'),
  -- 412 · 19 Dec — Farhan
  (412, '2025-12-19', 'Farhan Malik', 'farhan@malikmart.pk', 'Karachi',
   'Screws Box 100', 'Screws Box 100', 'Hardware', 25.00, 60, 'demo-org');
