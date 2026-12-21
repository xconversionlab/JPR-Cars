import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { createSupport, mySupport } from "@/lib/jpr/api";
import { useI18n } from "@/lib/jpr/i18n";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { Shell, ghostBtn, primaryBtn } from "@/components/jpr/shell";

export const Route = createFileRoute("/support")({
  head: () => ({
    meta: [
      { title: "Support — JPR Cars" },
      { name: "description", content: "Reach the JPR Cars desk or request roadside assistance for an active rental." },
    ],
  }),
  component: SupportPage,
});

function SupportPage() {
  const { t } = useI18n();
  const { user, isPending } = useCurrentUserState();
  const [category, setCategory] = useState<"support" | "roadside">("support");
  const [message, setMessage] = useState("");
  const [bookingId, setBookingId] = useState("");
  const [error, setError] = useState("");
  const [rows, setRows] = useState<Awaited<ReturnType<typeof mySupport>>>([]);

  useEffect(() => {
    if (!user) return;
    void mySupport().then(setRows).catch(() => setRows([]));
  }, [user?.id]);

  return (
    <Shell>
      <div className="bg-obsidian text-platinum">
        <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
          <p className="text-xs font-bold tracking-[0.2em] text-silver uppercase">Desk & Roadside</p>
          <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-paper">{t("Roadside and the desk")}</h1>
        </div>
      </div>

      <main className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
        {isPending ? <p className="text-sm text-mist">Loading…</p> : null}
        {!isPending && !user ? (
          <div className="border border-line bg-paper p-6 text-sm">
            <p className="text-mist">Sign in to message the operations desk or track roadside requests.</p>
            <Link className={`${primaryBtn} mt-4`} to="/login">{t("Sign in")}</Link>
          </div>
        ) : null}

        {user ? (
          <form
            className="space-y-4 border border-line bg-paper p-6"
            onSubmit={(e) => {
              e.preventDefault();
              setError("");
              void createSupport({ data: { category, message, bookingId } })
                .then(() => mySupport())
                .then((list) => { setRows(list); setMessage(""); })
                .catch((err: unknown) => setError(err instanceof Error ? err.message : "Could not send"));
            }}
          >
            <div className="flex flex-wrap gap-2">
              <button type="button" className={category === "support" ? primaryBtn : ghostBtn} onClick={() => setCategory("support")}>{t("General support")}</button>
              <button type="button" className={category === "roadside" ? primaryBtn : ghostBtn} onClick={() => setCategory("roadside")}>{t("Roadside assistance")}</button>
            </div>
            <label className="block text-sm">
              <span className="mb-1.5 block text-xs font-semibold tracking-[0.04em] text-mist uppercase">{t("Booking reference, optional")}</span>
              <input className="h-11 w-full border border-line bg-platinum px-3 text-sm outline-none focus:border-obsidian" value={bookingId} onChange={(e) => setBookingId(e.target.value)} />
            </label>
            <label className="block text-sm">
              <span className="mb-1.5 block text-xs font-semibold tracking-[0.04em] text-mist uppercase">{t("Message")}</span>
              <textarea className="min-h-28 w-full border border-line bg-platinum px-3 py-2 text-sm outline-none focus:border-obsidian" value={message} onChange={(e) => setMessage(e.target.value)} required />
            </label>
            {error ? <p className="text-sm font-medium text-danger">{error}</p> : null}
            <button className={primaryBtn} type="submit">{t("Send")}</button>
          </form>
        ) : null}

        <div className="mt-8 space-y-3">
          {rows.map((row) => (
            <article key={row.id} className="border border-line bg-paper p-5 text-sm">
              <p className="text-xs font-bold tracking-[0.12em] text-mist uppercase">{row.category} · {row.status}</p>
              <p className="mt-2 text-ink">{row.message}</p>
              {row.reply ? <p className="mt-3 border-t border-line pt-3 text-xs font-medium text-ink">Desk: {row.reply}</p> : null}
            </article>
          ))}
        </div>
      </main>
    </Shell>
  );
}
