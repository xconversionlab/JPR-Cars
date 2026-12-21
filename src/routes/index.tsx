import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, MapPin, ShieldCheck, Gauge, Fuel, Clock } from "lucide-react";
import { getHome } from "@/lib/jpr/api";
import { inr, isoToIstLocal, istLocalToIso } from "@/lib/jpr/format";
import { useI18n } from "@/lib/jpr/i18n";
import { CarImage, Shell, ghostBtn, lightBtn, primaryBtn } from "@/components/jpr/shell";

export const Route = createFileRoute("/")({
  loader: () => getHome(),
  head: () => ({
    meta: [
      { title: "JPR Cars — Premium Self-Drive Rentals" },
      { name: "description", content: "Book a self-drive car from JPR Cars with upfront tariff rules, direct hub handover, and digital inspection sheets." },
    ],
  }),
  component: Home,
});

function Home() {
  const data = Route.useLoaderData();
  const { t } = useI18n();
  const navigate = useNavigate();
  const [location, setLocation] = useState(data.locations[0]?.id ?? "");
  const [pickup, setPickup] = useState(isoToIstLocal(data.suggested.pickup));
  const [returnAt, setReturnAt] = useState(isoToIstLocal(data.suggested.returnAt));
  const selectedLoc = data.locations.find((l) => l.id === location) ?? data.locations[0];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "AutoRental",
    name: "JPR Cars",
    description: "Self-drive car rental from the RS Puram hub with configurable outstation delivery.",
    areaServed: data.locations.map((l) => l.city).join(", "),
    brand: data.brand.legalName,
  };

  return (
    <Shell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* Hero Showcase */}
      <section className="relative overflow-hidden bg-obsidian text-platinum">
        <img
          src="/images/hero-showroom.jpg"
          alt="JPR Cars showroom bay"
          referrerPolicy="no-referrer"
          className="h-[72vh] min-h-[460px] max-h-[760px] w-full object-cover object-center opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/55 to-obsidian/30" />
        <div className="absolute inset-0 mx-auto flex max-w-6xl flex-col justify-end px-4 pb-20 sm:px-6 md:pb-24">
          <div className="rise max-w-2xl">
            <p className="text-xs font-bold tracking-[0.22em] text-silver uppercase">
              JPR CARS · SELF-DRIVE
            </p>
            <h1 className="mt-3 text-4xl leading-[1.03] font-extrabold tracking-tight text-paper sm:text-6xl lg:text-7xl">
              {t("Drive yourself. No driver needed.")}
            </h1>
            <p className="mt-4 max-w-lg text-sm text-silver sm:text-base">
              {t("Self-drive cars with direct pickup or city delivery, priced upfront.")}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/fleet"
                search={{
                  location,
                  pickup: istLocalToIso(pickup),
                  returnAt: istLocalToIso(returnAt),
                  category: "",
                  transmission: "",
                  fuel: "",
                  seats: "",
                  kmPlan: "fixed",
                  fuelPlan: "exclusive",
                  fulfillment: selectedLoc?.is_hub ? "self" : "doorstep",
                }}
                className={lightBtn}
              >
                {t("Browse fleet")}
                <ArrowRight className="ml-2 size-4" />
              </Link>
              <Link
                to="/policies"
                className="inline-flex h-11 items-center justify-center border border-white/30 bg-obsidian/50 px-5 text-sm font-semibold text-platinum backdrop-blur-sm transition-colors hover:border-paper hover:bg-panel"
              >
                {t("Published terms")}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Anchored Search Bar */}
      <div className="relative z-10 mx-auto -mt-10 max-w-6xl px-4 sm:px-6">
        <form
          className="rise-delay grid gap-3 border border-line bg-paper p-4 shadow-xl shadow-obsidian/5 md:grid-cols-12 md:items-end md:p-5"
          onSubmit={(e) => {
            e.preventDefault();
            void navigate({
              to: "/fleet",
              search: {
                location,
                pickup: istLocalToIso(pickup),
                returnAt: istLocalToIso(returnAt),
                category: "",
                transmission: "",
                fuel: "",
                seats: "",
                kmPlan: "fixed",
                fuelPlan: "exclusive",
                fulfillment: selectedLoc?.is_hub ? "self" : "doorstep",
              },
            });
          }}
        >
          <label className="block text-sm md:col-span-4">
            <span className="mb-1.5 block text-xs font-semibold tracking-[0.06em] text-mist uppercase">{t("City")}</span>
            <select
              className="h-11 w-full border border-line bg-platinum px-3 text-sm font-medium text-ink outline-none focus:border-obsidian"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            >
              {data.locations.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.city} — {l.is_hub ? t("Free pickup") : `${inr(l.distance_km * data.policy.delivery_rate_per_km_paise)} each way`}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm md:col-span-3">
            <span className="mb-1.5 block text-xs font-semibold tracking-[0.06em] text-mist uppercase">{t("Pickup")}</span>
            <input
              className="h-11 w-full border border-line bg-platinum px-3 text-sm font-medium text-ink outline-none focus:border-obsidian"
              type="datetime-local"
              value={pickup}
              onChange={(e) => setPickup(e.target.value)}
              required
            />
          </label>
          <label className="block text-sm md:col-span-3">
            <span className="mb-1.5 block text-xs font-semibold tracking-[0.06em] text-mist uppercase">{t("Return")}</span>
            <input
              className="h-11 w-full border border-line bg-platinum px-3 text-sm font-medium text-ink outline-none focus:border-obsidian"
              type="datetime-local"
              value={returnAt}
              onChange={(e) => setReturnAt(e.target.value)}
              required
            />
          </label>
          <button className={`${primaryBtn} w-full md:col-span-2`} type="submit">
            {t("Search cars")}
          </button>
        </form>
      </div>

      {/* Published Commercial Strip */}
      <section className="mx-auto max-w-6xl px-4 pt-12 pb-6 sm:px-6">
        <div className="grid grid-cols-2 gap-px border border-line bg-line md:grid-cols-4">
          <div className="bg-paper p-5">
            <ShieldCheck className="size-4 text-mist" strokeWidth={1.75} />
            <p className="mt-3 text-2xl font-extrabold tracking-tight text-ink tabular-nums">
              {inr(data.policy.default_deposit_paise)}
            </p>
            <p className="mt-0.5 text-xs font-medium text-mist">{t("Refundable security deposit")}</p>
          </div>
          <div className="bg-paper p-5">
            <Clock className="size-4 text-mist" strokeWidth={1.75} />
            <p className="mt-3 text-2xl font-extrabold tracking-tight text-ink tabular-nums">
              300 km
            </p>
            <p className="mt-0.5 text-xs font-medium text-mist">Included per 24 hours</p>
          </div>
          <div className="bg-paper p-5">
            <Fuel className="size-4 text-mist" strokeWidth={1.75} />
            <p className="mt-3 text-2xl font-extrabold tracking-tight text-ink tabular-nums">
              +{inr(data.policy.fuel_service_fee_paise)}
            </p>
            <p className="mt-0.5 text-xs font-medium text-mist">Refill service fee if short</p>
          </div>
          <div className="bg-paper p-5">
            <Gauge className="size-4 text-mist" strokeWidth={1.75} />
            <p className="mt-3 text-2xl font-extrabold tracking-tight text-ink tabular-nums">
              {data.policy.speed_limit_kmh} km/h
            </p>
            <p className="mt-0.5 text-xs font-medium text-mist">Published highway limit</p>
          </div>
        </div>
      </section>

      {/* Fleet Preview or Showroom Empty State */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold tracking-[0.18em] text-mist uppercase">{t("Fleet")}</p>
            <h2 className="mt-1.5 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
              {data.models.length > 0 ? t("Ready for handover") : t("Fleet publishing in progress")}
            </h2>
          </div>
          <Link to="/fleet" search={{ location, pickup: istLocalToIso(pickup), returnAt: istLocalToIso(returnAt), category: "", transmission: "", fuel: "", seats: "", kmPlan: "fixed", fuelPlan: "exclusive", fulfillment: selectedLoc?.is_hub ? "self" : "doorstep" }} className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink underline decoration-line underline-offset-4 hover:decoration-ink">
            {t("View all")}
            <ArrowRight className="size-3.5" />
          </Link>
        </div>

        {data.models.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2">
            {data.models.slice(0, 4).map((car) => (
              <Link
                key={car.slug}
                to="/cars/$slug"
                params={{ slug: car.slug }}
                search={{
                  location,
                  pickup: istLocalToIso(pickup),
                  returnAt: istLocalToIso(returnAt),
                  kmPlan: "fixed",
                  fuelPlan: "exclusive",
                  fulfillment: selectedLoc?.is_hub ? "self" : "doorstep",
                  coupon: "",
                }}
                className="card-lift group block border border-line bg-paper"
              >
                <div className="overflow-hidden bg-obsidian">
                  <CarImage
                    src={car.hero}
                    alt={car.name}
                    className="aspect-[3/2] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="p-5">
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="text-xl font-bold tracking-tight text-ink">{car.name}</h3>
                    <p className="text-sm font-bold text-ink tabular-nums">
                      {t("From")} {inr(car.dailyPaise)} <span className="font-normal text-mist">/ {t("day")}</span>
                    </p>
                  </div>
                  <p className="mt-1.5 text-xs font-medium tracking-[0.06em] text-mist uppercase">
                    {car.category} · {car.transmission} · {car.fuel} · {car.seats} seats
                  </p>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            <div className="overflow-hidden border border-line bg-obsidian text-platinum">
              <img
                src="/images/hub-bay.jpg"
                alt="RS Puram handover bay"
                referrerPolicy="no-referrer"
                className="aspect-[3/2] w-full object-cover opacity-85"
              />
              <div className="p-6">
                <p className="text-xs font-bold tracking-[0.18em] text-silver uppercase">Direct Handover Hub</p>
                <h3 className="mt-2 text-2xl font-bold tracking-tight text-paper">
                  Live vehicles are published directly by the desk
                </h3>
                <p className="mt-2 text-sm text-silver">
                  All placeholder listings have been removed. Once models and verified registrations are added from Operations, live pricing and instant availability appear here automatically.
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <Link to="/ops" search={{ section: "fleet", id: "" }} className={lightBtn}>
                    Open Operations
                  </Link>
                  <Link to="/policies" className="inline-flex h-11 items-center justify-center border border-white/25 px-4 text-sm font-semibold text-platinum hover:border-paper">
                    Read tariff terms
                  </Link>
                </div>
              </div>
            </div>
            <div className="overflow-hidden border border-line bg-paper">
              <img
                src="/images/highway-drive.jpg"
                alt="Highway self-drive journey"
                referrerPolicy="no-referrer"
                className="aspect-[3/2] w-full object-cover"
              />
              <div className="p-6">
                <p className="text-xs font-bold tracking-[0.18em] text-mist uppercase">Digital Handover Sheet</p>
                <h3 className="mt-2 text-2xl font-bold tracking-tight text-ink">
                  Every trip logged with photos, marks & signatures
                </h3>
                <p className="mt-2 text-sm text-mist">
                  15-point checklist, hub and customer odometer readings, fuel level, FASTag balance, damage diagram, and server-verified GST billing included on every rental.
                </p>
                <Link to="/policies" className={`${ghostBtn} mt-5`}>
                  Review commercial terms
                </Link>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 4-Step Rental Flow */}
      <section className="border-y border-white/10 bg-obsidian text-platinum">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <p className="text-xs font-bold tracking-[0.2em] text-silver uppercase">How it works</p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-paper sm:text-4xl">
            Four steps to the road
          </h2>
          <div className="mt-10 grid gap-px bg-white/10 md:grid-cols-4">
            {[
              ["01", "Pick city and dates", "Choose pickup or delivery, then set your dates and times."],
              ["02", "Check the full fare", "Hire fare, delivery both ways, 18% GST and deposit are calculated upfront."],
              ["03", "Upload ID and pay", "Upload your driving licence and ID, then share your payment reference for desk confirmation."],
              ["04", "Handover and return", "Sign the handover sheet when taking the car, and collect the deposit refund after inspection."],
            ].map(([n, heading, line]) => (
              <div key={n} className="bg-panel p-6">
                <p className="text-xs font-extrabold tracking-[0.2em] text-champagne tabular-nums">{n}</p>
                <h3 className="mt-4 text-lg font-bold tracking-tight text-paper">{t(heading)}</h3>
                <p className="mt-2 text-sm text-silver/85">{t(line)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Locations */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold tracking-[0.18em] text-mist uppercase">Locations</p>
            <h2 className="mt-1.5 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
              {t("Pickup and delivery")}
            </h2>
          </div>
          <p className="text-xs font-medium text-mist">
            Outstation rate: <span className="font-bold text-ink tabular-nums">{inr(data.policy.delivery_rate_per_km_paise)}/km</span> each way
          </p>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {data.locations.map((l) => (
            <article key={l.id} className="flex flex-col justify-between border border-line bg-paper p-6">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-2xl font-extrabold tracking-tight text-ink">{l.city}</h3>
                  <MapPin className="mt-1 size-4 shrink-0 text-mist" strokeWidth={1.75} />
                </div>
                <p className="mt-1 text-sm font-semibold text-ink">{l.name}</p>
                <p className="mt-2 text-sm text-mist">{l.is_hub ? l.address : t("Outstation delivery")}</p>
                <p className="mt-3 text-sm font-semibold text-ink tabular-nums">
                  {l.is_hub
                    ? t("Free pickup")
                    : `${l.distance_km} km · ${l.transit_hours} h · ${inr(l.distance_km * data.policy.delivery_rate_per_km_paise)} each way`}
                </p>
                <p className="mt-1 text-xs text-mist tabular-nums">{l.operating_open}–{l.operating_close} IST</p>
              </div>
              <a
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
                href={`https://www.openstreetmap.org/?mlat=${l.lat}&mlon=${l.lng}#map=15/${l.lat}/${l.lng}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                {t("Open the map")}
                <ArrowRight className="size-3.5" />
              </a>
            </article>
          ))}
        </div>
      </section>
    </Shell>
  );
}
