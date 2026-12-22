import { o as __toESM } from "../_runtime.mjs";
import { f as useNavigate, h as require_react, m as require_jsx_runtime, u as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as ShieldAlert, y as CircleCheck } from "../_libs/lucide-react.mjs";
import { St as useI18n, b as createGuestReservation, lt as sendBookingOtp, n as Route$3, yt as verifyBookingOtp } from "./router-CjqK-1ym.mjs";
import { i as lineLabel, n as isoToIstLocal, r as istLocalToIso, t as inr } from "./format-BXVlgKx2.mjs";
import { i as ghostBtn, n as CarImage, o as primaryBtn, r as Shell } from "./shell-DdE17GqY.mjs";
// node_modules/.nitro/vite/services/ssr/assets/cars._slug-lH0mPUua.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function CarPage() {
	const data = Route$3.useLoaderData();
	const search = Route$3.useSearch();
	const { slug } = Route$3.useParams();
	const navigate = useNavigate();
	const { t } = useI18n();
	const [photo, setPhoto] = import_react.useState(0);
	const [guestName, setGuestName] = import_react.useState("");
	const [guestEmail, setGuestEmail] = import_react.useState("");
	const [guestPhone, setGuestPhone] = import_react.useState("");
	const [guestLicence, setGuestLicence] = import_react.useState("");
	const [deliveryAddress, setDeliveryAddress] = import_react.useState("");
	const [acceptedTerms, setAcceptedTerms] = import_react.useState(false);
	const [otpChallengeId, setOtpChallengeId] = import_react.useState("");
	const [otpMaskedPhone, setOtpMaskedPhone] = import_react.useState("");
	const [otpCode, setOtpCode] = import_react.useState("");
	const [otpVerifiedToken, setOtpVerifiedToken] = import_react.useState("");
	const [verifiedPhone, setVerifiedPhone] = import_react.useState("");
	const [otpBusy, setOtpBusy] = import_react.useState(false);
	const [otpMsg, setOtpMsg] = import_react.useState("");
	const [otpErr, setOtpErr] = import_react.useState("");
	const [error, setError] = import_react.useState("");
	const [busy, setBusy] = import_react.useState(false);
	const [idempotencyKey] = import_react.useState(() => crypto.randomUUID());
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
	const pickupLoc = data.locations.find((l) => l.id === data.window.location) ?? data.locations[0];
	const returnLoc = data.locations.find((l) => l.id === data.window.returnLocation) ?? pickupLoc;
	const isOutstation = data.isOutstation;
	const images = data.images;
	const phoneChangedAfterVerify = Boolean(otpVerifiedToken && guestPhone.replace(/\D/g, "").slice(-10) !== verifiedPhone.replace(/\D/g, "").slice(-10));
	const otpValid = Boolean(otpVerifiedToken && !phoneChangedAfterVerify);
	const handleSendOtp = () => {
		if (!guestPhone.trim()) {
			setOtpErr("Enter your mobile number first.");
			return;
		}
		setOtpBusy(true);
		setOtpErr("");
		setOtpMsg("");
		setOtpVerifiedToken("");
		sendBookingOtp({ data: { phone: guestPhone } }).then((res) => {
			setOtpChallengeId(res.challengeId);
			setOtpMaskedPhone(res.phone);
			setOtpMsg(`OTP sent via SMS to ${res.phone}. Valid for 5 minutes.`);
		}).catch((err) => {
			setOtpErr(err instanceof Error ? err.message : "Could not send SMS OTP.");
		}).finally(() => setOtpBusy(false));
	};
	const handleVerifyOtp = () => {
		if (!otpChallengeId || otpCode.trim().length < 4) {
			setOtpErr("Enter the 6-digit SMS code.");
			return;
		}
		setOtpBusy(true);
		setOtpErr("");
		verifyBookingOtp({ data: {
			challengeId: otpChallengeId,
			phone: guestPhone,
			code: otpCode.trim()
		} }).then((res) => {
			setOtpVerifiedToken(res.verificationToken);
			setVerifiedPhone(res.phone);
			setOtpMsg(`Mobile verified (${res.phone}).`);
		}).catch((err) => {
			setOtpErr(err instanceof Error ? err.message : "OTP verification failed.");
		}).finally(() => setOtpBusy(false));
	};
	const handleSubmit = (e) => {
		e.preventDefault();
		setError("");
		if (isOutstation && deliveryAddress.trim().length < 5) {
			setError("Enter a complete delivery or collection address for outstation service.");
			return;
		}
		if (!otpValid) {
			setError("Verify your mobile number with SMS OTP before submitting.");
			return;
		}
		if (!acceptedTerms) {
			setError("Accept the JPR Cars rental terms and conditions to proceed.");
			return;
		}
		setBusy(true);
		createGuestReservation({ data: {
			slug,
			location: data.window.location,
			returnLocation: data.window.returnLocation,
			pickup: data.window.pickup,
			returnAt: data.window.returnAt,
			kmPlan: search.kmPlan,
			fuelPlan: search.fuelPlan,
			fulfillment: isOutstation ? "doorstep" : "self",
			coupon: search.coupon,
			guestName: guestName.trim(),
			guestEmail: guestEmail.trim(),
			guestPhone: verifiedPhone || guestPhone.trim(),
			guestLicence: guestLicence.trim(),
			otpVerificationToken: otpVerifiedToken,
			deliveryAddress: deliveryAddress.trim(),
			acceptedTerms: true,
			idempotencyKey
		} }).then((res) => {
			navigate({
				to: "/bookings/$id",
				params: { id: res.id },
				search: { token: res.token }
			});
		}).catch((err) => {
			setError(err instanceof Error ? err.message : "Could not complete reservation.");
		}).finally(() => setBusy(false));
	};
	return /* @__PURE__ */ import_jsx_runtime.jsx(Shell, { children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "mx-auto grid max-w-6xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-12",
		children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "lg:col-span-7",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "overflow-hidden border border-line bg-obsidian",
					children: /* @__PURE__ */ import_jsx_runtime.jsx(CarImage, {
						src: images[photo]?.url ?? data.model.hero,
						alt: data.model.name,
						className: "aspect-[3/2] w-full object-cover"
					})
				}),
				images.length > 1 ? /* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "mt-3 flex flex-wrap gap-2",
					children: images.map((img, i) => /* @__PURE__ */ import_jsx_runtime.jsx("button", {
						type: "button",
						onClick: () => setPhoto(i),
						className: i === photo ? "border-2 border-obsidian" : "border border-line opacity-70 hover:opacity-100",
						children: /* @__PURE__ */ import_jsx_runtime.jsx(CarImage, {
							src: img.url,
							alt: "",
							className: "h-16 w-24 object-cover"
						})
					}, img.id))
				}) : null,
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "mt-6",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
							className: "text-xs font-bold tracking-[0.14em] text-mist uppercase",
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
						/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
							className: "mt-1.5 text-4xl font-extrabold tracking-tight text-ink sm:text-5xl",
							children: data.model.name
						}),
						data.model.blurb ? /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "mt-3 max-w-xl text-sm text-ink/85",
							children: data.model.blurb
						}) : null
					]
				}),
				data.model.features.length > 0 ? /* @__PURE__ */ import_jsx_runtime.jsx("ul", {
					className: "mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-line pt-4 text-xs font-semibold tracking-[0.04em] text-ink/80 uppercase",
					children: data.model.features.map((f) => /* @__PURE__ */ import_jsx_runtime.jsx("li", { children: f }, f))
				}) : null,
				/* @__PURE__ */ import_jsx_runtime.jsxs("dl", {
					className: "mt-6 grid grid-cols-2 gap-px border border-line bg-line text-sm sm:grid-cols-4",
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
					className: "mt-6 space-y-2 border border-line bg-paper p-5 text-xs text-mist",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("li", {
							className: "font-semibold text-ink tabular-nums",
							children: [
								data.model.rates.includedKmPerDay,
								" km/24h · ",
								t("Extra kilometre"),
								" ",
								inr(data.model.rates.extraKmPaise),
								" · ",
								t("Deposit"),
								" ",
								inr(data.model.depositPaise)
							]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("li", { children: [
							t("Fuel notice"),
							": Return at handover level. Otherwise refill cost plus",
							" ",
							inr(data.policy.fuel_service_fee_paise),
							" applies."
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
						/* @__PURE__ */ import_jsx_runtime.jsxs("li", { children: [t("Cabin and cleaning"), ": No smoking, no alcohol, no pets. All traffic challans during the hire period belong to the customer, including challans notified after return."] })
					]
				}),
				pickupLoc ? /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "mt-8 border border-line bg-paper p-4",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("h2", {
						className: "text-xs font-bold tracking-[0.12em] text-mist uppercase",
						children: [
							"Pickup: ",
							pickupLoc.city,
							pickupLoc.name && pickupLoc.name !== pickupLoc.city ? ` · ${pickupLoc.name}` : ""
						]
					}), /* @__PURE__ */ import_jsx_runtime.jsx("iframe", {
						title: "Pickup map",
						className: "mt-3 h-56 w-full border border-line",
						src: `https://www.openstreetmap.org/export/embed.html?bbox=${pickupLoc.lng - .04}%2C${pickupLoc.lat - .03}%2C${pickupLoc.lng + .04}%2C${pickupLoc.lat + .03}&layer=mapnik&marker=${pickupLoc.lat}%2C${pickupLoc.lng}`
					})]
				}) : null
			]
		}), /* @__PURE__ */ import_jsx_runtime.jsxs("aside", {
			className: "h-fit border border-line bg-paper p-6 lg:sticky lg:top-20 lg:col-span-5",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "text-xs font-bold tracking-[0.16em] text-mist uppercase",
					children: "Direct Reservation"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
					className: "mt-1 text-2xl font-extrabold tracking-tight text-ink",
					children: "Fare & Booking"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "mt-5 space-y-3.5",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
							className: "block text-sm",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "mb-1.5 block text-xs font-semibold tracking-[0.04em] text-mist uppercase",
								children: t("Pickup location")
							}), /* @__PURE__ */ import_jsx_runtime.jsx("select", {
								className: "h-11 w-full border border-line bg-platinum px-3 text-sm font-medium outline-none focus:border-obsidian",
								value: data.window.location,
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
								children: data.locations.map((l) => /* @__PURE__ */ import_jsx_runtime.jsxs("option", {
									value: l.id,
									children: [
										l.city,
										" — ",
										l.is_hub ? t("Free hub pickup") : `${inr(l.distance_km * data.policy.delivery_rate_per_km_paise)} each way`
									]
								}, l.id))
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
							className: "block text-sm",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "mb-1.5 block text-xs font-semibold tracking-[0.04em] text-mist uppercase",
								children: t("Return location")
							}), /* @__PURE__ */ import_jsx_runtime.jsx("select", {
								className: "h-11 w-full border border-line bg-platinum px-3 text-sm font-medium outline-none focus:border-obsidian",
								value: data.window.returnLocation,
								onChange: (e) => {
									const ret = data.locations.find((l) => l.id === e.target.value);
									set({
										returnLocation: e.target.value,
										fulfillment: (pickupLoc?.is_hub ?? true) && (ret?.is_hub ?? true) ? "self" : "doorstep"
									});
								},
								children: data.locations.map((l) => /* @__PURE__ */ import_jsx_runtime.jsxs("option", {
									value: l.id,
									children: [
										l.city,
										" — ",
										l.is_hub ? t("Free hub return") : `${inr(l.distance_km * data.policy.delivery_rate_per_km_paise)} each way`
									]
								}, l.id))
							})]
						}),
						isOutstation ? /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
							className: "border border-line bg-platinum p-3 text-xs text-ink",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("strong", { children: "Outstation delivery approval:" }), " Transportation charges and delivery lead time will be confirmed by the desk before online payment opens."]
						}) : pickupLoc ? /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
							className: "border border-line bg-platinum p-3 text-xs text-mist",
							children: [
								"Free hub pickup and return · ",
								pickupLoc.city,
								pickupLoc.address && pickupLoc.address !== pickupLoc.city ? `, ${pickupLoc.address}` : ""
							]
						}) : null,
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "grid gap-3 sm:grid-cols-2",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
								className: "block text-sm",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "mb-1.5 block text-xs font-semibold tracking-[0.04em] text-mist uppercase",
									children: t("Pickup")
								}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
									type: "datetime-local",
									className: "h-11 w-full border border-line bg-platinum px-2.5 text-sm outline-none focus:border-obsidian",
									value: isoToIstLocal(data.window.pickup),
									onChange: (e) => set({ pickup: istLocalToIso(e.target.value) })
								})]
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("label", {
								className: "block text-sm",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "mb-1.5 block text-xs font-semibold tracking-[0.04em] text-mist uppercase",
									children: t("Return")
								}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
									type: "datetime-local",
									className: "h-11 w-full border border-line bg-platinum px-2.5 text-sm outline-none focus:border-obsidian",
									value: isoToIstLocal(data.window.returnAt),
									onChange: (e) => set({ returnAt: istLocalToIso(e.target.value) })
								})]
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "grid grid-cols-2 gap-2 text-sm",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("button", {
									type: "button",
									className: `${search.kmPlan === "fixed" ? primaryBtn : ghostBtn} whitespace-nowrap px-3 text-xs`,
									onClick: () => set({ kmPlan: "fixed" }),
									children: t("Fixed kilometres")
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("button", {
									type: "button",
									className: `${search.kmPlan === "unlimited" ? primaryBtn : ghostBtn} whitespace-nowrap px-3 text-xs`,
									onClick: () => set({ kmPlan: "unlimited" }),
									children: t("Unlimited kilometres")
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("button", {
									type: "button",
									className: `${search.fuelPlan === "exclusive" ? primaryBtn : ghostBtn} whitespace-nowrap px-3 text-xs`,
									onClick: () => set({ fuelPlan: "exclusive" }),
									children: t("Fuel excluded")
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("button", {
									type: "button",
									className: `${search.fuelPlan === "inclusive" ? primaryBtn : ghostBtn} whitespace-nowrap px-3 text-xs`,
									onClick: () => set({ fuelPlan: "inclusive" }),
									children: t("Fuel included")
								})
							]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
							className: "block text-sm",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "mb-1.5 block text-xs font-semibold tracking-[0.04em] text-mist uppercase",
								children: t("Coupon")
							}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
								className: "h-11 w-full border border-line bg-platinum px-3 text-sm uppercase outline-none focus:border-obsidian",
								value: search.coupon,
								onChange: (e) => set({ coupon: e.target.value.toUpperCase() }),
								placeholder: "Coupon code, if any"
							})]
						})
					]
				}),
				data.quoteError ? /* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "mt-4 text-sm font-medium text-danger",
					children: data.quoteError
				}) : null,
				data.quote ? /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "mt-5 space-y-2 border-t border-line pt-4 text-sm",
					children: [
						data.quote.lines.map((line) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex justify-between gap-3",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "text-mist",
								children: t(lineLabel(line.code))
							}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "font-semibold tabular-nums",
								children: inr(line.paise)
							})]
						}, line.code)),
						data.quote.discountPaise ? /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex justify-between",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "text-mist",
								children: t("Discount")
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
								className: "font-semibold text-ok tabular-nums",
								children: ["−", inr(data.quote.discountPaise)]
							})]
						}) : null,
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex justify-between",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
								className: "text-mist",
								children: [
									"GST (",
									data.quote.gstPct,
									"%)"
								]
							}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "font-semibold tabular-nums",
								children: inr(data.quote.gstPaise)
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex justify-between",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "text-mist",
								children: "Refundable security deposit"
							}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "font-semibold tabular-nums",
								children: inr(data.quote.depositPaise)
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex justify-between border-t border-obsidian pt-3 text-base font-extrabold",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: isOutstation ? "Estimated total" : "Payable now" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "tabular-nums",
								children: inr(data.quote.payableNowPaise)
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: `text-xs font-bold uppercase tracking-[0.06em] ${data.available > 0 ? "text-ok" : "text-danger"}`,
							children: data.available > 0 ? `${data.available} available` : "None free for these dates"
						})
					]
				}) : null,
				/* @__PURE__ */ import_jsx_runtime.jsxs("form", {
					className: "mt-6 space-y-3.5 border-t border-line pt-5",
					onSubmit: handleSubmit,
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("h3", {
							className: "text-xs font-bold tracking-[0.14em] text-ink uppercase",
							children: "Customer Details"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
							className: "block text-sm",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "mb-1 block text-xs font-semibold tracking-[0.04em] text-mist uppercase",
								children: "Full name"
							}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
								className: "h-11 w-full border border-line bg-platinum px-3 text-sm outline-none focus:border-obsidian",
								value: guestName,
								onChange: (e) => setGuestName(e.target.value),
								required: true
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
							className: "block text-sm",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "mb-1 block text-xs font-semibold tracking-[0.04em] text-mist uppercase",
								children: "Email for receipt"
							}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
								type: "email",
								className: "h-11 w-full border border-line bg-platinum px-3 text-sm outline-none focus:border-obsidian",
								value: guestEmail,
								onChange: (e) => setGuestEmail(e.target.value),
								required: true
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
							className: "block text-sm",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "mb-1 block text-xs font-semibold tracking-[0.04em] text-mist uppercase",
								children: "Driving licence number (optional)"
							}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
								className: "h-11 w-full border border-line bg-platinum px-3 text-sm uppercase outline-none focus:border-obsidian",
								value: guestLicence,
								onChange: (e) => setGuestLicence(e.target.value.toUpperCase()),
								placeholder: "TN38 20220001234"
							})]
						}),
						isOutstation ? /* @__PURE__ */ import_jsx_runtime.jsxs("label", {
							className: "block text-sm",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
								className: "mb-1 block text-xs font-semibold tracking-[0.04em] text-mist uppercase",
								children: [
									"Delivery / return address (",
									returnLoc?.city || pickupLoc?.city,
									")"
								]
							}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
								className: "h-11 w-full border border-line bg-platinum px-3 text-sm outline-none focus:border-obsidian",
								value: deliveryAddress,
								onChange: (e) => setDeliveryAddress(e.target.value),
								required: true
							})]
						}) : null,
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "space-y-2.5 border border-line bg-platinum p-3.5",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
										className: "text-xs font-bold tracking-[0.06em] text-ink uppercase",
										children: "Mobile SMS OTP"
									}), otpValid ? /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
										className: "inline-flex items-center gap-1 text-xs font-semibold text-ok",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx(CircleCheck, { className: "size-3.5" }), " Verified"]
									}) : null]
								}),
								!data.integrations.smsOtpConfigured ? /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
									className: "flex items-start gap-2 text-xs text-mist",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(ShieldAlert, { className: "mt-0.5 size-3.5 shrink-0 text-ink" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "SMS OTP delivery is not configured yet in Admin → Integrations (MSG91 or Twilio required). OTP cannot be simulated." })]
								}) : null,
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex gap-2",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx("input", {
										type: "tel",
										className: "h-10 min-w-0 flex-1 border border-line bg-paper px-3 text-sm outline-none focus:border-obsidian",
										value: guestPhone,
										onChange: (e) => setGuestPhone(e.target.value),
										placeholder: "+91 9876543210",
										required: true
									}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
										type: "button",
										className: `${ghostBtn} h-10 shrink-0 px-3 text-xs`,
										disabled: otpBusy || !data.integrations.smsOtpConfigured,
										onClick: handleSendOtp,
										children: otpBusy ? "…" : otpChallengeId ? "Resend" : "Send OTP"
									})]
								}),
								otpChallengeId && !otpValid ? /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex gap-2",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx("input", {
										inputMode: "numeric",
										maxLength: 6,
										className: "h-10 min-w-0 flex-1 border border-line bg-paper px-3 text-sm tracking-[0.25em] tabular-nums outline-none focus:border-obsidian",
										value: otpCode,
										onChange: (e) => setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6)),
										placeholder: "6-digit OTP"
									}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
										type: "button",
										className: `${primaryBtn} h-10 shrink-0 px-3 text-xs`,
										disabled: otpBusy,
										onClick: handleVerifyOtp,
										children: "Verify"
									})]
								}) : null,
								otpMsg ? /* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "text-xs font-medium text-ok",
									children: otpMsg
								}) : null,
								otpErr ? /* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "text-xs font-medium text-danger",
									children: otpErr
								}) : null,
								phoneChangedAfterVerify ? /* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "text-xs font-medium text-danger",
									children: "Mobile number changed. Verify the new number via OTP to continue."
								}) : null,
								otpMaskedPhone && !otpValid && !otpErr ? /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
									className: "text-[11px] text-mist",
									children: ["Sent to ", otpMaskedPhone]
								}) : null
							]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
							className: "flex items-start gap-2.5 text-xs text-ink/85",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("input", {
								type: "checkbox",
								checked: acceptedTerms,
								onChange: (e) => setAcceptedTerms(e.target.checked),
								className: "mt-0.5 size-4 accent-obsidian",
								required: true
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [
								"I accept the",
								" ",
								/* @__PURE__ */ import_jsx_runtime.jsx(Link, {
									to: "/policies",
									target: "_blank",
									className: "font-semibold underline underline-offset-2",
									children: "JPR Cars rental terms and conditions"
								}),
								" ",
								"(",
								data.policy.terms_version || "v1",
								"), including the ₹3,000 refundable deposit, 300 km/24h allowance, fuel policy, speed limit rules, and traffic challan responsibility."
							] })]
						}),
						error ? /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-sm font-medium text-danger",
							children: error
						}) : null,
						/* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "submit",
							className: `${primaryBtn} w-full`,
							disabled: busy || !data.quote || data.available < 1 || !otpValid || !acceptedTerms,
							children: busy ? "Submitting…" : isOutstation ? "Request delivery approval" : "Proceed to payment"
						})
					]
				})
			]
		})]
	}) });
}
function Cell({ k, v }) {
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "bg-paper p-3.5",
		children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
			className: "text-xs font-semibold tracking-[0.06em] text-mist uppercase",
			children: k
		}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
			className: "mt-1 font-bold text-ink tabular-nums",
			children: v
		})]
	});
}
export { CarPage as component };
