import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { createReservation, getCar } from "@/lib/jpr/api";
import { inr, isoToIstLocal, istLocalToIso, lineLabel } from "@/lib/jpr/format";
import { useI18n } from "@/lib/jpr/i18n";
import { SignedIn, SignedOut } from "@/lib/auth/gates";
import { Shell, primaryBtn } from "@/components/jpr/shell";
import { Link } from "@tanstack/react-router";

type CarSearch = {
  location: string;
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
  head: ({ params }) => ({
    meta: [
      { title: `${params.slug} — JPR Cars` },
      { name: "description", content: "See the fare, deposit, kilometre allowance and desk for this JPR Cars self-drive car." },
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
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [key] = useState(() => crypto.randomUUID());
  const set = (patch: Partial<CarSearch>) => {
    void navigate({ to: "/cars/$slug", params: { slug }, search: { ...search, ...patch } });
  };
  const loc = data.locations.find((l) => l.id === data.window.location) ?? data.locations[0];
  const images = data.images;
  return (
    <Shell>
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <img src={images[photo]?.url ?? data.model.hero} alt={data.model.name} className="aspect-3/2 w-full object-cover" />
          {images.length > 1 ? (
            <div className="mt-3 flex gap-2">
              {images.map((img, i) => (
                <button key={img.id} type="button" onClick={() => setPhoto(i)} className={i === photo ? "border border-ink" : "border border-transparent opacity-70"}>
                  <img src={img.url} alt="" className="h-16 w-24 object-cover" />
                </button>
              ))}
            </div>
          ) : null}
          <h1 className="mt-6 font-serif text-5xl">{data.model.name}</h1>
          <p className="mt-2 text-sm capitalize text-mist">{data.model.category} · {data.model.transmission} · {data.model.fuel} · {data.model.seats} seats</p>
          <p className="mt-4 max-w-xl text-sm">{data.model.blurb}</p>
          <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm text-mist">
            {(data.model.features as string[]).map((f) => <li key={f}>{f}</li>)}
          </ul>
          <dl className="mt-6 grid grid-cols-2 gap-3 text-sm md:grid-cols-4">
            <Cell k="Hour" v={inr(data.model.rates.hourlyPaise)} />
            <Cell k="Day" v={inr(data.model.rates.dailyPaise)} />
            <Cell k="Week" v={inr(data.model.rates.weeklyPaise)} />
            <Cell k="Month" v={inr(data.model.rates.monthlyPaise)} />
          </dl>
          <ul className="mt-4 space-y-1 border-t border-line pt-4 text-xs text-mist">
            <li>{data.model.rates.includedKmPerDay} km/24h · {t("Extra kilometre")} {inr(data.model.rates.extraKmPaise)} · {t("Deposit")} {inr(data.model.depositPaise)}</li>
            <li>{t("Fuel notice")}: {t("Fuel must be returned at the handover level. Otherwise refill cost plus")} {inr(data.policy.fuel_service_fee_paise)} {t("applies.")}</li>
            <li>{t("Speed limit")}: {data.policy.speed_limit_kmh} km/h ({data.policy.speed_limit_kmh + 1}–{data.policy.speed_tier1_max_kmh} km/h: {inr(data.policy.speed_tier1_fee_paise)}; &gt;{data.policy.speed_tier1_max_kmh} km/h: {inr(data.policy.speed_tier2_fee_paise)})</li>
            <li>{t("Cabin and cleaning")}: No smoking, no alcohol, no pets. {t("All traffic challans during the hire period belong to the customer, including challans notified after return.")}</li>
          </ul>
          {loc ? (
            <div className="mt-8">
              <h2 className="text-sm text-mist">{loc.name}, {loc.city}</h2>
              <iframe title="Desk map" className="mt-2 h-52 w-full border border-line" src={`https://www.openstreetmap.org/export/embed.html?bbox=${loc.lng - 0.04}%2C${loc.lat - 0.03}%2C${loc.lng + 0.04}%2C${loc.lat + 0.03}&layer=mapnik&marker=${loc.lat}%2C${loc.lng}`} />
            </div>
          ) : null}
          {data.reviews.length ? (
            <div className="mt-8 space-y-3">
              <h2 className="font-serif text-2xl">{t("Review")}</h2>
              {data.reviews.map((r, i) => (
                <p key={i} className="text-sm"><span className="tabular-nums">{r.rating}/5</span> — {r.body}</p>
              ))}
            </div>
          ) : null}
        </div>
        <aside className="h-fit border border-line bg-platinum p-4 lg:col-span-5">
          <h2 className="font-serif text-2xl">{t("Price breakdown")}</h2>
          <div className="mt-4 space-y-3">
            <label className="block text-sm">
              <span className="mb-1 block text-mist">{t("Collection / delivery city")}</span>
              <select
                className="h-11 w-full border border-line bg-paper px-3"
                value={search.location || data.window.location}
                onChange={(e) => {
                  const next = data.locations.find((l) => l.id === e.target.value);
                  set({ location: e.target.value, fulfillment: next?.is_hub ? "self" : "doorstep" });
                }}
              >
                {data.locations.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.city} — {l.is_hub ? t("Free collection in Coimbatore") : `${l.distance_km} km · ${inr(l.distance_km * data.policy.delivery_rate_per_km_paise)} each way`}
                  </option>
                ))}
              </select>
            </label>
            {loc ? (
              <p className="border border-line bg-paper p-2.5 text-xs text-mist">
                {loc.is_hub
                  ? `${t("Free collection in Coimbatore")} (${loc.address}).`
                  : `${t("Driven from Coimbatore")} (${loc.distance_km} km · ${loc.transit_hours} h ${t("Road-time block")} each way). ${inr(data.policy.delivery_rate_per_km_paise)}/km billed out and back.`}
              </p>
            ) : null}
            <label className="block text-sm">
              <span className="mb-1 block text-mist">{t("Pickup")}</span>
              <input type="datetime-local" className="h-11 w-full border border-line bg-paper px-3" value={isoToIstLocal(data.window.pickup)} onChange={(e) => set({ pickup: istLocalToIso(e.target.value) })} />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block text-mist">{t("Return")}</span>
              <input type="datetime-local" className="h-11 w-full border border-line bg-paper px-3" value={isoToIstLocal(data.window.returnAt)} onChange={(e) => set({ returnAt: istLocalToIso(e.target.value) })} />
            </label>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <button type="button" className={search.kmPlan === "fixed" ? primaryBtn : "h-11 border border-line"} onClick={() => set({ kmPlan: "fixed" })}>{t("Fixed kilometres")}</button>
              <button type="button" className={search.kmPlan === "unlimited" ? primaryBtn : "h-11 border border-line"} onClick={() => set({ kmPlan: "unlimited" })}>{t("Unlimited kilometres")}</button>
              <button type="button" className={search.fuelPlan === "exclusive" ? primaryBtn : "h-11 border border-line"} onClick={() => set({ fuelPlan: "exclusive" })}>{t("Fuel excluded")}</button>
              <button type="button" className={search.fuelPlan === "inclusive" ? primaryBtn : "h-11 border border-line"} onClick={() => set({ fuelPlan: "inclusive" })}>{t("Fuel included")}</button>
            </div>
            {loc && !loc.is_hub ? (
              <label className="block text-sm">
                <span className="mb-1 block text-mist">{t("Delivery address")} ({loc.city})</span>
                <input
                  className="h-11 w-full border border-line bg-paper px-3"
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder={`Doorstep handover address in ${loc.city}`}
                  required
                />
              </label>
            ) : null}
            <label className="block text-sm">
              <span className="mb-1 block text-mist">{t("Contact phone")}</span>
              <input
                type="tel"
                className="h-11 w-full border border-line bg-paper px-3"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="+91 98..."
              />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block text-mist">{t("Coupon")}</span>
              <input className="h-11 w-full border border-line bg-paper px-3 uppercase" value={search.coupon} onChange={(e) => set({ coupon: e.target.value.toUpperCase() })} placeholder="ROAD10" />
            </label>
          </div>
          {data.quoteError ? <p className="mt-4 text-sm text-danger">{data.quoteError}</p> : null}
          {data.quote ? (
            <div className="mt-4 space-y-2 text-sm">
              {data.quote.lines.map((line) => (
                <div key={line.code} className="flex justify-between gap-3"><span>{t(lineLabel(line.code))}</span><span className="tabular-nums">{inr(line.paise)}</span></div>
              ))}
              {data.quote.seasonNames.map((name) => <p key={name} className="text-mist">{name}</p>)}
              {data.quote.discountPaise ? <div className="flex justify-between"><span>{t("Discount")}</span><span className="tabular-nums">−{inr(data.quote.discountPaise)}</span></div> : null}
              <div className="flex justify-between"><span>{t("Tax")} {data.quote.gstPct}%</span><span className="tabular-nums">{inr(data.quote.gstPaise)}</span></div>
              <div className="flex justify-between"><span>{t("Deposit")}</span><span className="tabular-nums">{inr(data.quote.depositPaise)}</span></div>
              <div className="flex justify-between border-t border-line pt-2 text-base"><span>{t("Payable now")}</span><span className="tabular-nums">{inr(data.quote.payableNowPaise)}</span></div>
              <p className="text-mist">{t("Included distance")}: {data.quote.includedKm == null ? t("Unlimited") : `${data.quote.includedKm} km`}. {t("Extra kilometre")} {inr(data.quote.extraKmPaise)}.</p>
              <p className="text-mist">{data.available > 0 ? `${data.available} ${t("Available")}` : t("None free")}</p>
              <p className="text-mist">{t("This quote is calculated on the server for these exact times.")}</p>
            </div>
          ) : null}
          {error ? <p className="mt-3 text-sm text-danger">{error}</p> : null}
          <SignedIn>
            <button
              type="button"
              className={`${primaryBtn} mt-4 w-full`}
              disabled={busy || !data.quote || data.available < 1}
              onClick={() => {
                if (loc && !loc.is_hub && deliveryAddress.trim().length < 5) {
                  setError(`Enter a full delivery address in ${loc.city}.`);
                  return;
                }
                setBusy(true);
                setError("");
                void createReservation({
                  data: {
                    ...search,
                    slug,
                    location: search.location || data.window.location,
                    fulfillment: loc?.is_hub ? "self" : "doorstep",
                    pickup: data.window.pickup,
                    returnAt: data.window.returnAt,
                    deliveryAddress,
                    contactPhone,
                    idempotencyKey: key,
                  },
                })
                  .then((res) => navigate({ to: "/bookings/$id", params: { id: res.id } }))
                  .catch((err: unknown) => setError(err instanceof Error ? err.message : "Could not reserve"))
                  .finally(() => setBusy(false));
              }}
            >{busy ? "…" : t("Reserve")}</button>
          </SignedIn>
          <SignedOut>
            <Link to="/login" className={`${primaryBtn} mt-4 w-full`}>{t("Sign in")}</Link>
          </SignedOut>
        </aside>
      </div>
    </Shell>
  );
}

function Cell({ k, v }: { k: string; v: string }) {
  return <div className="border border-line p-3"><p className="text-mist">{k}</p><p className="tabular-nums">{v}</p></div>;
}
