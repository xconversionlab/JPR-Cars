import { createFileRoute } from "@tanstack/react-router";
import { getPolicies } from "@/lib/jpr/api";
import { inr } from "@/lib/jpr/format";
import { useI18n } from "@/lib/jpr/i18n";
import { Shell } from "@/components/jpr/shell";

export const Route = createFileRoute("/policies")({
  loader: () => getPolicies(),
  head: () => ({
    meta: [
      { title: "Rental terms — JPR Cars" },
      { name: "description", content: "Cancellation, deposits, late return, tax and seasonal pricing published by the JPR Cars desk." },
    ],
  }),
  component: PoliciesPage,
});

function PoliciesPage() {
  const { policy, seasons } = Route.useLoaderData();
  const { t } = useI18n();
  return (
    <Shell>
      <article className="mx-auto max-w-3xl px-4 py-12">
        <p className="text-xs tracking-widest text-champagne">{policy.legal_name}</p>
        <h1 className="mt-2 font-serif text-5xl">{t("Published terms")}</h1>
        <p className="mt-4 text-sm text-mist">{t("Every fee below is read from the operations desk. The website does not keep a private copy.")}</p>
        <div className="mt-8 space-y-6 text-sm">
          <section>
            <h2 className="font-serif text-2xl">{t("Refundable security deposit")}</h2>
            <p className="mt-2 text-mist">{t("Shown on each car. It is not a fare. It is held, then released after inspection.")}</p>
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
