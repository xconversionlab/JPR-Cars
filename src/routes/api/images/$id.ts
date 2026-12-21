import { createFileRoute } from "@tanstack/react-router";
import { getSql } from "@/lib/db";

const ALLOWED_SERVE_MIME = new Set(["image/jpeg", "image/png", "image/webp"]);

export const Route = createFileRoute("/api/images/$id")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const id = params.id?.trim() ?? "";
        if (!id || id.length > 100) {
          return new Response("Not found", { status: 404 });
        }
        const sql = await getSql();
        const rows = await sql<{ mime: string | null; base64: string | null }>`
          select mime, case when bytes is not null then encode(bytes, 'base64') else null end as base64
          from model_images
          where id = ${id}
        `;
        const row = rows[0];
        if (!row?.base64 || !row.mime || !ALLOWED_SERVE_MIME.has(row.mime)) {
          return new Response("Not found", { status: 404 });
        }
        const body = Buffer.from(row.base64, "base64");
        return new Response(body, {
          status: 200,
          headers: {
            "Content-Type": row.mime,
            "Content-Length": String(body.byteLength),
            "X-Content-Type-Options": "nosniff",
            "Cache-Control": "public, max-age=31536000, immutable",
          },
        });
      },
    },
  },
});
