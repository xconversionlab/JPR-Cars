import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { getHome } from "@/lib/jpr/api";
import { inr, isoToIstLocal, istLocalToIso } from "@/lib/jpr/format";
import { useI18n } from "@/lib/jpr/i18n";
import { Shell, primaryBtn } from "@/components/jpr/shell";

export const Route = createFileRoute("/")({
  loader: () => getHome(),
  head: () => ({
    meta: [
      { title: "JPR Cars — Self-drive rentals in Tamil Nadu" },
      { name: "description", content: "Reserve a self-drive car from JPR Cars. Hourly, daily, weekly or monthly, with the fare calculated before you commit." },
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
  const selectedLoc = data.locations.find((l) => l.id === location);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "AutoRental",
    name: "JPR Cars",
    description: "Self-drive car rental from Coimbatore with delivery to Chennai and Bengaluru.",
    areaServed: "Coimbatore, Chennai, Bengaluru",
    brand: data.brand.legalName,
  };
  return (
    <Shell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="relative bg-obsidian text-platinum">
        <img src="/fleet/hero.jpg" alt="" className="h-[68vh] min-h-96 w-full object-cover" />
        <div className="absolute inset-0 bg-obsidian/45" />
        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-6xl px-4 pb-16">
          <p className="rise text-xs tracking-widest text-silver">JPR CARS · COIMBATORE HUB</p>
          <h1 className="rise mt-3 max-w-xl font-serif text-5xl leading-none text-platinum md:text-7xl">
            {t("The city, without a chauffeur.")}
          </h1>
          <p className="mt-4 max-w-md text-sm text-silver">
            {t("Self-drive cars from our single Coimbatore hub (48 DB Road, RS Puram), delivered to Chennai and Bengaluru.")}
          </p>
        </div>
      </section>
      <form
        className="relative z-10 mx-auto -mt-8 grid max-w-6xl gap-3 bg-platinum px-4 py-4 md:grid-cols-4 md:px-6"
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
        <label className="text-sm">
          <span className="mb-1 block text-mist">{t("Collection / delivery city")}</span>
          <select className="h-11 w-full border border-line bg-paper px-3" value={location} onChange={(e) => setLocation(e.target.value)}>
            {data.locations.map((l) => (
              <option key={l.id} value={l.id}>
                {l.city} — {l.is_hub ? t("Free collection in Coimbatore") : `${l.distance_km} km · ${inr(l.distance_km * data.policy.delivery_rate_per_km_paise)} each way`}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-mist">{t("Pickup")}</span>
          <input className="h-11 w-full border border-line bg-paper px-3" type="datetime-local" value={pickup} onChange={(e) => setPickup(e.target.value)} required />
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-mist">{t("Return")}</span>
          <input className="h-11 w-full border border-line bg-paper px-3" type="datetime-local" value={returnAt} onChange={(e) => setReturnAt(e.target.value)} required />
        </label>
        <button className={`${primaryBtn} self-end`} type="submit">{t("Search cars")}</button>
      </form>
      <section className="mx-auto max-w-6xl px-4 py-14">
        <div className="grid gap-10 md:grid-cols-2">
          {data.models.slice(0, 4).map((car) => (
            <Link key={car.slug} to="/cars/$slug" params={{ slug: car.slug }} search={{ location, pickup: istLocalToIso(pickup), returnAt: istLocalToIso(returnAt), kmPlan: "fixed", fuelPlan: "exclusive", fulfillment: selectedLoc?.is_hub ? "self" : "doorstep", coupon: "" }} className="group">
              <img src={car.hero} alt="" className="aspect-3/2 w-full object-cover" />
              <div className="mt-3 flex items-baseline justify-between gap-3">
                <h2 className="font-serif text-3xl">{car.name}</h2>
                <p className="text-sm tabular-nums text-mist">{t("From")} {inr(car.dailyPaise)} / {t("day")}</p>
              </div>
              <p className="mt-1 text-sm capitalize text-mist">{car.category} · {car.transmission} · {car.fuel} · {car.seats}</p>
            </Link>
          ))}
        </div>
      </section>
      <section className="border-t border-line">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-14 md:grid-cols-4">
          {[
            ["01", "Choose a desk and a window."],
            ["02", "We price it on the server and hold one physical car."],
            ["03", "Licence, identity, then a payment the desk confirms."],
            ["04", "Handover, the road, return, inspection, deposit."],
          ].map(([n, line]) => (
            <div key={n}>
              <p className="text-xs tracking-widest text-champagne">{n}</p>
              <h2 className="mt-3 font-serif text-2xl">{t("How a rental moves")}</h2>
              <p className="mt-2 text-sm text-mist">{t(line)}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-4 pb-16">
        <h2 className="font-serif text-3xl">{t("Coimbatore hub and deliveries")}</h2>
        <div className="mt-6 grid gap-6 md:grid-cols-3">
          {data.locations.map((l) => (
            <article key={l.id} className="border border-line p-4">
              <h3 className="text-lg">{l.city}</h3>
              <p className="text-sm">{l.name}</p>
              <p className="mt-1 text-sm text-mist">{l.address}</p>
              <p className="mt-2 text-sm text-mist">
                {l.is_hub
                  ? t("Free collection in Coimbatore")
                  : `${l.distance_km} km · ${l.transit_hours} h road time · ${inr(l.distance_km * data.policy.delivery_rate_per_km_paise)} each way (out + back)`}
              </p>
              <p className="mt-1 text-sm text-mist">{l.operating_open}–{l.operating_close} IST</p>
              <a className="mt-3 inline-block text-sm underline" href={`https://www.openstreetmap.org/?mlat=${l.lat}&mlon=${l.lng}#map=15/${l.lat}/${l.lng}`} target="_blank" rel="noreferrer">{t("Open the map")}</a>
            </article>
          ))}
        </div>
      </section>
    </Shell>
  );
}
