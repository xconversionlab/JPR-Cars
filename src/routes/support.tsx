import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { createSupport } from "@/lib/jpr/api";
import { useI18n } from "@/lib/jpr/i18n";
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
  const [category, setCategory] = useState<"support" | "roadside">("support");
  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [bookingCode, setBookingCode] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sentId, setSentId] = useState("");

  return (
    <Shell>
      <div className="bg-obsidian text-platinum">
        <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
          <p className="text-xs font-bold tracking-[0.2em] text-silver uppercase">Desk & Roadside</p>
          <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-paper">{t("Roadside and the desk")}</h1>
          <p className="mt-2 text-sm text-silver">
            Send a request directly without signing in. Include your Booking ID for active trips.
          </p>
        </div>
      </div>

      <main className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
        {sentId ? (
          <div className="mb-6 border border-ok/40 bg-paper p-6 text-sm">
            <p className="text-xs font-bold tracking-[0.14em] text-ok uppercase">Request received</p>
            <p className="mt-2 text-ink">
              Our operations desk has received your message. Reference:{" "}
              <strong className="font-bold tabular-nums">{sentId.slice(0, 8).toUpperCase()}</strong>
            </p>
            <button
              type="button"
              className={`${ghostBtn} mt-4`}
              onClick={() => {
                setSentId("");
                setMessage("");
              }}
            >
              Send another request
            </button>
          </div>
        ) : (
          <form
            className="space-y-4 border border-line bg-paper p-6"
            onSubmit={(e) => {
              e.preventDefault();
              setError("");
              setBusy(true);
              void createSupport({
                data: {
                  category,
                  contactName,
                  contactPhone,
                  contactEmail,
                  bookingCode,
                  message,
                },
              })
                .then((res) => {
                  setSentId(res.id);
                })
                .catch((err: unknown) => setError(err instanceof Error ? err.message : "Could not send request"))
                .finally(() => setBusy(false));
            }}
          >
            <div className="flex flex-wrap gap-2">
              <button type="button" className={category === "support" ? primaryBtn : ghostBtn} onClick={() => setCategory("support")}>
                {t("General support")}
              </button>
              <button type="button" className={category === "roadside" ? primaryBtn : ghostBtn} onClick={() => setCategory("roadside")}>
                {t("Roadside assistance")}
              </button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm">
                <span className="mb-1.5 block text-xs font-semibold tracking-[0.04em] text-mist uppercase">{t("Full name")}</span>
                <input
                  className="h-11 w-full border border-line bg-platinum px-3 text-sm outline-none focus:border-obsidian"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  required
                />
              </label>
              <label className="block text-sm">
                <span className="mb-1.5 block text-xs font-semibold tracking-[0.04em] text-mist uppercase">{t("Mobile number")}</span>
                <input
                  type="tel"
                  className="h-11 w-full border border-line bg-platinum px-3 text-sm outline-none focus:border-obsidian"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="+91 98..."
                  required
                />
              </label>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm">
                <span className="mb-1.5 block text-xs font-semibold tracking-[0.04em] text-mist uppercase">{t("Email (optional)")}</span>
                <input
                  type="email"
                  className="h-11 w-full border border-line bg-platinum px-3 text-sm outline-none focus:border-obsidian"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                />
              </label>
              <label className="block text-sm">
                <span className="mb-1.5 block text-xs font-semibold tracking-[0.04em] text-mist uppercase">{t("Booking ID (optional)")}</span>
                <input
                  className="h-11 w-full border border-line bg-platinum px-3 text-sm uppercase outline-none focus:border-obsidian"
                  value={bookingCode}
                  onChange={(e) => setBookingCode(e.target.value.toUpperCase())}
                  placeholder="JPR-2612-XXXX"
                />
              </label>
            </div>
            <label className="block text-sm">
              <span className="mb-1.5 block text-xs font-semibold tracking-[0.04em] text-mist uppercase">{t("Message")}</span>
              <textarea
                className="min-h-28 w-full border border-line bg-platinum px-3 py-2 text-sm outline-none focus:border-obsidian"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
              />
            </label>
            {error ? <p className="text-sm font-medium text-danger">{error}</p> : null}
            <button className={primaryBtn} disabled={busy} type="submit">
              {busy ? "Sending…" : t("Send request")}
            </button>
          </form>
        )}
      </main>
    </Shell>
  );
}
