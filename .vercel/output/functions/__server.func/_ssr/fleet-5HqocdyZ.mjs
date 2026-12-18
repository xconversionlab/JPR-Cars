import { f as useNavigate, m as require_jsx_runtime, u as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as isoToIstLocal, r as istLocalToIso, t as inr } from "./format-jTaSPYi3.mjs";
import { ct as useI18n, o as Route$9 } from "./router-B9lJB_MI.mjs";
import { a as primaryBtn, t as Shell } from "./shell-CFdxeFPF.mjs";
// node_modules/.nitro/vite/services/ssr/assets/fleet-5HqocdyZ.js
var import_jsx_runtime = require_jsx_runtime();
function FleetPage() {
	const data = Route$9.useLoaderData();
	const search = Route$9.useSearch();
	const navigate = useNavigate();
	const { t } = useI18n();
	const selectedLoc = data.locations.find((l) => l.id === search.location) ?? data.locations[0];
	const set = (patch) => {
		navigate({
			to: "/fleet",
			search: {
				...search,
				...patch
			}
		});
	};
	return /* @__PURE__ */ import_jsx_runtime.jsx(Shell, { children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "mx-auto grid max-w-6xl gap-8 px-4 py-8 lg:grid-cols-12",
		children: [/* @__PURE__ */ import_jsx_runtime.jsxs("form", {
			className: "space-y-3 lg:col-span-3",
			onSubmit: (e) => e.preventDefault(),
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
					className: "block text-sm",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
						className: "mb-1 block text-mist",
						children: t("Collection / delivery city")
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("select", {
						className: "h-11 w-full border border-line bg-paper px-3",
						value: search.location,
						onChange: (e) => {
							const next = data.locations.find((l) => l.id === e.target.value);
							set({
								location: e.target.value,
								fulfillment: next?.is_hub ? "self" : "doorstep"
							});
						},
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("option", {
							value: "",
							children: t("Any")
						}), data.locations.map((l) => /* @__PURE__ */ import_jsx_runtime.jsxs("option", {
							value: l.id,
							children: [
								l.city,
								" — ",
								l.is_hub ? t("Free collection in Coimbatore") : `${l.distance_km} km (${l.transit_hours}h)`
							]
						}, l.id))]
					})]
				}),
				selectedLoc && !selectedLoc.is_hub ? /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
					className: "border border-line bg-platinum p-2.5 text-xs text-mist",
					children: [
						selectedLoc.city,
						": ",
						selectedLoc.distance_km,
						" km (",
						selectedLoc.transit_hours,
						" h ",
						t("Road-time block"),
						" each way) ·",
						" ",
						inr(selectedLoc.distance_km * data.policy.delivery_rate_per_km_paise),
						" each way (out + back)"
					]
				}) : null,
				/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
					className: "block text-sm",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
						className: "mb-1 block text-mist",
						children: t("Pickup")
					}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
						className: "h-11 w-full border border-line bg-paper px-3",
						type: "datetime-local",
						value: isoToIstLocal(data.window.pickup),
						onChange: (e) => set({ pickup: istLocalToIso(e.target.value) })
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
					className: "block text-sm",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
						className: "mb-1 block text-mist",
						children: t("Return")
					}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
						className: "h-11 w-full border border-line bg-paper px-3",
						type: "datetime-local",
						value: isoToIstLocal(data.window.returnAt),
						onChange: (e) => set({ returnAt: istLocalToIso(e.target.value) })
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx(Select, {
					label: t("Category"),
					value: search.category,
					onChange: (v) => set({ category: v }),
					options: [
						"",
						"hatchback",
						"sedan",
						"suv",
						"muv",
						"premium"
					],
					t
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx(Select, {
					label: t("Transmission"),
					value: search.transmission,
					onChange: (v) => set({ transmission: v }),
					options: [
						"",
						"manual",
						"automatic"
					],
					t
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx(Select, {
					label: t("Fuel"),
					value: search.fuel,
					onChange: (v) => set({ fuel: v }),
					options: [
						"",
						"petrol",
						"diesel"
					],
					t
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx(Select, {
					label: t("Seats"),
					value: search.seats,
					onChange: (v) => set({ seats: v }),
					options: [
						"",
						"5",
						"7"
					],
					t
				})
			]
		}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "space-y-8 lg:col-span-9",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
					className: "font-serif text-4xl",
					children: t("Fleet")
				}),
				data.models.length === 0 ? /* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "text-mist",
					children: "Nothing matches those filters."
				}) : null,
				data.models.map((car) => /* @__PURE__ */ import_jsx_runtime.jsxs("article", {
					className: "grid gap-4 border-t border-line pt-6 md:grid-cols-5",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("img", {
						src: car.hero,
						alt: "",
						className: "aspect-3/2 w-full object-cover md:col-span-2"
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "md:col-span-3",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex items-baseline justify-between gap-3",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
									className: "font-serif text-3xl",
									children: car.name
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
									className: "tabular-nums text-sm",
									children: [
										t("From"),
										" ",
										inr(car.dailyPaise)
									]
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
								className: "mt-1 text-sm capitalize text-mist",
								children: [
									t(titleCase(car.category)),
									" · ",
									t(titleCase(car.transmission)),
									" · ",
									t(titleCase(car.fuel)),
									" · ",
									car.seats,
									" ",
									t("Seats")
								]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
								className: "mt-2 text-xs text-mist",
								children: [
									car.includedKmPerDay,
									" km/24h · ",
									t("Extra kilometre"),
									" ",
									inr(car.extraKmPaise),
									" · ",
									t("Deposit"),
									" ",
									inr(car.depositPaise)
								]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "mt-3 max-w-lg text-sm",
								children: car.blurb
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "mt-3 text-sm",
								children: car.available > 0 ? `${car.available} ${t("Available")}` : t("None free")
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx(Link, {
								className: `${primaryBtn} mt-4`,
								to: "/cars/$slug",
								params: { slug: car.slug },
								search: {
									...search,
									location: search.location || data.locations[0]?.id || "",
									fulfillment: selectedLoc?.is_hub ?? true ? "self" : "doorstep",
									coupon: ""
								},
								children: t("Reserve")
							})
						]
					})]
				}, car.slug))
			]
		})]
	}) });
}
function titleCase(value) {
	return value.charAt(0).toUpperCase() + value.slice(1);
}
function Select({ label, value, onChange, options, t }) {
	return /* @__PURE__ */ import_jsx_runtime.jsxs("label", {
		className: "block text-sm",
		children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
			className: "mb-1 block text-mist",
			children: label
		}), /* @__PURE__ */ import_jsx_runtime.jsx("select", {
			className: "h-11 w-full border border-line bg-paper px-3",
			value,
			onChange: (e) => onChange(e.target.value),
			children: options.map((o) => /* @__PURE__ */ import_jsx_runtime.jsx("option", {
				value: o,
				children: o === "" ? t("Any") : o === "5" || o === "7" ? o : t(titleCase(o))
			}, o || "any"))
		})]
	});
}
export { FleetPage as component };
