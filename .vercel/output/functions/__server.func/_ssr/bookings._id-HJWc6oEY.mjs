import { o as __toESM } from "../_runtime.mjs";
import { d as Navigate, h as require_react, m as require_jsx_runtime, u as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { _ as CreditCard, a as ShieldAlert, s as Printer, v as Clock, y as CircleCheck } from "../_libs/lucide-react.mjs";
import { A as getGuestBooking, Q as requestReturn, St as useI18n, W as readInspectionPhotoGuest, Z as requestExtension, _ as confirmHandover, _t as uploadDocument, gt as uploadAccidentPhoto, ht as submitPaymentReference, m as cancelGuestBooking, r as Route$5, x as createPaymentOrder, xt as verifyRazorpayPayment } from "./router-CjqK-1ym.mjs";
import { a as statusLabel, i as lineLabel, n as isoToIstLocal, o as when, r as istLocalToIso, t as inr } from "./format-BXVlgKx2.mjs";
import { n as HandoverSheetDocument, r as SignaturePad } from "./handover-sheet-CvpMpGVi.mjs";
import { i as ghostBtn, n as CarImage, o as primaryBtn, r as Shell } from "./shell-DdE17GqY.mjs";
// node_modules/.nitro/vite/services/ssr/assets/bookings._id-HJWc6oEY.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var STEPS = [
	"awaiting_approval",
	"payment_due",
	"confirmed",
	"preparing",
	"handover",
	"active",
	"returned",
	"inspection",
	"settlement",
	"deposit_refund",
	"completed"
];
function loadRazorpayScript() {
	return new Promise((resolve, reject) => {
		const win = window;
		if (win.Razorpay) {
			resolve(win.Razorpay);
			return;
		}
		const existing = document.querySelector("script[src=\"https://checkout.razorpay.com/v1/checkout.js\"]");
		if (existing) {
			existing.addEventListener("load", () => {
				if (win.Razorpay) resolve(win.Razorpay);
				else reject(/* @__PURE__ */ new Error("Razorpay Checkout failed to initialise."));
			});
			existing.addEventListener("error", () => reject(/* @__PURE__ */ new Error("Could not load Razorpay Checkout.")));
			return;
		}
		const script = document.createElement("script");
		script.src = "https://checkout.razorpay.com/v1/checkout.js";
		script.async = true;
		script.onload = () => {
			if (win.Razorpay) resolve(win.Razorpay);
			else reject(/* @__PURE__ */ new Error("Razorpay Checkout failed to initialise."));
		};
		script.onerror = () => reject(/* @__PURE__ */ new Error("Could not load Razorpay Checkout."));
		document.head.appendChild(script);
	});
}
function BookingPage() {
	const { id } = Route$5.useParams();
	const { token } = Route$5.useSearch();
	const { t } = useI18n();
	const [data, setData] = import_react.useState(null);
	const [error, setError] = import_react.useState("");
	const [notice, setNotice] = import_react.useState("");
	const [busy, setBusy] = import_react.useState(false);
	const [reference, setReference] = import_react.useState("");
	const [extend, setExtend] = import_react.useState("");
	const [preview, setPreview] = import_react.useState(null);
	const load = import_react.useCallback(() => getGuestBooking({ data: {
		id,
		token
	} }).then((res) => {
		setData(res);
		setError("");
	}).catch((err) => setError(err instanceof Error ? err.message : "Could not load booking")), [id, token]);
	import_react.useEffect(() => {
		if (token) load();
	}, [load, token]);
	if (!token) return /* @__PURE__ */ import_jsx_runtime.jsx(Navigate, { to: "/bookings/lookup" });
	const quote = data?.quote;
	const step = data ? STEPS.indexOf(data.status) : -1;
	const isConfirmedOrLater = Boolean(data && [
		"confirmed",
		"preparing",
		"handover",
		"active",
		"returned",
		"inspection",
		"settlement",
		"deposit_refund",
		"completed"
	].includes(data.status));
	const handleRazorpayPay = () => {
		if (!data) return;
		setBusy(true);
		setError("");
		setNotice("");
		Promise.all([createPaymentOrder({ data: {
			id: data.id,
			token
		} }), loadRazorpayScript()]).then(([order, RazorpayCtor]) => {
			const instance = new RazorpayCtor({
				key: order.keyId,
				amount: order.amountPaise,
				currency: order.currency,
				name: "JPR Cars",
				description: `Booking ${data.publicCode} — ${data.modelName}`,
				order_id: order.orderId,
				prefill: {
					name: data.customerName,
					email: data.customerEmail,
					contact: data.customerPhone
				},
				theme: { color: "#0b0d10" },
				handler: (response) => {
					setBusy(true);
					verifyRazorpayPayment({ data: {
						id: data.id,
						token,
						razorpayOrderId: response.razorpay_order_id,
						razorpayPaymentId: response.razorpay_payment_id,
						razorpaySignature: response.razorpay_signature,
						bookingUrl: window.location.href
					} }).then(() => {
						setNotice("Payment verified on the server. Your booking is confirmed.");
						return load();
					}).catch((err) => {
						setError(err instanceof Error ? err.message : "Payment verification failed.");
					}).finally(() => setBusy(false));
				}
			});
			instance.on("payment.failed", (resp) => {
				setError(resp.error?.description || "Payment was not completed.");
				setBusy(false);
			});
			instance.open();
			setBusy(false);
		}).catch((err) => {
			setError(err instanceof Error ? err.message : "Could not initiate online payment.");
			setBusy(false);
		});
	};
	return /* @__PURE__ */ import_jsx_runtime.jsxs(Shell, { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("main", {
		className: "mx-auto max-w-3xl px-4 py-10 sm:px-6",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "no-print flex items-center justify-between gap-4",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx(Link, {
					to: "/",
					className: "text-xs font-semibold tracking-[0.08em] text-mist uppercase hover:text-ink",
					children: "← Back to JPR Cars"
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
					type: "button",
					className: `${ghostBtn} h-9 px-3 text-xs`,
					onClick: () => window.print(),
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(Printer, { className: "mr-1.5 size-3.5" }), "Print receipt"]
				})]
			}),
			error ? /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "mt-5 flex items-start gap-2.5 border border-danger/30 bg-paper p-4 text-sm text-danger",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx(ShieldAlert, { className: "mt-0.5 size-4 shrink-0" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: error })]
			}) : null,
			notice ? /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "mt-5 flex items-start gap-2.5 border border-ok/40 bg-paper p-4 text-sm text-ok",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx(CircleCheck, { className: "mt-0.5 size-4 shrink-0" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: notice })]
			}) : null,
			!data && !error ? /* @__PURE__ */ import_jsx_runtime.jsx("p", {
				className: "mt-6 text-sm text-mist",
				children: "Loading booking…"
			}) : null,
			data && quote ? /* @__PURE__ */ import_jsx_runtime.jsxs("article", {
				className: "mt-6",
				children: [
					data.status === "awaiting_approval" ? /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "mb-6 flex items-start gap-3 border border-line bg-paper p-5 text-sm",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(Clock, { className: "mt-0.5 size-5 shrink-0 text-ink" }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "font-bold text-ink",
							children: "Awaiting outstation delivery approval"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "mt-1 text-mist",
							children: "Our desk is reviewing transportation charges and lead time for your route. Once approved, online payment will open on this page. Bookmark this link or use Booking Lookup later."
						})] })]
					}) : isConfirmedOrLater ? /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "mb-6 flex items-start gap-3 border border-ok/40 bg-paper p-5 text-sm",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(CircleCheck, { className: "mt-0.5 size-5 shrink-0 text-ok" }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
							className: "font-bold text-ink",
							children: ["Booking confirmed — ", data.publicCode]
						}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "mt-1 text-mist",
							children: "Payment verified. Keep this page link or use Booking Lookup with your Booking ID and mobile number to view your receipt and handover sheet."
						})] })]
					}) : null,
					/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-xs font-bold tracking-[0.18em] text-mist uppercase tabular-nums",
						children: data.publicCode
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
						className: "mt-1 text-4xl font-extrabold tracking-tight text-ink sm:text-5xl",
						children: data.modelName
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
						className: "mt-2 text-sm text-ink",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx("strong", { children: t(statusLabel(data.status)) }),
							" · ",
							data.registration ?? t("Vehicle assigned at preparation")
						]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
						className: "mt-1 text-sm text-mist",
						children: [
							data.city,
							data.locationName && data.locationName !== data.city ? ` (${data.locationName})` : "",
							" → ",
							data.returnCity,
							data.returnLocationName && data.returnLocationName !== data.returnCity ? ` (${data.returnLocationName})` : ""
						]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
						className: "mt-0.5 text-sm text-mist tabular-nums",
						children: [
							when(data.pickupAt),
							" → ",
							when(data.returnAt)
						]
					}),
					data.transitHours > 0 ? /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
						className: "mt-1 text-xs text-mist tabular-nums",
						children: [
							"Road-time block: ",
							when(data.blockStartAt),
							" → ",
							when(data.blockEndAt),
							" (",
							data.transitHours,
							"h transit)"
						]
					}) : null,
					data.expiresAt && ["awaiting_approval", "payment_due"].includes(data.status) ? /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
						className: "mt-2 text-xs font-semibold text-ink tabular-nums",
						children: ["Hold valid until ", when(data.expiresAt)]
					}) : null,
					step >= 0 ? /* @__PURE__ */ import_jsx_runtime.jsx("ol", {
						className: "no-print mt-6 flex gap-3 overflow-x-auto border-b border-line pb-3 text-xs text-mist",
						children: STEPS.map((s, i) => /* @__PURE__ */ import_jsx_runtime.jsx("li", {
							className: `shrink-0 ${i <= step ? "font-bold text-ink" : ""}`,
							children: t(statusLabel(s))
						}, s))
					}) : null,
					/* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "mt-6 overflow-hidden border border-line bg-obsidian",
						children: /* @__PURE__ */ import_jsx_runtime.jsx(CarImage, {
							src: data.hero,
							alt: data.modelName,
							className: "aspect-[3/2] w-full object-cover"
						})
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
						className: "mt-6 border border-line bg-paper p-6 text-sm",
						id: "invoice",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex flex-wrap items-start justify-between gap-4 border-b border-line pb-4",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
									className: "text-xl font-extrabold tracking-tight text-ink",
									children: "Invoice & Payment Receipt"
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
									className: "mt-0.5 text-xs text-mist",
									children: [
										data.policy.legal_name,
										" · ",
										data.policy.hub_address || "Coimbatore"
									]
								})] }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "text-left text-xs text-mist sm:text-right",
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsx("p", {
											className: "font-bold text-ink tabular-nums",
											children: data.publicCode
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("p", { children: data.customerName }),
										/* @__PURE__ */ import_jsx_runtime.jsx("p", {
											className: "tabular-nums",
											children: data.customerPhone
										}),
										data.customerEmail ? /* @__PURE__ */ import_jsx_runtime.jsx("p", { children: data.customerEmail }) : null
									]
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "mt-4 space-y-2",
								children: [
									quote.lines.map((l) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "flex justify-between gap-3",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
											className: "text-mist",
											children: t(lineLabel(l.code))
										}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
											className: "font-semibold tabular-nums",
											children: inr(l.paise)
										})]
									}, l.code)),
									quote.discountPaise ? /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "flex justify-between",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
											className: "text-mist",
											children: t("Discount")
										}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
											className: "font-semibold text-ok tabular-nums",
											children: ["−", inr(quote.discountPaise)]
										})]
									}) : null,
									/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "flex justify-between",
										children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
											className: "text-mist",
											children: [
												"GST (",
												quote.gstPct,
												"%)"
											]
										}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
											className: "font-semibold tabular-nums",
											children: inr(quote.gstPaise)
										})]
									}),
									/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "flex justify-between",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
											className: "text-mist",
											children: "Refundable security deposit"
										}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
											className: "font-semibold tabular-nums",
											children: inr(quote.depositPaise)
										})]
									}),
									/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "flex justify-between border-t border-obsidian pt-3 text-base font-extrabold",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: isConfirmedOrLater ? "Total billed" : "Payable now" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
											className: "tabular-nums",
											children: inr(quote.payableNowPaise)
										})]
									})
								]
							}),
							data.payments.length > 0 ? /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "mt-4 border-t border-line pt-3 text-xs text-mist",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "font-bold tracking-[0.06em] text-ink uppercase",
									children: "Payment Ledger"
								}), data.payments.map((p) => /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
									className: "mt-1 tabular-nums",
									children: [
										p.kind,
										" · ",
										/* @__PURE__ */ import_jsx_runtime.jsx("strong", { children: p.status }),
										" · ",
										inr(p.amount_paise),
										p.gateway ? ` · ${p.gateway}` : "",
										p.reference ? ` · Ref: ${p.reference}` : ""
									]
								}, p.id))]
							}) : null
						]
					}),
					data.status === "payment_due" ? /* @__PURE__ */ import_jsx_runtime.jsxs("section", {
						className: "no-print mt-8 space-y-4 border border-line bg-paper p-6",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(CreditCard, { className: "size-5 text-ink" }), /* @__PURE__ */ import_jsx_runtime.jsx("h2", {
									className: "text-xl font-extrabold tracking-tight text-ink",
									children: "Complete payment"
								})]
							}),
							data.razorpayConfigured ? /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "space-y-3",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
									className: "text-sm text-mist",
									children: [
										"Pay ",
										/* @__PURE__ */ import_jsx_runtime.jsx("strong", {
											className: "text-ink tabular-nums",
											children: inr(quote.payableNowPaise)
										}),
										" securely via Razorpay. Your booking is confirmed only after server-side payment verification."
									]
								}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
									type: "button",
									className: `${primaryBtn} w-full sm:w-auto`,
									disabled: busy,
									onClick: handleRazorpayPay,
									children: busy ? "Preparing checkout…" : `Pay ${inr(quote.payableNowPaise)} securely`
								})]
							}) : /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "border border-line bg-platinum p-3.5 text-xs text-mist",
								children: "Online payment gateway (Razorpay) is not configured yet in Admin → Integrations. You may submit your bank/UPI transfer reference below for desk confirmation."
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("form", {
								className: "space-y-3 border-t border-line pt-4",
								onSubmit: (e) => {
									e.preventDefault();
									setError("");
									submitPaymentReference({ data: {
										bookingId: data.id,
										token,
										reference
									} }).then(() => {
										setReference("");
										setNotice("Transfer reference submitted for desk confirmation.");
										return load();
									}).catch((err) => setError(err instanceof Error ? err.message : "Failed"));
								},
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
									className: "block text-sm",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
										className: "mb-1 block text-xs font-semibold tracking-[0.04em] text-mist uppercase",
										children: "Or submit UPI / bank transfer reference"
									}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
										className: "h-11 w-full border border-line bg-platinum px-3 text-sm outline-none focus:border-obsidian",
										value: reference,
										onChange: (e) => setReference(e.target.value),
										placeholder: "UTR / reference number",
										required: true
									})]
								}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
									className: ghostBtn,
									type: "submit",
									children: "Submit reference"
								})]
							})
						]
					}) : null,
					[
						"awaiting_approval",
						"payment_due",
						"confirmed",
						"preparing",
						"verification",
						"verification_rejected",
						"reserved"
					].includes(data.status) ? /* @__PURE__ */ import_jsx_runtime.jsxs("section", {
						className: "no-print mt-8 space-y-3 border border-line bg-paper p-6",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
								className: "text-lg font-extrabold tracking-tight text-ink",
								children: "Identity & Licence Documents"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-xs text-mist",
								children: "Upload clear copies of your driving licence and government ID for handover verification."
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "grid gap-4 sm:grid-cols-2",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(Doc, {
									kind: "licence",
									label: "Driving licence",
									bookingId: data.id,
									token,
									onDone: () => void load(),
									onError: setError
								}), /* @__PURE__ */ import_jsx_runtime.jsx(Doc, {
									kind: "identity",
									label: "Identity document",
									bookingId: data.id,
									token,
									onDone: () => void load(),
									onError: setError
								})]
							}),
							data.documents.length > 0 ? /* @__PURE__ */ import_jsx_runtime.jsx("ul", {
								className: "border-t border-line pt-3 text-xs text-mist",
								children: data.documents.map((d) => /* @__PURE__ */ import_jsx_runtime.jsxs("li", {
									className: "py-0.5",
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsx("strong", {
											className: "text-ink",
											children: d.kind
										}),
										": ",
										d.status,
										d.reviewer_note ? ` — ${d.reviewer_note}` : ""
									]
								}, d.id))
							}) : null
						]
					}) : null,
					/* @__PURE__ */ import_jsx_runtime.jsx(HandoverSheetDocument, { booking: data }),
					data.status === "handover" ? /* @__PURE__ */ import_jsx_runtime.jsx(SignaturePad, {
						defaultName: data.customerName,
						busy,
						onSign: (signerName, signatureData) => {
							setBusy(true);
							setError("");
							confirmHandover({ data: {
								id: data.id,
								token,
								signerName,
								signatureData
							} }).then(() => load()).catch((err) => setError(err instanceof Error ? err.message : "Could not confirm handover")).finally(() => setBusy(false));
						}
					}) : null,
					data.status === "active" ? /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "no-print mt-6 space-y-3 border border-line bg-paper p-5",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx("button", {
								className: primaryBtn,
								type: "button",
								disabled: busy,
								onClick: () => {
									setBusy(true);
									setError("");
									requestReturn({ data: {
										id: data.id,
										token
									} }).then(() => {
										setNotice("Return requested. Our desk will inspect and settle the vehicle.");
										return load();
									}).catch((err) => setError(err instanceof Error ? err.message : "Could not request return")).finally(() => setBusy(false));
								},
								children: t("Request return")
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
								className: "block text-sm",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "mb-1 block text-xs font-semibold tracking-[0.04em] text-mist uppercase",
									children: "Extend return time"
								}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
									type: "datetime-local",
									className: "h-11 w-full border border-line bg-platinum px-3 text-sm",
									value: extend || isoToIstLocal(data.returnAt),
									onChange: (e) => setExtend(e.target.value)
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("button", {
								className: ghostBtn,
								type: "button",
								onClick: () => void requestExtension({ data: {
									id: data.id,
									token,
									returnAt: istLocalToIso(extend || isoToIstLocal(data.returnAt))
								} }).then(() => {
									setNotice("Extension requested for desk approval.");
									return load();
								}).catch((err) => setError(err instanceof Error ? err.message : "Failed")),
								children: t("Request extension")
							})
						]
					}) : null,
					[
						"active",
						"returned",
						"inspection"
					].includes(data.status) ? /* @__PURE__ */ import_jsx_runtime.jsxs("section", {
						className: "no-print mt-6 border border-line bg-paper p-5 text-sm",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx("h3", {
								className: "text-base font-bold tracking-tight",
								children: "Accident-scene photograph"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "mt-1 text-xs text-mist",
								children: "Upload accident-scene photographs when it is safe to take them."
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("input", {
								type: "file",
								accept: "image/jpeg,image/png,image/webp",
								className: "mt-3 block text-xs",
								onChange: (e) => {
									const file = e.target.files?.[0];
									if (!file) return;
									const reader = new FileReader();
									reader.onload = () => {
										const raw = String(reader.result || "");
										const base64 = raw.includes(",") ? raw.split(",")[1] : raw;
										uploadAccidentPhoto({ data: {
											bookingId: data.id,
											token,
											mime: file.type,
											base64
										} }).then(() => {
											setNotice("Accident-scene photograph uploaded.");
											return load();
										}).catch((err) => setError(err instanceof Error ? err.message : "Could not upload photo"));
									};
									reader.readAsDataURL(file);
								}
							})
						]
					}) : null,
					data.photos.length ? /* @__PURE__ */ import_jsx_runtime.jsxs("section", {
						className: "no-print mt-6 text-sm",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("h3", {
							className: "text-base font-bold tracking-tight",
							children: "Inspection and accident photographs"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("ul", {
							className: "mt-2 flex flex-wrap gap-2",
							children: data.photos.map((p, i) => /* @__PURE__ */ import_jsx_runtime.jsx("li", { children: /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
								type: "button",
								className: ghostBtn,
								onClick: () => {
									readInspectionPhotoGuest({ data: {
										id: p.id,
										bookingId: data.id,
										token
									} }).then((file) => setPreview({
										...file,
										label: `${p.phase} #${i + 1}`
									})).catch((err) => setError(err instanceof Error ? err.message : "Could not open photo"));
								},
								children: [
									p.phase,
									" #",
									i + 1,
									" · View photo"
								]
							}) }, p.id))
						})]
					}) : null,
					[
						"awaiting_approval",
						"reserved",
						"verification",
						"verification_rejected",
						"payment_due",
						"confirmed",
						"preparing",
						"handover"
					].includes(data.status) ? /* @__PURE__ */ import_jsx_runtime.jsx("button", {
						className: `${ghostBtn} no-print mt-6`,
						type: "button",
						disabled: busy,
						onClick: () => {
							setBusy(true);
							setError("");
							cancelGuestBooking({ data: {
								id: data.id,
								token
							} }).then(() => {
								setNotice("Reservation cancelled.");
								return load();
							}).catch((err) => setError(err instanceof Error ? err.message : "Failed to cancel reservation")).finally(() => setBusy(false));
						},
						children: t("Cancel reservation")
					}) : null,
					data.refunds.map((r) => /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
						className: "mt-3 text-sm tabular-nums",
						children: [
							"Deposit refund ",
							inr(r.amount_paise),
							" · ",
							/* @__PURE__ */ import_jsx_runtime.jsx("strong", { children: r.status })
						]
					}, r.id)),
					data.adjustments.map((a) => /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
						className: "mt-1 text-sm text-mist tabular-nums",
						children: [
							a.kind,
							" · ",
							a.status,
							" · ",
							inr(a.amount_paise),
							typeof a.detail.note === "string" && a.detail.note ? ` — ${a.detail.note}` : ""
						]
					}, a.id)),
					/* @__PURE__ */ import_jsx_runtime.jsx("ol", {
						className: "mt-8 space-y-2 border-t border-line pt-5 text-xs text-mist",
						children: data.events.map((ev, i) => /* @__PURE__ */ import_jsx_runtime.jsxs("li", {
							className: "tabular-nums",
							children: [
								ev.at ? when(ev.at) : "",
								" — ",
								ev.note
							]
						}, i))
					})
				]
			}) : null
		]
	}), preview ? /* @__PURE__ */ import_jsx_runtime.jsx("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center bg-obsidian/80 p-4",
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "max-h-[90vh] max-w-2xl overflow-auto bg-paper p-4",
			children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "mb-3 flex items-center justify-between gap-4",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "text-sm font-semibold",
					children: preview.label
				}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
					type: "button",
					className: ghostBtn,
					onClick: () => setPreview(null),
					children: "Close"
				})]
			}), /* @__PURE__ */ import_jsx_runtime.jsx("img", {
				src: `data:${preview.mime};base64,${preview.base64}`,
				alt: preview.label,
				className: "max-h-[75vh] w-auto object-contain"
			})]
		})
	}) : null] });
}
function Doc({ kind, label, bookingId, token, onDone, onError }) {
	return /* @__PURE__ */ import_jsx_runtime.jsxs("label", {
		className: "block border border-line bg-platinum p-3 text-xs",
		children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
			className: "mb-1.5 block font-semibold tracking-[0.04em] text-ink uppercase",
			children: label
		}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
			type: "file",
			accept: "image/jpeg,image/png,image/webp,application/pdf",
			className: "block w-full text-xs",
			onChange: (e) => {
				const file = e.target.files?.[0];
				if (!file) return;
				const reader = new FileReader();
				reader.onload = () => {
					const raw = String(reader.result || "");
					const base64 = raw.includes(",") ? raw.split(",")[1] : raw;
					uploadDocument({ data: {
						bookingId,
						token,
						kind,
						filename: file.name,
						mime: file.type,
						base64
					} }).then(() => onDone()).catch((err) => onError(err instanceof Error ? err.message : "Upload failed"));
				};
				reader.readAsDataURL(file);
			}
		})]
	});
}
export { BookingPage as component };
