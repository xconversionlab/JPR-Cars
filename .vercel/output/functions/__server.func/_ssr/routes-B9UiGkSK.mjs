import { o as __toESM } from "../_runtime.mjs";
import { f as useNavigate, h as require_react, m as require_jsx_runtime, u as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { C as ArrowRight, h as Fuel, i as ShieldCheck, m as Gauge, u as MapPin, v as Clock } from "../_libs/lucide-react.mjs";
import { n as isoToIstLocal, r as istLocalToIso, t as inr } from "./format-BXVlgKx2.mjs";
import { St as useI18n, c as Route$12 } from "./router-CjqK-1ym.mjs";
import { a as lightBtn, i as ghostBtn, n as CarImage, o as primaryBtn, r as Shell } from "./shell-DdE17GqY.mjs";
// node_modules/.nitro/vite/services/ssr/assets/routes-B9UiGkSK.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Home() {
	const data = Route$12.useLoaderData();
	const { t } = useI18n();
	const navigate = useNavigate();
	const defaultLoc = data.locations[0]?.id ?? "";
	const [location, setLocation] = import_react.useState(defaultLoc);
	const [returnLocation, setReturnLocation] = import_react.useState(defaultLoc);
	const [pickup, setPickup] = import_react.useState(isoToIstLocal(data.suggested.pickup));
	const [returnAt, setReturnAt] = import_react.useState(isoToIstLocal(data.suggested.returnAt));
	const pickupLoc = data.locations.find((l) => l.id === location) ?? data.locations[0];
	const returnLoc = data.locations.find((l) => l.id === returnLocation) ?? pickupLoc;
	const isOutstation = Boolean(pickupLoc && !pickupLoc.is_hub || returnLoc && !returnLoc.is_hub);
	const jsonLd = {
		"@context": "https://schema.org",
		"@type": "AutoRental",
		name: data.brand.legalName,
		description: "Self-drive car rental with free hub pickup and configurable outstation delivery.",
		areaServed: data.locations.map((l) => l.city).join(", "),
		brand: data.brand.legalName
	};
	return /* @__PURE__ */ import_jsx_runtime.jsxs(Shell, { children: [
		/* @__PURE__ */ import_jsx_runtime.jsx("script", {
			type: "application/ld+json",
			dangerouslySetInnerHTML: { __html: JSON.stringify(jsonLd) }
		}),
		/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
			className: "relative overflow-hidden bg-obsidian text-platinum",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("img", {
					src: "/images/hero-showroom.jpg",
					alt: "JPR Cars showroom bay",
					referrerPolicy: "no-referrer",
					className: "h-[72vh] min-h-[460px] max-h-[760px] w-full object-cover object-center opacity-80"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("div", { className: "absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/55 to-obsidian/30" }),
				/* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "absolute inset-0 mx-auto flex max-w-6xl flex-col justify-end px-4 pb-20 sm:px-6 md:pb-24",
					children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "rise max-w-2xl",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-xs font-bold tracking-[0.22em] text-silver uppercase",
								children: "JPR CARS · COIMBATORE"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
								className: "mt-3 text-4xl leading-[1.03] font-extrabold tracking-tight text-paper sm:text-6xl lg:text-7xl",
								children: t("Drive yourself. No driver needed.")
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "mt-4 max-w-lg text-sm text-silver sm:text-base",
								children: t("Reserve directly without creating an account. Verify your mobile, review the full fare, and drive out with a digital handover sheet.")
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "mt-6 flex flex-wrap gap-3",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
									to: "/fleet",
									search: {
										location,
										returnLocation,
										pickup: istLocalToIso(pickup),
										returnAt: istLocalToIso(returnAt),
										category: "",
										transmission: "",
										fuel: "",
										seats: "",
										kmPlan: "fixed",
										fuelPlan: "exclusive",
										fulfillment: isOutstation ? "doorstep" : "self"
									},
									className: lightBtn,
									children: [t("Browse fleet"), /* @__PURE__ */ import_jsx_runtime.jsx(ArrowRight, { className: "ml-2 size-4" })]
								}), /* @__PURE__ */ import_jsx_runtime.jsx(Link, {
									to: "/policies",
									className: "inline-flex h-11 items-center justify-center border border-white/30 bg-obsidian/50 px-5 text-sm font-semibold text-platinum backdrop-blur-sm transition-colors hover:border-paper hover:bg-panel",
									children: t("Rental terms")
								})]
							})
						]
					})
				})
			]
		}),
		/* @__PURE__ */ import_jsx_runtime.jsx("div", {
			className: "relative z-10 mx-auto -mt-10 max-w-6xl px-4 sm:px-6",
			children: /* @__PURE__ */ import_jsx_runtime.jsxs("form", {
				className: "rise-delay grid gap-3 border border-line bg-paper p-4 shadow-xl shadow-obsidian/5 md:grid-cols-12 md:items-end md:p-5",
				onSubmit: (e) => {
					e.preventDefault();
					navigate({
						to: "/fleet",
						search: {
							location,
							returnLocation,
							pickup: istLocalToIso(pickup),
							returnAt: istLocalToIso(returnAt),
							category: "",
							transmission: "",
							fuel: "",
							seats: "",
							kmPlan: "fixed",
							fuelPlan: "exclusive",
							fulfillment: isOutstation ? "doorstep" : "self"
						}
					});
				},
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
						className: "block text-sm md:col-span-3",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "mb-1.5 block text-xs font-semibold tracking-[0.06em] text-mist uppercase",
							children: t("Pickup location")
						}), /* @__PURE__ */ import_jsx_runtime.jsx("select", {
							className: "h-11 w-full border border-line bg-platinum px-3 text-sm font-medium text-ink outline-none focus:border-obsidian",
							value: location,
							onChange: (e) => {
								setLocation(e.target.value);
								if (returnLocation === location) setReturnLocation(e.target.value);
							},
							children: data.locations.map((l) => /* @__PURE__ */ import_jsx_runtime.jsxs("option", {
								value: l.id,
								children: [
									l.city,
									" — ",
									l.is_hub ? t("Free hub pickup") : `${inr(l.distance_km * data.policy.delivery_rate_per_km_paise)}`
								]
							}, l.id))
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
						className: "block text-sm md:col-span-3",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "mb-1.5 block text-xs font-semibold tracking-[0.06em] text-mist uppercase",
							children: t("Return location")
						}), /* @__PURE__ */ import_jsx_runtime.jsx("select", {
							className: "h-11 w-full border border-line bg-platinum px-3 text-sm font-medium text-ink outline-none focus:border-obsidian",
							value: returnLocation,
							onChange: (e) => setReturnLocation(e.target.value),
							children: data.locations.map((l) => /* @__PURE__ */ import_jsx_runtime.jsxs("option", {
								value: l.id,
								children: [
									l.city,
									" — ",
									l.is_hub ? t("Free hub return") : `${inr(l.distance_km * data.policy.delivery_rate_per_km_paise)}`
								]
							}, l.id))
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
						className: "block text-sm md:col-span-2",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "mb-1.5 block text-xs font-semibold tracking-[0.06em] text-mist uppercase",
							children: t("Pickup")
						}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
							className: "h-11 w-full border border-line bg-platinum px-2.5 text-sm font-medium text-ink outline-none focus:border-obsidian",
							type: "datetime-local",
							value: pickup,
							onChange: (e) => setPickup(e.target.value),
							required: true
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
						className: "block text-sm md:col-span-2",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "mb-1.5 block text-xs font-semibold tracking-[0.06em] text-mist uppercase",
							children: t("Return")
						}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
							className: "h-11 w-full border border-line bg-platinum px-2.5 text-sm font-medium text-ink outline-none focus:border-obsidian",
							type: "datetime-local",
							value: returnAt,
							onChange: (e) => setReturnAt(e.target.value),
							required: true
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("button", {
						className: `${primaryBtn} w-full md:col-span-2`,
						type: "submit",
						children: t("Search cars")
					})
				]
			})
		}),
		/* @__PURE__ */ import_jsx_runtime.jsx("section", {
			className: "mx-auto max-w-6xl px-4 pt-12 pb-6 sm:px-6",
			children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "grid grid-cols-2 gap-px border border-line bg-line md:grid-cols-4",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "bg-paper p-5",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx(ShieldCheck, {
								className: "size-4 text-mist",
								strokeWidth: 1.75
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "mt-3 text-2xl font-extrabold tracking-tight text-ink tabular-nums",
								children: inr(data.policy.default_deposit_paise)
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "mt-0.5 text-xs font-medium text-mist",
								children: t("Refundable security deposit")
							})
						]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "bg-paper p-5",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx(Clock, {
								className: "size-4 text-mist",
								strokeWidth: 1.75
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "mt-3 text-2xl font-extrabold tracking-tight text-ink tabular-nums",
								children: "300 km"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "mt-0.5 text-xs font-medium text-mist",
								children: "Included per 24 hours"
							})
						]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "bg-paper p-5",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx(Fuel, {
								className: "size-4 text-mist",
								strokeWidth: 1.75
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
								className: "mt-3 text-2xl font-extrabold tracking-tight text-ink tabular-nums",
								children: ["+", inr(data.policy.fuel_service_fee_paise)]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "mt-0.5 text-xs font-medium text-mist",
								children: "Refill service fee if short"
							})
						]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "bg-paper p-5",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx(Gauge, {
								className: "size-4 text-mist",
								strokeWidth: 1.75
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
								className: "mt-3 text-2xl font-extrabold tracking-tight text-ink tabular-nums",
								children: [data.policy.speed_limit_kmh, " km/h"]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "mt-0.5 text-xs font-medium text-mist",
								children: "Published highway limit"
							})
						]
					})
				]
			})
		}),
		/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
			className: "mx-auto max-w-6xl px-4 py-14 sm:px-6",
			children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "text-xs font-bold tracking-[0.18em] text-mist uppercase",
					children: t("Fleet")
				}), /* @__PURE__ */ import_jsx_runtime.jsx("h2", {
					className: "mt-1.5 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl",
					children: data.models.length > 0 ? t("Ready for handover") : t("Showroom catalogue")
				})] }), /* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
					to: "/fleet",
					search: {
						location,
						returnLocation,
						pickup: istLocalToIso(pickup),
						returnAt: istLocalToIso(returnAt),
						category: "",
						transmission: "",
						fuel: "",
						seats: "",
						kmPlan: "fixed",
						fuelPlan: "exclusive",
						fulfillment: isOutstation ? "doorstep" : "self"
					},
					className: "inline-flex items-center gap-1.5 text-sm font-semibold text-ink underline decoration-line underline-offset-4 hover:decoration-ink",
					children: [t("View all"), /* @__PURE__ */ import_jsx_runtime.jsx(ArrowRight, { className: "size-3.5" })]
				})]
			}), data.models.length > 0 ? /* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "grid gap-6 md:grid-cols-2",
				children: data.models.slice(0, 4).map((car) => /* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
					to: "/cars/$slug",
					params: { slug: car.slug },
					search: {
						location,
						returnLocation,
						pickup: istLocalToIso(pickup),
						returnAt: istLocalToIso(returnAt),
						kmPlan: "fixed",
						fuelPlan: "exclusive",
						fulfillment: isOutstation ? "doorstep" : "self",
						coupon: ""
					},
					className: "card-lift group block border border-line bg-paper",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "overflow-hidden bg-obsidian",
						children: /* @__PURE__ */ import_jsx_runtime.jsx(CarImage, {
							src: car.hero,
							alt: car.name,
							className: "aspect-[3/2] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
						})
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "p-5",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex items-baseline justify-between gap-3",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("h3", {
								className: "text-xl font-bold tracking-tight text-ink",
								children: car.name
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
								className: "text-sm font-bold text-ink tabular-nums",
								children: [
									t("From"),
									" ",
									inr(car.dailyPaise),
									" ",
									/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
										className: "font-normal text-mist",
										children: ["/ ", t("day")]
									})
								]
							})]
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
							className: "mt-1.5 text-xs font-medium tracking-[0.06em] text-mist uppercase",
							children: [
								car.category,
								" · ",
								car.transmission,
								" · ",
								car.fuel,
								" · ",
								car.seats,
								" seats"
							]
						})]
					})]
				}, car.slug))
			}) : /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "grid gap-6 md:grid-cols-2",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "overflow-hidden border border-line bg-obsidian text-platinum",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("img", {
						src: "/images/hub-bay.jpg",
						alt: "Direct handover bay",
						referrerPolicy: "no-referrer",
						className: "aspect-[3/2] w-full object-cover opacity-85"
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "p-6",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-xs font-bold tracking-[0.18em] text-silver uppercase",
								children: "Direct Handover Hub"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("h3", {
								className: "mt-2 text-2xl font-bold tracking-tight text-paper",
								children: "Verified vehicles only"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "mt-2 text-sm text-silver",
								children: "Live pricing and real-time availability appear here as soon as inspected registrations are published."
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx(Link, {
								to: "/policies",
								className: `${lightBtn} mt-5`,
								children: "Read rental terms"
							})
						]
					})]
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "overflow-hidden border border-line bg-paper",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("img", {
						src: "/images/highway-drive.jpg",
						alt: "Highway self-drive journey",
						referrerPolicy: "no-referrer",
						className: "aspect-[3/2] w-full object-cover"
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "p-6",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-xs font-bold tracking-[0.18em] text-mist uppercase",
								children: "Digital Handover Sheet"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("h3", {
								className: "mt-2 text-2xl font-bold tracking-tight text-ink",
								children: "Every trip documented end to end"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "mt-2 text-sm text-mist",
								children: "15-point checklist, hub and customer odometer readings, fuel level, FASTag balance, damage diagram, and digital signatures on every booking."
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx(Link, {
								to: "/bookings/lookup",
								className: `${ghostBtn} mt-5`,
								children: "Find existing booking"
							})
						]
					})]
				})]
			})]
		}),
		/* @__PURE__ */ import_jsx_runtime.jsx("section", {
			className: "border-y border-white/10 bg-obsidian text-platinum",
			children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "mx-auto max-w-6xl px-4 py-16 sm:px-6",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-xs font-bold tracking-[0.2em] text-silver uppercase",
						children: "How it works"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "mt-2 text-3xl font-extrabold tracking-tight text-paper sm:text-4xl",
						children: "Book directly, no account required"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "mt-10 grid gap-px bg-white/10 md:grid-cols-4",
						children: [
							[
								"01",
								"Select route and dates",
								"Choose pickup and return locations with your dates and times."
							],
							[
								"02",
								"Review complete cost",
								"Hire fare, delivery charges, 18% GST and refundable deposit are calculated upfront."
							],
							[
								"03",
								"Verify mobile via OTP",
								"Enter your contact details, verify your mobile number, and accept the rental terms."
							],
							[
								"04",
								"Pay and receive receipt",
								"Complete secure online payment to confirm your booking ID and printable receipt."
							]
						].map(([n, heading, line]) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "bg-panel p-6",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "text-xs font-extrabold tracking-[0.2em] text-champagne tabular-nums",
									children: n
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("h3", {
									className: "mt-4 text-lg font-bold tracking-tight text-paper",
									children: t(heading)
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "mt-2 text-sm text-silver/85",
									children: t(line)
								})
							]
						}, n))
					})
				]
			})
		}),
		/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
			className: "mx-auto max-w-6xl px-4 py-16 sm:px-6",
			children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex flex-col justify-between gap-2 sm:flex-row sm:items-end",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "text-xs font-bold tracking-[0.18em] text-mist uppercase",
					children: "Locations"
				}), /* @__PURE__ */ import_jsx_runtime.jsx("h2", {
					className: "mt-1.5 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl",
					children: t("Pickup and delivery")
				})] }), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
					className: "text-xs font-medium text-mist",
					children: [
						"Outstation rate: ",
						/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
							className: "font-bold text-ink tabular-nums",
							children: [inr(data.policy.delivery_rate_per_km_paise), "/km"]
						}),
						" each way"
					]
				})]
			}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "mt-8 grid gap-5 md:grid-cols-3",
				children: data.locations.map((l) => /* @__PURE__ */ import_jsx_runtime.jsxs("article", {
					className: "flex flex-col justify-between border border-line bg-paper p-6",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex items-start justify-between gap-3",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("h3", {
								className: "text-2xl font-extrabold tracking-tight text-ink",
								children: l.city
							}), /* @__PURE__ */ import_jsx_runtime.jsx(MapPin, {
								className: "mt-1 size-4 shrink-0 text-mist",
								strokeWidth: 1.75
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "mt-1 text-sm font-semibold text-ink",
							children: l.is_hub ? t("Primary self-drive hub") : l.name !== l.city ? l.name : t("Outstation delivery")
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "mt-2 text-sm text-mist",
							children: l.is_hub ? l.address && l.address !== l.city ? l.address : t("Direct pickup and return") : t("Outstation delivery — approval required before payment")
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "mt-3 text-sm font-semibold text-ink tabular-nums",
							children: l.is_hub ? t("Free pickup & return") : `${l.distance_km} km · ${l.transit_hours} h · ${inr(l.distance_km * data.policy.delivery_rate_per_km_paise)} each way`
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
							className: "mt-1 text-xs text-mist tabular-nums",
							children: [
								l.operating_open,
								"–",
								l.operating_close,
								" IST"
							]
						})
					] }), /* @__PURE__ */ import_jsx_runtime.jsxs("a", {
						className: "mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-ink underline decoration-line underline-offset-4 hover:decoration-ink",
						href: `https://www.openstreetmap.org/?mlat=${l.lat}&mlon=${l.lng}#map=15/${l.lat}/${l.lng}`,
						target: "_blank",
						rel: "noopener noreferrer",
						children: [t("Open the map"), /* @__PURE__ */ import_jsx_runtime.jsx(ArrowRight, { className: "size-3.5" })]
					})]
				}, l.id))
			})]
		})
	] });
}
export { Home as component };
