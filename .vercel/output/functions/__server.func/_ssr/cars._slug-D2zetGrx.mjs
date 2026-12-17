import { o as __toESM } from "../_runtime.mjs";
import { Jt as require_react, S as require_jsx_runtime, b as useNavigate, v as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { g as createReservation, it as useI18n, n as Route$2 } from "./router-DZ4O3LqS.mjs";
import { i as lineLabel, n as isoToIstLocal, r as istLocalToIso, t as inr } from "./format-BUIfBGNc.mjs";
import { a as primaryBtn, n as SignedIn, r as SignedOut, t as Shell } from "./shell-B6w0cJ2w.mjs";
// node_modules/.nitro/vite/services/ssr/assets/cars._slug-D2zetGrx.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function CarPage() {
	const data = Route$2.useLoaderData();
	const search = Route$2.useSearch();
	const { slug } = Route$2.useParams();
	const navigate = useNavigate();
	const { t } = useI18n();
	const [photo, setPhoto] = (0, import_react.useState)(0);
	const [error, setError] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [key] = (0, import_react.useState)(() => crypto.randomUUID());
	const set = (patch) => {
		navigate({
			to: "/cars/$slug",
			params: { slug },
			search: {
				...search,
				...patch
			}
		});
	};
	const loc = data.locations.find((l) => l.id === data.window.location) ?? data.locations[0];
	const images = data.images;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto grid max-w-6xl gap-8 px-4 py-8 lg:grid-cols-12",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "lg:col-span-7",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: images[photo]?.url ?? data.model.hero,
					alt: data.model.name,
					className: "aspect-3/2 w-full object-cover"
				}),
				images.length > 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-3 flex gap-2",
					children: images.map((img, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setPhoto(i),
						className: i === photo ? "border border-ink" : "border border-transparent opacity-70",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: img.url,
							alt: "",
							className: "h-16 w-24 object-cover"
						})
					}, img.id))
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-6 font-serif text-5xl",
					children: data.model.name
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-2 text-sm capitalize text-mist",
					children: [
						data.model.category,
						" · ",
						data.model.transmission,
						" · ",
						data.model.fuel,
						" · ",
						data.model.seats,
						" seats"
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 max-w-xl text-sm",
					children: data.model.blurb
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm text-mist",
					children: data.model.features.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: f }, f))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
					className: "mt-6 grid grid-cols-2 gap-3 text-sm md:grid-cols-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cell, {
							k: "Hour",
							v: inr(data.model.rates.hourlyPaise)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cell, {
							k: "Day",
							v: inr(data.model.rates.dailyPaise)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cell, {
							k: "Week",
							v: inr(data.model.rates.weeklyPaise)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cell, {
							k: "Month",
							v: inr(data.model.rates.monthlyPaise)
						})
					]
				}),
				loc ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-8",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "text-sm text-mist",
						children: [
							loc.name,
							", ",
							loc.city
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("iframe", {
						title: "Desk map",
						className: "mt-2 h-52 w-full border border-line",
						src: `https://www.openstreetmap.org/export/embed.html?bbox=${loc.lng - .04}%2C${loc.lat - .03}%2C${loc.lng + .04}%2C${loc.lat + .03}&layer=mapnik&marker=${loc.lat}%2C${loc.lng}`
					})]
				}) : null,
				data.reviews.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-8 space-y-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-serif text-2xl",
						children: t("Review")
					}), data.reviews.map((r, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "tabular-nums",
								children: [r.rating, "/5"]
							}),
							" — ",
							r.body
						]
					}, i))]
				}) : null
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
			className: "h-fit border border-line bg-platinum p-4 lg:col-span-5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-serif text-2xl",
					children: t("Price breakdown")
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "mb-1 block text-mist",
								children: t("Desk")
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								className: "h-11 w-full border border-line bg-paper px-3",
								value: search.location || data.window.location,
								onChange: (e) => set({ location: e.target.value }),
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
							className: "block text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "mb-1 block text-mist",
								children: t("Pickup")
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "datetime-local",
								className: "h-11 w-full border border-line bg-paper px-3",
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
								type: "datetime-local",
								className: "h-11 w-full border border-line bg-paper px-3",
								value: isoToIstLocal(data.window.returnAt),
								onChange: (e) => set({ returnAt: istLocalToIso(e.target.value) })
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-2 text-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: search.kmPlan === "fixed" ? primaryBtn : "h-11 border border-line",
									onClick: () => set({ kmPlan: "fixed" }),
									children: t("Fixed kilometres")
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: search.kmPlan === "unlimited" ? primaryBtn : "h-11 border border-line",
									onClick: () => set({ kmPlan: "unlimited" }),
									children: t("Unlimited kilometres")
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: search.fuelPlan === "exclusive" ? primaryBtn : "h-11 border border-line",
									onClick: () => set({ fuelPlan: "exclusive" }),
									children: t("Fuel excluded")
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: search.fuelPlan === "inclusive" ? primaryBtn : "h-11 border border-line",
									onClick: () => set({ fuelPlan: "inclusive" }),
									children: t("Fuel included")
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: search.fulfillment === "self" ? primaryBtn : "h-11 border border-line",
									onClick: () => set({ fulfillment: "self" }),
									children: t("Self pickup")
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: search.fulfillment === "doorstep" ? primaryBtn : "h-11 border border-line",
									onClick: () => set({ fulfillment: "doorstep" }),
									children: t("Doorstep")
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "mb-1 block text-mist",
								children: t("Coupon")
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: "h-11 w-full border border-line bg-paper px-3 uppercase",
								value: search.coupon,
								onChange: (e) => set({ coupon: e.target.value.toUpperCase() }),
								placeholder: "ROAD10"
							})]
						})
					]
				}),
				data.quoteError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 text-sm text-danger",
					children: data.quoteError
				}) : null,
				data.quote ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 space-y-2 text-sm",
					children: [
						data.quote.lines.map((line) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t(lineLabel(line.code)) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "tabular-nums",
								children: inr(line.paise)
							})]
						}, line.code)),
						data.quote.seasonNames.map((name) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-mist",
							children: name
						}, name)),
						data.quote.discountPaise ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("Discount") }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "tabular-nums",
								children: ["−", inr(data.quote.discountPaise)]
							})]
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								t("Tax"),
								" ",
								data.quote.gstPct,
								"%"
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "tabular-nums",
								children: inr(data.quote.gstPaise)
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("Deposit") }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "tabular-nums",
								children: inr(data.quote.depositPaise)
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between border-t border-line pt-2 text-base",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("Payable now") }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "tabular-nums",
								children: inr(data.quote.payableNowPaise)
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-mist",
							children: [
								t("Included distance"),
								": ",
								data.quote.includedKm == null ? t("Unlimited") : `${data.quote.includedKm} km`,
								". ",
								t("Extra kilometre"),
								" ",
								inr(data.quote.extraKmPaise),
								"."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-mist",
							children: data.available > 0 ? `${data.available} ${t("Available")}` : t("None free")
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-mist",
							children: t("This quote is calculated on the server for these exact times.")
						})
					]
				}) : null,
				error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-sm text-danger",
					children: error
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignedIn, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: `${primaryBtn} mt-4 w-full`,
					disabled: busy || !data.quote || data.available < 1,
					onClick: () => {
						setBusy(true);
						setError("");
						createReservation({ data: {
							...search,
							slug,
							location: search.location || data.window.location,
							pickup: data.window.pickup,
							returnAt: data.window.returnAt,
							idempotencyKey: key
						} }).then((res) => navigate({
							to: "/bookings/$id",
							params: { id: res.id }
						})).catch((err) => setError(err instanceof Error ? err.message : "Could not reserve")).finally(() => setBusy(false));
					},
					children: busy ? "…" : t("Reserve")
				}) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignedOut, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/login",
					className: `${primaryBtn} mt-4 w-full`,
					children: t("Sign in")
				}) })
			]
		})]
	}) });
}
function Cell({ k, v }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "border border-line p-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-mist",
			children: k
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "tabular-nums",
			children: v
		})]
	});
}
export { CarPage as component };
