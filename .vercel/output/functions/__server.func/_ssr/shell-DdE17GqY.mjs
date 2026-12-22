import { o as __toESM } from "../_runtime.mjs";
import { h as require_react, m as require_jsx_runtime, u as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { l as Menu, t as X } from "../_libs/lucide-react.mjs";
import { St as useI18n } from "./router-CjqK-1ym.mjs";
// node_modules/.nitro/vite/services/ssr/assets/shell-DdE17GqY.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var DEFAULT_FLEET_SEARCH = {
	location: "",
	returnLocation: "",
	pickup: "",
	returnAt: "",
	category: "",
	transmission: "",
	fuel: "",
	seats: "",
	kmPlan: "fixed",
	fuelPlan: "exclusive",
	fulfillment: "self"
};
function BrandLogo({ className = "h-10" }) {
	return /* @__PURE__ */ import_jsx_runtime.jsx("span", {
		className: "inline-flex items-center bg-black px-1.5 py-0.5",
		children: /* @__PURE__ */ import_jsx_runtime.jsx("img", {
			src: "/images/jpr-logo.jpg",
			alt: "JPR Cars",
			referrerPolicy: "no-referrer",
			className: `${className} w-auto object-contain select-none`
		})
	});
}
function Shell({ children }) {
	const { t, locale, setLocale } = useI18n();
	const [open, setOpen] = import_react.useState(false);
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "flex min-h-screen flex-col bg-platinum text-ink",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("header", {
				className: "no-print sticky top-0 z-30 border-b border-white/10 bg-obsidian/95 text-platinum backdrop-blur-md",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx(Link, {
							to: "/",
							className: "flex shrink-0 items-center transition-opacity hover:opacity-90",
							onClick: () => setOpen(false),
							children: /* @__PURE__ */ import_jsx_runtime.jsx(BrandLogo, { className: "h-9 sm:h-10" })
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("nav", {
							className: "hidden items-center gap-8 text-sm font-medium text-silver md:flex",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx(Link, {
									to: "/fleet",
									search: DEFAULT_FLEET_SEARCH,
									className: "shrink-0 whitespace-nowrap transition-colors hover:text-paper",
									activeProps: { className: "text-paper font-semibold" },
									children: t("Fleet")
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx(Link, {
									to: "/policies",
									className: "shrink-0 whitespace-nowrap transition-colors hover:text-paper",
									activeProps: { className: "text-paper font-semibold" },
									children: t("Terms")
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx(Link, {
									to: "/support",
									className: "shrink-0 whitespace-nowrap transition-colors hover:text-paper",
									activeProps: { className: "text-paper font-semibold" },
									children: t("Support")
								})
							]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex shrink-0 items-center gap-3",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("button", {
									type: "button",
									className: "shrink-0 whitespace-nowrap px-2 py-1 text-xs font-semibold tracking-[0.12em] text-silver uppercase transition-colors hover:text-paper",
									onClick: () => setLocale(locale === "en" ? "ta" : "en"),
									children: locale === "en" ? "தமிழ்" : "EN"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx(Link, {
									to: "/fleet",
									search: DEFAULT_FLEET_SEARCH,
									className: "hidden h-9 shrink-0 whitespace-nowrap items-center justify-center bg-platinum px-4 text-xs font-semibold tracking-[0.04em] text-obsidian transition-colors hover:bg-paper sm:inline-flex",
									children: t("Book a car")
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("button", {
									type: "button",
									className: "inline-flex h-9 w-9 shrink-0 items-center justify-center border border-white/15 text-platinum transition-colors hover:border-white/35 md:hidden",
									"aria-label": "Menu",
									"aria-expanded": open,
									onClick: () => setOpen((v) => !v),
									children: open ? /* @__PURE__ */ import_jsx_runtime.jsx(X, { className: "size-4" }) : /* @__PURE__ */ import_jsx_runtime.jsx(Menu, { className: "size-4" })
								})
							]
						})
					]
				}), open ? /* @__PURE__ */ import_jsx_runtime.jsxs("nav", {
					className: "border-t border-white/10 bg-panel px-4 py-3 md:hidden",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx(Link, {
							to: "/fleet",
							search: DEFAULT_FLEET_SEARCH,
							className: "block border-b border-white/5 py-2.5 text-sm font-medium text-silver transition-colors hover:text-paper",
							onClick: () => setOpen(false),
							children: t("Fleet")
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx(Link, {
							to: "/policies",
							className: "block border-b border-white/5 py-2.5 text-sm font-medium text-silver transition-colors hover:text-paper",
							onClick: () => setOpen(false),
							children: t("Terms")
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx(Link, {
							to: "/support",
							className: "block border-b border-white/5 py-2.5 text-sm font-medium text-silver transition-colors hover:text-paper",
							onClick: () => setOpen(false),
							children: t("Support")
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx(Link, {
							to: "/bookings/lookup",
							className: "block py-2.5 text-sm font-medium text-silver transition-colors hover:text-paper",
							onClick: () => setOpen(false),
							children: t("Find booking")
						})
					]
				}) : null]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "flex-1",
				children
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("footer", {
				className: "no-print border-t border-white/10 bg-obsidian text-silver",
				children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "mx-auto max-w-6xl px-4 py-10 sm:px-6",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex flex-col gap-6 md:flex-row md:items-center md:justify-between",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex items-center gap-4",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(BrandLogo, { className: "h-9" }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "text-xs text-silver/80",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "font-semibold text-platinum",
									children: "JPR Cars"
								}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "mt-0.5",
									children: "Self-drive hire · Coimbatore"
								})]
							})]
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex flex-wrap gap-6 text-sm font-medium",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx(Link, {
									to: "/fleet",
									search: DEFAULT_FLEET_SEARCH,
									className: "whitespace-nowrap transition-colors hover:text-paper",
									children: t("Fleet")
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx(Link, {
									to: "/policies",
									className: "whitespace-nowrap transition-colors hover:text-paper",
									children: t("Terms")
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx(Link, {
									to: "/support",
									className: "whitespace-nowrap transition-colors hover:text-paper",
									children: t("Support")
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx(Link, {
									to: "/bookings/lookup",
									className: "whitespace-nowrap transition-colors hover:text-paper",
									children: t("Find booking")
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx(Link, {
									to: "/admin",
									search: {
										section: "desk",
										id: ""
									},
									className: "whitespace-nowrap text-silver/70 transition-colors hover:text-paper",
									children: t("Admin")
								})
							]
						})]
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "mt-8 flex flex-col gap-2 border-t border-white/10 pt-5 text-xs text-silver/70 sm:flex-row sm:items-center sm:justify-between",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: [
							"© ",
							(/* @__PURE__ */ new Date()).getFullYear(),
							" JPR Cars. ",
							t("All rights reserved.")
						] }), /* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: [
							"Powered by",
							" ",
							/* @__PURE__ */ import_jsx_runtime.jsx("a", {
								href: "https://xconversionlab.com",
								target: "_blank",
								rel: "noopener noreferrer",
								className: "font-semibold text-platinum underline decoration-silver/40 underline-offset-4 transition-colors hover:text-paper hover:decoration-paper",
								children: "XConversionLab"
							})
						] })]
					})]
				})
			})
		]
	});
}
function CarImage({ src, alt, className = "" }) {
	const [failed, setFailed] = import_react.useState(false);
	if (!src || failed) return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: `flex flex-col items-center justify-center bg-gradient-to-br from-obsidian via-panel to-graphite text-silver ${className}`,
		role: "img",
		"aria-label": alt,
		children: [/* @__PURE__ */ import_jsx_runtime.jsx("img", {
			src: "/images/jpr-logo.jpg",
			alt: "JPR Cars",
			className: "h-9 w-auto opacity-75"
		}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
			className: "mt-2 text-[11px] font-medium tracking-[0.14em] uppercase opacity-70",
			children: "Photo pending"
		})]
	});
	return /* @__PURE__ */ import_jsx_runtime.jsx("img", {
		src,
		alt,
		referrerPolicy: "no-referrer",
		onError: () => setFailed(true),
		className
	});
}
var primaryBtn = "inline-flex h-11 items-center justify-center bg-obsidian px-5 text-sm font-semibold tracking-[0.01em] text-platinum transition-colors hover:bg-graphite disabled:opacity-40";
var ghostBtn = "inline-flex h-11 items-center justify-center border border-line bg-paper px-4 text-sm font-semibold tracking-[0.01em] text-ink transition-colors hover:border-obsidian disabled:opacity-40";
var lightBtn = "inline-flex h-11 items-center justify-center bg-platinum px-5 text-sm font-semibold tracking-[0.01em] text-obsidian transition-colors hover:bg-paper disabled:opacity-40";
export { lightBtn as a, ghostBtn as i, CarImage as n, primaryBtn as o, Shell as r, BrandLogo as t };
