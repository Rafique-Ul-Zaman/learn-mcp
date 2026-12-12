import { neon } from "@neondatabase/serverless";

/**
 * One Neon client per Worker, created at module level, like the MCP server.
 * The driver is the official @neondatabase/serverless client: it speaks the
 * Postgres wire protocol over HTTPS, works from Cloudflare Workers, and does
 * not open a long-lived TCP connection — which is exactly what a Worker can
 * do with Neon.
 *
 * The connection string comes from the NEON_DATABASE_URL secret. For a pooled
 * endpoint (the -pooled host in the Neon console) the pool sits in front of
 * the database, so each tool call is just one short HTTP round trip.
 */
export function createNeonClient(env: { NEON_DATABASE_URL?: string }) {
  const url = env.NEON_DATABASE_URL;
  if (!url) {
    throw new Error(
      "NEON_DATABASE_URL is not set. Put it in .dev.vars for local runs, " +
        "or set it with `wrangler secret put NEON_DATABASE_URL` before deploying."
    );
  }
  return neon(url);
}
