import { t as inr } from "./format-jTaSPYi3.mjs";
import { ct as useI18n, i as Route$6 } from "./router-B9lJB_MI.mjs";
import { t as Shell } from "./shell-CFdxeFPF.mjs";
import { m as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
// node_modules/.nitro/vite/services/ssr/assets/policies-CZQohKZf.js
var import_jsx_runtime = require_jsx_runtime();
function PoliciesPage() {
	const { policy, seasons, locations } = Route$6.useLoaderData();
	const { t } = useI18n();
	return /* @__PURE__ */ import_jsx_runtime.jsx(Shell, { children: /* @__PURE__ */ import_jsx_runtime.jsxs("article", {
		className: "mx-auto max-w-3xl px-4 py-12",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsx("p", {
				className: "text-xs tracking-widest text-champagne",
				children: policy.legal_name
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
				className: "mt-2 font-serif text-5xl",
				children: t("Published terms")
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("p", {
				className: "mt-4 text-sm text-mist",
				children: t("Every fee below is read from the operations desk. The website does not keep a private copy.")
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "mt-8 space-y-6 text-sm",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("section", { children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
							className: "font-serif text-2xl",
							children: t("Coimbatore hub and deliveries")
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
							className: "mt-2",
							children: [
								"The only hub is Coimbatore (48 DB Road, RS Puram). Collection in Coimbatore is free. Outstation deliveries are driven from Coimbatore and billed at ",
								inr(policy.delivery_rate_per_km_paise),
								"/km of the one-way distance for the journey out and again for the journey back. The car is blocked for that road time as well as the hire."
							]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("ul", {
							className: "mt-2 space-y-1 text-mist",
							children: locations.map((l) => /* @__PURE__ */ import_jsx_runtime.jsxs("li", { children: [
								l.city,
								" (",
								l.name,
								"): ",
								l.is_hub ? "Hub — ₹0 collection" : `${l.distance_km} km · ${l.transit_hours} hours each way · ${inr(l.distance_km * policy.delivery_rate_per_km_paise)} out + ${inr(l.distance_km * policy.delivery_rate_per_km_paise)} back`
							] }, l.id))
						})
					] }),
					/* @__PURE__ */ import_jsx_runtime.jsxs("section", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "font-serif text-2xl",
						children: t("Refundable security deposit")
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
						className: "mt-2",
						children: [inr(policy.default_deposit_paise), " standard deposit, refunded after the final bill less anything still due."]
					})] }),
					/* @__PURE__ */ import_jsx_runtime.jsxs("section", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "font-serif text-2xl",
						children: t("Distance and road time")
					}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "mt-2",
						children: "300 km included per 24 hours; extra kilometre charges apply per model tariff (standard ₹8/km). Extensions use the same tariff and extend the road-time block."
					})] }),
					/* @__PURE__ */ import_jsx_runtime.jsxs("section", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "font-serif text-2xl",
						children: t("Fuel return")
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
						className: "mt-2",
						children: [
							"Fuel must be returned at the handover level. If not, the customer pays the refill cost plus ",
							inr(policy.fuel_service_fee_paise),
							"."
						]
					})] }),
					/* @__PURE__ */ import_jsx_runtime.jsxs("section", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "font-serif text-2xl",
						children: t("Speed limit")
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
						className: "mt-2",
						children: [
							"Maximum speed ",
							policy.speed_limit_kmh,
							" km/h. Each occurrence from ",
							policy.speed_limit_kmh + 1,
							" to ",
							policy.speed_tier1_max_kmh,
							" km/h is ",
							inr(policy.speed_tier1_fee_paise),
							". Each occurrence above ",
							policy.speed_tier1_max_kmh,
							" km/h is ",
							inr(policy.speed_tier2_fee_paise),
							"."
						]
					})] }),
					/* @__PURE__ */ import_jsx_runtime.jsxs("section", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "font-serif text-2xl",
						children: t("Cabin and cleaning")
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
						className: "mt-2",
						children: [
							"No smoking, no alcohol, no pets inside the vehicle. Cleaning (",
							inr(policy.cleaning_fee_paise),
							" standard) is charged if the car is returned dirty."
						]
					})] }),
					/* @__PURE__ */ import_jsx_runtime.jsxs("section", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "font-serif text-2xl",
						children: t("Damage and downtime")
					}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "mt-2",
						children: "New damage is charged to the customer, including downtime at the vehicle's daily tariff. Accident-scene photographs are required when it is safe to take them."
					})] }),
					/* @__PURE__ */ import_jsx_runtime.jsxs("section", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "font-serif text-2xl",
						children: t("Traffic challans")
					}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "mt-2",
						children: t("All traffic challans during the hire period belong to the customer, including challans notified after return.")
					})] }),
					/* @__PURE__ */ import_jsx_runtime.jsxs("section", { children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
							className: "font-serif text-2xl",
							children: t("Cancellation")
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
							className: "mt-2",
							children: [
								policy.free_cancel_hours,
								" hours. ",
								t("Free when the desk is told this many hours before pickup.")
							]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
							className: "mt-1",
							children: [
								policy.cancel_fee_pct,
								"%. ",
								t("Inside that window, this share of the rental fare is kept.")
							]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
							className: "mt-1",
							children: [
								policy.cancel_fee_pct_after_start,
								"%. ",
								t("After pickup has passed, this share of the rental fare is kept.")
							]
						})
					] }),
					/* @__PURE__ */ import_jsx_runtime.jsxs("section", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "font-serif text-2xl",
						children: t("Late return")
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
						className: "mt-2",
						children: [
							inr(policy.late_per_hour_paise),
							". ",
							t("Each begun hour past the agreed return.")
						]
					})] }),
					/* @__PURE__ */ import_jsx_runtime.jsxs("section", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "font-serif text-2xl",
						children: t("Goods and services tax")
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
						className: "mt-2",
						children: [
							policy.gst_pct,
							"%. ",
							t("Applied to the taxable fare. Not to the deposit.")
						]
					})] }),
					/* @__PURE__ */ import_jsx_runtime.jsxs("section", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "font-serif text-2xl",
						children: "Holds"
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
						className: "mt-2",
						children: [
							policy.reservation_hold_minutes,
							" / ",
							policy.payment_hold_hours,
							". ",
							t("A hold lasts this many minutes while documents are uploaded, then this many hours while payment is confirmed.")
						]
					})] }),
					/* @__PURE__ */ import_jsx_runtime.jsxs("section", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "font-serif text-2xl",
						children: "Seasons"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("ul", {
						className: "mt-2 space-y-1",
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
					})] }),
					/* @__PURE__ */ import_jsx_runtime.jsxs("section", { children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
							className: "font-serif text-2xl",
							children: t("Roadside and the desk")
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "mt-2",
							children: policy.support_phone
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("p", { children: policy.support_email }),
						/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-mist",
							children: policy.operator
						})
					] })
				]
			})
		]
	}) });
}
export { PoliciesPage as component };
