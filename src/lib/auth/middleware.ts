import { createMiddleware } from "@tanstack/react-start";

/**
 * Auth middleware for server functions — verifies same-site/origin safety and
 * resolves the authenticated Better Auth user id from the session cookie.
 */
export const authMiddleware = createMiddleware({ type: "function" }).server(
  async ({ next }) => {
    const { assertSameSiteRequest } = await import("./isolation.server");
    const { requireUserId } = await import("./verify.server");
    assertSameSiteRequest();
    const userId = await requireUserId();
    return next({ context: { userId } });
  },
);
