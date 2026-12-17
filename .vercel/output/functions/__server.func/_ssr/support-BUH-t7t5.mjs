import { o as __toESM } from "../_runtime.mjs";
import { Jt as require_react, S as require_jsx_runtime, v as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { _ as createSupport, it as useI18n, k as mySupport } from "./router-DZ4O3LqS.mjs";
import { a as primaryBtn, o as useCurrentUserState, t as Shell } from "./shell-B6w0cJ2w.mjs";
// node_modules/.nitro/vite/services/ssr/assets/support-BUH-t7t5.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function SupportPage() {
	const { t } = useI18n();
	const { user, isPending } = useCurrentUserState();
	const [category, setCategory] = (0, import_react.useState)("support");
	const [message, setMessage] = (0, import_react.useState)("");
	const [bookingId, setBookingId] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)("");
	const [rows, setRows] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => {
		if (!user) return;
		mySupport().then(setRows).catch(() => setRows([]));
	}, [user?.id]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto max-w-xl px-4 py-12",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-serif text-4xl",
				children: t("Roadside and the desk")
			}),
			isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-6 text-sm text-mist",
				children: "…"
			}) : null,
			!isPending && !user ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-6 text-sm",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					className: "underline",
					to: "/login",
					children: t("Sign in")
				})
			}) : null,
			user ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "mt-6 space-y-3",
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
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: category === "support" ? primaryBtn : "h-11 border border-line px-4 text-sm",
							onClick: () => setCategory("support"),
							children: t("General support")
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: category === "roadside" ? primaryBtn : "h-11 border border-line px-4 text-sm",
							onClick: () => setCategory("roadside"),
							children: t("Roadside assistance")
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "mb-1 block text-mist",
							children: t("Booking reference, optional")
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "h-11 w-full border border-line px-3",
							value: bookingId,
							onChange: (e) => setBookingId(e.target.value)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "mb-1 block text-mist",
							children: t("Message")
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							className: "min-h-28 w-full border border-line px-3 py-2",
							value: message,
							onChange: (e) => setMessage(e.target.value),
							required: true
						})]
					}),
					error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-danger",
						children: error
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: primaryBtn,
						type: "submit",
						children: t("Send")
					})
				]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-8 space-y-4",
				children: rows.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
					className: "border border-line p-3 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-mist",
							children: [
								row.category,
								" · ",
								row.status
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1",
							children: row.message
						}),
						row.reply ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-2",
							children: ["Desk: ", row.reply]
						}) : null
					]
				}, row.id))
			})
		]
	}) });
}
export { SupportPage as component };
