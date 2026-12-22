import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { CheckCircle2, ShieldAlert } from "lucide-react";
import { sendLookupOtp, verifyLookupOtp } from "@/lib/jpr/api";
import { Shell, ghostBtn, primaryBtn } from "@/components/jpr/shell";

export const Route = createFileRoute("/bookings/lookup")({
  head: () => ({
    meta: [
      { title: "Find booking — JPR Cars" },
      { name: "description", content: "Access your JPR Cars reservation, invoice, and handover sheet using your Booking ID and mobile OTP." },
    ],
  }),
  component: LookupPage,
});

function LookupPage() {
  const navigate = useNavigate();
  const [bookingCode, setBookingCode] = useState("");
  const [phone, setPhone] = useState("");
  const [challengeId, setChallengeId] = useState("");
  const [maskedPhone, setMaskedPhone] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    setMsg("");
    void sendLookupOtp({ data: { bookingCode: bookingCode.trim().toUpperCase(), phone: phone.trim() } })
      .then((res) => {
        setChallengeId(res.challengeId);
        setMaskedPhone(res.phone);
        setMsg(`SMS OTP sent to ${res.phone}.`);
      })
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Could not send OTP."))
      .finally(() => setBusy(false));
  };

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    void verifyLookupOtp({
      data: {
        bookingCode: bookingCode.trim().toUpperCase(),
        challengeId,
        phone: phone.trim(),
        code: code.trim(),
      },
    })
      .then((res) => {
        void navigate({
          to: "/bookings/$id",
          params: { id: res.id },
          search: { token: res.token },
        });
      })
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Invalid OTP."))
      .finally(() => setBusy(false));
  };

  return (
    <Shell>
      <div className="bg-obsidian text-platinum">
        <div className="mx-auto max-w-md px-4 py-12 sm:px-6">
          <p className="text-xs font-bold tracking-[0.2em] text-silver uppercase">No Account Needed</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-paper sm:text-4xl">Find booking</h1>
          <p className="mt-2 text-sm text-silver">
            Verify your booking mobile number with SMS OTP to open your receipt, handover sheet, or payment status.
          </p>
        </div>
      </div>

      <main className="mx-auto max-w-md px-4 py-10 sm:px-6">
        {!challengeId ? (
          <form className="space-y-4 border border-line bg-paper p-6" onSubmit={handleSend}>
            <label className="block text-sm">
              <span className="mb-1.5 block text-xs font-semibold tracking-[0.04em] text-mist uppercase">Booking ID</span>
              <input
                className="h-11 w-full border border-line bg-platinum px-3 text-sm uppercase tabular-nums outline-none focus:border-obsidian"
                value={bookingCode}
                onChange={(e) => setBookingCode(e.target.value.toUpperCase())}
                placeholder="JPR-2612-XXXX"
                required
              />
            </label>
            <label className="block text-sm">
              <span className="mb-1.5 block text-xs font-semibold tracking-[0.04em] text-mist uppercase">Mobile number</span>
              <input
                type="tel"
                className="h-11 w-full border border-line bg-platinum px-3 text-sm outline-none focus:border-obsidian"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 9876543210"
                required
              />
            </label>
            {error ? (
              <p className="flex items-start gap-2 text-xs font-medium text-danger">
                <ShieldAlert className="mt-0.5 size-3.5 shrink-0" />
                <span>{error}</span>
              </p>
            ) : null}
            <button type="submit" className={`${primaryBtn} w-full`} disabled={busy}>
              {busy ? "Sending OTP…" : "Send SMS OTP"}
            </button>
          </form>
        ) : (
          <form className="space-y-4 border border-line bg-paper p-6" onSubmit={handleVerify}>
            {msg ? (
              <p className="flex items-center gap-2 text-xs font-medium text-ok">
                <CheckCircle2 className="size-4 shrink-0" />
                <span>{msg}</span>
              </p>
            ) : null}
            <p className="text-xs text-mist">
              Booking <strong className="text-ink tabular-nums">{bookingCode}</strong> · Sent to {maskedPhone}
            </p>
            <label className="block text-sm">
              <span className="mb-1.5 block text-xs font-semibold tracking-[0.04em] text-mist uppercase">6-digit OTP</span>
              <input
                inputMode="numeric"
                maxLength={6}
                className="h-11 w-full border border-line bg-platinum px-3 text-center text-lg font-bold tracking-[0.3em] tabular-nums outline-none focus:border-obsidian"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="000000"
                required
              />
            </label>
            {error ? <p className="text-xs font-medium text-danger">{error}</p> : null}
            <button type="submit" className={`${primaryBtn} w-full`} disabled={busy || code.length < 4}>
              {busy ? "Verifying…" : "Open booking"}
            </button>
            <button
              type="button"
              className={`${ghostBtn} w-full text-xs`}
              onClick={() => {
                setChallengeId("");
                setCode("");
                setError("");
                setMsg("");
              }}
            >
              Change Booking ID or number
            </button>
          </form>
        )}
      </main>
    </Shell>
  );
}
