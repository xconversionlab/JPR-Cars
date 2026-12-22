import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Clock, CreditCard, Printer, ShieldAlert } from "lucide-react";
import {
  cancelGuestBooking,
  confirmHandover,
  createPaymentOrder,
  getGuestBooking,
  readInspectionPhotoGuest,
  requestExtension,
  requestReturn,
  submitPaymentReference,
  uploadAccidentPhoto,
  uploadDocument,
  verifyRazorpayPayment,
} from "@/lib/jpr/api";
import { inr, isoToIstLocal, istLocalToIso, lineLabel, statusLabel, when } from "@/lib/jpr/format";
import { useI18n } from "@/lib/jpr/i18n";
import { HandoverSheetDocument, SignaturePad } from "@/components/jpr/handover-sheet";
import { CarImage, Shell, ghostBtn, primaryBtn } from "@/components/jpr/shell";

export const Route = createFileRoute("/bookings/$id")({
  validateSearch: (search: Record<string, unknown>) => ({
    token: typeof search.token === "string" ? search.token : "",
  }),
  head: () => ({
    meta: [
      { title: "Booking & Receipt — JPR Cars" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: BookingPage,
});

const STEPS = [
  "awaiting_approval",
  "payment_due",
  "confirmed",
  "preparing",
  "handover",
  "active",
  "returned",
  "inspection",
  "settlement",
  "deposit_refund",
  "completed",
];

type RazorpayInstance = {
  open: () => void;
  on: (event: string, handler: (res: { error?: { description?: string } }) => void) => void;
};

type RazorpayConstructor = new (options: Record<string, unknown>) => RazorpayInstance;

function loadRazorpayScript(): Promise<RazorpayConstructor> {
  return new Promise((resolve, reject) => {
    const win = window as unknown as { Razorpay?: RazorpayConstructor };
    if (win.Razorpay) {
      resolve(win.Razorpay);
      return;
    }
    const existing = document.querySelector<HTMLScriptElement>('script[src="https://checkout.razorpay.com/v1/checkout.js"]');
    if (existing) {
      existing.addEventListener("load", () => {
        if (win.Razorpay) resolve(win.Razorpay);
        else reject(new Error("Razorpay Checkout failed to initialise."));
      });
      existing.addEventListener("error", () => reject(new Error("Could not load Razorpay Checkout.")));
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => {
      if (win.Razorpay) resolve(win.Razorpay);
      else reject(new Error("Razorpay Checkout failed to initialise."));
    };
    script.onerror = () => reject(new Error("Could not load Razorpay Checkout."));
    document.head.appendChild(script);
  });
}

function BookingPage() {
  const { id } = Route.useParams();
  const { token } = Route.useSearch();
  const { t } = useI18n();
  const [data, setData] = useState<Awaited<ReturnType<typeof getGuestBooking>> | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [reference, setReference] = useState("");
  const [extend, setExtend] = useState("");
  const [preview, setPreview] = useState<{ mime: string; base64: string; label: string } | null>(null);

  const load = useCallback(
    () =>
      getGuestBooking({ data: { id, token } })
        .then((res) => {
          setData(res);
          setError("");
        })
        .catch((err: unknown) => setError(err instanceof Error ? err.message : "Could not load booking")),
    [id, token],
  );

  useEffect(() => {
    if (token) void load();
  }, [load, token]);

  if (!token) {
    return <Navigate to="/bookings/lookup" />;
  }

  const quote = data?.quote;
  const step = data ? STEPS.indexOf(data.status) : -1;
  const isConfirmedOrLater = Boolean(
    data && ["confirmed", "preparing", "handover", "active", "returned", "inspection", "settlement", "deposit_refund", "completed"].includes(data.status),
  );

  const handleRazorpayPay = () => {
    if (!data) return;
    setBusy(true);
    setError("");
    setNotice("");
    void Promise.all([
      createPaymentOrder({ data: { id: data.id, token } }),
      loadRazorpayScript(),
    ])
      .then(([order, RazorpayCtor]) => {
        const instance = new RazorpayCtor({
          key: order.keyId,
          amount: order.amountPaise,
          currency: order.currency,
          name: "JPR Cars",
          description: `Booking ${data.publicCode} — ${data.modelName}`,
          order_id: order.orderId,
          prefill: {
            name: data.customerName,
            email: data.customerEmail,
            contact: data.customerPhone,
          },
          theme: { color: "#0b0d10" },
          handler: (response: {
            razorpay_order_id: string;
            razorpay_payment_id: string;
            razorpay_signature: string;
          }) => {
            setBusy(true);
            void verifyRazorpayPayment({
              data: {
                id: data.id,
                token,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
                bookingUrl: window.location.href,
              },
            })
              .then(() => {
                setNotice("Payment verified on the server. Your booking is confirmed.");
                return load();
              })
              .catch((err: unknown) => {
                setError(err instanceof Error ? err.message : "Payment verification failed.");
              })
              .finally(() => setBusy(false));
          },
        });
        instance.on("payment.failed", (resp) => {
          setError(resp.error?.description || "Payment was not completed.");
          setBusy(false);
        });
        instance.open();
        setBusy(false);
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : "Could not initiate online payment.");
        setBusy(false);
      });
  };

  return (
    <Shell>
      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <div className="no-print flex items-center justify-between gap-4">
          <Link to="/" className="text-xs font-semibold tracking-[0.08em] text-mist uppercase hover:text-ink">
            ← Back to JPR Cars
          </Link>
          <button type="button" className={`${ghostBtn} h-9 px-3 text-xs`} onClick={() => window.print()}>
            <Printer className="mr-1.5 size-3.5" />
            Print receipt
          </button>
        </div>

        {error ? (
          <div className="mt-5 flex items-start gap-2.5 border border-danger/30 bg-paper p-4 text-sm text-danger">
            <ShieldAlert className="mt-0.5 size-4 shrink-0" />
            <span>{error}</span>
          </div>
        ) : null}
        {notice ? (
          <div className="mt-5 flex items-start gap-2.5 border border-ok/40 bg-paper p-4 text-sm text-ok">
            <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
            <span>{notice}</span>
          </div>
        ) : null}

        {!data && !error ? <p className="mt-6 text-sm text-mist">Loading booking…</p> : null}

        {data && quote ? (
          <article className="mt-6">
            {/* Status Banner */}
            {data.status === "awaiting_approval" ? (
              <div className="mb-6 flex items-start gap-3 border border-line bg-paper p-5 text-sm">
                <Clock className="mt-0.5 size-5 shrink-0 text-ink" />
                <div>
                  <p className="font-bold text-ink">Awaiting outstation delivery approval</p>
                  <p className="mt-1 text-mist">
                    Our desk is reviewing transportation charges and lead time for your route. Once approved, online payment will open on this page. Bookmark this link or use Booking Lookup later.
                  </p>
                </div>
              </div>
            ) : isConfirmedOrLater ? (
              <div className="mb-6 flex items-start gap-3 border border-ok/40 bg-paper p-5 text-sm">
                <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-ok" />
                <div>
                  <p className="font-bold text-ink">Booking confirmed — {data.publicCode}</p>
                  <p className="mt-1 text-mist">
                    Payment verified. Keep this page link or use Booking Lookup with your Booking ID and mobile number to view your receipt and handover sheet.
                  </p>
                </div>
              </div>
            ) : null}

            <p className="text-xs font-bold tracking-[0.18em] text-mist uppercase tabular-nums">{data.publicCode}</p>
            <h1 className="mt-1 text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">{data.modelName}</h1>
            <p className="mt-2 text-sm text-ink">
              <strong>{t(statusLabel(data.status))}</strong> · {data.registration ?? t("Vehicle assigned at preparation")}
            </p>
            <p className="mt-1 text-sm text-mist">
              {data.city}
              {data.locationName && data.locationName !== data.city ? ` (${data.locationName})` : ""} → {data.returnCity}
              {data.returnLocationName && data.returnLocationName !== data.returnCity ? ` (${data.returnLocationName})` : ""}
            </p>
            <p className="mt-0.5 text-sm text-mist tabular-nums">
              {when(data.pickupAt)} → {when(data.returnAt)}
            </p>
            {data.transitHours > 0 ? (
              <p className="mt-1 text-xs text-mist tabular-nums">
                Road-time block: {when(data.blockStartAt)} → {when(data.blockEndAt)} ({data.transitHours}h transit)
              </p>
            ) : null}
            {data.expiresAt && ["awaiting_approval", "payment_due"].includes(data.status) ? (
              <p className="mt-2 text-xs font-semibold text-ink tabular-nums">
                Hold valid until {when(data.expiresAt)}
              </p>
            ) : null}

            {step >= 0 ? (
              <ol className="no-print mt-6 flex gap-3 overflow-x-auto border-b border-line pb-3 text-xs text-mist">
                {STEPS.map((s, i) => (
                  <li key={s} className={`shrink-0 ${i <= step ? "font-bold text-ink" : ""}`}>
                    {t(statusLabel(s))}
                  </li>
                ))}
              </ol>
            ) : null}

            <div className="mt-6 overflow-hidden border border-line bg-obsidian">
              <CarImage src={data.hero} alt={data.modelName} className="aspect-[3/2] w-full object-cover" />
            </div>

            {/* Printable Invoice & Receipt */}
            <section className="mt-6 border border-line bg-paper p-6 text-sm" id="invoice">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-4">
                <div>
                  <h2 className="text-xl font-extrabold tracking-tight text-ink">Invoice & Payment Receipt</h2>
                  <p className="mt-0.5 text-xs text-mist">
                    {data.policy.legal_name} · {data.policy.hub_address || "Coimbatore"}
                  </p>
                </div>
                <div className="text-left text-xs text-mist sm:text-right">
                  <p className="font-bold text-ink tabular-nums">{data.publicCode}</p>
                  <p>{data.customerName}</p>
                  <p className="tabular-nums">{data.customerPhone}</p>
                  {data.customerEmail ? <p>{data.customerEmail}</p> : null}
                </div>
              </div>

              <div className="mt-4 space-y-2">
                {quote.lines.map((l) => (
                  <div key={l.code} className="flex justify-between gap-3">
                    <span className="text-mist">{t(lineLabel(l.code))}</span>
                    <span className="font-semibold tabular-nums">{inr(l.paise)}</span>
                  </div>
                ))}
                {quote.discountPaise ? (
                  <div className="flex justify-between">
                    <span className="text-mist">{t("Discount")}</span>
                    <span className="font-semibold text-ok tabular-nums">−{inr(quote.discountPaise)}</span>
                  </div>
                ) : null}
                <div className="flex justify-between">
                  <span className="text-mist">GST ({quote.gstPct}%)</span>
                  <span className="font-semibold tabular-nums">{inr(quote.gstPaise)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-mist">Refundable security deposit</span>
                  <span className="font-semibold tabular-nums">{inr(quote.depositPaise)}</span>
                </div>
                <div className="flex justify-between border-t border-obsidian pt-3 text-base font-extrabold">
                  <span>{isConfirmedOrLater ? "Total billed" : "Payable now"}</span>
                  <span className="tabular-nums">{inr(quote.payableNowPaise)}</span>
                </div>
              </div>

              {data.payments.length > 0 ? (
                <div className="mt-4 border-t border-line pt-3 text-xs text-mist">
                  <p className="font-bold tracking-[0.06em] text-ink uppercase">Payment Ledger</p>
                  {data.payments.map((p) => (
                    <p key={p.id} className="mt-1 tabular-nums">
                      {p.kind} · <strong>{p.status}</strong> · {inr(p.amount_paise)}
                      {p.gateway ? ` · ${p.gateway}` : ""}
                      {p.reference ? ` · Ref: ${p.reference}` : ""}
                    </p>
                  ))}
                </div>
              ) : null}
            </section>

            {/* Step 6: Real Online Payment or Optional Manual Reference */}
            {data.status === "payment_due" ? (
              <section className="no-print mt-8 space-y-4 border border-line bg-paper p-6">
                <div className="flex items-center gap-2">
                  <CreditCard className="size-5 text-ink" />
                  <h2 className="text-xl font-extrabold tracking-tight text-ink">Complete payment</h2>
                </div>
                {data.razorpayConfigured ? (
                  <div className="space-y-3">
                    <p className="text-sm text-mist">
                      Pay <strong className="text-ink tabular-nums">{inr(quote.payableNowPaise)}</strong> securely via Razorpay. Your booking is confirmed only after server-side payment verification.
                    </p>
                    <button
                      type="button"
                      className={`${primaryBtn} w-full sm:w-auto`}
                      disabled={busy}
                      onClick={handleRazorpayPay}
                    >
                      {busy ? "Preparing checkout…" : `Pay ${inr(quote.payableNowPaise)} securely`}
                    </button>
                  </div>
                ) : (
                  <p className="border border-line bg-platinum p-3.5 text-xs text-mist">
                    Online payment gateway (Razorpay) is not configured yet in Admin → Integrations. You may submit your bank/UPI transfer reference below for desk confirmation.
                  </p>
                )}

                <form
                  className="space-y-3 border-t border-line pt-4"
                  onSubmit={(e) => {
                    e.preventDefault();
                    setError("");
                    void submitPaymentReference({ data: { bookingId: data.id, token, reference } })
                      .then(() => {
                        setReference("");
                        setNotice("Transfer reference submitted for desk confirmation.");
                        return load();
                      })
                      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Failed"));
                  }}
                >
                  <label className="block text-sm">
                    <span className="mb-1 block text-xs font-semibold tracking-[0.04em] text-mist uppercase">
                      Or submit UPI / bank transfer reference
                    </span>
                    <input
                      className="h-11 w-full border border-line bg-platinum px-3 text-sm outline-none focus:border-obsidian"
                      value={reference}
                      onChange={(e) => setReference(e.target.value)}
                      placeholder="UTR / reference number"
                      required
                    />
                  </label>
                  <button className={ghostBtn} type="submit">
                    Submit reference
                  </button>
                </form>
              </section>
            ) : null}

            {/* Document Uploads */}
            {["awaiting_approval", "payment_due", "confirmed", "preparing", "verification", "verification_rejected", "reserved"].includes(data.status) ? (
              <section className="no-print mt-8 space-y-3 border border-line bg-paper p-6">
                <h2 className="text-lg font-extrabold tracking-tight text-ink">Identity & Licence Documents</h2>
                <p className="text-xs text-mist">Upload clear copies of your driving licence and government ID for handover verification.</p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Doc kind="licence" label="Driving licence" bookingId={data.id} token={token} onDone={() => void load()} onError={setError} />
                  <Doc kind="identity" label="Identity document" bookingId={data.id} token={token} onDone={() => void load()} onError={setError} />
                </div>
                {data.documents.length > 0 ? (
                  <ul className="border-t border-line pt-3 text-xs text-mist">
                    {data.documents.map((d) => (
                      <li key={d.id} className="py-0.5">
                        <strong className="text-ink">{d.kind}</strong>: {d.status}
                        {d.reviewer_note ? ` — ${d.reviewer_note}` : ""}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </section>
            ) : null}

            <HandoverSheetDocument booking={data} />

            {data.status === "handover" ? (
              <SignaturePad
                defaultName={data.customerName}
                busy={busy}
                onSign={(signerName, signatureData) => {
                  setBusy(true);
                  setError("");
                  void confirmHandover({ data: { id: data.id, token, signerName, signatureData } })
                    .then(() => load())
                    .catch((err: unknown) => setError(err instanceof Error ? err.message : "Could not confirm handover"))
                    .finally(() => setBusy(false));
                }}
              />
            ) : null}

            {data.status === "active" ? (
              <div className="no-print mt-6 space-y-3 border border-line bg-paper p-5">
                <button
                  className={primaryBtn}
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    setBusy(true);
                    setError("");
                    void requestReturn({ data: { id: data.id, token } })
                      .then(() => {
                        setNotice("Return requested. Our desk will inspect and settle the vehicle.");
                        return load();
                      })
                      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Could not request return"))
                      .finally(() => setBusy(false));
                  }}
                >
                  {t("Request return")}
                </button>
                <label className="block text-sm">
                  <span className="mb-1 block text-xs font-semibold tracking-[0.04em] text-mist uppercase">Extend return time</span>
                  <input
                    type="datetime-local"
                    className="h-11 w-full border border-line bg-platinum px-3 text-sm"
                    value={extend || isoToIstLocal(data.returnAt)}
                    onChange={(e) => setExtend(e.target.value)}
                  />
                </label>
                <button
                  className={ghostBtn}
                  type="button"
                  onClick={() =>
                    void requestExtension({
                      data: { id: data.id, token, returnAt: istLocalToIso(extend || isoToIstLocal(data.returnAt)) },
                    })
                      .then(() => {
                        setNotice("Extension requested for desk approval.");
                        return load();
                      })
                      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Failed"))
                  }
                >
                  {t("Request extension")}
                </button>
              </div>
            ) : null}

            {["active", "returned", "inspection"].includes(data.status) ? (
              <section className="no-print mt-6 border border-line bg-paper p-5 text-sm">
                <h3 className="text-base font-bold tracking-tight">Accident-scene photograph</h3>
                <p className="mt-1 text-xs text-mist">Upload accident-scene photographs when it is safe to take them.</p>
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
                      void uploadAccidentPhoto({ data: { bookingId: data.id, token, mime: file.type, base64 } })
                        .then(() => {
                          setNotice("Accident-scene photograph uploaded.");
                          return load();
                        })
                        .catch((err: unknown) => setError(err instanceof Error ? err.message : "Could not upload photo"));
                    };
                    reader.readAsDataURL(file);
                  }}
                />
              </section>
            ) : null}

            {data.photos.length ? (
              <section className="no-print mt-6 text-sm">
                <h3 className="text-base font-bold tracking-tight">Inspection and accident photographs</h3>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {data.photos.map((p, i) => (
                    <li key={p.id}>
                      <button
                        type="button"
                        className={ghostBtn}
                        onClick={() => {
                          void readInspectionPhotoGuest({ data: { id: p.id, bookingId: data.id, token } })
                            .then((file) => setPreview({ ...file, label: `${p.phase} #${i + 1}` }))
                            .catch((err: unknown) => setError(err instanceof Error ? err.message : "Could not open photo"));
                        }}
                      >
                        {p.phase} #{i + 1} · View photo
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {["awaiting_approval", "reserved", "verification", "verification_rejected", "payment_due", "confirmed", "preparing", "handover"].includes(data.status) ? (
              <button
                className={`${ghostBtn} no-print mt-6`}
                type="button"
                disabled={busy}
                onClick={() => {
                  setBusy(true);
                  setError("");
                  void cancelGuestBooking({ data: { id: data.id, token } })
                    .then(() => {
                      setNotice("Reservation cancelled.");
                      return load();
                    })
                    .catch((err: unknown) => setError(err instanceof Error ? err.message : "Failed to cancel reservation"))
                    .finally(() => setBusy(false));
                }}
              >
                {t("Cancel reservation")}
              </button>
            ) : null}

            {data.refunds.map((r) => (
              <p key={r.id} className="mt-3 text-sm tabular-nums">
                Deposit refund {inr(r.amount_paise)} · <strong>{r.status}</strong>
              </p>
            ))}
            {data.adjustments.map((a) => (
              <p key={a.id} className="mt-1 text-sm text-mist tabular-nums">
                {a.kind} · {a.status} · {inr(a.amount_paise)}
                {typeof a.detail.note === "string" && a.detail.note ? ` — ${a.detail.note}` : ""}
              </p>
            ))}

            <ol className="mt-8 space-y-2 border-t border-line pt-5 text-xs text-mist">
              {data.events.map((ev, i) => (
                <li key={i} className="tabular-nums">
                  {ev.at ? when(ev.at) : ""} — {ev.note}
                </li>
              ))}
            </ol>
          </article>
        ) : null}
      </main>

      {preview ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/80 p-4">
          <div className="max-h-[90vh] max-w-2xl overflow-auto bg-paper p-4">
            <div className="mb-3 flex items-center justify-between gap-4">
              <p className="text-sm font-semibold">{preview.label}</p>
              <button type="button" className={ghostBtn} onClick={() => setPreview(null)}>
                Close
              </button>
            </div>
            <img
              src={`data:${preview.mime};base64,${preview.base64}`}
              alt={preview.label}
              className="max-h-[75vh] w-auto object-contain"
            />
          </div>
        </div>
      ) : null}
    </Shell>
  );
}

function Doc({
  kind,
  label,
  bookingId,
  token,
  onDone,
  onError,
}: {
  kind: "licence" | "identity";
  label: string;
  bookingId: string;
  token: string;
  onDone: () => void;
  onError: (msg: string) => void;
}) {
  return (
    <label className="block border border-line bg-platinum p-3 text-xs">
      <span className="mb-1.5 block font-semibold tracking-[0.04em] text-ink uppercase">{label}</span>
      <input
        type="file"
        accept="image/jpeg,image/png,image/webp,application/pdf"
        className="block w-full text-xs"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = () => {
            const raw = String(reader.result || "");
            const base64 = raw.includes(",") ? raw.split(",")[1] : raw;
            void uploadDocument({ data: { bookingId, token, kind, filename: file.name, mime: file.type, base64 } })
              .then(() => onDone())
              .catch((err: unknown) => onError(err instanceof Error ? err.message : "Upload failed"));
          };
          reader.readAsDataURL(file);
        }}
      />
    </label>
  );
}
