import { o as __toESM } from "../_runtime.mjs";
import { Jt as require_react, S as require_jsx_runtime, v as Link, y as Navigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { G as requestReturn, W as requestExtension, d as cancelMyBooking, it as useI18n, l as addReview, m as confirmHandover, nt as submitPaymentReference, r as Route$3, rt as uploadDocument, w as getMyBooking } from "./router-DZ4O3LqS.mjs";
import { a as statusLabel, i as lineLabel, n as isoToIstLocal, o as when, r as istLocalToIso, t as inr } from "./format-BUIfBGNc.mjs";
import { a as primaryBtn, i as ghostBtn, o as useCurrentUserState, t as Shell } from "./shell-B6w0cJ2w.mjs";
// node_modules/.nitro/vite/services/ssr/assets/bookings._id-DqmGRuWe.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var STEPS = [
	"reserved",
	"verification",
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
function BookingPage() {
	const { id } = Route$3.useParams();
	const { user, isPending } = useCurrentUserState();
	const { t } = useI18n();
	const [data, setData] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)("");
	const [reference, setReference] = (0, import_react.useState)("");
	const [extend, setExtend] = (0, import_react.useState)("");
	const [review, setReview] = (0, import_react.useState)("");
	const [rating, setRating] = (0, import_react.useState)(5);
	const load = () => getMyBooking({ data: { id } }).then(setData).catch((err) => setError(err instanceof Error ? err.message : "Could not load"));
	(0, import_react.useEffect)(() => {
		if (user) load();
	}, [user?.id, id]);
	if (isPending) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "px-4 py-16",
		children: "…"
	}) });
	if (!user) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigate, { to: "/login" });
	const quote = data?.quote;
	const step = data ? STEPS.indexOf(data.status) : -1;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto max-w-3xl px-4 py-10",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/account",
				className: "text-sm text-mist",
				children: t("Account")
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-4 text-sm text-danger",
				children: error
			}) : null,
			!data ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-6 text-sm text-mist",
				children: "…"
			}) : null,
			data && quote ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 text-xs tracking-widest text-champagne",
					children: data.publicCode
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif text-5xl",
					children: data.modelName
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-2 text-sm",
					children: [
						t(statusLabel(data.status)),
						" · ",
						data.registration ?? "Unassigned",
						" · ",
						data.locationName
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm text-mist",
					children: [
						when(data.pickupAt),
						" → ",
						when(data.returnAt)
					]
				}),
				data.expiresAt && ["reserved", "payment_due"].includes(data.status) ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-2 text-sm",
					children: ["Hold until ", when(data.expiresAt)]
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
					className: "no-print mt-6 flex gap-2 overflow-x-auto text-xs text-mist",
					children: STEPS.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: i <= step ? "text-ink" : "",
						children: t(statusLabel(s))
					}, s))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: data.hero,
					alt: "",
					className: "mt-6 aspect-3/2 w-full object-cover"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "mt-6 space-y-1 text-sm",
					id: "invoice",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-serif text-2xl",
							children: t("Invoice")
						}),
						quote.lines.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t(lineLabel(l.code)) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "tabular-nums",
								children: inr(l.paise)
							})]
						}, l.code)),
						quote.discountPaise ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("Discount") }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["−", inr(quote.discountPaise)] })]
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("Tax") }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "tabular-nums",
								children: inr(quote.gstPaise)
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("Deposit") }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "tabular-nums",
								children: inr(quote.depositPaise)
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between border-t border-line pt-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("Payable now") }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "tabular-nums",
								children: inr(quote.payableNowPaise)
							})]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: `${ghostBtn} no-print mt-3`,
					onClick: () => window.print(),
					children: t("Invoice")
				}),
				[
					"reserved",
					"verification",
					"verification_rejected"
				].includes(data.status) ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "no-print mt-8 space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Doc, {
							kind: "licence",
							label: t("Driving licence"),
							bookingId: data.id,
							onDone: () => void load()
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Doc, {
							kind: "identity",
							label: t("Identity document"),
							bookingId: data.id,
							onDone: () => void load()
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "text-sm",
							children: data.documents.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
								d.kind,
								": ",
								d.status,
								d.reviewer_note ? ` — ${d.reviewer_note}` : ""
							] }, d.id))
						})
					]
				}) : null,
				data.status === "payment_due" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					className: "no-print mt-8 space-y-3",
					onSubmit: (e) => {
						e.preventDefault();
						submitPaymentReference({ data: {
							bookingId: data.id,
							reference
						} }).then(() => load()).catch((err) => setError(err instanceof Error ? err.message : "Failed"));
					},
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm",
							children: t("Payment is not captured in the browser. Submit the reference from your transfer. The desk confirms the exact amount before the car is confirmed.")
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "mb-1 block text-mist",
								children: t("Payment reference")
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: "h-11 w-full border border-line px-3",
								value: reference,
								onChange: (e) => setReference(e.target.value),
								required: true
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							className: primaryBtn,
							type: "submit",
							children: t("Submit reference")
						})
					]
				}) : null,
				data.payments.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-2 text-sm text-mist",
					children: [
						p.kind,
						" · ",
						p.status,
						" · ",
						inr(p.amount_paise),
						p.reference ? ` · ${p.reference}` : ""
					]
				}, p.id)),
				data.status === "handover" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: `${primaryBtn} no-print mt-6`,
					type: "button",
					onClick: () => void confirmHandover({ data: { id: data.id } }).then(() => load()),
					children: t("I have the car")
				}) : null,
				data.status === "active" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "no-print mt-6 space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							className: primaryBtn,
							type: "button",
							onClick: () => void requestReturn({ data: { id: data.id } }).then(() => load()),
							children: t("Request return")
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "mb-1 block text-mist",
								children: t("Return")
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "datetime-local",
								className: "h-11 w-full border border-line px-3",
								value: extend || isoToIstLocal(data.returnAt),
								onChange: (e) => setExtend(e.target.value)
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							className: ghostBtn,
							type: "button",
							onClick: () => void requestExtension({ data: {
								id: data.id,
								returnAt: istLocalToIso(extend || isoToIstLocal(data.returnAt))
							} }).then(() => load()).catch((err) => setError(err instanceof Error ? err.message : "Failed")),
							children: t("Request extension")
						})
					]
				}) : null,
				[
					"reserved",
					"verification",
					"verification_rejected",
					"payment_due",
					"confirmed",
					"preparing",
					"handover"
				].includes(data.status) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: `${ghostBtn} no-print mt-6`,
					type: "button",
					onClick: () => void cancelMyBooking({ data: { id: data.id } }).then(() => load()).catch((err) => setError(err instanceof Error ? err.message : "Failed")),
					children: t("Cancel reservation")
				}) : null,
				data.refunds.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-3 text-sm",
					children: [
						t("Deposit"),
						" ",
						inr(r.amount_paise),
						" · ",
						r.status
					]
				}, r.id)),
				data.adjustments.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-1 text-sm text-mist",
					children: [
						a.kind,
						" · ",
						a.status,
						" · ",
						inr(a.amount_paise)
					]
				}, a.id)),
				data.status === "completed" && !data.review ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					className: "no-print mt-6 space-y-2",
					onSubmit: (e) => {
						e.preventDefault();
						addReview({ data: {
							id: data.id,
							rating,
							body: review
						} }).then(() => load());
					},
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-serif text-2xl",
							children: t("Review")
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "number",
							min: 1,
							max: 5,
							className: "h-11 w-24 border border-line px-3",
							value: rating,
							onChange: (e) => setRating(Number(e.target.value))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							className: "min-h-24 w-full border border-line px-3 py-2",
							value: review,
							onChange: (e) => setReview(e.target.value),
							required: true
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							className: primaryBtn,
							type: "submit",
							children: t("Send")
						})
					]
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
					className: "mt-8 space-y-2 text-sm text-mist",
					children: data.events.map((ev, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
						ev.at ? when(ev.at) : "",
						" — ",
						ev.note
					] }, i))
				})
			] }) : null
		]
	}) });
}
function Doc({ kind, label, bookingId, onDone }) {
	const { t } = useI18n();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "block text-sm",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "mb-1 block text-mist",
				children: label
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				type: "file",
				accept: "image/jpeg,image/png,image/webp,application/pdf",
				onChange: (e) => {
					const file = e.target.files?.[0];
					if (!file) return;
					const reader = new FileReader();
					reader.onload = () => {
						const raw = String(reader.result || "");
						const base64 = raw.includes(",") ? raw.split(",")[1] : raw;
						uploadDocument({ data: {
							bookingId,
							kind,
							filename: file.name,
							mime: file.type,
							base64
						} }).then(onDone);
					};
					reader.readAsDataURL(file);
				}
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "ml-2",
				children: t("Upload")
			})
		]
	});
}
export { BookingPage as component };
