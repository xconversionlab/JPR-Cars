/**
 * Self-hosted Better Auth for JPR Cars (server-only).
 *
 * Uses independent email/password authentication persisted in PostgreSQL when
 * `DATABASE_URL` is configured, or in the embedded PGLite database otherwise.
 * Sessions use HttpOnly `__Host-` cookies scoped strictly to this origin.
 *
 * NEVER import this module from client code. Client components use
 * `@/lib/auth/client` and `@/lib/auth/use-current-user`; server functions use
 * `@/lib/auth/middleware`.
 */
import { betterAuth } from "better-auth";
import { tanstackStartCookies } from "better-auth/tanstack-start";
import { getCookie } from "@tanstack/react-start/server";
import { randomBytes } from "node:crypto";
import { Pool } from "pg";
import { ensureDbReady, getPglite } from "../db";
import { emailAndPasswordEnabled } from "./email-password";
import { pgliteDialect } from "./pglite-dialect";

// Kick (and share) PGLite bootstrap as soon as the auth server module loads.
void ensureDbReady();

/**
 * Fallback signing secret for local development when `BETTER_AUTH_SECRET` is
 * not provided. Stored on `globalThis` so HMR reloads keep active sessions
 * valid until the process restarts.
 */
const globalAuthRef = globalThis as typeof globalThis & {
  __jprAuthSecret__?: string;
};
function devAuthSecret(): string {
  if (process.env.NODE_ENV === "production") {
    console.warn(
      "[auth] BETTER_AUTH_SECRET is not set — using an ephemeral process secret. " +
        "Set BETTER_AUTH_SECRET in your environment for persistent production sessions.",
    );
  }
  globalAuthRef.__jprAuthSecret__ ??= randomBytes(32).toString("hex");
  return globalAuthRef.__jprAuthSecret__;
}

/** Read an env var, treating empty/whitespace as unset. */
const env = (key: string): string | undefined => {
  const value = process.env[key]?.trim();
  return value ? value : undefined;
};

/** Authentication is always enabled using Better Auth email/password. */
export const authConfigured = true;

const explicitBaseURL = env("BETTER_AUTH_URL");
const LOCAL_DEV_ORIGINS: string[] = [
  "http://localhost:3000",
  "http://127.0.0.1:3000",
  "http://[::1]:3000",
];
const HOSTED_PREVIEW_HOSTS: string[] = ["*.run.app"];

const baseURL = explicitBaseURL ?? {
  allowedHosts: [...HOSTED_PREVIEW_HOSTS, "localhost", "127.0.0.1", "[::1]"],
  protocol: "auto" as const,
  fallback: "http://localhost:3000",
};

const trustedOrigins: string[] = explicitBaseURL
  ? [explicitBaseURL, ...LOCAL_DEV_ORIGINS]
  : [
      ...HOSTED_PREVIEW_HOSTS,
      ...HOSTED_PREVIEW_HOSTS.flatMap((host) => [`https://${host}`, `http://${host}`]),
      ...LOCAL_DEV_ORIGINS,
    ];

const databaseUrl = env("DATABASE_URL");
const database = databaseUrl
  ? new Pool({ connectionString: databaseUrl })
  : { dialect: pgliteDialect(() => getPglite()), type: "postgres" as const };

/** Session token cookie name (HttpOnly, Secure, Path=/, no Domain). */
export const SESSION_TOKEN_COOKIE = "__Host-jpr-auth.session_token";

export const auth = betterAuth({
  baseURL,
  secret: env("BETTER_AUTH_SECRET") ?? devAuthSecret(),
  database,
  trustedOrigins,
  session: { cookieCache: { enabled: true, maxAge: 300 } },
  emailAndPassword: { enabled: emailAndPasswordEnabled },
  advanced: {
    useSecureCookies: false,
    defaultCookieAttributes: { secure: true, sameSite: "none", path: "/" },
    cookies: {
      session_token: { name: SESSION_TOKEN_COOKIE },
      session_data: { name: "__Host-jpr-auth.session_data" },
      account_data: { name: "__Host-jpr-auth.account_data" },
      dont_remember: { name: "__Host-jpr-auth.dont_remember" },
    },
  },
  plugins: [
    // Bridges Better Auth's Set-Cookie into TanStack Start responses. MUST be last.
    tanstackStartCookies(),
  ],
});

export function readSessionToken(): string | null {
  return getCookie(SESSION_TOKEN_COOKIE) ?? null;
}
