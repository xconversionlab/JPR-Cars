import { o as __toESM } from "../_runtime.mjs";
import { d as Navigate, h as require_react, m as require_jsx_runtime, u as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { D as getMyBooking, H as readInspectionPhoto, X as requestReturn, Y as requestExtension, dt as uploadAccidentPhoto, f as cancelMyBooking, ft as uploadDocument, h as confirmHandover, mt as useI18n, r as Route$4, u as addReview, ut as submitPaymentReference } from "./router-DX9iuUQ6.mjs";
import { a as statusLabel, i as lineLabel, n as isoToIstLocal, o as when, r as istLocalToIso, t as inr } from "./format-CQO4T6qy.mjs";
import { l as primaryBtn, n as CarImage, r as Shell, s as ghostBtn, u as useCurrentUserState } from "./shell-CaPY8koQ.mjs";
import { n as HandoverSheetDocument, r as SignaturePad } from "./handover-sheet-B8EddXRQ.mjs";
// node_modules/.nitro/vite/services/ssr/assets/bookings._id-Kv7ekzvH.js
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
	const { id } = Route$4.useParams();
	const { user, isPending } = useCurrentUserState();
	const { t } = useI18n();
	const [data, setData] = import_react.useState(null);
	const [error, setError] = import_react.useState("");
	const [busy, setBusy] = import_react.useState(false);
	const [reference, setReference] = import_react.useState("");
	const [extend, setExtend] = import_react.useState("");
	const [review, setReview] = import_react.useState("");
	const [rating, setRating] = import_react.useState(5);
	const [preview, setPreview] = import_react.useState(null);
	const load = () => getMyBooking({ data: { id } }).then(setData).catch((err) => setError(err instanceof Error ? err.message : "Could not load"));
	import_react.useEffect(() => {
		if (user) load();
	}, [user?.id, id]);
	if (isPending) return /* @__PURE__ */ import_jsx_runtime.jsx(Shell, { children: /* @__PURE__ */ import_jsx_runtime.jsx("p", {
		className: "px-4 py-16",
		children: "…"
	}) });
	if (!user) return /* @__PURE__ */ import_jsx_runtime.jsx(Navigate, { to: "/login" });
	const quote = data?.quote;
	const step = data ? STEPS.indexOf(data.status) : -1;
	return /* @__PURE__ */ import_jsx_runtime.jsxs(Shell, { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("main", {
		className: "mx-auto max-w-3xl px-4 py-10",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsx(Link, {
				to: "/account",
				className: "text-sm text-mist",
				children: t("Account")
			}),
			error ? /* @__PURE__ */ import_jsx_runtime.jsx("p", {
				className: "mt-4 text-sm text-danger",
				children: error
			}) : null,
			!data ? /* @__PURE__ */ import_jsx_runtime.jsx("p", {
				className: "mt-6 text-sm text-mist",
				children: "…"
			}) : null,
			data && quote ? /* @__PURE__ */ import_jsx_runtime.jsxs("article", { children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "mt-4 text-xs font-bold uppercase tracking-[0.18em] tabular-nums text-mist",
					children: data.publicCode
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
					className: "mt-1 text-4xl font-extrabold tracking-tight sm:text-5xl",
					children: data.modelName
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
					className: "mt-2 text-sm",
					children: [
						t(statusLabel(data.status)),
						" · ",
						data.registration ?? t("Unassigned"),
						" · ",
						data.locationName
					]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
					className: "text-sm text-mist",
					children: [
						when(data.pickupAt),
						" → ",
						when(data.returnAt)
					]
				}),
				data.transitHours > 0 ? /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
					className: "text-xs text-mist",
					children: [
						t("Road-time block"),
						": ",
						when(data.blockStartAt),
						" → ",
						when(data.blockEndAt),
						" (",
						data.transitHours,
						"h each way)"
					]
				}) : null,
				data.expiresAt && ["reserved", "payment_due"].includes(data.status) ? /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
					className: "mt-2 text-sm",
					children: ["Hold until ", when(data.expiresAt)]
				}) : null,
				/* @__PURE__ */ import_jsx_runtime.jsx("ol", {
					className: "no-print mt-6 flex gap-2 overflow-x-auto text-xs text-mist",
					children: STEPS.map((s, i) => /* @__PURE__ */ import_jsx_runtime.jsx("li", {
						className: i <= step ? "font-semibold text-ink" : "",
						children: t(statusLabel(s))
					}, s))
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "mt-6 overflow-hidden border border-line bg-obsidian",
					children: /* @__PURE__ */ import_jsx_runtime.jsx(CarImage, {
						src: data.hero,
						alt: data.modelName,
						className: "aspect-[3/2] w-full object-cover"
					})
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
					className: "mt-6 space-y-1 border border-line bg-paper p-5 text-sm",
					id: "invoice",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
							className: "text-xl font-extrabold tracking-tight",
							children: t("Invoice")
						}),
						quote.lines.map((l) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex justify-between",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: t(lineLabel(l.code)) }), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "tabular-nums",
								children: inr(l.paise)
							})]
						}, l.code)),
						quote.discountPaise ? /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex justify-between",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: t("Discount") }), /* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: ["−", inr(quote.discountPaise)] })]
						}) : null,
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex justify-between",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [
								t("Tax"),
								" (",
								quote.gstPct,
								"%)"
							] }), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "tabular-nums",
								children: inr(quote.gstPaise)
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex justify-between",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: t("Deposit") }), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "tabular-nums",
								children: inr(quote.depositPaise)
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex justify-between border-t border-line pt-2",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: t("Payable now") }), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "tabular-nums",
								children: inr(quote.payableNowPaise)
							})]
						})
					]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("button", {
					type: "button",
					className: `${ghostBtn} no-print mt-3`,
					onClick: () => window.print(),
					children: t("Invoice")
				}),
				[
					"reserved",
					"verification",
					"verification_rejected"
				].includes(data.status) ? /* @__PURE__ */ import_jsx_runtime.jsxs("section", {
					className: "no-print mt-8 space-y-3",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx(Doc, {
							kind: "licence",
							label: t("Driving licence"),
							bookingId: data.id,
							onDone: () => void load(),
							onError: setError
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx(Doc, {
							kind: "identity",
							label: t("Identity document"),
							bookingId: data.id,
							onDone: () => void load(),
							onError: setError
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("ul", {
							className: "text-sm",
							children: data.documents.map((d) => /* @__PURE__ */ import_jsx_runtime.jsxs("li", { children: [
								d.kind,
								": ",
								d.status,
								d.reviewer_note ? ` — ${d.reviewer_note}` : ""
							] }, d.id))
						})
					]
				}) : null,
				data.status === "payment_due" ? /* @__PURE__ */ import_jsx_runtime.jsxs("form", {
					className: "no-print mt-8 space-y-3",
					onSubmit: (e) => {
						e.preventDefault();
						submitPaymentReference({ data: {
							bookingId: data.id,
							reference
						} }).then(() => load()).catch((err) => setError(err instanceof Error ? err.message : "Failed"));
					},
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-sm",
							children: t("Payment is not captured in the browser. Submit the reference from your transfer. The desk confirms the exact amount before the car is confirmed.")
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
							className: "block text-sm",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "mb-1 block text-mist",
								children: t("Payment reference")
							}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
								className: "h-11 w-full border border-line px-3",
								value: reference,
								onChange: (e) => setReference(e.target.value),
								required: true
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("button", {
							className: primaryBtn,
							type: "submit",
							children: t("Submit reference")
						})
					]
				}) : null,
				data.payments.map((p) => /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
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
				/* @__PURE__ */ import_jsx_runtime.jsx(HandoverSheetDocument, { booking: data }),
				data.status === "handover" ? /* @__PURE__ */ import_jsx_runtime.jsx(SignaturePad, {
					defaultName: data.customerName,
					busy,
					onSign: (signerName, signatureData) => {
						setBusy(true);
						setError("");
						confirmHandover({ data: {
							id: data.id,
							signerName,
							signatureData
						} }).then(() => load()).catch((err) => setError(err instanceof Error ? err.message : "Could not confirm handover")).finally(() => setBusy(false));
					}
				}) : null,
				data.status === "active" ? /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "no-print mt-6 space-y-3",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("button", {
							className: primaryBtn,
							type: "button",
							onClick: () => void requestReturn({ data: { id: data.id } }).then(() => load()),
							children: t("Request return")
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
							className: "block text-sm",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "mb-1 block text-mist",
								children: t("Return")
							}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
								type: "datetime-local",
								className: "h-11 w-full border border-line px-3",
								value: extend || isoToIstLocal(data.returnAt),
								onChange: (e) => setExtend(e.target.value)
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("button", {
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
					"active",
					"returned",
					"inspection"
				].includes(data.status) ? /* @__PURE__ */ import_jsx_runtime.jsxs("section", {
					className: "no-print mt-6 border border-line p-4 text-sm",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("h3", {
							className: "text-base font-bold tracking-tight",
							children: t("Accident-scene photograph")
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "mt-1 text-xs text-mist",
							children: t("Upload accident-scene photographs when it is safe to take them.")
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
										mime: file.type,
										base64
									} }).then(() => load()).catch((err) => setError(err instanceof Error ? err.message : "Could not upload photo"));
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
						children: t("Inspection and accident photographs")
					}), /* @__PURE__ */ import_jsx_runtime.jsx("ul", {
						className: "mt-2 flex flex-wrap gap-2",
						children: data.photos.map((p, i) => /* @__PURE__ */ import_jsx_runtime.jsx("li", { children: /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
							type: "button",
							className: ghostBtn,
							onClick: () => {
								readInspectionPhoto({ data: { id: p.id } }).then((file) => setPreview({
									...file,
									label: `${p.phase} #${i + 1}`
								})).catch((err) => setError(err instanceof Error ? err.message : "Could not open photo"));
							},
							children: [
								p.phase,
								" #",
								i + 1,
								" · ",
								t("View photo")
							]
						}) }, p.id))
					})]
				}) : null,
				[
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
					onClick: () => void cancelMyBooking({ data: { id: data.id } }).then(() => load()).catch((err) => setError(err instanceof Error ? err.message : "Failed")),
					children: t("Cancel reservation")
				}) : null,
				data.refunds.map((r) => /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
					className: "mt-3 text-sm",
					children: [
						t("Deposit"),
						" ",
						inr(r.amount_paise),
						" · ",
						r.status
					]
				}, r.id)),
				data.adjustments.map((a) => /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
					className: "mt-1 text-sm text-mist",
					children: [
						a.kind,
						" · ",
						a.status,
						" · ",
						inr(a.amount_paise),
						typeof a.detail.note === "string" && a.detail.note ? ` — ${a.detail.note}` : ""
					]
				}, a.id)),
				data.status === "completed" && !data.review ? /* @__PURE__ */ import_jsx_runtime.jsxs("form", {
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
						/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
							className: "text-xl font-extrabold tracking-tight",
							children: t("Review")
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("input", {
							type: "number",
							min: 1,
							max: 5,
							className: "h-11 w-24 border border-line px-3",
							value: rating,
							onChange: (e) => setRating(Number(e.target.value))
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("textarea", {
							className: "min-h-24 w-full border border-line px-3 py-2",
							value: review,
							onChange: (e) => setReview(e.target.value),
							required: true
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("button", {
							className: primaryBtn,
							type: "submit",
							children: t("Send")
						})
					]
				}) : null,
				/* @__PURE__ */ import_jsx_runtime.jsx("ol", {
					className: "mt-8 space-y-2 text-sm text-mist",
					children: data.events.map((ev, i) => /* @__PURE__ */ import_jsx_runtime.jsxs("li", { children: [
						ev.at ? when(ev.at) : "",
						" — ",
						ev.note
					] }, i))
				})
			] }) : null
		]
	}), preview ? /* @__PURE__ */ import_jsx_runtime.jsx("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center bg-obsidian/80 p-4",
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "max-h-[90vh] max-w-2xl overflow-auto bg-paper p-4",
			children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "mb-3 flex items-center justify-between gap-4",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "text-sm",
					children: preview.label
				}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
					type: "button",
					className: ghostBtn,
					onClick: () => setPreview(null),
					children: t("Close")
				})]
			}), /* @__PURE__ */ import_jsx_runtime.jsx("img", {
				src: `data:${preview.mime};base64,${preview.base64}`,
				alt: preview.label,
				className: "max-h-[75vh] w-auto object-contain"
			})]
		})
	}) : null] });
}
function Doc({ kind, label, bookingId, onDone, onError }) {
	const { t } = useI18n();
	return /* @__PURE__ */ import_jsx_runtime.jsxs("label", {
		className: "block text-sm",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsx("span", {
				className: "mb-1 block text-mist",
				children: label
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("input", {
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
						} }).then(onDone).catch((err) => onError(err instanceof Error ? err.message : "Upload failed"));
					};
					reader.readAsDataURL(file);
				}
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("span", {
				className: "ml-2",
				children: t("Upload")
			})
		]
	});
}
export { BookingPage as component };
