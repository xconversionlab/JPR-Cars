import { o as __toESM } from "../_runtime.mjs";
import { Jt as require_react, S as require_jsx_runtime, b as useNavigate, y as Navigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { r as signIn, t as authClient } from "./client-LM-FwMph.mjs";
import { t as GROK_PROVIDERS } from "./server-BLLTBI3R.mjs";
import { a as primaryBtn, o as useCurrentUserState, t as Shell } from "./shell-B6w0cJ2w.mjs";
import { it as useI18n } from "./router-DZ4O3LqS.mjs";
// node_modules/.nitro/vite/services/ssr/assets/login-Bc9ChsCz.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function LoginPage() {
	const { user, isPending } = useCurrentUserState();
	const { t } = useI18n();
	const navigate = useNavigate();
	const [mode, setMode] = (0, import_react.useState)("in");
	const [name, setName] = (0, import_react.useState)("");
	const [email, setEmail] = (0, import_react.useState)("");
	const [password, setPassword] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	if (isPending) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "px-4 py-16 text-sm text-mist",
		children: "…"
	}) });
	if (user) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigate, { to: "/account" });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto max-w-md px-4 py-16",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-serif text-4xl",
				children: t("Sign in")
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-mist",
				children: t("Sign in to reserve a car, upload a licence, and follow a booking.")
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-6 flex gap-2",
				children: GROK_PROVIDERS.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: primaryBtn,
					onClick: () => void signIn(p.providerId, { callbackURL: "/account" }),
					children: [
						t("Continue with"),
						" ",
						p.label
					]
				}, p.providerId))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "mt-8 space-y-3",
				onSubmit: (e) => {
					e.preventDefault();
					setBusy(true);
					setError("");
					(mode === "up" ? authClient.signUp.email({
						email,
						password,
						name,
						callbackURL: "/account"
					}) : authClient.signIn.email({
						email,
						password,
						callbackURL: "/account"
					})).then((res) => {
						if (res.error) throw new Error(res.error.message || "Could not sign in");
						return navigate({ to: "/account" });
					}).catch((err) => setError(err instanceof Error ? err.message : "Could not sign in")).finally(() => setBusy(false));
				},
				children: [
					mode === "up" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "mb-1 block text-mist",
							children: t("Name")
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "h-11 w-full border border-line px-3",
							value: name,
							onChange: (e) => setName(e.target.value),
							required: true
						})]
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "mb-1 block text-mist",
							children: t("Email")
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "email",
							className: "h-11 w-full border border-line px-3",
							value: email,
							onChange: (e) => setEmail(e.target.value),
							required: true
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "mb-1 block text-mist",
							children: t("Password")
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "password",
							minLength: 8,
							className: "h-11 w-full border border-line px-3",
							value: password,
							onChange: (e) => setPassword(e.target.value),
							required: true
						})]
					}),
					error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-danger",
						children: error
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: `${primaryBtn} w-full`,
						disabled: busy,
						type: "submit",
						children: mode === "up" ? t("Create an account") : t("Sign in")
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "mt-4 text-sm text-mist underline",
				onClick: () => setMode(mode === "in" ? "up" : "in"),
				children: mode === "in" ? t("New driver") : t("Already registered")
			})
		]
	}) });
}
export { LoginPage as component };
