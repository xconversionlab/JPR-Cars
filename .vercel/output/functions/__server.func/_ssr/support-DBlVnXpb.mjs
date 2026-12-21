import { o as __toESM } from "../_runtime.mjs";
import { h as require_react, m as require_jsx_runtime, u as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { M as mySupport, mt as useI18n, y as createSupport } from "./router-DX9iuUQ6.mjs";
import { l as primaryBtn, r as Shell, s as ghostBtn, u as useCurrentUserState } from "./shell-CaPY8koQ.mjs";
// node_modules/.nitro/vite/services/ssr/assets/support-DBlVnXpb.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function SupportPage() {
	const { t } = useI18n();
	const { user, isPending } = useCurrentUserState();
	const [category, setCategory] = import_react.useState("support");
	const [message, setMessage] = import_react.useState("");
	const [bookingId, setBookingId] = import_react.useState("");
	const [error, setError] = import_react.useState("");
	const [rows, setRows] = import_react.useState([]);
	import_react.useEffect(() => {
		if (!user) return;
		mySupport().then(setRows).catch(() => setRows([]));
	}, [user?.id]);
	return /* @__PURE__ */ import_jsx_runtime.jsxs(Shell, { children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
		className: "bg-obsidian text-platinum",
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "mx-auto max-w-2xl px-4 py-12 sm:px-6",
			children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
				className: "text-xs font-bold tracking-[0.2em] text-silver uppercase",
				children: "Desk & Roadside"
			}), /* @__PURE__ */ import_jsx_runtime.jsx("h1", {
				className: "mt-2 text-4xl font-extrabold tracking-tight text-paper",
				children: t("Roadside and the desk")
			})]
		})
	}), /* @__PURE__ */ import_jsx_runtime.jsxs("main", {
		className: "mx-auto max-w-2xl px-4 py-10 sm:px-6",
		children: [
			isPending ? /* @__PURE__ */ import_jsx_runtime.jsx("p", {
				className: "text-sm text-mist",
				children: "Loading…"
			}) : null,
			!isPending && !user ? /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "border border-line bg-paper p-6 text-sm",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "text-mist",
					children: "Sign in to message the operations desk or track roadside requests."
				}), /* @__PURE__ */ import_jsx_runtime.jsx(Link, {
					className: `${primaryBtn} mt-4`,
					to: "/login",
					children: t("Sign in")
				})]
			}) : null,
			user ? /* @__PURE__ */ import_jsx_runtime.jsxs("form", {
				className: "space-y-4 border border-line bg-paper p-6",
				onSubmit: (e) => {
					e.preventDefault();
					setError("");
					createSupport({ data: {
						category,
						message,
						bookingId
					} }).then(() => mySupport()).then((list) => {
						setRows(list);
						setMessage("");
					}).catch((err) => setError(err instanceof Error ? err.message : "Could not send"));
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
					/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
						className: "block text-sm",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "mb-1.5 block text-xs font-semibold tracking-[0.04em] text-mist uppercase",
							children: t("Booking reference, optional")
						}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
							className: "h-11 w-full border border-line bg-platinum px-3 text-sm outline-none focus:border-obsidian",
							value: bookingId,
							onChange: (e) => setBookingId(e.target.value)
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
						type: "submit",
						children: t("Send")
					})
				]
			}) : null,
			/* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "mt-8 space-y-3",
				children: rows.map((row) => /* @__PURE__ */ import_jsx_runtime.jsxs("article", {
					className: "border border-line bg-paper p-5 text-sm",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
							className: "text-xs font-bold tracking-[0.12em] text-mist uppercase",
							children: [
								row.category,
								" · ",
								row.status
							]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "mt-2 text-ink",
							children: row.message
						}),
						row.reply ? /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
							className: "mt-3 border-t border-line pt-3 text-xs font-medium text-ink",
							children: ["Desk: ", row.reply]
						}) : null
					]
				}, row.id))
			})
		]
	})] });
}
export { SupportPage as component };
