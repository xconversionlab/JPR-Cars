import { o as __toESM } from "../_runtime.mjs";
import { f as useNavigate, h as require_react, m as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as ShieldAlert, y as CircleCheck } from "../_libs/lucide-react.mjs";
import { bt as verifyLookupOtp, ut as sendLookupOtp } from "./router-CjqK-1ym.mjs";
import { i as ghostBtn, o as primaryBtn, r as Shell } from "./shell-DdE17GqY.mjs";
// node_modules/.nitro/vite/services/ssr/assets/bookings.lookup-CL8A4JKS.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function LookupPage() {
	const navigate = useNavigate();
	const [bookingCode, setBookingCode] = import_react.useState("");
	const [phone, setPhone] = import_react.useState("");
	const [challengeId, setChallengeId] = import_react.useState("");
	const [maskedPhone, setMaskedPhone] = import_react.useState("");
	const [code, setCode] = import_react.useState("");
	const [busy, setBusy] = import_react.useState(false);
	const [error, setError] = import_react.useState("");
	const [msg, setMsg] = import_react.useState("");
	const handleSend = (e) => {
		e.preventDefault();
		setBusy(true);
		setError("");
		setMsg("");
		sendLookupOtp({ data: {
			bookingCode: bookingCode.trim().toUpperCase(),
			phone: phone.trim()
		} }).then((res) => {
			setChallengeId(res.challengeId);
			setMaskedPhone(res.phone);
			setMsg(`SMS OTP sent to ${res.phone}.`);
		}).catch((err) => setError(err instanceof Error ? err.message : "Could not send OTP.")).finally(() => setBusy(false));
	};
	const handleVerify = (e) => {
		e.preventDefault();
		setBusy(true);
		setError("");
		verifyLookupOtp({ data: {
			bookingCode: bookingCode.trim().toUpperCase(),
			challengeId,
			phone: phone.trim(),
			code: code.trim()
		} }).then((res) => {
			navigate({
				to: "/bookings/$id",
				params: { id: res.id },
				search: { token: res.token }
			});
		}).catch((err) => setError(err instanceof Error ? err.message : "Invalid OTP.")).finally(() => setBusy(false));
	};
	return /* @__PURE__ */ import_jsx_runtime.jsxs(Shell, { children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
		className: "bg-obsidian text-platinum",
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "mx-auto max-w-md px-4 py-12 sm:px-6",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "text-xs font-bold tracking-[0.2em] text-silver uppercase",
					children: "No Account Needed"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
					className: "mt-2 text-3xl font-extrabold tracking-tight text-paper sm:text-4xl",
					children: "Find booking"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "mt-2 text-sm text-silver",
					children: "Verify your booking mobile number with SMS OTP to open your receipt, handover sheet, or payment status."
				})
			]
		})
	}), /* @__PURE__ */ import_jsx_runtime.jsx("main", {
		className: "mx-auto max-w-md px-4 py-10 sm:px-6",
		children: !challengeId ? /* @__PURE__ */ import_jsx_runtime.jsxs("form", {
			className: "space-y-4 border border-line bg-paper p-6",
			onSubmit: handleSend,
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
					className: "block text-sm",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
						className: "mb-1.5 block text-xs font-semibold tracking-[0.04em] text-mist uppercase",
						children: "Booking ID"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
						className: "h-11 w-full border border-line bg-platinum px-3 text-sm uppercase tabular-nums outline-none focus:border-obsidian",
						value: bookingCode,
						onChange: (e) => setBookingCode(e.target.value.toUpperCase()),
						placeholder: "JPR-2612-XXXX",
						required: true
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
					className: "block text-sm",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
						className: "mb-1.5 block text-xs font-semibold tracking-[0.04em] text-mist uppercase",
						children: "Mobile number"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
						type: "tel",
						className: "h-11 w-full border border-line bg-platinum px-3 text-sm outline-none focus:border-obsidian",
						value: phone,
						onChange: (e) => setPhone(e.target.value),
						placeholder: "+91 9876543210",
						required: true
					})]
				}),
				error ? /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
					className: "flex items-start gap-2 text-xs font-medium text-danger",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(ShieldAlert, { className: "mt-0.5 size-3.5 shrink-0" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: error })]
				}) : null,
				/* @__PURE__ */ import_jsx_runtime.jsx("button", {
					type: "submit",
					className: `${primaryBtn} w-full`,
					disabled: busy,
					children: busy ? "Sending OTP…" : "Send SMS OTP"
				})
			]
		}) : /* @__PURE__ */ import_jsx_runtime.jsxs("form", {
			className: "space-y-4 border border-line bg-paper p-6",
			onSubmit: handleVerify,
			children: [
				msg ? /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
					className: "flex items-center gap-2 text-xs font-medium text-ok",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(CircleCheck, { className: "size-4 shrink-0" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: msg })]
				}) : null,
				/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
					className: "text-xs text-mist",
					children: [
						"Booking ",
						/* @__PURE__ */ import_jsx_runtime.jsx("strong", {
							className: "text-ink tabular-nums",
							children: bookingCode
						}),
						" · Sent to ",
						maskedPhone
					]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
					className: "block text-sm",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
						className: "mb-1.5 block text-xs font-semibold tracking-[0.04em] text-mist uppercase",
						children: "6-digit OTP"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
						inputMode: "numeric",
						maxLength: 6,
						className: "h-11 w-full border border-line bg-platinum px-3 text-center text-lg font-bold tracking-[0.3em] tabular-nums outline-none focus:border-obsidian",
						value: code,
						onChange: (e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6)),
						placeholder: "000000",
						required: true
					})]
				}),
				error ? /* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "text-xs font-medium text-danger",
					children: error
				}) : null,
				/* @__PURE__ */ import_jsx_runtime.jsx("button", {
					type: "submit",
					className: `${primaryBtn} w-full`,
					disabled: busy || code.length < 4,
					children: busy ? "Verifying…" : "Open booking"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("button", {
					type: "button",
					className: `${ghostBtn} w-full text-xs`,
					onClick: () => {
						setChallengeId("");
						setCode("");
						setError("");
						setMsg("");
					},
					children: "Change Booking ID or number"
				})
			]
		})
	})] });
}
export { LookupPage as component };
