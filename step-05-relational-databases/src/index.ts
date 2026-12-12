import { McpServer, ResourceTemplate } from "@modelcontextprotocol/sdk/server/mcp.js";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { z } from "zod";
import { createAuth } from "./auth.js";
import { createNeonClient } from "./neon.js";

// ──────────────────────────────────────────────
// Auth context (carried over from step 4)
// ──────────────────────────────────────────────

/**
 * Identify the caller from the Better Auth session.
 * The company (orgId) comes ONLY from the verified session — no tool,
 * resource or prompt ever takes a company or user ID as input.
 */
async function getAuthContext(request: Request, env: any) {
  const auth = createAuth(env);
  const session = await auth.api.getSession({ headers: request.headers });

  if (!session) return null;

  const { user, session: sessionData } = session;

  // The user's active company. If they're not in one yet, they work in their
  // personal workspace (which we treat as a company named personal-<userId>).
  const orgId = sessionData.activeOrganizationId || `personal-${user.id}`;

  const role = sessionData.activeOrganizationId ? (sessionData.role || "member") : "admin";

  return { userId: user.id, orgId, role };
}

// ──────────────────────────────────────────────
// The ten named business questions
// Each is a FIXED, parameterized query scoped to the caller's company.
// The model chooses the question; it never writes SQL.
// ──────────────────────────────────────────────

type Question = {
  key: string;
  label: string;
  /** Runs against the normalized tables (public.*). */
  normalized: (sql: any, orgId: string) => Promise<any>;
  /** Runs against staging.flat_sales and reports the anomalies it shows. */
  flat: (sql: any, orgId: string) => Promise<any>;
};

const QUESTIONS: Question[] = [
  {
    key: "monthly_revenue",
    label: "Revenue by month",
    normalized: async (sql, orgId) => {
      const rows = await sql`
        SELECT to_char(o.order_date, 'YYYY-MM') AS month,
               SUM(oi.unit_price * oi.quantity)::numeric(12,2) AS revenue,
               COUNT(DISTINCT o.order_id) AS orders
        FROM orders o
        JOIN order_items oi ON oi.org_id = o.org_id AND oi.order_id = o.order_id
        WHERE o.org_id = ${orgId}
        GROUP BY 1
        ORDER BY 1`;
      return { rows: rows.map((r) => ({ ...r, revenue: Number(r.revenue) })) };
    },
    flat: async (sql, orgId) => {
      const rows = await sql`
        SELECT to_char(ordered_on, 'YYYY-MM') AS month,
               SUM(unit_price * quantity)::numeric(12,2) AS revenue,
               COUNT(*) AS order_lines
        FROM staging.flat_sales
        WHERE org_id = ${orgId}
        GROUP BY 1
        ORDER BY 1`;
      return {
        rows: rows.map((r) => ({ ...r, revenue: Number(r.revenue) })),
        note: "The flat table has no dedup: the doubled bolt line of order 403 would be counted twice if two lines shared a product. Revenue from the flat sheet can disagree with the normalized one by the value of any duplicate row.",
      };
    },
  },
  {
    key: "top_products",
    label: "Top products by revenue",
    normalized: async (sql, orgId) => {
      const rows = await sql`
        SELECT p.name AS product,
               c.name AS category,
               SUM(oi.quantity) AS units,
               SUM(oi.unit_price * oi.quantity)::numeric(12,2) AS revenue
        FROM order_items oi
        JOIN products p ON p.org_id = oi.org_id AND p.product_id = oi.product_id
        JOIN categories c ON c.org_id = p.org_id AND c.category_id = p.category_id
        WHERE oi.org_id = ${orgId}
        GROUP BY p.name, c.name
        ORDER BY revenue DESC, units DESC
        LIMIT 10`;
      return { rows: rows.map((r) => ({ ...r, revenue: Number(r.revenue) })) };
    },
    flat: async (sql, orgId) => {
      const rows = await sql`
        SELECT product_name AS product,
               category,
               SUM(quantity) AS units,
               SUM(unit_price * quantity)::numeric(12,2) AS revenue
        FROM staging.flat_sales
        WHERE org_id = ${orgId}
        GROUP BY product_name, category
        ORDER BY revenue DESC, units DESC
        LIMIT 10`;
      return {
        rows: rows.map((r) => ({ ...r, revenue: Number(r.revenue) })),
        note: "On the flat table the category repeats per row, so a product's category must be re-checked row by row; a product whose category was mistyped in one line would split into two groups here.",
      };
    },
  },
  {
    key: "best_customers",
    label: "Best customers by revenue",
    normalized: async (sql, orgId) => {
      const rows = await sql`
        SELECT cu.name AS customer, cu.email, cu.city,
               COUNT(DISTINCT o.order_id) AS orders,
               SUM(oi.unit_price * oi.quantity)::numeric(12,2) AS revenue
        FROM orders o
        JOIN order_items oi ON oi.org_id = o.org_id AND oi.order_id = o.order_id
        JOIN customers cu ON cu.org_id = o.org_id AND cu.customer_id = o.customer_id
        WHERE o.org_id = ${orgId}
        GROUP BY cu.name, cu.email, cu.city
        ORDER BY revenue DESC
        LIMIT 10`;
      return { rows: rows.map((r) => ({ ...r, revenue: Number(r.revenue) })) };
    },
    flat: async (sql, orgId) => {
      const rows = await sql`
        SELECT customer_name AS customer,
               customer_email AS email,
               customer_city AS city,
               COUNT(DISTINCT order_no) AS orders,
               SUM(unit_price * quantity)::numeric(12,2) AS revenue
        FROM staging.flat_sales
        WHERE org_id = ${orgId}
        GROUP BY customer_name, customer_email, customer_city
        ORDER BY revenue DESC
        LIMIT 10`;
      return {
        rows: rows.map((r) => ({ ...r, revenue: Number(r.revenue) })),
        note: "Anomaly visible here: the same customer appears under several cities (Ayesha under Delhi, New Delhi, delhi), so the flat table SPLITs her into several 'best customers' and her revenue is spread across the duplicates.",
      };
    },
  },
  {
    key: "revenue_by_category",
    label: "Revenue by category",
    normalized: async (sql, orgId) => {
      const rows = await sql`
        SELECT c.name AS category,
               SUM(oi.unit_price * oi.quantity)::numeric(12,2) AS revenue
        FROM order_items oi
        JOIN products p ON p.org_id = oi.org_id AND p.product_id = oi.product_id
        JOIN categories c ON c.org_id = p.org_id AND c.category_id = p.category_id
        WHERE oi.org_id = ${orgId}
        GROUP BY c.name
        ORDER BY revenue DESC`;
      return { rows: rows.map((r) => ({ ...r, revenue: Number(r.revenue) })) };
    },
    flat: async (sql, orgId) => {
      const rows = await sql`
        SELECT category,
               SUM(unit_price * quantity)::numeric(12,2) AS revenue
        FROM staging.flat_sales
        WHERE org_id = ${orgId}
        GROUP BY category
        ORDER BY revenue DESC`;
      return {
        rows: rows.map((r) => ({ ...r, revenue: Number(r.revenue) })),
        note: "Here the category column repeats per row in the flat table; totals match only because this data happens to spell it the same way everywhere. A typo in one line would create a phantom fourth category.",
      };
    },
  },
  {
    key: "orders_this_month",
    label: "Orders in the current month",
    normalized: async (sql, orgId) => {
      const rows = await sql`
        SELECT o.order_id, cu.name AS customer, o.order_date,
               SUM(oi.unit_price * oi.quantity)::numeric(12,2) AS revenue
        FROM orders o
        JOIN order_items oi ON oi.org_id = o.org_id AND oi.order_id = o.order_id
        JOIN customers cu ON cu.org_id = o.org_id AND cu.customer_id = o.customer_id
        WHERE o.org_id = ${orgId}
          AND o.order_date >= date_trunc('month', now())::date
          AND o.order_date < (date_trunc('month', now()) + interval '1 month')::date
        GROUP BY o.order_id, cu.name, o.order_date
        ORDER BY o.order_date DESC`;
      return { rows: rows.map((r) => ({ ...r, revenue: Number(r.revenue) })) };
    },
    flat: async (sql, orgId) => {
      const rows = await sql`
        SELECT order_no AS order_id, customer_name AS customer, ordered_on AS order_date,
               SUM(unit_price * quantity)::numeric(12,2) AS revenue
        FROM staging.flat_sales
        WHERE org_id = ${orgId}
          AND ordered_on >= date_trunc('month', now())::date
        GROUP BY order_no, customer_name, ordered_on
        ORDER BY ordered_on DESC`;
      return { rows: rows.map((r) => ({ ...r, revenue: Number(r.revenue) })) };
    },
  },
  {
    key: "average_order_value",
    label: "Average order value",
    normalized: async (sql, orgId) => {
      const rows = await sql`
        SELECT COUNT(*)::int AS orders,
               ROUND(AVG(oi_total), 2)::numeric(12,2) AS average_value
        FROM (
          SELECT o.order_id, SUM(oi.unit_price * oi.quantity) AS oi_total
          FROM orders o
          JOIN order_items oi ON oi.org_id = o.org_id AND oi.order_id = o.order_id
          WHERE o.org_id = ${orgId}
          GROUP BY o.order_id
        ) oi_total`;
      return { rows: rows.map((r) => ({ ...r, average_value: Number(r.average_value) })) };
    },
    flat: async (sql, orgId) => {
      const rows = await sql`
        SELECT COUNT(*)::int AS order_lines,
               ROUND(AVG(total), 2)::numeric(12,2) AS average_value
        FROM (
          SELECT order_no, SUM(unit_price * quantity) AS total
          FROM staging.flat_sales
          WHERE org_id = ${orgId}
          GROUP BY order_no
        ) total`;
      return {
        rows: rows.map((r) => ({ ...r, average_value: Number(r.average_value) })),
        note: "Same arithmetic on both sides, but the flat side counts the duplicated bolt line of order 403 as part of that order — its average order value is inflated by the duplicate.",
      };
    },
  },
  {
    key: "low_stock_items",
    label: "Products running low on stock",
    normalized: async (sql, orgId) => {
      const rows = await sql`
        SELECT p.name AS product, p.stock_qty, c.name AS category, p.price
        FROM products p
        JOIN categories c ON c.org_id = p.org_id AND c.category_id = p.category_id
        WHERE p.org_id = ${orgId} AND p.stock_qty <= 5
        ORDER BY p.stock_qty ASC, p.name`;
      return {
        rows: rows.map((r) => ({ ...r, price: Number(r.price) })),
        note: "Only the normalized design can answer this: stock_qty lives on products, one row per product.",
      };
    },
    flat: async (sql, orgId) => {
      return {
        rows: [],
        note: "The flat spreadsheet has no stock at all — it is a record of sales. A question like this is unanswerable on the flat table; that is a gap, not an anomaly, but it is exactly why the facts move into a schema.",
      };
    },
  },
  {
    key: "category_monthly_trend",
    label: "Category revenue trend by month",
    normalized: async (sql, orgId) => {
      const rows = await sql`
        SELECT c.name AS category,
               to_char(o.order_date, 'YYYY-MM') AS month,
               SUM(oi.unit_price * oi.quantity)::numeric(12,2) AS revenue
        FROM order_items oi
        JOIN products p ON p.org_id = oi.org_id AND p.product_id = oi.product_id
        JOIN categories c ON c.org_id = p.org_id AND c.category_id = p.category_id
        JOIN orders o ON o.org_id = oi.org_id AND o.order_id = oi.order_id
        WHERE oi.org_id = ${orgId}
        GROUP BY c.name, to_char(o.order_date, 'YYYY-MM')
        ORDER BY c.name, month`;
      return { rows: rows.map((r) => ({ ...r, revenue: Number(r.revenue) })) };
    },
    flat: async (sql, orgId) => {
      const rows = await sql`
        SELECT category,
               to_char(ordered_on, 'YYYY-MM') AS month,
               SUM(unit_price * quantity)::numeric(12,2) AS revenue
        FROM staging.flat_sales
        WHERE org_id = ${orgId}
        GROUP BY category, to_char(ordered_on, 'YYYY-MM')
        ORDER BY category, month`;
      return {
        rows: rows.map((r) => ({ ...r, revenue: Number(r.revenue) })),
        note: "Same totals only while the category spelling stays constant; the flat side also carries the duplicate line of order 403 into its February numbers.",
      };
    },
  },
  {
    key: "price_changes",
    label: "Products whose catalog price changed",
    normalized: async (sql, orgId) => {
      const rows = await sql`
        SELECT p.name AS product,
               p.price AS current_price,
               MIN(oi.unit_price) AS lowest_paid,
               MAX(oi.unit_price) AS highest_paid,
               COUNT(DISTINCT oi.unit_price)::int AS distinct_prices_paid
        FROM products p
        JOIN order_items oi ON oi.org_id = p.org_id AND oi.product_id = p.product_id
        WHERE p.org_id = ${orgId}
        GROUP BY p.name, p.price
        HAVING COUNT(DISTINCT oi.unit_price) > 1 OR MIN(oi.unit_price) <> p.price
        ORDER BY p.name`;
      return {
        rows: rows.map((r) => ({
          ...r,
          current_price: Number(r.current_price),
          lowest_paid: Number(r.lowest_paid),
          highest_paid: Number(r.highest_paid),
        })),
        note: "This works because order_items kept unit_price as a copy on purpose: steel sheet was sold at 900 (Jan–May) and 950 (from June), while products.price now stands at 950.",
      };
    },
    flat: async (sql, orgId) => {
      const rows = await sql`
        SELECT product_name AS product,
               MIN(unit_price) AS lowest_paid,
               MAX(unit_price) AS highest_paid,
               COUNT(DISTINCT unit_price)::int AS distinct_prices
        FROM staging.flat_sales
        WHERE org_id = ${orgId}
        GROUP BY product_name
        HAVING COUNT(DISTINCT unit_price) > 1
        ORDER BY product_name`;
      return {
        rows: rows.map((r) => ({
          ...r,
          lowest_paid: Number(r.lowest_paid),
          highest_paid: Number(r.highest_paid),
        })),
        note: "The flat table shows the same number (900 vs 950 for Steel Sheet 3mm) but cannot say which is the current catalog price — the fact 'the catalog now prices it 950' has nowhere to live without a products table.",
      };
    },
  },
  {
    key: "customer_city_check",
    label: "Customers with more than one city on record",
    normalized: async (sql, orgId) => {
      const rows = await sql`
        SELECT name, count(*)::int AS cities
        FROM customers
        WHERE org_id = ${orgId}
        GROUP BY name
        HAVING count(*) > 1`;
      return {
        rows,
        note: rows.length
          ? "Found on the normalized tables — should not happen: customers is keyed by (org_id, customer_id) with one city per customer."
          : "None: the normalization fixed the anomaly. Ayesha no longer has three cities, she has one.",
      };
    },
    flat: async (sql, orgId) => {
      const rows = await sql`
        SELECT btrim(customer_name) AS customer,
               count(DISTINCT btrim(customer_city))::int AS cities_seen
        FROM staging.flat_sales
        WHERE org_id = ${orgId} AND btrim(customer_city) <> ''
        GROUP BY btrim(customer_name)
        HAVING count(DISTINCT btrim(customer_city)) > 1
        ORDER BY btrim(customer_name)`;
      return {
        rows: rows.map((r) => ({ ...r, customer: r.customer })),
        note: "This is the classic 3NF anomaly: Ayesha Khan shows three spellings of the same city. You cannot fix it here, because there is no single row for 'the customer' to update — every fix touches every line she appears on.",
      };
    },
  },
];

function questionByKey(key: string): Question | undefined {
  return QUESTIONS.find((q) => q.key === key);
}

function questionEnum() {
  return z.enum(QUESTIONS.map((q) => q.key));
}

// ──────────────────────────────────────────────
// The MCP server
// ──────────────────────────────────────────────

async function createServer(env: any, context: { userId: string; orgId: string; role: string }) {
  const { userId, orgId } = context;
  const sql = createNeonClient(env);

  const server = new McpServer(
    {
      name: "learn-mcp-step-05",
      version: "0.1.0",
    },
    {
      instructions: `You are Stockroom's sales assistant, backed by a normalized Neon Postgres database.
Every tool is read-only and scoped to the signed-in user's company (${orgId}).
Use describe_schema to explain the design, answer_business_question for the ten named questions, and compare_designs to see why the old spreadsheet was unreliable.
You never write SQL yourself: the questions are a fixed, reviewed set of parameterized queries.`,
    }
  );

  // ── describe_schema ─────────────────────────────────────────────────────
  server.registerTool(
    "describe_schema",
    {
      title: "Describe Schema",
      description:
        "Explain the sales database design: the normalized tables (customers, categories, products, orders, order_items) and the raw staging table. " +
        "Call this before answering design questions or before using the business-question tools, so you know which table holds each fact.",
      inputSchema: {},
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async () => {
      const tables = [
        {
          table: "customers",
          key: "(org_id, customer_id)",
          holds: "one row per customer: name, email, city. The city is stored ONCE per customer — that is the 3NF fix.",
        },
        {
          table: "categories",
          key: "(org_id, category_id)",
          holds: "one row per product category.",
        },
        {
          table: "products",
          key: "(org_id, product_id)",
          holds: "one row per product: name, category, CURRENT catalog price, stock. The price here may be higher than what an old order paid — that is by design.",
        },
        {
          table: "orders",
          key: "(org_id, order_id)",
          holds: "one row per order: which customer, when. Deliberately carries no product details (2NF).",
        },
        {
          table: "order_items",
          key: "(org_id, order_id, item_no)",
          holds: "one row per order line: product, quantity and the unit_price PAID that day — the copy we keep on purpose, so catalog changes never rewrite history.",
        },
        {
          table: "staging.flat_sales",
          key: "line_no",
          holds: "the raw spreadsheet, kept for comparison. Repeats customer and product facts on every line and shows the anomalies compare_designs reports.",
        },
      ];

      const text =
        `Sales schema for company ${orgId} (one Neon branch, org_id in every key):\n\n` +
        tables.map((t) => `• ${t.table} [${t.key}] — ${t.holds}`).join("\n") +
        "\n\nNormalization: 1NF (one value per cell, one row per order line), 2NF (each fact depends on the whole key), 3NF (no fact depends on another non-key column; a customer has exactly one city). " +
        "Every row belongs to one company, and no tool can read another company's rows.";
      return { content: [{ type: "text", text }] };
    }
  );

  // ── answer_business_question ────────────────────────────────────────────
  server.registerTool(
    "answer_business_question",
    {
      title: "Answer Business Question",
      description:
        "Answer one of ten named business questions about your company's sales from the normalized tables. " +
        "Use it when the user asks about revenue, top products, best customers, stock or price changes. " +
        "Each question runs a fixed, reviewed, parameterized query — you choose the question, never the SQL.",
      inputSchema: {
        question: questionEnum().describe("Which named question to answer."),
      },
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ question }) => {
      const q = questionByKey(question);
      if (!q) {
        return {
          isError: true,
          content: [{ type: "text", text: `Unknown question "${question}". Use one of: ${QUESTIONS.map((x) => x.key).join(", ")}.` }],
        };
      }
      try {
        const result = await q.normalized(sql, orgId);
        const rows = result.rows ?? [];
        if (rows.length === 0) {
          return {
            content: [
              {
                type: "text",
                text: `${q.label}: no rows for ${orgId} yet. The demo company ('demo-org') has data; run db/seed-demo.mjs to copy it into your company.`,
              },
            ],
          };
        }
        const text =
          `${q.label} — company ${orgId} (normalized tables)\n` +
          JSON.stringify(rows, null, 2) +
          (result.note ? `\n\nNote: ${result.note}` : "");
        return {
          content: [
            { type: "text", text },
            {
              type: "resource",
              resource: {
                uri: `sales://${q.key}`,
                mimeType: "application/json",
                text: JSON.stringify({ question: q.key, label: q.label, rows }, null, 2),
              },
            },
          ],
        };
      } catch (err) {
        return {
          isError: true,
          content: [{ type: "text", text: `Query failed: ${(err as Error).message}` }],
        };
      }
    }
  );

  // ── compare_designs ─────────────────────────────────────────────────────
  server.registerTool(
    "compare_designs",
    {
      title: "Compare Designs",
      description:
        "Run one business question against BOTH the raw spreadsheet (staging.flat_sales) and the normalized tables, and report the differences and the anomalies the flat design causes. " +
        "Use it when the user asks why the old numbers did not add up, or wants to see why normalization matters.",
      inputSchema: {
        question: questionEnum().describe("Which named question to run on both designs."),
      },
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ question }) => {
      const q = questionByKey(question);
      if (!q) {
        return {
          isError: true,
          content: [{ type: "text", text: `Unknown question "${question}". Use one of: ${QUESTIONS.map((x) => x.key).join(", ")}.` }],
        };
      }
      try {
        const [norm, flat] = await Promise.all([q.normalized(sql, orgId), q.flat(sql, orgId)]);
        const text =
          `Comparison: ${q.label} — company ${orgId}\n\n` +
          `Normalized tables:\n${JSON.stringify(norm.rows ?? [], null, 2)}\n` +
          (norm.note ? `   ${norm.note}\n\n` : "\n") +
          `Flat spreadsheet (staging.flat_sales):\n${JSON.stringify(flat.rows ?? [], null, 2)}\n` +
          (flat.note ? `   ${flat.note}` : "");
        return { content: [{ type: "text", text }] };
      } catch (err) {
        return {
          isError: true,
          content: [{ type: "text", text: `Comparison failed: ${(err as Error).message}` }],
        };
      }
    }
  );

  // ── resources ───────────────────────────────────────────────────────────
  server.registerResource(
    "sales-question",
    new ResourceTemplate("sales://{" + "key}", {
      list: async () => {
        const resources = QUESTIONS.map((q) => ({
          uri: `sales://${q.key}`,
          name: q.label,
          description: `The answer to "${q.label}" for company ${orgId}.`,
          mimeType: "application/json",
        }));
        return { resources };
      },
    }),
    { name: "Sales Question", mimeType: "application/json" },
    async (uri, variables) => {
      const key = variables.key as string;
      const q = questionByKey(key);
      if (!q) throw new Error(`Unknown question "${key}"`);
      const result = await q.normalized(sql, orgId);
      return {
        contents: [
          {
            uri: uri.href,
            mimeType: "application/json",
            text: JSON.stringify({ question: q.key, label: q.label, rows: result.rows ?? [] }, null, 2),
          },
        ],
      };
    }
  );

  // ── prompt (carried over from step 3/4: kept minimal on purpose) ───────
  server.registerPrompt(
    "sales_report",
    {
      title: "Sales Report",
      description: "Ask for a short report across several sales questions for your company.",
      argsSchema: {},
    },
    () => ({
      messages: [
        {
          role: "user" as const,
          content: {
            type: "text" as const,
            text:
              "Prepare a short sales report for my company. Call answer_business_question in this order: " +
              "monthly_revenue, top_products, best_customers, then low_stock_items. " +
              "Write three short sections (Trend, Leaders, Watch list) using the tool results, " +
              "state the company id, and flag anything that looks like data you could not verify.",
          },
        },
      ],
    })
  );

  return server;
}

// ──────────────────────────────────────────────
// Worker entry point
// ──────────────────────────────────────────────

export default {
  async fetch(request: Request, env: any): Promise<Response> {
    const url = new URL(request.url);

    // Better Auth API routes (/api/auth/sign-in, /api/auth/sign-up, etc.)
    if (url.pathname.startsWith("/api/auth")) {
      const auth = createAuth(env);
      return auth.handler(request);
    }

    if (url.pathname !== "/mcp") {
      return new Response("Not Found", { status: 404 });
    }

    if (request.method !== "POST" && request.method !== "GET") {
      return new Response("Method Not Allowed", { status: 405 });
    }

    const authContext = await getAuthContext(request, env);
    if (!authContext) {
      const authUrl = `${url.origin}/api/auth`;
      return new Response(
        JSON.stringify({ error: "unauthorized", message: "Sign-in required." }),
        {
          status: 401,
          headers: {
            "Content-Type": "application/json",
            "WWW-Authenticate": `Bearer realm="${url.origin}", authorization_uri="${authUrl}/oauth2/authorize"`,
          },
        }
      );
    }

    const server = await createServer(env, authContext);
    const transport = new WebStandardStreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
    });

    request.signal?.addEventListener("abort", () => {
      void transport.close();
    });

    await server.connect(transport);
    return transport.handleRequest(request);
  },
};
