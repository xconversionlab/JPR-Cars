import { createFileRoute } from "@tanstack/react-router";
import { auth } from "@/lib/auth/server";

export const Route = createFileRoute("/api/auth/$")({
  server: {
    handlers: {
      GET: ({ request }) => auth.handler(request),
      POST: ({ request }) => {
        const pathname = new URL(request.url).pathname;
        if (pathname.endsWith("/sign-up/email") || pathname.includes("/sign-up/")) {
          return Response.json(
            { error: "Customer account creation is disabled. This portal is for administrator access only." },
            { status: 403 },
          );
        }
        return auth.handler(request);
      },
    },
  },
});
