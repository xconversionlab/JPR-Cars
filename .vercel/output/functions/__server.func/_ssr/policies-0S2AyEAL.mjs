import { t as inr } from "./format-BUIfBGNc.mjs";
import { i as Route$6, it as useI18n } from "./router-DZ4O3LqS.mjs";
import { t as Shell } from "./shell-B6w0cJ2w.mjs";
import { S as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
// node_modules/.nitro/vite/services/ssr/assets/policies-0S2AyEAL.js
var import_jsx_runtime = require_jsx_runtime();
function PoliciesPage() {
	const { policy, seasons } = Route$6.useLoaderData();
	const { t } = useI18n();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: "mx-auto max-w-3xl px-4 py-12",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs tracking-widest text-champagne",
				children: policy.legal_name
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-2 font-serif text-5xl",
				children: t("Published terms")
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-4 text-sm text-mist",
				children: t("Every fee below is read from the operations desk. The website does not keep a private copy.")
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-8 space-y-6 text-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-serif text-2xl",
						children: t("Refundable security deposit")
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-mist",
						children: t("Shown on each car. It is not a fare. It is held, then released after inspection.")
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-serif text-2xl",
							children: t("Cancellation")
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-2",
							children: [
								policy.free_cancel_hours,
								" hours. ",
								t("Free when the desk is told this many hours before pickup.")
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-1",
							children: [
								policy.cancel_fee_pct,
								"%. ",
								t("Inside that window, this share of the rental fare is kept.")
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-1",
							children: [
								policy.cancel_fee_pct_after_start,
								"%. ",
								t("After pickup has passed, this share of the rental fare is kept.")
							]
						})
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-serif text-2xl",
						children: t("Late return")
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-2",
						children: [
							inr(policy.late_per_hour_paise),
							". ",
							t("Each begun hour past the agreed return.")
						]
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-serif text-2xl",
						children: t("Goods and services tax")
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-2",
						children: [
							policy.gst_pct,
							"%. ",
							t("Applied to the taxable fare. Not to the deposit.")
						]
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-serif text-2xl",
						children: "Holds"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-2",
						children: [
							policy.reservation_hold_minutes,
							" / ",
							policy.payment_hold_hours,
							". ",
							t("A hold lasts this many minutes while documents are uploaded, then this many hours while payment is confirmed.")
						]
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-serif text-2xl",
						children: "Seasons"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-2 space-y-1",
						children: seasons.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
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
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-serif text-2xl",
							children: t("Roadside and the desk")
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2",
							children: policy.support_phone
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: policy.support_email }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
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
