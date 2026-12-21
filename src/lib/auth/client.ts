import { createAuthClient } from "better-auth/react";
import { runSignOut } from "../../../scripts/sign-out-plan.mjs";

/**
 * Better Auth browser client for JPR Cars.
 *
 * Uses same-origin `/api/auth/*` endpoints with HttpOnly session cookies.
 */
export const authClient = createAuthClient({});

/** Authentication is always enabled. */
export const authEnabled = true;

/**
 * Sign out of the current Better Auth session and redirect.
 * Rejects if the server does not confirm sign-out so the caller can let the user retry.
 */
export async function signOut(redirectTo = "/"): Promise<void> {
  await runSignOut({
    livePreview: false,
    hasBearer: false,
    requestSignOut: async () => {
      const { error } = await authClient.signOut();
      if (error) throw new Error(error.message ?? "Sign-out failed");
    },
    clearToken: () => {},
    redirect: () => {
      window.location.href = redirectTo;
    },
  });
}
