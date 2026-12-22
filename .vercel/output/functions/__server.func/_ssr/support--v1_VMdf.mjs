import { o as __toESM } from "../_runtime.mjs";
import { h as require_react, m as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { S as createSupport, St as useI18n } from "./router-CjqK-1ym.mjs";
import { i as ghostBtn, o as primaryBtn, r as Shell } from "./shell-DdE17GqY.mjs";
// node_modules/.nitro/vite/services/ssr/assets/support--v1_VMdf.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function SupportPage() {
	const { t } = useI18n();
	const [category, setCategory] = import_react.useState("support");
	const [contactName, setContactName] = import_react.useState("");
	const [contactPhone, setContactPhone] = import_react.useState("");
	const [contactEmail, setContactEmail] = import_react.useState("");
	const [bookingCode, setBookingCode] = import_react.useState("");
	const [message, setMessage] = import_react.useState("");
	const [busy, setBusy] = import_react.useState(false);
	const [error, setError] = import_react.useState("");
	const [sentId, setSentId] = import_react.useState("");
	return /* @__PURE__ */ import_jsx_runtime.jsxs(Shell, { children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
		className: "bg-obsidian text-platinum",
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "mx-auto max-w-2xl px-4 py-12 sm:px-6",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "text-xs font-bold tracking-[0.2em] text-silver uppercase",
					children: "Desk & Roadside"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
					className: "mt-2 text-4xl font-extrabold tracking-tight text-paper",
					children: t("Roadside and the desk")
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "mt-2 text-sm text-silver",
					children: "Send a request directly without signing in. Include your Booking ID for active trips."
				})
			]
		})
	}), /* @__PURE__ */ import_jsx_runtime.jsx("main", {
		className: "mx-auto max-w-2xl px-4 py-10 sm:px-6",
		children: sentId ? /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "mb-6 border border-ok/40 bg-paper p-6 text-sm",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "text-xs font-bold tracking-[0.14em] text-ok uppercase",
					children: "Request received"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
					className: "mt-2 text-ink",
					children: [
						"Our operations desk has received your message. Reference:",
						" ",
						/* @__PURE__ */ import_jsx_runtime.jsx("strong", {
							className: "font-bold tabular-nums",
							children: sentId.slice(0, 8).toUpperCase()
						})
					]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("button", {
					type: "button",
					className: `${ghostBtn} mt-4`,
					onClick: () => {
						setSentId("");
						setMessage("");
					},
					children: "Send another request"
				})
			]
		}) : /* @__PURE__ */ import_jsx_runtime.jsxs("form", {
			className: "space-y-4 border border-line bg-paper p-6",
			onSubmit: (e) => {
				e.preventDefault();
				setError("");
				setBusy(true);
				createSupport({ data: {
					category,
					contactName,
					contactPhone,
					contactEmail,
					bookingCode,
					message
				} }).then((res) => {
					setSentId(res.id);
				}).catch((err) => setError(err instanceof Error ? err.message : "Could not send request")).finally(() => setBusy(false));
			},
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex flex-wrap gap-2",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("button", {
						type: "button",
						className: category === "support" ? primaryBtn : ghostBtn,
						onClick: () => setCategory("support"),
						children: t("General support")
					}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
						type: "button",
						className: category === "roadside" ? primaryBtn : ghostBtn,
						onClick: () => setCategory("roadside"),
						children: t("Roadside assistance")
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "grid gap-4 sm:grid-cols-2",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
						className: "block text-sm",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "mb-1.5 block text-xs font-semibold tracking-[0.04em] text-mist uppercase",
							children: t("Full name")
						}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
							className: "h-11 w-full border border-line bg-platinum px-3 text-sm outline-none focus:border-obsidian",
							value: contactName,
							onChange: (e) => setContactName(e.target.value),
							required: true
						})]
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("label", {
						className: "block text-sm",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "mb-1.5 block text-xs font-semibold tracking-[0.04em] text-mist uppercase",
							children: t("Mobile number")
						}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
							type: "tel",
							className: "h-11 w-full border border-line bg-platinum px-3 text-sm outline-none focus:border-obsidian",
							value: contactPhone,
							onChange: (e) => setContactPhone(e.target.value),
							placeholder: "+91 98...",
							required: true
						})]
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "grid gap-4 sm:grid-cols-2",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
						className: "block text-sm",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "mb-1.5 block text-xs font-semibold tracking-[0.04em] text-mist uppercase",
							children: t("Email (optional)")
						}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
							type: "email",
							className: "h-11 w-full border border-line bg-platinum px-3 text-sm outline-none focus:border-obsidian",
							value: contactEmail,
							onChange: (e) => setContactEmail(e.target.value)
						})]
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("label", {
						className: "block text-sm",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "mb-1.5 block text-xs font-semibold tracking-[0.04em] text-mist uppercase",
							children: t("Booking ID (optional)")
						}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
							className: "h-11 w-full border border-line bg-platinum px-3 text-sm uppercase outline-none focus:border-obsidian",
							value: bookingCode,
							onChange: (e) => setBookingCode(e.target.value.toUpperCase()),
							placeholder: "JPR-2612-XXXX"
						})]
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
					className: "block text-sm",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
						className: "mb-1.5 block text-xs font-semibold tracking-[0.04em] text-mist uppercase",
						children: t("Message")
					}), /* @__PURE__ */ import_jsx_runtime.jsx("textarea", {
						className: "min-h-28 w-full border border-line bg-platinum px-3 py-2 text-sm outline-none focus:border-obsidian",
						value: message,
						onChange: (e) => setMessage(e.target.value),
						required: true
					})]
				}),
				error ? /* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "text-sm font-medium text-danger",
					children: error
				}) : null,
				/* @__PURE__ */ import_jsx_runtime.jsx("button", {
					className: primaryBtn,
					disabled: busy,
					type: "submit",
					children: busy ? "Sending…" : t("Send request")
				})
			]
		})
	})] });
}
export { SupportPage as component };
