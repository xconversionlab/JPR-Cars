import { o as __toESM } from "../_runtime.mjs";
import { Jt as require_react, S as require_jsx_runtime, b as useNavigate, v as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as isoToIstLocal, r as istLocalToIso, t as inr } from "./format-BUIfBGNc.mjs";
import { it as useI18n, s as Route$11 } from "./router-DZ4O3LqS.mjs";
import { a as primaryBtn, t as Shell } from "./shell-B6w0cJ2w.mjs";
// node_modules/.nitro/vite/services/ssr/assets/routes-Blmx065Z.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Home() {
	const data = Route$11.useLoaderData();
	const { t } = useI18n();
	const navigate = useNavigate();
	const [location, setLocation] = (0, import_react.useState)(data.locations[0]?.id ?? "");
	const [pickup, setPickup] = (0, import_react.useState)(isoToIstLocal(data.suggested.pickup));
	const [returnAt, setReturnAt] = (0, import_react.useState)(isoToIstLocal(data.suggested.returnAt));
	const jsonLd = {
		"@context": "https://schema.org",
		"@type": "AutoRental",
		name: "JPR Cars",
		description: "Self-drive car rental across Tamil Nadu.",
		areaServed: "Tamil Nadu",
		brand: data.brand.legalName
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Shell, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("script", {
			type: "application/ld+json",
			dangerouslySetInnerHTML: { __html: JSON.stringify(jsonLd) }
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "relative bg-obsidian text-platinum",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: "/fleet/hero.jpg",
					alt: "",
					className: "h-[68vh] min-h-96 w-full object-cover"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-obsidian/45" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "absolute inset-x-0 bottom-0 mx-auto max-w-6xl px-4 pb-16",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "rise text-xs tracking-widest text-silver",
							children: "JPR CARS"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "rise mt-3 max-w-xl font-serif text-5xl leading-none text-platinum md:text-7xl",
							children: t("The city, without a chauffeur.")
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-4 max-w-md text-sm text-silver",
							children: t("Self-drive cars across Tamil Nadu. Hourly through monthly. The fare is calculated before you reserve.")
						})
					]
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			className: "relative z-10 mx-auto -mt-8 grid max-w-6xl gap-3 bg-platinum px-4 py-4 md:grid-cols-4 md:px-6",
			onSubmit: (e) => {
				e.preventDefault();
				navigate({
					to: "/fleet",
					search: {
						location,
						pickup: istLocalToIso(pickup),
						returnAt: istLocalToIso(returnAt),
						category: "",
						transmission: "",
						fuel: "",
						seats: "",
						kmPlan: "fixed",
						fuelPlan: "exclusive",
						fulfillment: "self"
					}
				});
			},
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mb-1 block text-mist",
						children: t("Desk")
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
						className: "h-11 w-full border border-line bg-paper px-3",
						value: location,
						onChange: (e) => setLocation(e.target.value),
						children: data.locations.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
							value: l.id,
							children: [
								l.city,
								" — ",
								l.name
							]
						}, l.id))
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mb-1 block text-mist",
						children: t("Pickup")
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "h-11 w-full border border-line bg-paper px-3",
						type: "datetime-local",
						value: pickup,
						onChange: (e) => setPickup(e.target.value),
						required: true
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mb-1 block text-mist",
						children: t("Return")
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "h-11 w-full border border-line bg-paper px-3",
						type: "datetime-local",
						value: returnAt,
						onChange: (e) => setReturnAt(e.target.value),
						required: true
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: `${primaryBtn} self-end`,
					type: "submit",
					children: t("Search cars")
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
			className: "mx-auto max-w-6xl px-4 py-14",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-10 md:grid-cols-2",
				children: data.models.slice(0, 4).map((car) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/cars/$slug",
					params: { slug: car.slug },
					search: {
						location,
						pickup: istLocalToIso(pickup),
						returnAt: istLocalToIso(returnAt),
						kmPlan: "fixed",
						fuelPlan: "exclusive",
						fulfillment: "self",
						coupon: ""
					},
					className: "group",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: car.hero,
							alt: "",
							className: "aspect-3/2 w-full object-cover"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-3 flex items-baseline justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-serif text-3xl",
								children: car.name
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm tabular-nums text-mist",
								children: [
									t("From"),
									" ",
									inr(car.dailyPaise),
									" / ",
									t("day")
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-1 text-sm capitalize text-mist",
							children: [
								car.category,
								" · ",
								car.transmission,
								" · ",
								car.fuel,
								" · ",
								car.seats
							]
						})
					]
				}, car.slug))
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
			className: "border-t border-line",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mx-auto grid max-w-6xl gap-8 px-4 py-14 md:grid-cols-4",
				children: [
					["01", "Choose a desk and a window."],
					["02", "We price it on the server and hold one physical car."],
					["03", "Licence, identity, then a payment the desk confirms."],
					["04", "Handover, the road, return, inspection, deposit."]
				].map(([n, line]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs tracking-widest text-champagne",
						children: n
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mt-3 font-serif text-2xl",
						children: t("How a rental moves")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-mist",
						children: t(line)
					})
				] }, n))
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "mx-auto max-w-6xl px-4 pb-16",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-serif text-3xl",
				children: t("Service desks")
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-6 grid gap-6 md:grid-cols-2",
				children: data.locations.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
					className: "border border-line p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-lg",
							children: l.city
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm",
							children: l.name
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm text-mist",
							children: l.address
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-2 text-sm text-mist",
							children: [
								l.operating_open,
								"–",
								l.operating_close,
								" IST"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							className: "mt-3 inline-block text-sm underline",
							href: `https://www.openstreetmap.org/?mlat=${l.lat}&mlon=${l.lng}#map=15/${l.lat}/${l.lng}`,
							target: "_blank",
							rel: "noreferrer",
							children: t("Open the map")
						})
					]
				}, l.id))
			})]
		})
	] });
}
export { Home as component };
