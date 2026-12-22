import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { CheckCircle2, ShieldAlert } from "lucide-react";
import {
  createGuestReservation,
  getCar,
  sendBookingOtp,
  verifyBookingOtp,
} from "@/lib/jpr/api";
import { inr, isoToIstLocal, istLocalToIso, lineLabel } from "@/lib/jpr/format";
import { useI18n } from "@/lib/jpr/i18n";
import { CarImage, Shell, ghostBtn, primaryBtn } from "@/components/jpr/shell";

type CarSearch = {
  location: string;
  returnLocation: string;
  pickup: string;
  returnAt: string;
  kmPlan: "fixed" | "unlimited";
  fuelPlan: "inclusive" | "exclusive";
  fulfillment: "doorstep" | "self";
  coupon: string;
};

function readSearch(search: Record<string, unknown>): CarSearch {
  return {
    location: typeof search.location === "string" ? search.location : "",
    returnLocation: typeof search.returnLocation === "string" ? search.returnLocation : "",
    pickup: typeof search.pickup === "string" ? search.pickup : "",
    returnAt: typeof search.returnAt === "string" ? search.returnAt : "",
    kmPlan: search.kmPlan === "unlimited" ? "unlimited" : "fixed",
    fuelPlan: search.fuelPlan === "inclusive" ? "inclusive" : "exclusive",
    fulfillment: search.fulfillment === "doorstep" ? "doorstep" : "self",
    coupon: typeof search.coupon === "string" ? search.coupon : "",
  };
}

export const Route = createFileRoute("/cars/$slug")({
  validateSearch: readSearch,
  loaderDeps: ({ search }) => search,
  loader: ({ params, deps }) => getCar({ data: { ...deps, slug: params.slug } }),
  head: () => ({
    meta: [
      { title: "Reserve vehicle — JPR Cars" },
      {
        name: "description",
        content:
          "View the server-calculated rental cost, refundable deposit, delivery charges, verify your mobile via OTP, and reserve directly.",
      },
    ],
  }),
  component: CarPage,
});

function CarPage() {
  const data = Route.useLoaderData();
  const search = Route.useSearch();
  const { slug } = Route.useParams();
  const navigate = useNavigate();
  const { t } = useI18n();

  const [photo, setPhoto] = useState(0);
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [guestLicence, setGuestLicence] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  // Genuine SMS OTP state
  const [otpChallengeId, setOtpChallengeId] = useState("");
  const [otpMaskedPhone, setOtpMaskedPhone] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpVerifiedToken, setOtpVerifiedToken] = useState("");
  const [verifiedPhone, setVerifiedPhone] = useState("");
  const [otpBusy, setOtpBusy] = useState(false);
  const [otpMsg, setOtpMsg] = useState("");
  const [otpErr, setOtpErr] = useState("");

  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [idempotencyKey] = useState(() => crypto.randomUUID());

  const set = (patch: Partial<CarSearch>) => {
    void navigate({ to: "/cars/$slug", params: { slug }, search: { ...search, ...patch } });
  };

  const pickupLoc = data.locations.find((l) => l.id === data.window.location) ?? data.locations[0];
  const returnLoc = data.locations.find((l) => l.id === data.window.returnLocation) ?? pickupLoc;
  const isOutstation = data.isOutstation;
  const images = data.images;
  const phoneChangedAfterVerify = Boolean(
    otpVerifiedToken && guestPhone.replace(/\D/g, "").slice(-10) !== verifiedPhone.replace(/\D/g, "").slice(-10),
  );
  const otpValid = Boolean(otpVerifiedToken && !phoneChangedAfterVerify);

  const handleSendOtp = () => {
    if (!guestPhone.trim()) {
      setOtpErr("Enter your mobile number first.");
      return;
    }
    setOtpBusy(true);
    setOtpErr("");
    setOtpMsg("");
    setOtpVerifiedToken("");
    void sendBookingOtp({ data: { phone: guestPhone } })
      .then((res) => {
        setOtpChallengeId(res.challengeId);
        setOtpMaskedPhone(res.phone);
        setOtpMsg(`OTP sent via SMS to ${res.phone}. Valid for 5 minutes.`);
      })
      .catch((err: unknown) => {
        setOtpErr(err instanceof Error ? err.message : "Could not send SMS OTP.");
      })
      .finally(() => setOtpBusy(false));
  };

  const handleVerifyOtp = () => {
    if (!otpChallengeId || otpCode.trim().length < 4) {
      setOtpErr("Enter the 6-digit SMS code.");
      return;
    }
    setOtpBusy(true);
    setOtpErr("");
    void verifyBookingOtp({
      data: {
        challengeId: otpChallengeId,
        phone: guestPhone,
        code: otpCode.trim(),
      },
    })
      .then((res) => {
        setOtpVerifiedToken(res.verificationToken);
        setVerifiedPhone(res.phone);
        setOtpMsg(`Mobile verified (${res.phone}).`);
      })
      .catch((err: unknown) => {
        setOtpErr(err instanceof Error ? err.message : "OTP verification failed.");
      })
      .finally(() => setOtpBusy(false));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (isOutstation && deliveryAddress.trim().length < 5) {
      setError("Enter a complete delivery or collection address for outstation service.");
      return;
    }
    if (!otpValid) {
      setError("Verify your mobile number with SMS OTP before submitting.");
      return;
    }
    if (!acceptedTerms) {
      setError("Accept the JPR Cars rental terms and conditions to proceed.");
      return;
    }
    setBusy(true);
    void createGuestReservation({
      data: {
        slug,
        location: data.window.location,
        returnLocation: data.window.returnLocation,
        pickup: data.window.pickup,
        returnAt: data.window.returnAt,
        kmPlan: search.kmPlan,
        fuelPlan: search.fuelPlan,
        fulfillment: isOutstation ? "doorstep" : "self",
        coupon: search.coupon,
        guestName: guestName.trim(),
        guestEmail: guestEmail.trim(),
        guestPhone: verifiedPhone || guestPhone.trim(),
        guestLicence: guestLicence.trim(),
        otpVerificationToken: otpVerifiedToken,
        deliveryAddress: deliveryAddress.trim(),
        acceptedTerms: true,
        idempotencyKey,
      },
    })
      .then((res) => {
        void navigate({
          to: "/bookings/$id",
          params: { id: res.id },
          search: { token: res.token },
        });
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : "Could not complete reservation.");
      })
      .finally(() => setBusy(false));
  };

  return (
    <Shell>
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-12">
        {/* Left: Vehicle Details & Tariffs */}
        <div className="lg:col-span-7">
          <div className="overflow-hidden border border-line bg-obsidian">
            <CarImage
              src={images[photo]?.url ?? data.model.hero}
              alt={data.model.name}
              className="aspect-[3/2] w-full object-cover"
            />
          </div>
          {images.length > 1 ? (
            <div className="mt-3 flex flex-wrap gap-2">
              {images.map((img, i) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setPhoto(i)}
                  className={i === photo ? "border-2 border-obsidian" : "border border-line opacity-70 hover:opacity-100"}
                >
                  <CarImage src={img.url} alt="" className="h-16 w-24 object-cover" />
                </button>
              ))}
            </div>
          ) : null}

          <div className="mt-6">
            <p className="text-xs font-bold tracking-[0.14em] text-mist uppercase">
              {data.model.category} · {data.model.transmission} · {data.model.fuel} · {data.model.seats} seats
            </p>
            <h1 className="mt-1.5 text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
              {data.model.name}
            </h1>
            {data.model.blurb ? <p className="mt-3 max-w-xl text-sm text-ink/85">{data.model.blurb}</p> : null}
          </div>

          {(data.model.features as string[]).length > 0 ? (
            <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-line pt-4 text-xs font-semibold tracking-[0.04em] text-ink/80 uppercase">
              {(data.model.features as string[]).map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          ) : null}

          <dl className="mt-6 grid grid-cols-2 gap-px border border-line bg-line text-sm sm:grid-cols-4">
            <Cell k="Hour" v={inr(data.model.rates.hourlyPaise)} />
            <Cell k="Day" v={inr(data.model.rates.dailyPaise)} />
            <Cell k="Week" v={inr(data.model.rates.weeklyPaise)} />
            <Cell k="Month" v={inr(data.model.rates.monthlyPaise)} />
          </dl>

          <ul className="mt-6 space-y-2 border border-line bg-paper p-5 text-xs text-mist">
            <li className="font-semibold text-ink tabular-nums">
              {data.model.rates.includedKmPerDay} km/24h · {t("Extra kilometre")} {inr(data.model.rates.extraKmPaise)} · {t("Deposit")} {inr(data.model.depositPaise)}
            </li>
            <li>
              {t("Fuel notice")}: Return at handover level. Otherwise refill cost plus{" "}
              {inr(data.policy.fuel_service_fee_paise)} applies.
            </li>
            <li>
              {t("Speed limit")}: {data.policy.speed_limit_kmh} km/h ({data.policy.speed_limit_kmh + 1}–{data.policy.speed_tier1_max_kmh} km/h: {inr(data.policy.speed_tier1_fee_paise)}; &gt;{data.policy.speed_tier1_max_kmh} km/h: {inr(data.policy.speed_tier2_fee_paise)})
            </li>
            <li>
              {t("Cabin and cleaning")}: No smoking, no alcohol, no pets. All traffic challans during the hire period belong to the customer, including challans notified after return.
            </li>
          </ul>

          {pickupLoc ? (
            <div className="mt-8 border border-line bg-paper p-4">
              <h2 className="text-xs font-bold tracking-[0.12em] text-mist uppercase">
                Pickup: {pickupLoc.city}
                {pickupLoc.name && pickupLoc.name !== pickupLoc.city ? ` · ${pickupLoc.name}` : ""}
              </h2>
              <iframe
                title="Pickup map"
                className="mt-3 h-56 w-full border border-line"
                src={`https://www.openstreetmap.org/export/embed.html?bbox=${pickupLoc.lng - 0.04}%2C${pickupLoc.lat - 0.03}%2C${pickupLoc.lng + 0.04}%2C${pickupLoc.lat + 0.03}&layer=mapnik&marker=${pickupLoc.lat}%2C${pickupLoc.lng}`}
              />
            </div>
          ) : null}
        </div>

        {/* Right: Guest Booking Panel (Steps 3–6) */}
        <aside className="h-fit border border-line bg-paper p-6 lg:sticky lg:top-20 lg:col-span-5">
          <p className="text-xs font-bold tracking-[0.16em] text-mist uppercase">Direct Reservation</p>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-ink">Fare & Booking</h2>

          <div className="mt-5 space-y-3.5">
            <label className="block text-sm">
              <span className="mb-1.5 block text-xs font-semibold tracking-[0.04em] text-mist uppercase">{t("Pickup location")}</span>
              <select
                className="h-11 w-full border border-line bg-platinum px-3 text-sm font-medium outline-none focus:border-obsidian"
                value={data.window.location}
                onChange={(e) => {
                  const next = data.locations.find((l) => l.id === e.target.value);
                  const retId = search.returnLocation || e.target.value;
                  const ret = data.locations.find((l) => l.id === retId);
                  set({
                    location: e.target.value,
                    returnLocation: retId,
                    fulfillment: next?.is_hub && (ret?.is_hub ?? true) ? "self" : "doorstep",
                  });
                }}
              >
                {data.locations.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.city} — {l.is_hub ? t("Free hub pickup") : `${inr(l.distance_km * data.policy.delivery_rate_per_km_paise)} each way`}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-sm">
              <span className="mb-1.5 block text-xs font-semibold tracking-[0.04em] text-mist uppercase">{t("Return location")}</span>
              <select
                className="h-11 w-full border border-line bg-platinum px-3 text-sm font-medium outline-none focus:border-obsidian"
                value={data.window.returnLocation}
                onChange={(e) => {
                  const ret = data.locations.find((l) => l.id === e.target.value);
                  set({
                    returnLocation: e.target.value,
                    fulfillment: (pickupLoc?.is_hub ?? true) && (ret?.is_hub ?? true) ? "self" : "doorstep",
                  });
                }}
              >
                {data.locations.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.city} — {l.is_hub ? t("Free hub return") : `${inr(l.distance_km * data.policy.delivery_rate_per_km_paise)} each way`}
                  </option>
                ))}
              </select>
            </label>

            {isOutstation ? (
              <p className="border border-line bg-platinum p-3 text-xs text-ink">
                <strong>Outstation delivery approval:</strong> Transportation charges and delivery lead time will be confirmed by the desk before online payment opens.
              </p>
            ) : pickupLoc ? (
              <p className="border border-line bg-platinum p-3 text-xs text-mist">
                Free hub pickup and return · {pickupLoc.city}
                {pickupLoc.address && pickupLoc.address !== pickupLoc.city ? `, ${pickupLoc.address}` : ""}
              </p>
            ) : null}

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-sm">
                <span className="mb-1.5 block text-xs font-semibold tracking-[0.04em] text-mist uppercase">{t("Pickup")}</span>
                <input
                  type="datetime-local"
                  className="h-11 w-full border border-line bg-platinum px-2.5 text-sm outline-none focus:border-obsidian"
                  value={isoToIstLocal(data.window.pickup)}
                  onChange={(e) => set({ pickup: istLocalToIso(e.target.value) })}
                />
              </label>
              <label className="block text-sm">
                <span className="mb-1.5 block text-xs font-semibold tracking-[0.04em] text-mist uppercase">{t("Return")}</span>
                <input
                  type="datetime-local"
                  className="h-11 w-full border border-line bg-platinum px-2.5 text-sm outline-none focus:border-obsidian"
                  value={isoToIstLocal(data.window.returnAt)}
                  onChange={(e) => set({ returnAt: istLocalToIso(e.target.value) })}
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-2 text-sm">
              <button type="button" className={`${search.kmPlan === "fixed" ? primaryBtn : ghostBtn} whitespace-nowrap px-3 text-xs`} onClick={() => set({ kmPlan: "fixed" })}>
                {t("Fixed kilometres")}
              </button>
              <button type="button" className={`${search.kmPlan === "unlimited" ? primaryBtn : ghostBtn} whitespace-nowrap px-3 text-xs`} onClick={() => set({ kmPlan: "unlimited" })}>
                {t("Unlimited kilometres")}
              </button>
              <button type="button" className={`${search.fuelPlan === "exclusive" ? primaryBtn : ghostBtn} whitespace-nowrap px-3 text-xs`} onClick={() => set({ fuelPlan: "exclusive" })}>
                {t("Fuel excluded")}
              </button>
              <button type="button" className={`${search.fuelPlan === "inclusive" ? primaryBtn : ghostBtn} whitespace-nowrap px-3 text-xs`} onClick={() => set({ fuelPlan: "inclusive" })}>
                {t("Fuel included")}
              </button>
            </div>

            <label className="block text-sm">
              <span className="mb-1.5 block text-xs font-semibold tracking-[0.04em] text-mist uppercase">{t("Coupon")}</span>
              <input
                className="h-11 w-full border border-line bg-platinum px-3 text-sm uppercase outline-none focus:border-obsidian"
                value={search.coupon}
                onChange={(e) => set({ coupon: e.target.value.toUpperCase() })}
                placeholder="Coupon code, if any"
              />
            </label>
          </div>

          {data.quoteError ? <p className="mt-4 text-sm font-medium text-danger">{data.quoteError}</p> : null}

          {data.quote ? (
            <div className="mt-5 space-y-2 border-t border-line pt-4 text-sm">
              {data.quote.lines.map((line) => (
                <div key={line.code} className="flex justify-between gap-3">
                  <span className="text-mist">{t(lineLabel(line.code))}</span>
                  <span className="font-semibold tabular-nums">{inr(line.paise)}</span>
                </div>
              ))}
              {data.quote.discountPaise ? (
                <div className="flex justify-between">
                  <span className="text-mist">{t("Discount")}</span>
                  <span className="font-semibold text-ok tabular-nums">−{inr(data.quote.discountPaise)}</span>
                </div>
              ) : null}
              <div className="flex justify-between">
                <span className="text-mist">GST ({data.quote.gstPct}%)</span>
                <span className="font-semibold tabular-nums">{inr(data.quote.gstPaise)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-mist">Refundable security deposit</span>
                <span className="font-semibold tabular-nums">{inr(data.quote.depositPaise)}</span>
              </div>
              <div className="flex justify-between border-t border-obsidian pt-3 text-base font-extrabold">
                <span>{isOutstation ? "Estimated total" : "Payable now"}</span>
                <span className="tabular-nums">{inr(data.quote.payableNowPaise)}</span>
              </div>
              <p className={`text-xs font-bold uppercase tracking-[0.06em] ${data.available > 0 ? "text-ok" : "text-danger"}`}>
                {data.available > 0 ? `${data.available} available` : "None free for these dates"}
              </p>
            </div>
          ) : null}

          {/* Customer Details & Genuine SMS OTP Verification */}
          <form className="mt-6 space-y-3.5 border-t border-line pt-5" onSubmit={handleSubmit}>
            <h3 className="text-xs font-bold tracking-[0.14em] text-ink uppercase">Customer Details</h3>
            <label className="block text-sm">
              <span className="mb-1 block text-xs font-semibold tracking-[0.04em] text-mist uppercase">Full name</span>
              <input
                className="h-11 w-full border border-line bg-platinum px-3 text-sm outline-none focus:border-obsidian"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                required
              />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block text-xs font-semibold tracking-[0.04em] text-mist uppercase">Email for receipt</span>
              <input
                type="email"
                className="h-11 w-full border border-line bg-platinum px-3 text-sm outline-none focus:border-obsidian"
                value={guestEmail}
                onChange={(e) => setGuestEmail(e.target.value)}
                required
              />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block text-xs font-semibold tracking-[0.04em] text-mist uppercase">Driving licence number (optional)</span>
              <input
                className="h-11 w-full border border-line bg-platinum px-3 text-sm uppercase outline-none focus:border-obsidian"
                value={guestLicence}
                onChange={(e) => setGuestLicence(e.target.value.toUpperCase())}
                placeholder="TN38 20220001234"
              />
            </label>
            {isOutstation ? (
              <label className="block text-sm">
                <span className="mb-1 block text-xs font-semibold tracking-[0.04em] text-mist uppercase">
                  Delivery / return address ({returnLoc?.city || pickupLoc?.city})
                </span>
                <input
                  className="h-11 w-full border border-line bg-platinum px-3 text-sm outline-none focus:border-obsidian"
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  required
                />
              </label>
            ) : null}

            {/* Genuine SMS OTP Box */}
            <div className="space-y-2.5 border border-line bg-platinum p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold tracking-[0.06em] text-ink uppercase">Mobile SMS OTP</span>
                {otpValid ? (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-ok">
                    <CheckCircle2 className="size-3.5" /> Verified
                  </span>
                ) : null}
              </div>
              {!data.integrations.smsOtpConfigured ? (
                <p className="flex items-start gap-2 text-xs text-mist">
                  <ShieldAlert className="mt-0.5 size-3.5 shrink-0 text-ink" />
                  <span>
                    SMS OTP delivery is not configured yet in Admin → Integrations (MSG91 or Twilio required). OTP cannot be simulated.
                  </span>
                </p>
              ) : null}
              <div className="flex gap-2">
                <input
                  type="tel"
                  className="h-10 min-w-0 flex-1 border border-line bg-paper px-3 text-sm outline-none focus:border-obsidian"
                  value={guestPhone}
                  onChange={(e) => setGuestPhone(e.target.value)}
                  placeholder="+91 9876543210"
                  required
                />
                <button
                  type="button"
                  className={`${ghostBtn} h-10 shrink-0 px-3 text-xs`}
                  disabled={otpBusy || !data.integrations.smsOtpConfigured}
                  onClick={handleSendOtp}
                >
                  {otpBusy ? "…" : otpChallengeId ? "Resend" : "Send OTP"}
                </button>
              </div>
              {otpChallengeId && !otpValid ? (
                <div className="flex gap-2">
                  <input
                    inputMode="numeric"
                    maxLength={6}
                    className="h-10 min-w-0 flex-1 border border-line bg-paper px-3 text-sm tracking-[0.25em] tabular-nums outline-none focus:border-obsidian"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    placeholder="6-digit OTP"
                  />
                  <button
                    type="button"
                    className={`${primaryBtn} h-10 shrink-0 px-3 text-xs`}
                    disabled={otpBusy}
                    onClick={handleVerifyOtp}
                  >
                    Verify
                  </button>
                </div>
              ) : null}
              {otpMsg ? <p className="text-xs font-medium text-ok">{otpMsg}</p> : null}
              {otpErr ? <p className="text-xs font-medium text-danger">{otpErr}</p> : null}
              {phoneChangedAfterVerify ? (
                <p className="text-xs font-medium text-danger">
                  Mobile number changed. Verify the new number via OTP to continue.
                </p>
              ) : null}
              {otpMaskedPhone && !otpValid && !otpErr ? (
                <p className="text-[11px] text-mist">Sent to {otpMaskedPhone}</p>
              ) : null}
            </div>

            <label className="flex items-start gap-2.5 text-xs text-ink/85">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
                className="mt-0.5 size-4 accent-obsidian"
                required
              />
              <span>
                I accept the{" "}
                <Link to="/policies" target="_blank" className="font-semibold underline underline-offset-2">
                  JPR Cars rental terms and conditions
                </Link>{" "}
                ({data.policy.terms_version || "v1"}), including the ₹3,000 refundable deposit, 300 km/24h allowance, fuel policy, speed limit rules, and traffic challan responsibility.
              </span>
            </label>

            {error ? <p className="text-sm font-medium text-danger">{error}</p> : null}

            <button
              type="submit"
              className={`${primaryBtn} w-full`}
              disabled={busy || !data.quote || data.available < 1 || !otpValid || !acceptedTerms}
            >
              {busy
                ? "Submitting…"
                : isOutstation
                  ? "Request delivery approval"
                  : "Proceed to payment"}
            </button>
          </form>
        </aside>
      </div>
    </Shell>
  );
}

function Cell({ k, v }: { k: string; v: string }) {
  return (
    <div className="bg-paper p-3.5">
      <p className="text-xs font-semibold tracking-[0.06em] text-mist uppercase">{k}</p>
      <p className="mt-1 font-bold text-ink tabular-nums">{v}</p>
    </div>
  );
}
