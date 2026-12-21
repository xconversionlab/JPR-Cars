import { o as __toESM } from "../_runtime.mjs";
import { d as Navigate, f as useNavigate, h as require_react, m as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { l as primaryBtn, o as authClient, r as Shell, t as BrandLogo, u as useCurrentUserState } from "./shell-CaPY8koQ.mjs";
import { mt as useI18n } from "./router-DX9iuUQ6.mjs";
// node_modules/.nitro/vite/services/ssr/assets/login-BKS-tNzf.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function LoginPage() {
	const { user, isPending } = useCurrentUserState();
	const { t } = useI18n();
	const navigate = useNavigate();
	const [mode, setMode] = import_react.useState("in");
	const [name, setName] = import_react.useState("");
	const [email, setEmail] = import_react.useState("");
	const [password, setPassword] = import_react.useState("");
	const [error, setError] = import_react.useState("");
	const [busy, setBusy] = import_react.useState(false);
	if (isPending) return /* @__PURE__ */ import_jsx_runtime.jsx(Shell, { children: /* @__PURE__ */ import_jsx_runtime.jsx("p", {
		className: "px-4 py-16 text-center text-sm text-mist",
		children: "Loading…"
	}) });
	if (user) return /* @__PURE__ */ import_jsx_runtime.jsx(Navigate, { to: "/account" });
	return /* @__PURE__ */ import_jsx_runtime.jsx(Shell, { children: /* @__PURE__ */ import_jsx_runtime.jsx("main", {
		className: "mx-auto max-w-md px-4 py-14 sm:px-6",
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "border border-line bg-paper p-7 sm:p-8",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "mb-6 flex items-center justify-between border-b border-line pb-5",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(BrandLogo, { className: "h-9" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
						className: "text-xs font-bold tracking-[0.16em] text-mist uppercase",
						children: mode === "up" ? "Register" : "Account"
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
					className: "text-3xl font-extrabold tracking-tight text-ink",
					children: mode === "up" ? t("Create an account") : t("Sign in")
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "mt-2 text-sm text-mist",
					children: t("Sign in to reserve a car, upload a licence, and follow a booking.")
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("form", {
					className: "mt-6 space-y-4",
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
						mode === "up" ? /* @__PURE__ */ import_jsx_runtime.jsxs("label", {
							className: "block text-sm",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "mb-1.5 block text-xs font-semibold tracking-[0.04em] text-mist uppercase",
								children: t("Name")
							}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
								className: "h-11 w-full border border-line bg-platinum px-3 text-sm outline-none focus:border-obsidian",
								value: name,
								onChange: (e) => setName(e.target.value),
								required: true
							})]
						}) : null,
						/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
							className: "block text-sm",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "mb-1.5 block text-xs font-semibold tracking-[0.04em] text-mist uppercase",
								children: t("Email")
							}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
								type: "email",
								autoComplete: "email",
								className: "h-11 w-full border border-line bg-platinum px-3 text-sm outline-none focus:border-obsidian",
								value: email,
								onChange: (e) => setEmail(e.target.value),
								required: true
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
							className: "block text-sm",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "mb-1.5 block text-xs font-semibold tracking-[0.04em] text-mist uppercase",
								children: t("Password")
							}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
								type: "password",
								minLength: 8,
								autoComplete: mode === "up" ? "new-password" : "current-password",
								className: "h-11 w-full border border-line bg-platinum px-3 text-sm outline-none focus:border-obsidian",
								value: password,
								onChange: (e) => setPassword(e.target.value),
								required: true
							})]
						}),
						error ? /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-sm font-medium text-danger",
							children: error
						}) : null,
						/* @__PURE__ */ import_jsx_runtime.jsx("button", {
							className: `${primaryBtn} w-full`,
							disabled: busy,
							type: "submit",
							children: busy ? "Please wait…" : mode === "up" ? t("Create an account") : t("Sign in")
						})
					]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("button", {
					type: "button",
					className: "mt-5 text-sm font-semibold text-mist underline decoration-line underline-offset-4 hover:text-ink hover:decoration-ink",
					onClick: () => {
						setError("");
						setMode(mode === "in" ? "up" : "in");
					},
					children: mode === "in" ? t("New driver") : t("Already registered")
				})
			]
		})
	}) });
}
export { LoginPage as component };
