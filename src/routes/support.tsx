import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { createSupport, mySupport } from "@/lib/jpr/api";
import { useI18n } from "@/lib/jpr/i18n";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { Shell, primaryBtn } from "@/components/jpr/shell";
import { Link } from "@tanstack/react-router";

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
      <main className="mx-auto max-w-xl px-4 py-12">
        <h1 className="font-serif text-4xl">{t("Roadside and the desk")}</h1>
        {isPending ? <p className="mt-6 text-sm text-mist">…</p> : null}
        {!isPending && !user ? <p className="mt-6 text-sm"><Link className="underline" to="/login">{t("Sign in")}</Link></p> : null}
        {user ? (
          <form
            className="mt-6 space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              setError("");
              void createSupport({ data: { category, message, bookingId } })
                .then(() => mySupport())
                .then((list) => { setRows(list); setMessage(""); })
                .catch((err: unknown) => setError(err instanceof Error ? err.message : "Could not send"));
            }}
          >
            <div className="flex gap-2">
              <button type="button" className={category === "support" ? primaryBtn : "h-11 border border-line px-4 text-sm"} onClick={() => setCategory("support")}>{t("General support")}</button>
              <button type="button" className={category === "roadside" ? primaryBtn : "h-11 border border-line px-4 text-sm"} onClick={() => setCategory("roadside")}>{t("Roadside assistance")}</button>
            </div>
            <label className="block text-sm"><span className="mb-1 block text-mist">{t("Booking reference, optional")}</span>
              <input className="h-11 w-full border border-line px-3" value={bookingId} onChange={(e) => setBookingId(e.target.value)} />
            </label>
            <label className="block text-sm"><span className="mb-1 block text-mist">{t("Message")}</span>
              <textarea className="min-h-28 w-full border border-line px-3 py-2" value={message} onChange={(e) => setMessage(e.target.value)} required />
            </label>
            {error ? <p className="text-sm text-danger">{error}</p> : null}
            <button className={primaryBtn} type="submit">{t("Send")}</button>
          </form>
        ) : null}
        <div className="mt-8 space-y-4">
          {rows.map((row) => (
            <article key={row.id} className="border border-line p-3 text-sm">
              <p className="text-mist">{row.category} · {row.status}</p>
              <p className="mt-1">{row.message}</p>
              {row.reply ? <p className="mt-2">Desk: {row.reply}</p> : null}
            </article>
          ))}
        </div>
      </main>
    </Shell>
  );
}
