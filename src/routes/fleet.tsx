import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { searchFleet } from "@/lib/jpr/api";
import { inr, isoToIstLocal, istLocalToIso } from "@/lib/jpr/format";
import { useI18n } from "@/lib/jpr/i18n";
import { CarImage, Shell, ghostBtn, primaryBtn } from "@/components/jpr/shell";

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
      { name: "description", content: "Self-drive hatchbacks, sedans, SUVs and 7-seater MUVs from JPR Cars." },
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
      <div className="bg-obsidian text-platinum">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <p className="text-xs font-bold tracking-[0.2em] text-silver uppercase">Self-Drive Catalogue</p>
          <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-paper sm:text-5xl">{t("Fleet")}</h1>
          <p className="mt-2 max-w-xl text-sm text-silver">
            Live availability calculated on the server including outstation transit time blocks.
          </p>
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <form className="space-y-4 border border-line bg-paper p-5" onSubmit={(e) => e.preventDefault()}>
            <h2 className="text-xs font-bold tracking-[0.14em] text-ink uppercase">Filters</h2>
            <label className="block text-sm">
              <span className="mb-1.5 block text-xs font-semibold tracking-[0.04em] text-mist uppercase">{t("City")}</span>
              <select
                className="h-11 w-full border border-line bg-platinum px-3 text-sm font-medium outline-none focus:border-obsidian"
                value={search.location}
                onChange={(e) => {
                  const next = data.locations.find((l) => l.id === e.target.value);
                  set({ location: e.target.value, fulfillment: next?.is_hub ? "self" : "doorstep" });
                }}
              >
                <option value="">{t("Any")}</option>
                {data.locations.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.city} — {l.is_hub ? t("Free pickup") : `${inr(l.distance_km * data.policy.delivery_rate_per_km_paise)} each way`}
                  </option>
                ))}
              </select>
            </label>
            {selectedLoc && !selectedLoc.is_hub ? (
              <p className="border border-line bg-platinum p-3 text-xs text-mist tabular-nums">
                {selectedLoc.city}: {selectedLoc.distance_km} km ({selectedLoc.transit_hours} h {t("Road-time block")} each way) ·{" "}
                {inr(selectedLoc.distance_km * data.policy.delivery_rate_per_km_paise)} each way
              </p>
            ) : null}
            <label className="block text-sm">
              <span className="mb-1.5 block text-xs font-semibold tracking-[0.04em] text-mist uppercase">{t("Pickup")}</span>
              <input
                className="h-11 w-full border border-line bg-platinum px-3 text-sm outline-none focus:border-obsidian"
                type="datetime-local"
                value={isoToIstLocal(data.window.pickup)}
                onChange={(e) => set({ pickup: istLocalToIso(e.target.value) })}
              />
            </label>
            <label className="block text-sm">
              <span className="mb-1.5 block text-xs font-semibold tracking-[0.04em] text-mist uppercase">{t("Return")}</span>
              <input
                className="h-11 w-full border border-line bg-platinum px-3 text-sm outline-none focus:border-obsidian"
                type="datetime-local"
                value={isoToIstLocal(data.window.returnAt)}
                onChange={(e) => set({ returnAt: istLocalToIso(e.target.value) })}
              />
            </label>
            <FilterSelect label={t("Category")} value={search.category} onChange={(v) => set({ category: v })} options={["", "hatchback", "sedan", "suv", "muv", "premium"]} t={t} />
            <FilterSelect label={t("Transmission")} value={search.transmission} onChange={(v) => set({ transmission: v })} options={["", "manual", "automatic"]} t={t} />
            <FilterSelect label={t("Fuel")} value={search.fuel} onChange={(v) => set({ fuel: v })} options={["", "petrol", "diesel", "electric"]} t={t} />
            <FilterSelect label={t("Seats")} value={search.seats} onChange={(v) => set({ seats: v })} options={["", "5", "7"]} t={t} />
            <button
              type="button"
              className={`${ghostBtn} w-full text-xs`}
              onClick={() => set({ category: "", transmission: "", fuel: "", seats: "" })}
            >
              Reset filters
            </button>
          </form>
        </aside>

        <div className="space-y-5 lg:col-span-9">
          {data.models.length === 0 ? (
            <div className="border border-line bg-paper p-10 text-center">
              <img
                src="/images/jpr-logo.jpg"
                alt="JPR Cars"
                className="mx-auto h-12 w-auto bg-black p-1"
              />
              <h2 className="mt-5 text-2xl font-extrabold tracking-tight text-ink">No vehicles published yet</h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-mist">
                Sample listings have been cleared so only real, inspected vehicles appear here. Operators can add models, pricing, photos, and registrations in Operations.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link to="/ops" search={{ section: "fleet", id: "" }} className={primaryBtn}>
                  Manage Fleet
                </Link>
                <Link to="/policies" className={ghostBtn}>
                  View Rental Terms
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2">
              {data.models.map((car) => (
                <article key={car.slug} className="card-lift flex flex-col justify-between border border-line bg-paper">
                  <div>
                    <div className="overflow-hidden bg-obsidian">
                      <CarImage src={car.hero} alt={car.name} className="aspect-[3/2] w-full object-cover" />
                    </div>
                    <div className="p-5">
                      <div className="flex items-baseline justify-between gap-3">
                        <h2 className="text-xl font-extrabold tracking-tight text-ink">{car.name}</h2>
                        <p className="text-sm font-bold text-ink tabular-nums">
                          {t("From")} {inr(car.dailyPaise)}
                        </p>
                      </div>
                      <p className="mt-1 text-xs font-semibold tracking-[0.06em] text-mist uppercase">
                        {t(titleCase(car.category))} · {t(titleCase(car.transmission))} · {t(titleCase(car.fuel))} · {car.seats} {t("Seats")}
                      </p>
                      <p className="mt-3 text-xs text-mist tabular-nums">
                        {car.includedKmPerDay} km/24h · {t("Extra kilometre")} {inr(car.extraKmPaise)} · {t("Deposit")} {inr(car.depositPaise)}
                      </p>
                      {car.blurb ? <p className="mt-3 text-sm text-ink/80">{car.blurb}</p> : null}
                    </div>
                  </div>
                  <div className="flex items-center justify-between border-t border-line px-5 py-4">
                    <span className={`text-xs font-bold uppercase tracking-[0.08em] ${car.available > 0 ? "text-ok" : "text-danger"}`}>
                      {car.available > 0 ? `${car.available} ${t("Available")}` : t("None free")}
                    </span>
                    <Link
                      className={primaryBtn}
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
                      <ArrowRight className="ml-2 size-4" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </Shell>
  );
}

function titleCase(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function FilterSelect({ label, value, onChange, options, t }: { label: string; value: string; onChange: (v: string) => void; options: string[]; t: (s: string) => string }) {
  return (
    <label className="block text-sm">
      <span className="mb-1.5 block text-xs font-semibold tracking-[0.04em] text-mist uppercase">{label}</span>
      <select className="h-11 w-full border border-line bg-platinum px-3 text-sm font-medium outline-none focus:border-obsidian" value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => <option key={o || "any"} value={o}>{o === "" ? t("Any") : o === "5" || o === "7" ? o : t(titleCase(o))}</option>)}
      </select>
    </label>
  );
}
