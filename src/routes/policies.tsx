import { createFileRoute } from "@tanstack/react-router";
import { getHome, getPolicies } from "@/lib/jpr/api";
import { inr } from "@/lib/jpr/format";
import { useI18n } from "@/lib/jpr/i18n";
import { Shell } from "@/components/jpr/shell";

export const Route = createFileRoute("/policies")({
  loader: async () => {
    const [policies, home] = await Promise.all([getPolicies(), getHome()]);
    return { ...policies, locations: home.locations };
  },
  head: () => ({
    meta: [
      { title: "Rental terms — JPR Cars" },
      { name: "description", content: "Coimbatore hub, outstation deliveries, deposits, distance allowance, speed limits, fuel, damage, challans and tax published by the JPR Cars desk." },
    ],
  }),
  component: PoliciesPage,
});

function PoliciesPage() {
  const { policy, seasons, locations } = Route.useLoaderData();
  const { t } = useI18n();
  return (
    <Shell>
      <article className="mx-auto max-w-3xl px-4 py-12">
        <p className="text-xs tracking-widest text-champagne">{policy.legal_name}</p>
        <h1 className="mt-2 font-serif text-5xl">{t("Published terms")}</h1>
        <p className="mt-4 text-sm text-mist">{t("Every fee below is read from the operations desk. The website does not keep a private copy.")}</p>
        <div className="mt-8 space-y-6 text-sm">
          <section>
            <h2 className="font-serif text-2xl">{t("Coimbatore hub and deliveries")}</h2>
            <p className="mt-2">
              The only hub is Coimbatore (48 DB Road, RS Puram). Collection in Coimbatore is free. Outstation deliveries are driven from Coimbatore and billed at {inr(policy.delivery_rate_per_km_paise)}/km of the one-way distance for the journey out and again for the journey back. The car is blocked for that road time as well as the hire.
            </p>
            <ul className="mt-2 space-y-1 text-mist">
              {locations.map((l) => (
                <li key={l.id}>
                  {l.city} ({l.name}): {l.is_hub ? "Hub — ₹0 collection" : `${l.distance_km} km · ${l.transit_hours} hours each way · ${inr(l.distance_km * policy.delivery_rate_per_km_paise)} out + ${inr(l.distance_km * policy.delivery_rate_per_km_paise)} back`}
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h2 className="font-serif text-2xl">{t("Refundable security deposit")}</h2>
            <p className="mt-2">{inr(policy.default_deposit_paise)} standard deposit, refunded after the final bill less anything still due.</p>
          </section>
          <section>
            <h2 className="font-serif text-2xl">{t("Distance and road time")}</h2>
            <p className="mt-2">300 km included per 24 hours; extra kilometre charges apply per model tariff (standard ₹8/km). Extensions use the same tariff and extend the road-time block.</p>
          </section>
          <section>
            <h2 className="font-serif text-2xl">{t("Fuel return")}</h2>
            <p className="mt-2">Fuel must be returned at the handover level. If not, the customer pays the refill cost plus {inr(policy.fuel_service_fee_paise)}.</p>
          </section>
          <section>
            <h2 className="font-serif text-2xl">{t("Speed limit")}</h2>
            <p className="mt-2">
              Maximum speed {policy.speed_limit_kmh} km/h. Each occurrence from {policy.speed_limit_kmh + 1} to {policy.speed_tier1_max_kmh} km/h is {inr(policy.speed_tier1_fee_paise)}. Each occurrence above {policy.speed_tier1_max_kmh} km/h is {inr(policy.speed_tier2_fee_paise)}.
            </p>
          </section>
          <section>
            <h2 className="font-serif text-2xl">{t("Cabin and cleaning")}</h2>
            <p className="mt-2">No smoking, no alcohol, no pets inside the vehicle. Cleaning ({inr(policy.cleaning_fee_paise)} standard) is charged if the car is returned dirty.</p>
          </section>
          <section>
            <h2 className="font-serif text-2xl">{t("Damage and downtime")}</h2>
            <p className="mt-2">New damage is charged to the customer, including downtime at the vehicle&apos;s daily tariff. Accident-scene photographs are required when it is safe to take them.</p>
          </section>
          <section>
            <h2 className="font-serif text-2xl">{t("Traffic challans")}</h2>
            <p className="mt-2">{t("All traffic challans during the hire period belong to the customer, including challans notified after return.")}</p>
          </section>
          <section>
            <h2 className="font-serif text-2xl">{t("Cancellation")}</h2>
            <p className="mt-2">{policy.free_cancel_hours} hours. {t("Free when the desk is told this many hours before pickup.")}</p>
            <p className="mt-1">{policy.cancel_fee_pct}%. {t("Inside that window, this share of the rental fare is kept.")}</p>
            <p className="mt-1">{policy.cancel_fee_pct_after_start}%. {t("After pickup has passed, this share of the rental fare is kept.")}</p>
          </section>
          <section>
            <h2 className="font-serif text-2xl">{t("Late return")}</h2>
            <p className="mt-2">{inr(policy.late_per_hour_paise)}. {t("Each begun hour past the agreed return.")}</p>
          </section>
          <section>
            <h2 className="font-serif text-2xl">{t("Goods and services tax")}</h2>
            <p className="mt-2">{policy.gst_pct}%. {t("Applied to the taxable fare. Not to the deposit.")}</p>
          </section>
          <section>
            <h2 className="font-serif text-2xl">Holds</h2>
            <p className="mt-2">{policy.reservation_hold_minutes} / {policy.payment_hold_hours}. {t("A hold lasts this many minutes while documents are uploaded, then this many hours while payment is confirmed.")}</p>
          </section>
          <section>
            <h2 className="font-serif text-2xl">Seasons</h2>
            <ul className="mt-2 space-y-1">
              {seasons.map((s) => <li key={s.name}>{s.name}: {s.starts_on} – {s.ends_on}, {s.surcharge_pct}%</li>)}
            </ul>
          </section>
          <section>
            <h2 className="font-serif text-2xl">{t("Roadside and the desk")}</h2>
            <p className="mt-2">{policy.support_phone}</p>
            <p>{policy.support_email}</p>
            <p className="text-mist">{policy.operator}</p>
          </section>
        </div>
      </article>
    </Shell>
  );
}
