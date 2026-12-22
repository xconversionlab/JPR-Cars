import { m as require_jsx_runtime, u as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as inr } from "./format-BXVlgKx2.mjs";
import { St as useI18n, i as Route$8 } from "./router-CjqK-1ym.mjs";
import { r as Shell } from "./shell-DdE17GqY.mjs";
// node_modules/.nitro/vite/services/ssr/assets/policies-Bvncp-z0.js
var import_jsx_runtime = require_jsx_runtime();
function PoliciesPage() {
	const { policy, seasons, locations } = Route$8.useLoaderData();
	const { t } = useI18n();
	const sections = [
		{
			title: t("Pickup and delivery"),
			body: `Hub pickup and return (${policy.hub_address || "Coimbatore"}) are free. Outstation deliveries are billed at ${inr(policy.delivery_rate_per_km_paise)}/km each way and require approval of charges and lead time before payment.`,
			list: locations.map((l) => `${l.city}: ${l.is_hub ? t("Free pickup & return") : `${l.distance_km} km · ${l.transit_hours} h each way · ${inr(l.distance_km * policy.delivery_rate_per_km_paise)} each way`}`)
		},
		{
			title: t("Refundable security deposit"),
			body: `${inr(policy.default_deposit_paise)} standard deposit, refunded after the final inspection less any additional dues. GST is not charged on the deposit.`
		},
		{
			title: t("Distance and road time"),
			body: "300 km included per 24 hours; extra kilometre charges apply per model tariff (standard ₹8/km). Extensions follow the same tariff and extend the vehicle block."
		},
		{
			title: t("Fuel return"),
			body: `Fuel must be returned at the handover level. If returned short, the refill cost plus ${inr(policy.fuel_service_fee_paise)} service fee applies.`
		},
		{
			title: t("Speed limit"),
			body: `Maximum speed ${policy.speed_limit_kmh} km/h. Each occurrence from ${policy.speed_limit_kmh + 1} to ${policy.speed_tier1_max_kmh} km/h is ${inr(policy.speed_tier1_fee_paise)}. Each occurrence above ${policy.speed_tier1_max_kmh} km/h is ${inr(policy.speed_tier2_fee_paise)}.`
		},
		{
			title: t("Cabin and cleaning"),
			body: t("No smoking, no alcohol, no pets inside the vehicle. Cleaning charges apply if the car is returned dirty.")
		},
		{
			title: t("Damage and downtime"),
			body: "New damage is charged to the customer, including downtime at the vehicle's daily tariff. Accident-scene photographs are required when safe to take."
		},
		{
			title: t("Traffic challans"),
			body: t("All traffic challans during the hire period belong to the customer, including challans notified after return.")
		},
		{
			title: t("Cancellation"),
			body: `${policy.free_cancel_hours} hours free cancellation before pickup. Inside that window, ${policy.cancel_fee_pct}% of rental fare applies. After pickup starts, ${policy.cancel_fee_pct_after_start}% applies.`
		},
		{
			title: t("Late return"),
			body: `${inr(policy.late_per_hour_paise)} per begun hour past the agreed return time.`
		},
		{
			title: t("Goods and services tax"),
			body: `${policy.gst_pct}% GST applied to the taxable fare only, never to the refundable security deposit.`
		},
		{
			title: t("Booking confirmation"),
			body: `Reservations require mobile OTP verification and acceptance of these terms (${policy.terms_version || "v1"}). Payment hold window is ${policy.payment_hold_hours} hours; confirmed bookings are finalised only after server-side payment verification.`
		}
	];
	return /* @__PURE__ */ import_jsx_runtime.jsxs(Shell, { children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
		className: "bg-obsidian text-platinum",
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "mx-auto max-w-4xl px-4 py-12 sm:px-6",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
					className: "text-xs font-bold tracking-[0.2em] text-silver uppercase",
					children: [
						policy.legal_name,
						" · ",
						policy.terms_version || "v1"
					]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
					className: "mt-2 text-4xl font-extrabold tracking-tight text-paper sm:text-5xl",
					children: t("Rental terms")
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "mt-3 max-w-xl text-sm text-silver",
					children: "Every tariff rule below is loaded directly from the live operations configuration."
				})
			]
		})
	}), /* @__PURE__ */ import_jsx_runtime.jsxs("article", {
		className: "mx-auto max-w-4xl px-4 py-12 sm:px-6",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "grid gap-px border border-line bg-line md:grid-cols-2",
				children: sections.map((sec) => /* @__PURE__ */ import_jsx_runtime.jsxs("section", {
					className: "bg-paper p-6 text-sm",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
							className: "text-lg font-extrabold tracking-tight text-ink",
							children: sec.title
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "mt-2 text-mist",
							children: sec.body
						}),
						sec.list ? /* @__PURE__ */ import_jsx_runtime.jsx("ul", {
							className: "mt-3 space-y-1 border-t border-line pt-3 text-xs font-semibold text-ink tabular-nums",
							children: sec.list.map((item) => /* @__PURE__ */ import_jsx_runtime.jsx("li", { children: item }, item))
						}) : null
					]
				}, sec.title))
			}),
			seasons.length > 0 ? /* @__PURE__ */ import_jsx_runtime.jsxs("section", {
				className: "mt-6 border border-line bg-paper p-6 text-sm",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
					className: "text-lg font-extrabold tracking-tight text-ink",
					children: t("Seasons")
				}), /* @__PURE__ */ import_jsx_runtime.jsx("ul", {
					className: "mt-2 space-y-1 text-mist tabular-nums",
					children: seasons.map((s) => /* @__PURE__ */ import_jsx_runtime.jsxs("li", { children: [
						s.name,
						": ",
						s.starts_on,
						" – ",
						s.ends_on,
						", ",
						s.surcharge_pct,
						"%"
					] }, s.name))
				})]
			}) : null,
			/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
				className: "mt-6 border border-line bg-paper p-6 text-sm",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "text-lg font-extrabold tracking-tight text-ink",
						children: t("Roadside and the desk")
					}),
					policy.hub_address ? /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "mt-2 text-mist",
						children: policy.hub_address
					}) : null,
					policy.support_phone ? /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "mt-2 font-semibold tabular-nums",
						children: policy.support_phone
					}) : null,
					policy.support_email ? /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "font-semibold",
						children: policy.support_email
					}) : null,
					/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "mt-3",
						children: /* @__PURE__ */ import_jsx_runtime.jsx(Link, {
							to: "/support",
							className: "font-semibold text-ink underline decoration-line underline-offset-4 hover:decoration-ink",
							children: t("Reach the desk or request roadside assistance")
						})
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "mt-1 text-xs text-mist",
						children: policy.operator
					})
				]
			})
		]
	})] });
}
export { PoliciesPage as component };
