import { betterAuth } from "better-auth";
import { organization } from "better-auth/plugins";
import { d1Adapter } from "better-auth/adapters/d1";

/**
 * Configure Better Auth for Cloudflare Workers + D1.
 * We include the organization plugin to support tenants (companies) and roles.
 */
export function createAuth(env: { AUTH_DB: D1Database; BETTER_AUTH_SECRET?: string; BETTER_AUTH_URL?: string }) {
  return betterAuth({
    database: d1Adapter(env.AUTH_DB, {
      provider: "sqlite",
    }),
    secret: env.BETTER_AUTH_SECRET,
    baseURL: env.BETTER_AUTH_URL || "http://localhost:8787",
    plugins: [
      organization({
        // In this bootcamp, we auto-create an organization on first sign-in
        // or ensure every user belongs to at least one tenant.
      }),
    ],
  });
}
