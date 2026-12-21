import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  addReview,
  cancelMyBooking,
  confirmHandover,
  getMyBooking,
  readInspectionPhoto,
  requestExtension,
  requestReturn,
  submitPaymentReference,
  uploadAccidentPhoto,
  uploadDocument,
} from "@/lib/jpr/api";
import { inr, isoToIstLocal, istLocalToIso, lineLabel, statusLabel, when } from "@/lib/jpr/format";
import { useI18n } from "@/lib/jpr/i18n";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { HandoverSheetDocument, SignaturePad } from "@/components/jpr/handover-sheet";
import { CarImage, Shell, ghostBtn, primaryBtn } from "@/components/jpr/shell";

export const Route = createFileRoute("/bookings/$id")({
  head: () => ({ meta: [{ title: "Booking — JPR Cars" }, { name: "robots", content: "noindex" }] }),
  component: BookingPage,
});

const STEPS = ["reserved", "verification", "payment_due", "confirmed", "preparing", "handover", "active", "returned", "inspection", "settlement", "deposit_refund", "completed"];

function BookingPage() {
  const { id } = Route.useParams();
  const { user, isPending } = useCurrentUserState();
  const { t } = useI18n();
  const [data, setData] = useState<Awaited<ReturnType<typeof getMyBooking>> | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [reference, setReference] = useState("");
  const [extend, setExtend] = useState("");
  const [review, setReview] = useState("");
  const [rating, setRating] = useState(5);
  const [preview, setPreview] = useState<{ mime: string; base64: string; label: string } | null>(null);
  const load = () => getMyBooking({ data: { id } }).then(setData).catch((err: unknown) => setError(err instanceof Error ? err.message : "Could not load"));
  useEffect(() => { if (user) void load(); }, [user?.id, id]);
  if (isPending) return <Shell><p className="px-4 py-16">…</p></Shell>;
  if (!user) return <Navigate to="/login" />;
  const quote = data?.quote;
  const step = data ? STEPS.indexOf(data.status) : -1;
  return (
    <Shell>
      <main className="mx-auto max-w-3xl px-4 py-10">
        <Link to="/account" className="text-sm text-mist">{t("Account")}</Link>
        {error ? <p className="mt-4 text-sm text-danger">{error}</p> : null}
        {!data ? <p className="mt-6 text-sm text-mist">…</p> : null}
        {data && quote ? (
          <article>
            <p className="mt-4 text-xs font-bold uppercase tracking-[0.18em] tabular-nums text-mist">{data.publicCode}</p>
            <h1 className="mt-1 text-4xl font-extrabold tracking-tight sm:text-5xl">{data.modelName}</h1>
            <p className="mt-2 text-sm">{t(statusLabel(data.status))} · {data.registration ?? t("Unassigned")} · {data.locationName}</p>
            <p className="text-sm text-mist">{when(data.pickupAt)} → {when(data.returnAt)}</p>
            {data.transitHours > 0 ? (
              <p className="text-xs text-mist">{t("Road-time block")}: {when(data.blockStartAt)} → {when(data.blockEndAt)} ({data.transitHours}h each way)</p>
            ) : null}
            {data.expiresAt && ["reserved", "payment_due"].includes(data.status) ? <p className="mt-2 text-sm">Hold until {when(data.expiresAt)}</p> : null}
            <ol className="no-print mt-6 flex gap-2 overflow-x-auto text-xs text-mist">
              {STEPS.map((s, i) => <li key={s} className={i <= step ? "font-semibold text-ink" : ""}>{t(statusLabel(s))}</li>)}
            </ol>
            <div className="mt-6 overflow-hidden border border-line bg-obsidian">
              <CarImage src={data.hero} alt={data.modelName} className="aspect-[3/2] w-full object-cover" />
            </div>
            <section className="mt-6 space-y-1 border border-line bg-paper p-5 text-sm" id="invoice">
              <h2 className="text-xl font-extrabold tracking-tight">{t("Invoice")}</h2>
              {quote.lines.map((l) => <div key={l.code} className="flex justify-between"><span>{t(lineLabel(l.code))}</span><span className="tabular-nums">{inr(l.paise)}</span></div>)}
              {quote.discountPaise ? <div className="flex justify-between"><span>{t("Discount")}</span><span>−{inr(quote.discountPaise)}</span></div> : null}
              <div className="flex justify-between"><span>{t("Tax")} ({quote.gstPct}%)</span><span className="tabular-nums">{inr(quote.gstPaise)}</span></div>
              <div className="flex justify-between"><span>{t("Deposit")}</span><span className="tabular-nums">{inr(quote.depositPaise)}</span></div>
              <div className="flex justify-between border-t border-line pt-2"><span>{t("Payable now")}</span><span className="tabular-nums">{inr(quote.payableNowPaise)}</span></div>
            </section>
            <button type="button" className={`${ghostBtn} no-print mt-3`} onClick={() => window.print()}>{t("Invoice")}</button>
            {["reserved", "verification", "verification_rejected"].includes(data.status) ? (
              <section className="no-print mt-8 space-y-3">
                <Doc kind="licence" label={t("Driving licence")} bookingId={data.id} onDone={() => void load()} onError={setError} />
                <Doc kind="identity" label={t("Identity document")} bookingId={data.id} onDone={() => void load()} onError={setError} />
                <ul className="text-sm">{data.documents.map((d) => <li key={d.id}>{d.kind}: {d.status}{d.reviewer_note ? ` — ${d.reviewer_note}` : ""}</li>)}</ul>
              </section>
            ) : null}
            {data.status === "payment_due" ? (
              <form className="no-print mt-8 space-y-3" onSubmit={(e) => { e.preventDefault(); void submitPaymentReference({ data: { bookingId: data.id, reference } }).then(() => load()).catch((err: unknown) => setError(err instanceof Error ? err.message : "Failed")); }}>
                <p className="text-sm">{t("Payment is not captured in the browser. Submit the reference from your transfer. The desk confirms the exact amount before the car is confirmed.")}</p>
                <label className="block text-sm"><span className="mb-1 block text-mist">{t("Payment reference")}</span>
                  <input className="h-11 w-full border border-line px-3" value={reference} onChange={(e) => setReference(e.target.value)} required />
                </label>
                <button className={primaryBtn} type="submit">{t("Submit reference")}</button>
              </form>
            ) : null}
            {data.payments.map((p) => <p key={p.id} className="mt-2 text-sm text-mist">{p.kind} · {p.status} · {inr(p.amount_paise)}{p.reference ? ` · ${p.reference}` : ""}</p>)}

            <HandoverSheetDocument booking={data} />

            {data.status === "handover" ? (
              <SignaturePad
                defaultName={data.customerName}
                busy={busy}
                onSign={(signerName, signatureData) => {
                  setBusy(true);
                  setError("");
                  void confirmHandover({ data: { id: data.id, signerName, signatureData } })
                    .then(() => load())
                    .catch((err: unknown) => setError(err instanceof Error ? err.message : "Could not confirm handover"))
                    .finally(() => setBusy(false));
                }}
              />
            ) : null}

            {data.status === "active" ? (
              <div className="no-print mt-6 space-y-3">
                <button className={primaryBtn} type="button" onClick={() => void requestReturn({ data: { id: data.id } }).then(() => load())}>{t("Request return")}</button>
                <label className="block text-sm"><span className="mb-1 block text-mist">{t("Return")}</span>
                  <input type="datetime-local" className="h-11 w-full border border-line px-3" value={extend || isoToIstLocal(data.returnAt)} onChange={(e) => setExtend(e.target.value)} />
                </label>
                <button className={ghostBtn} type="button" onClick={() => void requestExtension({ data: { id: data.id, returnAt: istLocalToIso(extend || isoToIstLocal(data.returnAt)) } }).then(() => load()).catch((err: unknown) => setError(err instanceof Error ? err.message : "Failed"))}>{t("Request extension")}</button>
              </div>
            ) : null}

            {["active", "returned", "inspection"].includes(data.status) ? (
              <section className="no-print mt-6 border border-line p-4 text-sm">
                <h3 className="text-base font-bold tracking-tight">{t("Accident-scene photograph")}</h3>
                <p className="mt-1 text-xs text-mist">{t("Upload accident-scene photographs when it is safe to take them.")}</p>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="mt-3 block text-xs"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = () => {
                      const raw = String(reader.result || "");
                      const base64 = raw.includes(",") ? raw.split(",")[1] : raw;
                      void uploadAccidentPhoto({ data: { bookingId: data.id, mime: file.type, base64 } })
                        .then(() => load())
                        .catch((err: unknown) => setError(err instanceof Error ? err.message : "Could not upload photo"));
                    };
                    reader.readAsDataURL(file);
                  }}
                />
              </section>
            ) : null}

            {data.photos.length ? (
              <section className="no-print mt-6 text-sm">
                <h3 className="text-base font-bold tracking-tight">{t("Inspection and accident photographs")}</h3>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {data.photos.map((p, i) => (
                    <li key={p.id}>
                      <button
                        type="button"
                        className={ghostBtn}
                        onClick={() => {
                          void readInspectionPhoto({ data: { id: p.id } })
                            .then((file) => setPreview({ ...file, label: `${p.phase} #${i + 1}` }))
                            .catch((err: unknown) => setError(err instanceof Error ? err.message : "Could not open photo"));
                        }}
                      >
                        {p.phase} #{i + 1} · {t("View photo")}
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {["reserved", "verification", "verification_rejected", "payment_due", "confirmed", "preparing", "handover"].includes(data.status) ? (
              <button className={`${ghostBtn} no-print mt-6`} type="button" onClick={() => void cancelMyBooking({ data: { id: data.id } }).then(() => load()).catch((err: unknown) => setError(err instanceof Error ? err.message : "Failed"))}>{t("Cancel reservation")}</button>
            ) : null}
            {data.refunds.map((r) => <p key={r.id} className="mt-3 text-sm">{t("Deposit")} {inr(r.amount_paise)} · {r.status}</p>)}
            {data.adjustments.map((a) => (
              <p key={a.id} className="mt-1 text-sm text-mist">
                {a.kind} · {a.status} · {inr(a.amount_paise)}
                {typeof a.detail.note === "string" && a.detail.note ? ` — ${a.detail.note}` : ""}
              </p>
            ))}
            {data.status === "completed" && !data.review ? (
              <form className="no-print mt-6 space-y-2" onSubmit={(e) => { e.preventDefault(); void addReview({ data: { id: data.id, rating, body: review } }).then(() => load()); }}>
                <h2 className="text-xl font-extrabold tracking-tight">{t("Review")}</h2>
                <input type="number" min={1} max={5} className="h-11 w-24 border border-line px-3" value={rating} onChange={(e) => setRating(Number(e.target.value))} />
                <textarea className="min-h-24 w-full border border-line px-3 py-2" value={review} onChange={(e) => setReview(e.target.value)} required />
                <button className={primaryBtn} type="submit">{t("Send")}</button>
              </form>
            ) : null}
            <ol className="mt-8 space-y-2 text-sm text-mist">
              {data.events.map((ev, i) => <li key={i}>{ev.at ? when(ev.at) : ""} — {ev.note}</li>)}
            </ol>
          </article>
        ) : null}
      </main>
      {preview ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/80 p-4">
          <div className="max-h-[90vh] max-w-2xl overflow-auto bg-paper p-4">
            <div className="mb-3 flex items-center justify-between gap-4">
              <p className="text-sm">{preview.label}</p>
              <button type="button" className={ghostBtn} onClick={() => setPreview(null)}>{t("Close")}</button>
            </div>
            <img src={`data:${preview.mime};base64,${preview.base64}`} alt={preview.label} className="max-h-[75vh] w-auto object-contain" />
          </div>
        </div>
      ) : null}
    </Shell>
  );
}

function Doc({ kind, label, bookingId, onDone, onError }: { kind: "licence" | "identity"; label: string; bookingId: string; onDone: () => void; onError: (msg: string) => void }) {
  const { t } = useI18n();
  return (
    <label className="block text-sm">
      <span className="mb-1 block text-mist">{label}</span>
      <input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" onChange={(e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          const raw = String(reader.result || "");
          const base64 = raw.includes(",") ? raw.split(",")[1] : raw;
          void uploadDocument({ data: { bookingId, kind, filename: file.name, mime: file.type, base64 } })
            .then(onDone)
            .catch((err: unknown) => onError(err instanceof Error ? err.message : "Upload failed"));
        };
        reader.readAsDataURL(file);
      }} />
      <span className="ml-2">{t("Upload")}</span>
    </label>
  );
}
