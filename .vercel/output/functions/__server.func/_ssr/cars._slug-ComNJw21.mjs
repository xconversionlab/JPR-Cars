import { o as __toESM } from "../_runtime.mjs";
import { f as useNavigate, h as require_react, m as require_jsx_runtime, u as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { _ as createReservation, ct as useI18n, n as Route$2 } from "./router-B9lJB_MI.mjs";
import { i as lineLabel, n as isoToIstLocal, r as istLocalToIso, t as inr } from "./format-jTaSPYi3.mjs";
import { a as primaryBtn, n as SignedIn, r as SignedOut, t as Shell } from "./shell-CFdxeFPF.mjs";
// node_modules/.nitro/vite/services/ssr/assets/cars._slug-ComNJw21.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function CarPage() {
	const data = Route$2.useLoaderData();
	const search = Route$2.useSearch();
	const { slug } = Route$2.useParams();
	const navigate = useNavigate();
	const { t } = useI18n();
	const [photo, setPhoto] = import_react.useState(0);
	const [deliveryAddress, setDeliveryAddress] = import_react.useState("");
	const [contactPhone, setContactPhone] = import_react.useState("");
	const [error, setError] = import_react.useState("");
	const [busy, setBusy] = import_react.useState(false);
	const [key] = import_react.useState(() => crypto.randomUUID());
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
	return /* @__PURE__ */ import_jsx_runtime.jsx(Shell, { children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "mx-auto grid max-w-6xl gap-8 px-4 py-8 lg:grid-cols-12",
		children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "lg:col-span-7",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("img", {
					src: images[photo]?.url ?? data.model.hero,
					alt: data.model.name,
					className: "aspect-3/2 w-full object-cover"
				}),
				images.length > 1 ? /* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "mt-3 flex gap-2",
					children: images.map((img, i) => /* @__PURE__ */ import_jsx_runtime.jsx("button", {
						type: "button",
						onClick: () => setPhoto(i),
						className: i === photo ? "border border-ink" : "border border-transparent opacity-70",
						children: /* @__PURE__ */ import_jsx_runtime.jsx("img", {
							src: img.url,
							alt: "",
							className: "h-16 w-24 object-cover"
						})
					}, img.id))
				}) : null,
				/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
					className: "mt-6 font-serif text-5xl",
					children: data.model.name
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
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
				/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "mt-4 max-w-xl text-sm",
					children: data.model.blurb
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("ul", {
					className: "mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm text-mist",
					children: data.model.features.map((f) => /* @__PURE__ */ import_jsx_runtime.jsx("li", { children: f }, f))
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("dl", {
					className: "mt-6 grid grid-cols-2 gap-3 text-sm md:grid-cols-4",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx(Cell, {
							k: "Hour",
							v: inr(data.model.rates.hourlyPaise)
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx(Cell, {
							k: "Day",
							v: inr(data.model.rates.dailyPaise)
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx(Cell, {
							k: "Week",
							v: inr(data.model.rates.weeklyPaise)
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx(Cell, {
							k: "Month",
							v: inr(data.model.rates.monthlyPaise)
						})
					]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("ul", {
					className: "mt-4 space-y-1 border-t border-line pt-4 text-xs text-mist",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("li", { children: [
							data.model.rates.includedKmPerDay,
							" km/24h · ",
							t("Extra kilometre"),
							" ",
							inr(data.model.rates.extraKmPaise),
							" · ",
							t("Deposit"),
							" ",
							inr(data.model.depositPaise)
						] }),
						/* @__PURE__ */ import_jsx_runtime.jsxs("li", { children: [
							t("Fuel notice"),
							": ",
							t("Fuel must be returned at the handover level. Otherwise refill cost plus"),
							" ",
							inr(data.policy.fuel_service_fee_paise),
							" ",
							t("applies.")
						] }),
						/* @__PURE__ */ import_jsx_runtime.jsxs("li", { children: [
							t("Speed limit"),
							": ",
							data.policy.speed_limit_kmh,
							" km/h (",
							data.policy.speed_limit_kmh + 1,
							"–",
							data.policy.speed_tier1_max_kmh,
							" km/h: ",
							inr(data.policy.speed_tier1_fee_paise),
							"; >",
							data.policy.speed_tier1_max_kmh,
							" km/h: ",
							inr(data.policy.speed_tier2_fee_paise),
							")"
						] }),
						/* @__PURE__ */ import_jsx_runtime.jsxs("li", { children: [
							t("Cabin and cleaning"),
							": No smoking, no alcohol, no pets. ",
							t("All traffic challans during the hire period belong to the customer, including challans notified after return.")
						] })
					]
				}),
				loc ? /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "mt-8",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("h2", {
						className: "text-sm text-mist",
						children: [
							loc.name,
							", ",
							loc.city
						]
					}), /* @__PURE__ */ import_jsx_runtime.jsx("iframe", {
						title: "Desk map",
						className: "mt-2 h-52 w-full border border-line",
						src: `https://www.openstreetmap.org/export/embed.html?bbox=${loc.lng - .04}%2C${loc.lat - .03}%2C${loc.lng + .04}%2C${loc.lat + .03}&layer=mapnik&marker=${loc.lat}%2C${loc.lng}`
					})]
				}) : null,
				data.reviews.length ? /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "mt-8 space-y-3",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "font-serif text-2xl",
						children: t("Review")
					}), data.reviews.map((r, i) => /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
						className: "text-sm",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
								className: "tabular-nums",
								children: [r.rating, "/5"]
							}),
							" — ",
							r.body
						]
					}, i))]
				}) : null
			]
		}), /* @__PURE__ */ import_jsx_runtime.jsxs("aside", {
			className: "h-fit border border-line bg-platinum p-4 lg:col-span-5",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
					className: "font-serif text-2xl",
					children: t("Price breakdown")
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "mt-4 space-y-3",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
							className: "block text-sm",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "mb-1 block text-mist",
								children: t("Collection / delivery city")
							}), /* @__PURE__ */ import_jsx_runtime.jsx("select", {
								className: "h-11 w-full border border-line bg-paper px-3",
								value: search.location || data.window.location,
								onChange: (e) => {
									const next = data.locations.find((l) => l.id === e.target.value);
									set({
										location: e.target.value,
										fulfillment: next?.is_hub ? "self" : "doorstep"
									});
								},
								children: data.locations.map((l) => /* @__PURE__ */ import_jsx_runtime.jsxs("option", {
									value: l.id,
									children: [
										l.city,
										" — ",
										l.is_hub ? t("Free collection in Coimbatore") : `${l.distance_km} km · ${inr(l.distance_km * data.policy.delivery_rate_per_km_paise)} each way`
									]
								}, l.id))
							})]
						}),
						loc ? /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "border border-line bg-paper p-2.5 text-xs text-mist",
							children: loc.is_hub ? `${t("Free collection in Coimbatore")} (${loc.address}).` : `${t("Driven from Coimbatore")} (${loc.distance_km} km · ${loc.transit_hours} h ${t("Road-time block")} each way). ${inr(data.policy.delivery_rate_per_km_paise)}/km billed out and back.`
						}) : null,
						/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
							className: "block text-sm",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "mb-1 block text-mist",
								children: t("Pickup")
							}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
								type: "datetime-local",
								className: "h-11 w-full border border-line bg-paper px-3",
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
								type: "datetime-local",
								className: "h-11 w-full border border-line bg-paper px-3",
								value: isoToIstLocal(data.window.returnAt),
								onChange: (e) => set({ returnAt: istLocalToIso(e.target.value) })
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "grid grid-cols-2 gap-2 text-sm",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("button", {
									type: "button",
									className: search.kmPlan === "fixed" ? primaryBtn : "h-11 border border-line",
									onClick: () => set({ kmPlan: "fixed" }),
									children: t("Fixed kilometres")
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("button", {
									type: "button",
									className: search.kmPlan === "unlimited" ? primaryBtn : "h-11 border border-line",
									onClick: () => set({ kmPlan: "unlimited" }),
									children: t("Unlimited kilometres")
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("button", {
									type: "button",
									className: search.fuelPlan === "exclusive" ? primaryBtn : "h-11 border border-line",
									onClick: () => set({ fuelPlan: "exclusive" }),
									children: t("Fuel excluded")
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("button", {
									type: "button",
									className: search.fuelPlan === "inclusive" ? primaryBtn : "h-11 border border-line",
									onClick: () => set({ fuelPlan: "inclusive" }),
									children: t("Fuel included")
								})
							]
						}),
						loc && !loc.is_hub ? /* @__PURE__ */ import_jsx_runtime.jsxs("label", {
							className: "block text-sm",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
								className: "mb-1 block text-mist",
								children: [
									t("Delivery address"),
									" (",
									loc.city,
									")"
								]
							}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
								className: "h-11 w-full border border-line bg-paper px-3",
								value: deliveryAddress,
								onChange: (e) => setDeliveryAddress(e.target.value),
								placeholder: `Doorstep handover address in ${loc.city}`,
								required: true
							})]
						}) : null,
						/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
							className: "block text-sm",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "mb-1 block text-mist",
								children: t("Contact phone")
							}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
								type: "tel",
								className: "h-11 w-full border border-line bg-paper px-3",
								value: contactPhone,
								onChange: (e) => setContactPhone(e.target.value),
								placeholder: "+91 98..."
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
							className: "block text-sm",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "mb-1 block text-mist",
								children: t("Coupon")
							}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
								className: "h-11 w-full border border-line bg-paper px-3 uppercase",
								value: search.coupon,
								onChange: (e) => set({ coupon: e.target.value.toUpperCase() }),
								placeholder: "ROAD10"
							})]
						})
					]
				}),
				data.quoteError ? /* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "mt-4 text-sm text-danger",
					children: data.quoteError
				}) : null,
				data.quote ? /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "mt-4 space-y-2 text-sm",
					children: [
						data.quote.lines.map((line) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex justify-between gap-3",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: t(lineLabel(line.code)) }), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "tabular-nums",
								children: inr(line.paise)
							})]
						}, line.code)),
						data.quote.seasonNames.map((name) => /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-mist",
							children: name
						}, name)),
						data.quote.discountPaise ? /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex justify-between",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: t("Discount") }), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
								className: "tabular-nums",
								children: ["−", inr(data.quote.discountPaise)]
							})]
						}) : null,
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex justify-between",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [
								t("Tax"),
								" ",
								data.quote.gstPct,
								"%"
							] }), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "tabular-nums",
								children: inr(data.quote.gstPaise)
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex justify-between",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: t("Deposit") }), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "tabular-nums",
								children: inr(data.quote.depositPaise)
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex justify-between border-t border-line pt-2 text-base",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: t("Payable now") }), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "tabular-nums",
								children: inr(data.quote.payableNowPaise)
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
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
						/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-mist",
							children: data.available > 0 ? `${data.available} ${t("Available")}` : t("None free")
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-mist",
							children: t("This quote is calculated on the server for these exact times.")
						})
					]
				}) : null,
				error ? /* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "mt-3 text-sm text-danger",
					children: error
				}) : null,
				/* @__PURE__ */ import_jsx_runtime.jsx(SignedIn, { children: /* @__PURE__ */ import_jsx_runtime.jsx("button", {
					type: "button",
					className: `${primaryBtn} mt-4 w-full`,
					disabled: busy || !data.quote || data.available < 1,
					onClick: () => {
						if (loc && !loc.is_hub && deliveryAddress.trim().length < 5) {
							setError(`Enter a full delivery address in ${loc.city}.`);
							return;
						}
						setBusy(true);
						setError("");
						createReservation({ data: {
							...search,
							slug,
							location: search.location || data.window.location,
							fulfillment: loc?.is_hub ? "self" : "doorstep",
							pickup: data.window.pickup,
							returnAt: data.window.returnAt,
							deliveryAddress,
							contactPhone,
							idempotencyKey: key
						} }).then((res) => navigate({
							to: "/bookings/$id",
							params: { id: res.id }
						})).catch((err) => setError(err instanceof Error ? err.message : "Could not reserve")).finally(() => setBusy(false));
					},
					children: busy ? "…" : t("Reserve")
				}) }),
				/* @__PURE__ */ import_jsx_runtime.jsx(SignedOut, { children: /* @__PURE__ */ import_jsx_runtime.jsx(Link, {
					to: "/login",
					className: `${primaryBtn} mt-4 w-full`,
					children: t("Sign in")
				}) })
			]
		})]
	}) });
}
function Cell({ k, v }) {
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "border border-line p-3",
		children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
			className: "text-mist",
			children: k
		}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
			className: "tabular-nums",
			children: v
		})]
	});
}
export { CarPage as component };
