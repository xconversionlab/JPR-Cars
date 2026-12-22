import { f as useNavigate, m as require_jsx_runtime, u as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { C as ArrowRight } from "../_libs/lucide-react.mjs";
import { n as isoToIstLocal, r as istLocalToIso, t as inr } from "./format-BXVlgKx2.mjs";
import { St as useI18n, a as Route$10 } from "./router-CjqK-1ym.mjs";
import { i as ghostBtn, n as CarImage, o as primaryBtn, r as Shell } from "./shell-DdE17GqY.mjs";
// node_modules/.nitro/vite/services/ssr/assets/fleet-B91j2RNj.js
var import_jsx_runtime = require_jsx_runtime();
function FleetPage() {
	const data = Route$10.useLoaderData();
	const search = Route$10.useSearch();
	const navigate = useNavigate();
	const { t } = useI18n();
	const pickupLoc = data.locations.find((l) => l.id === search.location) ?? data.locations[0];
	const returnLoc = data.locations.find((l) => l.id === (search.returnLocation || search.location)) ?? pickupLoc;
	const isOutstation = Boolean(pickupLoc && !pickupLoc.is_hub || returnLoc && !returnLoc.is_hub);
	const set = (patch) => {
		navigate({
			to: "/fleet",
			search: {
				...search,
				...patch
			}
		});
	};
	return /* @__PURE__ */ import_jsx_runtime.jsxs(Shell, { children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
		className: "bg-obsidian text-platinum",
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "mx-auto max-w-6xl px-4 py-10 sm:px-6",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "text-xs font-bold tracking-[0.2em] text-silver uppercase",
					children: "Self-Drive Catalogue"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
					className: "mt-2 text-4xl font-extrabold tracking-tight text-paper sm:text-5xl",
					children: t("Fleet")
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "mt-2 max-w-xl text-sm text-silver",
					children: "Live availability calculated on the server including outstation delivery transit blocks."
				})
			]
		})
	}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12",
		children: [/* @__PURE__ */ import_jsx_runtime.jsx("aside", {
			className: "lg:col-span-3",
			children: /* @__PURE__ */ import_jsx_runtime.jsxs("form", {
				className: "space-y-4 border border-line bg-paper p-5",
				onSubmit: (e) => e.preventDefault(),
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "text-xs font-bold tracking-[0.14em] text-ink uppercase",
						children: "Route & Filters"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
						className: "block text-sm",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "mb-1.5 block text-xs font-semibold tracking-[0.04em] text-mist uppercase",
							children: t("Pickup location")
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("select", {
							className: "h-11 w-full border border-line bg-platinum px-3 text-sm font-medium outline-none focus:border-obsidian",
							value: search.location,
							onChange: (e) => {
								const next = data.locations.find((l) => l.id === e.target.value);
								const retId = search.returnLocation || e.target.value;
								const ret = data.locations.find((l) => l.id === retId);
								set({
									location: e.target.value,
									returnLocation: retId,
									fulfillment: next?.is_hub && (ret?.is_hub ?? true) ? "self" : "doorstep"
								});
							},
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("option", {
								value: "",
								children: t("Hub default")
							}), data.locations.map((l) => /* @__PURE__ */ import_jsx_runtime.jsxs("option", {
								value: l.id,
								children: [
									l.city,
									" — ",
									l.is_hub ? t("Free") : `${inr(l.distance_km * data.policy.delivery_rate_per_km_paise)}`
								]
							}, l.id))]
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
						className: "block text-sm",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "mb-1.5 block text-xs font-semibold tracking-[0.04em] text-mist uppercase",
							children: t("Return location")
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("select", {
							className: "h-11 w-full border border-line bg-platinum px-3 text-sm font-medium outline-none focus:border-obsidian",
							value: search.returnLocation || search.location,
							onChange: (e) => {
								const ret = data.locations.find((l) => l.id === e.target.value);
								set({
									returnLocation: e.target.value,
									fulfillment: (pickupLoc?.is_hub ?? true) && (ret?.is_hub ?? true) ? "self" : "doorstep"
								});
							},
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("option", {
								value: "",
								children: t("Same as pickup")
							}), data.locations.map((l) => /* @__PURE__ */ import_jsx_runtime.jsxs("option", {
								value: l.id,
								children: [
									l.city,
									" — ",
									l.is_hub ? t("Free") : `${inr(l.distance_km * data.policy.delivery_rate_per_km_paise)}`
								]
							}, l.id))]
						})]
					}),
					isOutstation ? /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "border border-line bg-platinum p-3 text-xs text-mist tabular-nums",
						children: "Outstation delivery requires team approval of transportation charges and lead time before payment."
					}) : null,
					/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
						className: "block text-sm",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "mb-1.5 block text-xs font-semibold tracking-[0.04em] text-mist uppercase",
							children: t("Pickup")
						}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
							className: "h-11 w-full border border-line bg-platinum px-3 text-sm outline-none focus:border-obsidian",
							type: "datetime-local",
							value: isoToIstLocal(data.window.pickup),
							onChange: (e) => set({ pickup: istLocalToIso(e.target.value) })
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
						className: "block text-sm",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "mb-1.5 block text-xs font-semibold tracking-[0.04em] text-mist uppercase",
							children: t("Return")
						}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
							className: "h-11 w-full border border-line bg-platinum px-3 text-sm outline-none focus:border-obsidian",
							type: "datetime-local",
							value: isoToIstLocal(data.window.returnAt),
							onChange: (e) => set({ returnAt: istLocalToIso(e.target.value) })
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(FilterSelect, {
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
					/* @__PURE__ */ import_jsx_runtime.jsx(FilterSelect, {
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
					/* @__PURE__ */ import_jsx_runtime.jsx(FilterSelect, {
						label: t("Fuel"),
						value: search.fuel,
						onChange: (v) => set({ fuel: v }),
						options: [
							"",
							"petrol",
							"diesel",
							"electric"
						],
						t
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(FilterSelect, {
						label: t("Seats"),
						value: search.seats,
						onChange: (v) => set({ seats: v }),
						options: [
							"",
							"5",
							"7"
						],
						t
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("button", {
						type: "button",
						className: `${ghostBtn} w-full text-xs`,
						onClick: () => set({
							category: "",
							transmission: "",
							fuel: "",
							seats: ""
						}),
						children: "Reset filters"
					})
				]
			})
		}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
			className: "space-y-5 lg:col-span-9",
			children: data.models.length === 0 ? /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "border border-line bg-paper p-10 text-center",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("img", {
						src: "/images/jpr-logo.jpg",
						alt: "JPR Cars",
						className: "mx-auto h-12 w-auto bg-black p-1"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "mt-5 text-2xl font-extrabold tracking-tight text-ink",
						children: "No vehicles match your search"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "mx-auto mt-2 max-w-md text-sm text-mist",
						children: "Adjust your filters or check back shortly as newly inspected vehicles are published to the live fleet."
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "mt-6 flex flex-wrap justify-center gap-3",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(Link, {
							to: "/policies",
							className: ghostBtn,
							children: "View Rental Terms"
						}), /* @__PURE__ */ import_jsx_runtime.jsx(Link, {
							to: "/support",
							className: primaryBtn,
							children: "Contact desk"
						})]
					})
				]
			}) : /* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "grid gap-5 md:grid-cols-2",
				children: data.models.map((car) => /* @__PURE__ */ import_jsx_runtime.jsxs("article", {
					className: "card-lift flex flex-col justify-between border border-line bg-paper",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "overflow-hidden bg-obsidian",
						children: /* @__PURE__ */ import_jsx_runtime.jsx(CarImage, {
							src: car.hero,
							alt: car.name,
							className: "aspect-[3/2] w-full object-cover"
						})
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "p-5",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex items-baseline justify-between gap-3",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
									className: "text-xl font-extrabold tracking-tight text-ink",
									children: car.name
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
									className: "text-sm font-bold text-ink tabular-nums",
									children: [
										t("From"),
										" ",
										inr(car.dailyPaise)
									]
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
								className: "mt-1 text-xs font-semibold tracking-[0.06em] text-mist uppercase",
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
								className: "mt-3 text-xs text-mist tabular-nums",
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
							car.blurb ? /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "mt-3 text-sm text-ink/80",
								children: car.blurb
							}) : null
						]
					})] }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-center justify-between border-t border-line px-5 py-4",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: `text-xs font-bold uppercase tracking-[0.08em] ${car.available > 0 ? "text-ok" : "text-danger"}`,
							children: car.available > 0 ? `${car.available} ${t("Available")}` : t("None free")
						}), /* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
							className: primaryBtn,
							to: "/cars/$slug",
							params: { slug: car.slug },
							search: {
								location: search.location || data.locations[0]?.id || "",
								returnLocation: search.returnLocation || search.location || data.locations[0]?.id || "",
								pickup: data.window.pickup,
								returnAt: data.window.returnAt,
								kmPlan: search.kmPlan,
								fuelPlan: search.fuelPlan,
								fulfillment: isOutstation ? "doorstep" : "self",
								coupon: ""
							},
							children: [t("Select car"), /* @__PURE__ */ import_jsx_runtime.jsx(ArrowRight, { className: "ml-2 size-4" })]
						})]
					})]
				}, car.slug))
			})
		})]
	})] });
}
function titleCase(value) {
	return value.charAt(0).toUpperCase() + value.slice(1);
}
function FilterSelect({ label, value, onChange, options, t }) {
	return /* @__PURE__ */ import_jsx_runtime.jsxs("label", {
		className: "block text-sm",
		children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
			className: "mb-1.5 block text-xs font-semibold tracking-[0.04em] text-mist uppercase",
			children: label
		}), /* @__PURE__ */ import_jsx_runtime.jsx("select", {
			className: "h-11 w-full border border-line bg-platinum px-3 text-sm font-medium outline-none focus:border-obsidian",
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
