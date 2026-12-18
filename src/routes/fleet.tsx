import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { searchFleet } from "@/lib/jpr/api";
import { inr, isoToIstLocal, istLocalToIso } from "@/lib/jpr/format";
import { useI18n } from "@/lib/jpr/i18n";
import { Shell, primaryBtn } from "@/components/jpr/shell";

type FleetSearch = {
  location: string;
  pickup: string;
  returnAt: string;
  category: string;
  transmission: string;
  fuel: string;
  seats: string;
  kmPlan: "fixed" | "unlimited";
  fuelPlan: "inclusive" | "exclusive";
  fulfillment: "doorstep" | "self";
};

function readSearch(search: Record<string, unknown>): FleetSearch {
  return {
    location: typeof search.location === "string" ? search.location : "",
    pickup: typeof search.pickup === "string" ? search.pickup : "",
    returnAt: typeof search.returnAt === "string" ? search.returnAt : "",
    category: typeof search.category === "string" ? search.category : "",
    transmission: typeof search.transmission === "string" ? search.transmission : "",
    fuel: typeof search.fuel === "string" ? search.fuel : "",
    seats: typeof search.seats === "string" ? search.seats : "",
    kmPlan: search.kmPlan === "unlimited" ? "unlimited" : "fixed",
    fuelPlan: search.fuelPlan === "inclusive" ? "inclusive" : "exclusive",
    fulfillment: search.fulfillment === "doorstep" ? "doorstep" : "self",
  };
}

export const Route = createFileRoute("/fleet")({
  validateSearch: readSearch,
  loaderDeps: ({ search }) => search,
  loader: ({ deps }) => searchFleet({ data: deps }),
  head: () => ({
    meta: [
      { title: "Fleet — JPR Cars" },
      { name: "description", content: "Hatchbacks, sedans, SUVs, MUVs and premium self-drive cars. Filter by transmission, fuel and seats." },
    ],
  }),
  component: FleetPage,
});

function FleetPage() {
  const data = Route.useLoaderData();
  const search = Route.useSearch();
  const navigate = useNavigate();
  const { t } = useI18n();
  const selectedLoc = data.locations.find((l) => l.id === search.location) ?? data.locations[0];
  const set = (patch: Partial<FleetSearch>) => {
    void navigate({ to: "/fleet", search: { ...search, ...patch } });
  };
  return (
    <Shell>
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 lg:grid-cols-12">
        <form className="space-y-3 lg:col-span-3" onSubmit={(e) => e.preventDefault()}>
          <label className="block text-sm">
            <span className="mb-1 block text-mist">{t("Collection / delivery city")}</span>
            <select
              className="h-11 w-full border border-line bg-paper px-3"
              value={search.location}
              onChange={(e) => {
                const next = data.locations.find((l) => l.id === e.target.value);
                set({ location: e.target.value, fulfillment: next?.is_hub ? "self" : "doorstep" });
              }}
            >
              <option value="">{t("Any")}</option>
              {data.locations.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.city} — {l.is_hub ? t("Free collection in Coimbatore") : `${l.distance_km} km (${l.transit_hours}h)`}
                </option>
              ))}
            </select>
          </label>
          {selectedLoc && !selectedLoc.is_hub ? (
            <p className="border border-line bg-platinum p-2.5 text-xs text-mist">
              {selectedLoc.city}: {selectedLoc.distance_km} km ({selectedLoc.transit_hours} h {t("Road-time block")} each way) ·{" "}
              {inr(selectedLoc.distance_km * data.policy.delivery_rate_per_km_paise)} each way (out + back)
            </p>
          ) : null}
          <label className="block text-sm">
            <span className="mb-1 block text-mist">{t("Pickup")}</span>
            <input className="h-11 w-full border border-line bg-paper px-3" type="datetime-local" value={isoToIstLocal(data.window.pickup)} onChange={(e) => set({ pickup: istLocalToIso(e.target.value) })} />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-mist">{t("Return")}</span>
            <input className="h-11 w-full border border-line bg-paper px-3" type="datetime-local" value={isoToIstLocal(data.window.returnAt)} onChange={(e) => set({ returnAt: istLocalToIso(e.target.value) })} />
          </label>
          <Select label={t("Category")} value={search.category} onChange={(v) => set({ category: v })} options={["", "hatchback", "sedan", "suv", "muv", "premium"]} t={t} />
          <Select label={t("Transmission")} value={search.transmission} onChange={(v) => set({ transmission: v })} options={["", "manual", "automatic"]} t={t} />
          <Select label={t("Fuel")} value={search.fuel} onChange={(v) => set({ fuel: v })} options={["", "petrol", "diesel"]} t={t} />
          <Select label={t("Seats")} value={search.seats} onChange={(v) => set({ seats: v })} options={["", "5", "7"]} t={t} />
        </form>
        <div className="space-y-8 lg:col-span-9">
          <h1 className="font-serif text-4xl">{t("Fleet")}</h1>
          {data.models.length === 0 ? <p className="text-mist">Nothing matches those filters.</p> : null}
          {data.models.map((car) => (
            <article key={car.slug} className="grid gap-4 border-t border-line pt-6 md:grid-cols-5">
              <img src={car.hero} alt="" className="aspect-3/2 w-full object-cover md:col-span-2" />
              <div className="md:col-span-3">
                <div className="flex items-baseline justify-between gap-3">
                  <h2 className="font-serif text-3xl">{car.name}</h2>
                  <p className="tabular-nums text-sm">{t("From")} {inr(car.dailyPaise)}</p>
                </div>
                <p className="mt-1 text-sm capitalize text-mist">{t(titleCase(car.category))} · {t(titleCase(car.transmission))} · {t(titleCase(car.fuel))} · {car.seats} {t("Seats")}</p>
                <p className="mt-2 text-xs text-mist">{car.includedKmPerDay} km/24h · {t("Extra kilometre")} {inr(car.extraKmPaise)} · {t("Deposit")} {inr(car.depositPaise)}</p>
                <p className="mt-3 max-w-lg text-sm">{car.blurb}</p>
                <p className="mt-3 text-sm">{car.available > 0 ? `${car.available} ${t("Available")}` : t("None free")}</p>
                <Link
                  className={`${primaryBtn} mt-4`}
                  to="/cars/$slug"
                  params={{ slug: car.slug }}
                  search={{
                    ...search,
                    location: search.location || data.locations[0]?.id || "",
                    fulfillment: (selectedLoc?.is_hub ?? true) ? "self" : "doorstep",
                    coupon: "",
                  }}
                >
                  {t("Reserve")}
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </Shell>
  );
}

function titleCase(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function Select({ label, value, onChange, options, t }: { label: string; value: string; onChange: (v: string) => void; options: string[]; t: (s: string) => string }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block text-mist">{label}</span>
      <select className="h-11 w-full border border-line bg-paper px-3" value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => <option key={o || "any"} value={o}>{o === "" ? t("Any") : o === "5" || o === "7" ? o : t(titleCase(o))}</option>)}
      </select>
    </label>
  );
}
