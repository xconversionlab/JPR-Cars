import { S as require_jsx_runtime, b as useNavigate, v as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as isoToIstLocal, r as istLocalToIso, t as inr } from "./format-BUIfBGNc.mjs";
import { it as useI18n, o as Route$9 } from "./router-DZ4O3LqS.mjs";
import { a as primaryBtn, t as Shell } from "./shell-B6w0cJ2w.mjs";
// node_modules/.nitro/vite/services/ssr/assets/fleet-C4Hf7hTe.js
var import_jsx_runtime = require_jsx_runtime();
function FleetPage() {
	const data = Route$9.useLoaderData();
	const search = Route$9.useSearch();
	const navigate = useNavigate();
	const { t } = useI18n();
	const set = (patch) => {
		navigate({
			to: "/fleet",
			search: {
				...search,
				...patch
			}
		});
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto grid max-w-6xl gap-8 px-4 py-8 lg:grid-cols-12",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			className: "space-y-3 lg:col-span-3",
			onSubmit: (e) => e.preventDefault(),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "block text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mb-1 block text-mist",
						children: t("Desk")
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						className: "h-11 w-full border border-line bg-paper px-3",
						value: search.location,
						onChange: (e) => set({ location: e.target.value }),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "",
							children: t("Any")
						}), data.locations.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
							value: l.id,
							children: [
								l.city,
								" — ",
								l.name
							]
						}, l.id))]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "block text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mb-1 block text-mist",
						children: t("Pickup")
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "h-11 w-full border border-line bg-paper px-3",
						type: "datetime-local",
						value: isoToIstLocal(data.window.pickup),
						onChange: (e) => set({ pickup: istLocalToIso(e.target.value) })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "block text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mb-1 block text-mist",
						children: t("Return")
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "h-11 w-full border border-line bg-paper px-3",
						type: "datetime-local",
						value: isoToIstLocal(data.window.returnAt),
						onChange: (e) => set({ returnAt: istLocalToIso(e.target.value) })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Select, {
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
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Select, {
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
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Select, {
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
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Select, {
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
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-8 lg:col-span-9",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif text-4xl",
					children: t("Fleet")
				}),
				data.models.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-mist",
					children: "Nothing matches those filters."
				}) : null,
				data.models.map((car) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
					className: "grid gap-4 border-t border-line pt-6 md:grid-cols-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: car.hero,
						alt: "",
						className: "aspect-3/2 w-full object-cover md:col-span-2"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "md:col-span-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-baseline justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-serif text-3xl",
									children: car.name
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "tabular-nums text-sm",
									children: [
										t("From"),
										" ",
										inr(car.dailyPaise)
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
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
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-3 max-w-lg text-sm",
								children: car.blurb
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-3 text-sm",
								children: car.available > 0 ? `${car.available} ${t("Available")}` : t("None free")
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								className: `${primaryBtn} mt-4`,
								to: "/cars/$slug",
								params: { slug: car.slug },
								search: {
									...search,
									location: search.location || data.locations[0]?.id || "",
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
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "block text-sm",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "mb-1 block text-mist",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
			className: "h-11 w-full border border-line bg-paper px-3",
			value,
			onChange: (e) => onChange(e.target.value),
			children: options.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
				value: o,
				children: o === "" ? t("Any") : o === "5" || o === "7" ? o : t(titleCase(o))
			}, o || "any"))
		})]
	});
}
export { FleetPage as component };
