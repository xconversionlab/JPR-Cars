import { createFileRoute } from "@tanstack/react-router";
import { handleRazorpayWebhook } from "@/lib/jpr/gateway.server";

export const Route = createFileRoute("/api/payments/razorpay")({
  server: {
    handlers: {
      POST: ({ request }) => handleRazorpayWebhook(request),
    },
  },
});
