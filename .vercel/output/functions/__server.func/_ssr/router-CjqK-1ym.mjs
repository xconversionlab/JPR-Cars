import { o as __toESM } from "../_runtime.mjs";
import { a as createRouter, c as createFileRoute, h as require_react, l as createRootRoute, m as require_jsx_runtime, n as Scripts, o as Outlet, p as useRouter, r as HeadContent, s as lazyRouteComponent } from "../_libs/@tanstack/react-router+[...].mjs";
import { S as BadgeIndianRupee, b as Car, c as Plug, f as LifeBuoy, n as Users, p as LayoutDashboard, r as TriangleAlert, u as MapPin, x as CalendarCheck2 } from "../_libs/lucide-react.mjs";
import { a as getServerFnById, i as TSS_SERVER_FUNCTION, r as createServerFn, s as __exportAll } from "./ssr.mjs";
import { cn as number, fn as string, ln as object, on as literal, pn as union } from "../_libs/@better-auth/core+[...].mjs";
import { d as normalizeCarMarks, f as normalizeChecklist, n as asPolicy, o as defaultChecklist, r as authMiddleware, u as getSql } from "./sheet-BAVQFJQx.mjs";
import { t as auth } from "./server-DqKYX9VS.mjs";
import { n as handleRazorpayWebhook } from "./gateway.server-DHvqdPhW.mjs";
// node_modules/.nitro/vite/services/ssr/assets/router-CjqK-1ym.js
var import_jsx_runtime = require_jsx_runtime();
var import_react = /* @__PURE__ */ __toESM(require_react());
var FALLBACK_MESSAGE = "An unexpected error occurred. Try reloading the page.";
function errorMessage(error) {
	if (error instanceof Error && error.message) return error.message;
	if (typeof error === "string" && error) return error;
	return FALLBACK_MESSAGE;
}
function AppErrorComponent({ error }) {
	return /* @__PURE__ */ import_jsx_runtime.jsxs("main", {
		className: "flex min-h-screen flex-col items-center justify-center gap-3 bg-platinum px-6 text-center font-sans text-ink",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsx("span", {
				className: "text-danger",
				"aria-hidden": "true",
				children: /* @__PURE__ */ import_jsx_runtime.jsx(TriangleAlert, {
					className: "size-10",
					strokeWidth: 1.75
				})
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
				className: "text-3xl font-extrabold tracking-tight",
				children: "Something went wrong"
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("p", {
				className: "max-w-md text-sm break-words text-mist",
				children: errorMessage(error)
			})
		]
	});
}
/**
* Path-based preview hosts serve the dev server under `/{port_id}/` and strip
* that prefix before forwarding, so SSR sees `/` while the browser URL keeps the
* prefix. TanStack Start resets `basepath` on hydration, so a `rewrite` keeps
* client routing and generated links aligned with the public URL.
*/
var PATH_BASED_PREVIEW_HOSTS = /* @__PURE__ */ new Set([
	"preview.grok.genai.mil",
	"preview.grok.mil",
	"preview.grokgsac.com"
]);
var PORT_ID_PREFIX = /^\/hds-[a-z0-9]+-\d+-[a-z0-9]+(?=\/|$)/i;
function previewPathPrefix(hostname, pathname) {
	if (!PATH_BASED_PREVIEW_HOSTS.has(hostname.toLowerCase())) return void 0;
	return PORT_ID_PREFIX.exec(pathname)?.[0];
}
function prefixRewrite(prefix) {
	return {
		input: ({ url }) => {
			if (url.pathname === prefix) url.pathname = "/";
			else if (url.pathname.startsWith(`${prefix}/`)) url.pathname = url.pathname.slice(prefix.length);
			return url;
		},
		output: ({ url }) => {
			url.pathname = `${prefix}${url.pathname}`;
			return url;
		}
	};
}
function previewPathRewrite() {
	if (typeof window === "undefined") return void 0;
	const prefix = previewPathPrefix(window.location.hostname, window.location.pathname);
	return prefix ? prefixRewrite(prefix) : void 0;
}
/**
* App-wide client provider mounted once near the root (in `src/routes/__root.tsx`):
*
*   <AuthProvider><Outlet /></AuthProvider>
*
* Better Auth's React client (`@/lib/auth/client`) needs NO context provider —
* its `useSession()` works standalone — so this is a passthrough today. It's
* kept as the single, stable mount point for any future client-side providers
* (e.g. a toast or theme provider) without churning the root shell.
*/
function AuthProvider({ children }) {
	return /* @__PURE__ */ import_jsx_runtime.jsx(import_jsx_runtime.Fragment, { children });
}
var CONNECTOR_TOKEN_READY_EVENT = "grok:connector-token-ready";
function isGrokEmbedderOrigin(origin) {
	try {
		const url = new URL(origin);
		if (url.protocol !== "https:" && url.protocol !== "http:") return false;
		const host = url.hostname.toLowerCase();
		if (host === "grok.com" || host.endsWith(".grok.com")) return true;
		if (host === "localhost" || host === "127.0.0.1" || host === "[::1]") return true;
		return false;
	} catch {
		return false;
	}
}
function isSandboxPreviewGuestHost(hostname) {
	const host = hostname.toLowerCase();
	return host === "grok-sandbox.com" || host.endsWith(".grok-sandbox.com");
}
function isRemintPreviewPair(guestHost, parentHost) {
	const guest = guestHost.toLowerCase();
	const parent = parentHost.toLowerCase();
	const i = guest.indexOf(".preview.");
	if (i <= 0) return false;
	const label = guest.slice(0, i);
	const rest = guest.slice(i + 9);
	if (label.includes(".") || !rest.includes(".")) return false;
	return parent === rest || parent === `grok.${rest}`;
}
function resolveParentEmbedderOrigin(parentIsSelf, referrer, ancestorOrigin, guestHostname = "") {
	if (parentIsSelf) return null;
	for (const candidate of [referrer, ancestorOrigin ?? ""].filter(Boolean)) try {
		const url = new URL(candidate.includes("://") ? candidate : `https://${candidate}`);
		if (url.protocol !== "https:" && url.protocol !== "http:") continue;
		if (isGrokEmbedderOrigin(url.origin)) return url.origin;
		if (isSandboxPreviewGuestHost(guestHostname) || isRemintPreviewPair(guestHostname, url.hostname)) return url.origin;
	} catch {}
	return null;
}
/**
* Guest side of the grok-web ↔ sandbox preview postMessage bridge.
*
* Activates only when this page is framed by an allowlisted Grok embedder.
* Top-level runs (download/export, local `npm run dev`, deployed sites) noop.
*/
var PREVIEW_BRIDGE_CHANNEL = "grok-preview-bridge";
var EnvelopeSchema = object({
	channel: literal(PREVIEW_BRIDGE_CHANNEL),
	version: number().int().positive(),
	type: string().min(1)
});
var HelloSchema = EnvelopeSchema.extend({ type: literal("hello") });
var NavigateSchema = EnvelopeSchema.extend({
	type: literal("navigate"),
	path: string().min(1)
});
var HistorySchema = EnvelopeSchema.extend({
	type: literal("history"),
	delta: union([literal(-1), literal(1)])
});
var ConnectorTokenReadySchema = EnvelopeSchema.extend({ type: literal("connector-token-ready") });
function isSafeBridgePath(path) {
	if (!path.startsWith("/") || path.startsWith("//") || path.includes("\\")) return false;
	try {
		return new URL(path, "https://preview.invalid").origin === "https://preview.invalid";
	} catch {
		return false;
	}
}
/**
* Origin of the Grok embedder framing this page, or null when the page runs
* top-level (download/export, local `npm run dev`, deployed sites) or under a
* non-Grok parent. Client-only; null during SSR.
*/
function resolveCurrentEmbedderOrigin() {
	if (typeof window === "undefined") return null;
	const ancestorOrigin = typeof location.ancestorOrigins !== "undefined" && location.ancestorOrigins.length > 0 ? location.ancestorOrigins[0] : null;
	return resolveParentEmbedderOrigin(window.parent === window, document.referrer, ancestorOrigin, window.location.hostname);
}
/**
* Install host↔guest messaging. Returns a dispose function.
* Noops (returns a no-op dispose) when not embedded under a Grok parent.
*/
function installPreviewHostBridge(options = {}) {
	const parentOrigin = resolveCurrentEmbedderOrigin();
	if (parentOrigin === null) return () => {};
	const ROOT_STATE_KEY = "__grokPreviewBridgeRoot";
	const originalPushState = window.history.pushState.bind(window.history);
	const originalReplaceState = window.history.replaceState.bind(window.history);
	const isAtHistoryRoot = () => {
		const state = window.history.state;
		return Boolean(state && typeof state === "object" && state[ROOT_STATE_KEY] === true);
	};
	try {
		const current = window.history.state;
		if (!(current !== null && typeof current === "object" && Object.prototype.hasOwnProperty.call(current, ROOT_STATE_KEY))) {
			const isRoot = window.history.length <= 1;
			originalReplaceState(current && typeof current === "object" ? {
				...current,
				[ROOT_STATE_KEY]: isRoot
			} : { [ROOT_STATE_KEY]: isRoot }, "", window.location.href);
		}
	} catch {}
	const post = (message) => {
		window.parent.postMessage(message, parentOrigin);
	};
	const reportLocation = () => {
		post({
			channel: PREVIEW_BRIDGE_CHANNEL,
			version: 1,
			type: "location",
			path: window.location.pathname || "/",
			search: window.location.search,
			hash: window.location.hash
		});
	};
	const reportRoutes = () => {
		const paths = options.getRoutePaths?.() ?? [];
		post({
			channel: PREVIEW_BRIDGE_CHANNEL,
			version: 1,
			type: "routes",
			paths
		});
	};
	const defaultNavigate = (path) => {
		if (!isSafeBridgePath(path)) return;
		try {
			const url = new URL(path, window.location.origin);
			if (url.origin !== window.location.origin) return;
			const next = `${url.pathname}${url.search}${url.hash}`;
			window.history.pushState(window.history.state, "", next);
			window.dispatchEvent(new PopStateEvent("popstate", { state: window.history.state }));
		} catch {}
	};
	const navigate = (path) => {
		if (!isSafeBridgePath(path)) return;
		if (options.navigate) {
			options.navigate(path);
			return;
		}
		defaultNavigate(path);
	};
	const announce = () => {
		reportLocation();
		reportRoutes();
		post({
			channel: PREVIEW_BRIDGE_CHANNEL,
			version: 1,
			type: "ready"
		});
	};
	const onHello = (data) => {
		if (!HelloSchema.safeParse(data).success) return;
		announce();
	};
	const onNavigate = (data) => {
		const parsed = NavigateSchema.safeParse(data);
		if (!parsed.success) return;
		navigate(parsed.data.path);
		queueMicrotask(reportLocation);
	};
	const onHistory = (data) => {
		const parsed = HistorySchema.safeParse(data);
		if (!parsed.success) return;
		if (parsed.data.delta === -1 && isAtHistoryRoot()) return;
		window.history.go(parsed.data.delta);
	};
	const onConnectorTokenReady = (data) => {
		if (!ConnectorTokenReadySchema.safeParse(data).success) return;
		window.dispatchEvent(new Event(CONNECTOR_TOKEN_READY_EVENT));
	};
	const hostMessageHandlers = /* @__PURE__ */ new Map([
		["hello", onHello],
		["navigate", onNavigate],
		["history", onHistory],
		["connector-token-ready", onConnectorTokenReady]
	]);
	const onMessage = (event) => {
		if (event.source !== window.parent) return;
		if (event.origin !== parentOrigin) return;
		const envelope = EnvelopeSchema.safeParse(event.data);
		if (!envelope.success || envelope.data.version !== 1) return;
		hostMessageHandlers.get(envelope.data.type)?.(event.data);
	};
	const onPopState = () => {
		reportLocation();
	};
	const onHashChange = () => {
		reportLocation();
	};
	window.history.pushState = (data, unused, url) => {
		const next = data && typeof data === "object" ? {
			...data,
			[ROOT_STATE_KEY]: false
		} : data;
		originalPushState(next, unused, url);
		reportLocation();
	};
	window.history.replaceState = (data, unused, url) => {
		const next = isAtHistoryRoot() ? {
			...data && typeof data === "object" ? data : {},
			[ROOT_STATE_KEY]: true
		} : data;
		originalReplaceState(next, unused, url);
		reportLocation();
	};
	window.addEventListener("message", onMessage);
	window.addEventListener("popstate", onPopState);
	window.addEventListener("hashchange", onHashChange);
	announce();
	return () => {
		window.removeEventListener("message", onMessage);
		window.removeEventListener("popstate", onPopState);
		window.removeEventListener("hashchange", onHashChange);
		window.history.pushState = originalPushState;
		window.history.replaceState = originalReplaceState;
	};
}
/** Collect static path patterns from a TanStack route tree (best-effort). */
function collectRoutePathsFromTree(routeTree) {
	const paths = /* @__PURE__ */ new Set();
	const walk = (node) => {
		if (!node || typeof node !== "object") return;
		const record = node;
		const full = typeof record.fullPath === "string" ? record.fullPath : typeof record.path === "string" ? record.path : null;
		if (full !== null && full !== "") paths.add(full.startsWith("/") ? full : `/${full}`);
		else if (full === "") paths.add("/");
		const children = record.children;
		if (Array.isArray(children)) for (const child of children) walk(child);
		else if (children && typeof children === "object") for (const child of Object.values(children)) walk(child);
	};
	walk(routeTree);
	return [...paths];
}
/**
* Mount once in `__root.tsx` so the Grok preview chrome can drive navigation
* (and later receive registered routes). Noops when the app is not embedded.
*/
function PreviewHostBridge() {
	const router = useRouter();
	import_react.useEffect(() => {
		return installPreviewHostBridge({
			navigate: (path) => {
				router.history.push(path);
			},
			getRoutePaths: () => collectRoutePathsFromTree(router.routeTree)
		});
	}, [router]);
	return null;
}
var ta = {
	"Drive yourself. No driver needed.": "நீங்களே ஓட்டுங்கள். டிரைவர் தேவையில்லை.",
	"Self-drive cars with direct pickup or city delivery, priced upfront.": "நேரடி எடுப்பு அல்லது நகர டெலிவரியுடன் சுய ஓட்டுநர் கார்கள், தெளிவான கட்டணத்துடன்.",
	Fleet: "வாகனங்கள்",
	Policies: "விதிகள்",
	Support: "உதவி",
	Account: "கணக்கு",
	Operations: "இயக்கம்",
	"Sign in": "உள்நுழை",
	Pickup: "எடுப்பு",
	Return: "திருப்பம்",
	"Search cars": "கார்களைத் தேடு",
	Desk: "மையம்",
	"Where we hand over the car, or dispatch it from.": "காரை ஒப்படைக்கும் அல்லது அனுப்பும் இடம்.",
	"Doorstep or desk": "வீட்டு வாசல் அல்லது மையம்",
	"Self pickup": "நானே எடுப்பேன்",
	Doorstep: "வீட்டு வாசல்",
	"Fixed kilometres": "நிர்ணய கிலோமீட்டர்",
	"Unlimited kilometres": "வரம்பற்ற கிலோமீட்டர்",
	"Fuel excluded": "எரிபொருள் தனியாக",
	"Fuel included": "எரிபொருள் உட்பட",
	Category: "வகை",
	Transmission: "கியர்",
	Fuel: "எரிபொருள்",
	Seats: "இருக்கைகள்",
	Any: "அனைத்தும்",
	Hatchback: "ஹேட்ச்பேக்",
	Sedan: "சேடன்",
	SUV: "எஸ்யூவி",
	MUV: "எம்யூவி",
	Premium: "பிரீமியம்",
	Manual: "கையியக்கி",
	Automatic: "தானியங்கி",
	Petrol: "பெட்ரோல்",
	Diesel: "டீசல்",
	Reserve: "முன்பதிவு",
	"From": "தொடக்கம்",
	day: "நாள்",
	Available: "கிடைக்கும்",
	"None free": "ஒன்றும் காலி இல்லை",
	"Pick city and dates": "நகரமும் தேதியும் தேர்வு செய்யுங்கள்",
	"Choose pickup or delivery, then set your dates and times.": "எடுப்பு அல்லது டெலிவரி தேர்வு செய்து, தேதி மற்றும் நேரத்தை அமைக்கவும்.",
	"Check the full fare": "முழு கட்டணத்தைச் சரிபாருங்கள்",
	"Hire fare, delivery both ways, 18% GST and deposit are calculated upfront.": "வாடகை, இருவழி டெலிவரி, 18% ஜிஎஸ்டி மற்றும் வைப்புத்தொகை முன்கூட்டியே கணக்கிடப்படும்.",
	"Upload ID and pay": "ஆவணம் பதிவேற்றி கட்டணம் செலுத்துங்கள்",
	"Upload your driving licence and ID, then share your payment reference for desk confirmation.": "ஓட்டுநர் உரிமம் மற்றும் அடையாள ஆவணம் பதிவேற்றி, கட்டண குறிப்பைப் பகிருங்கள்.",
	"Handover and return": "ஒப்படைப்பு மற்றும் திருப்பம்",
	"Sign the handover sheet when taking the car, and collect the deposit refund after inspection.": "காரை எடுக்கும்போது ஒப்படைப்புப் படிவத்தில் கையொப்பமிட்டு, திருப்ப சோதனைக்குப் பிறகு வைப்புத்தொகையைப் பெறுங்கள்.",
	"Service desks": "சேவை மையங்கள்",
	"Open the map": "வரைபடத்தைத் திற",
	"JPR Cars is operated by XConversionLab.": "JPR Cars-ஐ XConversionLab இயக்குகிறது.",
	"Published terms": "வெளியிடப்பட்ட விதிகள்",
	"Every fee below is read from the operations desk. The website does not keep a private copy.": "கீழுள்ள ஒவ்வொரு கட்டணமும் இயக்க மேசையிலிருந்து படிக்கப்படுகிறது. இணையதளம் தனி நகலை வைத்திருப்பதில்லை.",
	"Refundable security deposit": "திரும்பப் பெறக்கூடிய பாதுகாப்பு வைப்பு",
	"Shown on each car. It is not a fare. It is held, then released after inspection.": "ஒவ்வொரு காரிலும் காட்டப்படும். இது வாடகை அல்ல. சோதனைக்குப் பிறகு விடுவிக்கப்படும்.",
	"Cancellation": "ரத்து",
	"Free when the desk is told this many hours before pickup.": "எடுப்புக்கு இத்தனை மணி நேரத்துக்கு முன் தெரிவித்தால் கட்டணம் இல்லை.",
	"Inside that window, this share of the rental fare is kept.": "அந்த நேரத்துக்குள், வாடகையின் இந்த பங்கு நிறுத்தப்படும்.",
	"After pickup has passed, this share of the rental fare is kept.": "எடுப்பு நேரம் கடந்த பின், வாடகையின் இந்த பங்கு நிறுத்தப்படும்.",
	"Late return": "தாமதமான திருப்பம்",
	"Each begun hour past the agreed return.": "ஒப்புக்கொண்ட திருப்பத்துக்குப் பிறகு தொடங்கும் ஒவ்வொரு மணிக்கும்.",
	"Goods and services tax": "சரக்கு மற்றும் சேவை வரி",
	"Applied to the taxable fare. Not to the deposit.": "வரி விதிக்கப்படும் வாடகைக்கு. வைப்புத்தொகைக்கு அல்ல.",
	"A hold lasts this many minutes while documents are uploaded, then this many hours while payment is confirmed.": "ஆவணங்கள் பதிவேற்றப்படும் வரை இத்தனை நிமிடம், கட்டணம் உறுதிசெய்யப்படும் வரை இத்தனை மணி நேரம் ஒரு நிறுத்திவைப்பு நீடிக்கும்.",
	"Roadside and the desk": "சாலையோர உதவியும் மையமும்",
	"Write to the desk": "மையத்துக்கு எழுதுங்கள்",
	"Send": "அனுப்பு",
	Message: "செய்தி",
	"Roadside assistance": "சாலையோர உதவி",
	"General support": "பொது உதவி",
	"Booking reference, optional": "முன்பதிவு குறிப்பு, விருப்பம்",
	"Your trips": "உங்கள் பயணங்கள்",
	Notifications: "அறிவிப்புகள்",
	Profile: "சுயவிவரம்",
	"Display name": "பெயர்",
	Phone: "தொலைபேசி",
	"Licence number": "உரிம எண்",
	Save: "சேமி",
	"No trips yet.": "இன்னும் பயணங்கள் இல்லை.",
	"No notifications.": "அறிவிப்புகள் இல்லை.",
	"Sign in to reserve a car, upload a licence, and follow a booking.": "காரை முன்பதிவு செய்ய, உரிமம் பதிவேற்ற, முன்பதிவைப் பின்தொடர உள்நுழையுங்கள்.",
	"Continue with": "தொடரவும்",
	"Create an account": "கணக்கு உருவாக்கு",
	"Email": "மின்னஞ்சல்",
	Password: "கடவுச்சொல்",
	Name: "பெயர்",
	"Already registered": "ஏற்கெனவே பதிவு",
	"New driver": "புதிய ஓட்டுநர்",
	Coupon: "கூப்பன்",
	"Price breakdown": "கட்டண விவரம்",
	Deposit: "வைப்பு",
	"Payable now": "இப்போது செலுத்த வேண்டியது",
	Tax: "வரி",
	Discount: "தள்ளுபடி",
	"Included distance": "உள்ளடங்கிய தூரம்",
	Unlimited: "வரம்பற்றது",
	"Extra kilometre": "கூடுதல் கிலோமீட்டர்",
	"Coupon code, if any": "கூப்பன் குறியீடு இருந்தால்",
	"Fare, GST and deposit are calculated on the server for these dates and times.": "இந்த தேதிகளுக்கும் நேரத்திற்கும் வாடகை, ஜிஎஸ்டி மற்றும் வைப்புத்தொகை சேவையகத்தில் கணக்கிடப்பட்டது.",
	"Payment is not captured in the browser. Submit the reference from your transfer. The desk confirms the exact amount before the car is confirmed.": "உலாவியில் பணம் பிடிக்கப்படுவதில்லை. உங்கள் பரிமாற்ற குறிப்பை அனுப்புங்கள். தொகை உறுதிசெய்யப்பட்ட பிறகே கார் உறுதிசெய்யப்படும்.",
	"Payment reference": "கட்டண குறிப்பு",
	"Submit reference": "குறிப்பை அனுப்பு",
	"Driving licence": "ஓட்டுநர் உரிமம்",
	"Identity document": "அடையாள ஆவணம்",
	Upload: "பதிவேற்று",
	"I have the car": "கார் என்னிடம் உள்ளது",
	"Request return": "திருப்பத்தைக் கோரு",
	"Request extension": "நீட்டிப்பைக் கோரு",
	"Cancel reservation": "முன்பதிவை ரத்து செய்",
	Invoice: "விலைப்பட்டியல்",
	Review: "விமர்சனம்",
	"English": "English",
	"Tamil": "தமிழ்",
	City: "நகரம்",
	"Free pickup": "இலவச எடுப்பு",
	"Outstation delivery": "வெளியூர் டெலிவரி",
	"Pickup and delivery": "எடுப்பு மற்றும் டெலிவரி",
	"Road-time block": "பயண நேர ஒதுக்கீடு",
	"Delivery address": "டெலிவரி முகவரி",
	"Contact phone": "தொடர்பு தொலைபேசி",
	"Distance and road time": "தூரமும் பயண நேரமும்",
	"No smoking, no alcohol, no pets inside the vehicle. Cleaning is charged if the car is returned dirty.": "வாகனத்திற்குள் புகைப்பிடிக்க, மது அருந்த, செல்லப்பிராணிகள் கொண்டு செல்ல அனுமதி இல்லை. கார் அழுக்காகத் திருப்பப்பட்டால் சுத்தம் செய்யும் கட்டணம் வசூலிக்கப்படும்.",
	"Reach the desk or request roadside assistance": "அலுவலகத்தைத் தொடர்பு கொள்ள அல்லது சாலையோர உதவி கோர",
	Seasons: "பருவகாலங்கள்",
	"Fuel return": "எரிபொருள் திருப்பம்",
	"Speed limit": "வேக வரம்பு",
	"Cabin and cleaning": "உள்ளறை மற்றும் சுத்தம்",
	"Damage and downtime": "சேதம் மற்றும் நிறுத்த நேரம்",
	"Traffic challans": "போக்குவரத்து அபராதம்",
	"Handover and return sheet": "ஒப்படைப்பு மற்றும் திருப்பப் படிவம்",
	"Customer name": "வாடிக்கையாளர் பெயர்",
	"Car model and registration": "கார் மாடல் மற்றும் பதிவு எண்",
	"Start": "தொடக்கம்",
	"End": "முடிவு",
	"Address": "முகவரி",
	"Reading": "அளவீடு",
	"Delivery": "ஒப்படைப்பு",
	"Odometer at hub": "மைய ஓடோமீட்டர்",
	"Odometer with customer": "வாடிக்கையாளரிடம் ஓடோமீட்டர்",
	"Fuel level": "எரிபொருள் அளவு",
	"FASTag balance": "பாஸ்டேக் இருப்பு",
	"Inspection checklist": "சோதனைப் பட்டியல்",
	"Item": "பொருள்",
	"OK": "சரி",
	"Check": "சரிபார்",
	"Issue": "பிரச்சனை",
	"Registration certificate": "பதிவுச் சான்றிதழ்",
	"Insurance": "காப்பீடு",
	"Roof lamp": "கூரை விளக்கு",
	"Air conditioning": "குளிரூட்டி",
	"Horn": "ஒலிப்பான்",
	"Windscreen and glass": "முன்கண்ணாடி மற்றும் கண்ணாடிகள்",
	"Toolkit and jack": "கருவிகள் மற்றும் ஜாக்",
	"Spare wheel": "மாற்றுச் சக்கரம்",
	"Four wheel covers": "நான்கு சக்கர மூடிகள்",
	"Four mud flaps": "நான்கு மட் ஃபிளாப்கள்",
	"Headlamps and tail lamps": "முன் மற்றும் பின் விளக்குகள்",
	"Tyre condition": "டயர் நிலை",
	"Tyre serial numbers": "டயர் வரிசை எண்கள்",
	"Pending e-challan": "நிலுவை இ-சலான்",
	"Speed-limit briefing": "வேக வரம்பு விளக்கம்",
	"Marks on the car": "காரில் உள்ள அடையாளங்கள்",
	"No body marks recorded.": "உடல் அடையாளங்கள் ஏதும் பதிவாகவில்லை.",
	"Pre-invoice lines": "முன்-விலைப்பட்டியல் விவரங்கள்",
	"Additional charges": "கூடுதல் கட்டணங்கள்",
	"No additional charges recorded yet.": "கூடுதல் கட்டணங்கள் ஏதும் பதிவாகவில்லை.",
	"Remarks": "குறிப்புகள்",
	"Office block": "அலுவலகப் பிரிவு",
	"Total payment": "மொத்தத் தொகை",
	"Refund": "திரும்பத் தொகை",
	"Balance due": "செலுத்த வேண்டிய பாக்கி",
	"Desk signature": "அலுவலகக் கையொப்பம்",
	"Customer signature": "வாடிக்கையாளர் கையொப்பம்",
	"Pending customer signature at handover.": "ஒப்படைப்பின்போது வாடிக்கையாளர் கையொப்பம் நிலுவையில் உள்ளது.",
	"Fuel notice": "எரிபொருள் அறிவிப்பு",
	"Challan notice": "சலான் அறிவிப்பு",
	"Fuel must be returned at the handover level. Otherwise refill cost plus": "ஒப்படைத்த அளவில் எரிபொருளைத் திருப்ப வேண்டும். இல்லையெனில் நிரப்பு கட்டணத்துடன் கூடுதலாக",
	"applies.": "வசூலிக்கப்படும்.",
	"All traffic challans during the hire period belong to the customer, including challans notified after return.": "வாடகை காலத்து அனைத்து போக்குவரத்து அபராதங்களும் வாடிக்கையாளருக்கே உரியவை, திருப்பத்திற்குப் பிறகு அறிவிக்கப்படுபவையும் உட்பட.",
	"Sign to take the car": "காரை எடுக்க கையொப்பமிடுங்கள்",
	"Full name": "முழுப் பெயர்",
	"Draw signature": "கையொப்பமிடவும்",
	"Clear": "அழி",
	"Please draw your signature in the box before confirming.": "உறுதிசெய்யும் முன் பெட்டியில் கையொப்பமிடவும்.",
	"Confirm odometer, fuel level, FASTag balance, checklist, and car marks on the handover sheet above.": "மேலுள்ள ஒப்படைப்புப் படிவத்தில் ஓடோமீட்டர், எரிபொருள், பாஸ்டேக், சோதனைப் பட்டியல் மற்றும் அடையாளங்களை உறுதிசெய்யவும்.",
	"Accident-scene photograph": "விபத்து இடப் புகைப்படம்",
	"Upload accident-scene photographs when it is safe to take them.": "பாதுகாப்பாக எடுக்க முடிந்தால் விபத்து இடப் புகைப்படங்களைப் பதிவேற்றவும்.",
	"Inspection and accident photographs": "சோதனை மற்றும் விபத்துப் புகைப்படங்கள்",
	"View photo": "புகைப்படம் காண்",
	"Close": "மூடு",
	"Extra kilometres": "கூடுதல் கிலோமீட்டர்கள்",
	"FASTag": "பாஸ்டேக்",
	"New damage": "புதிய சேதம்",
	"Downtime": "நிறுத்த நேரம்",
	"Overspeeding": "அதிவேகம்",
	"Cleaning": "சுத்தம் செய்தல்",
	"Other charges": "பிற கட்டணங்கள்",
	"Unassigned": "ஒதுக்கப்படவில்லை",
	"Marked": "குறிக்கப்பட்டது",
	"New mark": "புதிய அடையாளம்",
	"Delivery (out)": "டெலிவரி (செல்ல)",
	"Return trip (back)": "திரும்பும் பயணம் (வர)",
	"Base fare": "அடிப்படை வாடகை",
	"Weekend surcharge": "வார இறுதி கூடுதல் கட்டணம்",
	"Seasonal surcharge": "பருவகாலக் கட்டணம்",
	Terms: "விதிகள்",
	"Book a car": "கார் முன்பதிவு",
	"Find booking": "முன்பதிவைக் காண",
	Admin: "நிர்வாகம்",
	"Primary self-drive hub": "முதன்மை சுய ஓட்டுநர் மையம்",
	"Direct pickup and return": "நேரடி எடுப்பு மற்றும் திருப்பம்",
	"Free hub pickup": "இலவச மைய எடுப்பு",
	"Free hub return": "இலவச மைய திருப்பம்",
	"Free pickup & return": "இலவச எடுப்பு & திருப்பம்",
	"Browse fleet": "வாகனங்களைக் காண",
	"Rental terms": "வாடகை விதிகள்",
	"Select car": "காரை தேர்வு செய்",
	"View all": "அனைத்தும்",
	"Pickup location": "எடுப்பு இடம்",
	"Return location": "திருப்பும் இடம்",
	"All rights reserved.": "அனைத்து உரிமைகளும் பாதுகாக்கப்பட்டவை."
};
var I18nContext = import_react.createContext({
	locale: "en",
	setLocale: () => void 0,
	t: (phrase) => phrase
});
function I18nProvider({ children }) {
	const [locale, setLocaleState] = import_react.useState("en");
	import_react.useEffect(() => {
		const saved = window.localStorage.getItem("jpr-locale");
		if (saved === "ta" || saved === "en") setLocaleState(saved);
	}, []);
	import_react.useEffect(() => {
		document.documentElement.lang = locale;
	}, [locale]);
	const setLocale = (next) => {
		setLocaleState(next);
		window.localStorage.setItem("jpr-locale", next);
	};
	const t = (phrase) => locale === "ta" ? ta[phrase] ?? phrase : phrase;
	return /* @__PURE__ */ import_jsx_runtime.jsx(I18nContext.Provider, {
		value: {
			locale,
			setLocale,
			t
		},
		children
	});
}
function useI18n() {
	return import_react.useContext(I18nContext);
}
var styles_default = "/assets/styles-CJTHwxtd.css";
var Route$13 = createRootRoute({
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1"
			},
			{ title: "JPR Cars — Premium Self-Drive Rentals" },
			{
				name: "description",
				content: "Self-drive car rentals from JPR Cars with upfront tariff rules, direct hub handover, and digital inspection sheets."
			},
			{
				name: "theme-color",
				content: "#090a0c"
			}
		],
		links: [
			{
				rel: "icon",
				type: "image/jpeg",
				href: "/images/jpr-logo.jpg"
			},
			{
				rel: "stylesheet",
				href: styles_default
			},
			{
				rel: "preconnect",
				href: "https://fonts.googleapis.com"
			},
			{
				rel: "preconnect",
				href: "https://fonts.gstatic.com",
				crossOrigin: "anonymous"
			},
			{
				rel: "stylesheet",
				href: "https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=Noto+Sans+Tamil:wght@400;500;600;700&display=swap"
			},
			{
				rel: "manifest",
				href: "/__grok/manifest.webmanifest"
			},
			{
				rel: "apple-touch-icon",
				href: "/__grok/icon-180.png"
			}
		]
	}),
	component: () => /* @__PURE__ */ import_jsx_runtime.jsxs("html", {
		lang: "en",
		suppressHydrationWarning: true,
		children: [/* @__PURE__ */ import_jsx_runtime.jsx("head", { children: /* @__PURE__ */ import_jsx_runtime.jsx(HeadContent, {}) }), /* @__PURE__ */ import_jsx_runtime.jsxs("body", {
			className: "font-sans antialiased",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx(PreviewHostBridge, {}),
				/* @__PURE__ */ import_jsx_runtime.jsx(AuthProvider, { children: /* @__PURE__ */ import_jsx_runtime.jsx(I18nProvider, { children: /* @__PURE__ */ import_jsx_runtime.jsx(Outlet, {}) }) }),
				/* @__PURE__ */ import_jsx_runtime.jsx(Scripts, {})
			]
		})]
	})
});
var createSsrRpc = (functionId) => {
	const url = "/_serverFn/" + functionId;
	const serverFnMeta = { id: functionId };
	const fn = async (...args) => {
		return (await getServerFnById(functionId, { origin: "server" }))(...args);
	};
	return Object.assign(fn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
var CATS = /* @__PURE__ */ new Set([
	"hatchback",
	"sedan",
	"suv",
	"muv",
	"premium"
]);
var TRANS = /* @__PURE__ */ new Set(["manual", "automatic"]);
var FUELS = /* @__PURE__ */ new Set([
	"petrol",
	"diesel",
	"electric"
]);
function obj(value) {
	return value && typeof value === "object" ? value : {};
}
function str(value, field) {
	if (typeof value !== "string" || !value.trim()) throw new Error(`${field} is required.`);
	return value.trim();
}
function opt(value) {
	return typeof value === "string" ? value.trim() : "";
}
function plans(input) {
	return {
		kmPlan: input.kmPlan === "unlimited" ? "unlimited" : "fixed",
		fuelPlan: input.fuelPlan === "inclusive" ? "inclusive" : "exclusive",
		fulfillment: input.fulfillment === "doorstep" ? "doorstep" : "self"
	};
}
function searchBody(value) {
	const o = obj(value);
	const category = CATS.has(opt(o.category)) ? opt(o.category) : "";
	const transmission = TRANS.has(opt(o.transmission)) ? opt(o.transmission) : "";
	const fuel = FUELS.has(opt(o.fuel)) ? opt(o.fuel) : "";
	const seats = opt(o.seats) === "7" ? "7" : opt(o.seats) === "5" ? "5" : "";
	return {
		location: opt(o.location),
		returnLocation: opt(o.returnLocation),
		pickup: opt(o.pickup),
		returnAt: opt(o.returnAt),
		category,
		transmission,
		fuel,
		seats,
		...plans(o),
		coupon: opt(o.coupon).toUpperCase(),
		slug: opt(o.slug)
	};
}
var getHome = createServerFn({ method: "GET" }).handler(createSsrRpc("058d6772306c008096d09d8412efe24329a9524f881d8b5904e2e90e4aa03315"));
var searchFleet = createServerFn({ method: "POST" }).validator(searchBody).handler(createSsrRpc("a5c425be030033747e7de6a5b3f85ddc6bacde750e6558b1339c5b7c0ac40f31"));
var getCar = createServerFn({ method: "POST" }).validator(searchBody).handler(createSsrRpc("2fb9da4d6af6d61b0b3b95e8ee661e5b2d86520ebe07bd8c586efff1f32c5d34"));
var getPolicies = createServerFn({ method: "GET" }).handler(createSsrRpc("9676a9bb948920011d6e0533e780063ed8eced306d13f28759c6c5d09fd8ecbc"));
var sendBookingOtp = createServerFn({ method: "POST" }).validator((value) => ({ phone: str(obj(value).phone, "Mobile number").slice(0, 20) })).handler(createSsrRpc("e7f8739d24de16281de045ac958226ab192d92ee3af3bb4fe77a29384a7571d9"));
var verifyBookingOtp = createServerFn({ method: "POST" }).validator((value) => {
	const o = obj(value);
	return {
		challengeId: str(o.challengeId, "OTP session"),
		phone: str(o.phone, "Mobile number").slice(0, 20),
		code: str(o.code, "OTP code").slice(0, 10)
	};
}).handler(createSsrRpc("f019f198f7522d5daa74ca34f8f7187591bd04928d8ad7e244cd98f0988e9220"));
var sendLookupOtp = createServerFn({ method: "POST" }).validator((value) => {
	const o = obj(value);
	return {
		bookingCode: str(o.bookingCode, "Booking ID").toUpperCase().slice(0, 24),
		phone: str(o.phone, "Mobile number").slice(0, 20)
	};
}).handler(createSsrRpc("fc4054729aa7375a4fea1a3e85ecc9348d18cb664871732fe4c69738bcc68a04"));
var verifyLookupOtp = createServerFn({ method: "POST" }).validator((value) => {
	const o = obj(value);
	return {
		bookingCode: str(o.bookingCode, "Booking ID").toUpperCase().slice(0, 24),
		challengeId: str(o.challengeId, "OTP session"),
		phone: str(o.phone, "Mobile number").slice(0, 20),
		code: str(o.code, "OTP code").slice(0, 10)
	};
}).handler(createSsrRpc("09c7ed7e7d0ce7ba9d6f4a6037c8a869b7cfb3dced85a9549a95094ffdd8b7a2"));
var createGuestReservation = createServerFn({ method: "POST" }).validator((value) => {
	const data = searchBody(value);
	const o = obj(value);
	if (o.acceptedTerms !== true) throw new Error("You must accept the JPR Cars rental terms and conditions to proceed.");
	const guestEmail = opt(o.guestEmail).toLowerCase().slice(0, 120);
	if (!guestEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guestEmail)) throw new Error("Enter a valid email address for your booking confirmation and receipt.");
	return {
		...data,
		guestName: str(o.guestName, "Full name").slice(0, 80),
		guestPhone: str(o.guestPhone, "Mobile number").slice(0, 20),
		guestEmail,
		guestLicence: opt(o.guestLicence).toUpperCase().slice(0, 32),
		otpVerificationToken: str(o.otpVerificationToken, "SMS OTP verification"),
		deliveryAddress: opt(o.deliveryAddress).slice(0, 240),
		idempotencyKey: opt(o.idempotencyKey).slice(0, 80)
	};
}).handler(createSsrRpc("955973fb07028c0eef0d88da9af367e1a13e857abd3813262c91d94e9e596fd1"));
var getGuestBooking = createServerFn({ method: "POST" }).validator((value) => {
	const o = obj(value);
	return {
		id: str(o.id, "Booking"),
		token: str(o.token, "Booking access token")
	};
}).handler(createSsrRpc("dbcaf964da2c37b83ff47c6b6df91d64ca564db19252a15d847d0026e2ca716a"));
var createPaymentOrder = createServerFn({ method: "POST" }).validator((value) => {
	const o = obj(value);
	return {
		id: str(o.id, "Booking"),
		token: str(o.token, "Booking access token")
	};
}).handler(createSsrRpc("33cdf3457a3de005689e1ddae7f41906136362309c057eee35011bbd16a17790"));
var verifyRazorpayPayment = createServerFn({ method: "POST" }).validator((value) => {
	const o = obj(value);
	return {
		id: str(o.id, "Booking"),
		token: str(o.token, "Booking access token"),
		razorpayOrderId: str(o.razorpayOrderId, "Order ID"),
		razorpayPaymentId: str(o.razorpayPaymentId, "Payment ID"),
		razorpaySignature: str(o.razorpaySignature, "Signature"),
		bookingUrl: opt(o.bookingUrl).slice(0, 300)
	};
}).handler(createSsrRpc("a62f82e36306c3cd916f288ac9042739f9c651c0e29d5712b4992482daff5c50"));
var uploadDocument = createServerFn({ method: "POST" }).validator((value) => {
	const o = obj(value);
	const kind = o.kind === "identity" ? "identity" : o.kind === "licence" ? "licence" : "";
	if (!kind) throw new Error("Choose licence or identity.");
	const mime = str(o.mime, "File type");
	if (![
		"image/jpeg",
		"image/png",
		"image/webp",
		"application/pdf"
	].includes(mime)) throw new Error("Use a JPG, PNG, WEBP or PDF.");
	const base64 = str(o.base64, "File").replace(/^data:[^;]+;base64,/, "");
	if (base64.length > 18e5) throw new Error("Keep the file under 1.2 MB.");
	return {
		bookingId: str(o.bookingId, "Booking"),
		token: str(o.token, "Booking access token"),
		kind,
		mime,
		filename: str(o.filename, "Filename").slice(0, 120),
		base64
	};
}).handler(createSsrRpc("47b904a92afd51edc33991c81e501952053203a28e3efcbf74c8a934c6d60681"));
var submitPaymentReference = createServerFn({ method: "POST" }).validator((value) => {
	const o = obj(value);
	const reference = str(o.reference, "Payment reference");
	if (reference.length < 4) throw new Error("Enter the reference from your transfer.");
	return {
		bookingId: str(o.bookingId, "Booking"),
		token: str(o.token, "Booking access token"),
		reference: reference.slice(0, 80)
	};
}).handler(createSsrRpc("d32ef4f6fbd03d8523bcfaf22d318c4ba1965cbb4c18538c0f5a003419e9d12c"));
var cancelGuestBooking = createServerFn({ method: "POST" }).validator((value) => {
	const o = obj(value);
	return {
		id: str(o.id, "Booking"),
		token: str(o.token, "Booking access token")
	};
}).handler(createSsrRpc("f2f653ef82b59deed15898c52c7a461c5882a228239fc6089e6686ec011784e5"));
var requestExtension = createServerFn({ method: "POST" }).validator((value) => {
	const o = obj(value);
	return {
		id: str(o.id, "Booking"),
		token: str(o.token, "Booking access token"),
		returnAt: str(o.returnAt, "Return")
	};
}).handler(createSsrRpc("17ee51860c23a157fb48e1453433be8ad9901336b7170acba9c4ad3c5e617bb9"));
var confirmHandover = createServerFn({ method: "POST" }).validator((value) => {
	const o = obj(value);
	const sig = opt(o.signatureData);
	if (sig && !sig.startsWith("data:image/png;base64,")) throw new Error("Invalid signature format.");
	if (sig.length > 35e4) throw new Error("Signature image is too large.");
	return {
		id: str(o.id, "Booking"),
		token: str(o.token, "Booking access token"),
		signerName: opt(o.signerName).slice(0, 80),
		signatureData: sig
	};
}).handler(createSsrRpc("a81608a1f63b8227f53b43d496b82c838f55f1329605bfaa5a22e87c22af8c07"));
var uploadAccidentPhoto = createServerFn({ method: "POST" }).validator((value) => {
	const o = obj(value);
	const mime = str(o.mime, "File type");
	if (![
		"image/jpeg",
		"image/png",
		"image/webp"
	].includes(mime)) throw new Error("Use a JPG, PNG, or WEBP image.");
	const base64 = str(o.base64, "Photo").replace(/^data:[^;]+;base64,/, "");
	if (base64.length > 18e5) throw new Error("Keep each photo under 1.2 MB.");
	return {
		bookingId: str(o.bookingId, "Booking"),
		token: str(o.token, "Booking access token"),
		mime,
		base64
	};
}).handler(createSsrRpc("d0183218119815af6369e5c16638f6913afd9c703b34649ff958a16be2879c06"));
var readInspectionPhotoGuest = createServerFn({ method: "POST" }).validator((value) => {
	const o = obj(value);
	return {
		id: str(o.id, "Photo"),
		bookingId: str(o.bookingId, "Booking"),
		token: str(o.token, "Booking access token")
	};
}).handler(createSsrRpc("f22017599f7b3d9004b0bcd9a4c6355698385d33954e97070963840fc1643c58"));
var readInspectionPhoto = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => str(obj(value).id, "Photo")).handler(createSsrRpc("6ed6c5b559584e673aae9ec0e83d46f55ad3f2595735ce16e49b67d56fede883"));
var requestReturn = createServerFn({ method: "POST" }).validator((value) => {
	const o = obj(value);
	return {
		id: str(o.id, "Booking"),
		token: str(o.token, "Booking access token")
	};
}).handler(createSsrRpc("6683b0dbe5c561373da4c9040790cc036c48ac6be15222acbd7a11599bce6aca"));
var createSupport = createServerFn({ method: "POST" }).validator((value) => {
	const o = obj(value);
	return {
		category: o.category === "roadside" ? "roadside" : "support",
		contactName: str(o.contactName, "Name").slice(0, 80),
		contactPhone: str(o.contactPhone, "Mobile number").slice(0, 20),
		contactEmail: opt(o.contactEmail).slice(0, 120),
		bookingCode: opt(o.bookingCode).toUpperCase().slice(0, 24),
		message: str(o.message, "Message").slice(0, 1e3)
	};
}).handler(createSsrRpc("db4aac9e03b20782e0d82fd0384c73db217fa8da121d2c3ca1811c753dbfbb7b"));
var getAdminAuthStatus = createServerFn({ method: "GET" }).handler(createSsrRpc("f1e5aea9388dfb375de8f041541a570c04b363825b763c53275ca22f7f6bb739"));
var bootstrapAdmin = createServerFn({ method: "POST" }).validator((value) => {
	const o = obj(value);
	return {
		name: str(o.name, "Name").slice(0, 80),
		email: str(o.email, "Email").toLowerCase().slice(0, 120),
		password: str(o.password, "Password"),
		setupCode: opt(o.setupCode)
	};
}).handler(createSsrRpc("bcdae052550711fec136d9bd280d0a8ec7e192b71e41ef6b9371a20cf6cb9ac7"));
var getOpsAccess = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("19633d9b9482d705e182fa22ca768422bc8ed2511d630b011b70d547af452d72"));
var claimDesk = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => ({ code: opt(obj(value).code) })).handler(createSsrRpc("8e21302cfeff09404385bf97acd44102783550c5bf5a505c65fc7db5dbcb6de3"));
var opsOverview = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("bc8c82338de3cacce50c33fefa2af51b0769bbb23ccf80bcca3517f4e469c954"));
var opsFleet = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("1391971083551d2eacdc5f23d4e83e4b30388bbe3983140d80df043c624df786"));
var saveModel = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => {
	const o = obj(value);
	const rawSlug = str(o.slug, "Slug").toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 48);
	if (!rawSlug) throw new Error("Provide a valid model slug.");
	const category = opt(o.category).toLowerCase();
	if (!CATS.has(category)) throw new Error("Choose a valid category.");
	const transmission = opt(o.transmission).toLowerCase();
	if (!TRANS.has(transmission)) throw new Error("Choose manual or automatic.");
	const fuel = opt(o.fuel).toLowerCase();
	if (!FUELS.has(fuel)) throw new Error("Choose petrol, diesel, or electric.");
	const seats = Number(o.seats);
	if (!Number.isInteger(seats) || seats < 2 || seats > 10) throw new Error("Seats must be between 2 and 10.");
	const intOr = (v, fallback) => {
		if (v === void 0 || v === null || v === "") return fallback;
		const n = Number(v);
		if (!Number.isInteger(n) || n < 0) throw new Error("Tariff values must be whole numbers.");
		return n;
	};
	const features = Array.isArray(o.features) ? o.features.map((f) => String(f).trim()).filter(Boolean).slice(0, 12) : opt(o.features).split(",").map((f) => f.trim()).filter(Boolean).slice(0, 12);
	return {
		slug: rawSlug,
		name: str(o.name, "Model name").slice(0, 80),
		category,
		transmission,
		fuel,
		seats,
		blurb: opt(o.blurb).slice(0, 400),
		features,
		heroImage: opt(o.heroImage).slice(0, 500),
		depositPaise: intOr(o.depositPaise, 3e5),
		dailyPaise: intOr(o.dailyPaise, 25e4),
		hourlyPaise: intOr(o.hourlyPaise, 18e3),
		weeklyPaise: intOr(o.weeklyPaise, 15e5),
		monthlyPaise: intOr(o.monthlyPaise, 52e5),
		includedKm: intOr(o.includedKm, 300),
		extraKmPaise: intOr(o.extraKmPaise, 800),
		active: o.active !== false
	};
}).handler(createSsrRpc("5995b67acdd9a1f2f663eccbc4a93026228cb9f6460201ecc24b5364b9ec595b"));
var uploadModelImage = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => {
	const o = obj(value);
	return {
		modelSlug: str(o.modelSlug, "Model"),
		mime: str(o.mime, "Image type"),
		base64: str(o.base64, "Image file"),
		makeHero: Boolean(o.makeHero)
	};
}).handler(createSsrRpc("aea7ba484fecf1f88dcd1b805560c93756175f49b79091f89477af1ba321cbd4"));
var addModelImageUrl = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => {
	const o = obj(value);
	return {
		modelSlug: str(o.modelSlug, "Model"),
		url: str(o.url, "Image URL").slice(0, 500),
		makeHero: Boolean(o.makeHero)
	};
}).handler(createSsrRpc("896d0a66d1988197c7cdd4392fceb482b0aa28aeb3c961b337c49e10c28f3d2c"));
var deleteModelImage = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => ({ id: str(obj(value).id, "Image") })).handler(createSsrRpc("8ad235ef127c4155d4266e0bc41ce7033ca16db67e68538ede8c2eeaa5f87037"));
var savePrices = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => {
	const o = obj(value);
	const int = (key) => {
		const n = Number(o[key]);
		if (!Number.isInteger(n) || n < 0) throw new Error(`${key} must be a whole number of paise.`);
		return n;
	};
	return {
		slug: str(o.slug, "Model"),
		hourlyPaise: int("hourlyPaise"),
		dailyPaise: int("dailyPaise"),
		weeklyPaise: int("weeklyPaise"),
		monthlyPaise: int("monthlyPaise"),
		includedKm: int("includedKm"),
		extraKmPaise: int("extraKmPaise"),
		unlimitedPaise: int("unlimitedPaise"),
		fuelPaise: int("fuelPaise"),
		weekendPct: int("weekendPct"),
		minHours: int("minHours"),
		depositPaise: int("depositPaise")
	};
}).handler(createSsrRpc("32bf4212d67d21d370a67ed556aa6d28d15a1477b331616c4b01aaf513faefd6"));
var addVehicle = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => {
	const o = obj(value);
	return {
		model: str(o.model, "Model"),
		location: str(o.location, "Desk"),
		registration: str(o.registration, "Registration").toUpperCase().slice(0, 16),
		color: str(o.color, "Colour").slice(0, 40),
		year: Number(o.year),
		odometer: Number(o.odometer),
		insurance: opt(o.insurance),
		puc: opt(o.puc)
	};
}).handler(createSsrRpc("c5a309202bb150c5574c562c4ddc7965a2dc2195415cd10bc92c1effcc37b15d"));
var setVehicleStatus = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => {
	const status = opt(obj(value).status);
	if (![
		"active",
		"maintenance",
		"inactive"
	].includes(status)) throw new Error("Unknown status.");
	return {
		id: str(obj(value).id, "Vehicle"),
		status
	};
}).handler(createSsrRpc("75261ede7d10b36e2ae1c9df8f615efe77d1572af2fed35d55d6732254469aea"));
var addMaintenance = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => {
	const o = obj(value);
	return {
		vehicleId: str(o.vehicleId, "Vehicle"),
		kind: str(o.kind, "Kind").slice(0, 80),
		notes: opt(o.notes).slice(0, 400),
		startsAt: str(o.startsAt, "Start"),
		endsAt: str(o.endsAt, "End")
	};
}).handler(createSsrRpc("89e41f9f220551ad4336b2c178c326bebf5939c1c23de4635811f1ce0b745ca8"));
var finishMaintenance = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => str(obj(value).id, "Job")).handler(createSsrRpc("089f49d07004b5477e34c200d8abf54ed4529b7ae8a0fd743bed52d56435c673"));
var opsBookings = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => opt(obj(value).status)).handler(createSsrRpc("d14e34853ac9e0ee70cc2c9c4fa3451f7affe89dad0afa88b504ecec6043bb2f"));
var opsBooking = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => str(obj(value).id, "Booking")).handler(createSsrRpc("3f6ebe1aa50cc8d8841ed7e64d6d2c871aa867315e7ff0a58df41eed2102986c"));
var approveOutstationBooking = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => {
	const o = obj(value);
	const deliveryPaise = Math.max(0, Math.round(Number(o.deliveryPaise ?? 0)));
	const collectionPaise = Math.max(0, Math.round(Number(o.collectionPaise ?? 0)));
	const transitHours = Math.max(0, Math.round(Number(o.transitHours ?? 0)));
	return {
		id: str(o.id, "Booking"),
		deliveryPaise,
		collectionPaise,
		transitHours,
		note: opt(o.note).slice(0, 300)
	};
}).handler(createSsrRpc("70572461a74ca8c05eb607b05660292a52c7db723315b6cea40b56066bfef1d5"));
var reviewDocument = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => {
	const o = obj(value);
	const decision = o.decision === "approved" ? "approved" : o.decision === "rejected" ? "rejected" : "";
	if (!decision) throw new Error("Approve or reject the document.");
	return {
		id: str(o.id, "Document"),
		decision,
		note: opt(o.note).slice(0, 240)
	};
}).handler(createSsrRpc("8db0130c7c4ac77cb458b604ae46deda20c49ee52dc469e500c8c595da2de905"));
var capturePayment = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => ({
	id: str(obj(value).id, "Booking"),
	reference: opt(obj(value).reference).slice(0, 80)
})).handler(createSsrRpc("16051bfa0c5664b8b90106599c30479891daa34d02ad127e17913a7d278b8179"));
var failPayment = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => str(obj(value).id, "Booking")).handler(createSsrRpc("5df7b3518374f78bdf2d2b1898c9bcb98b9af73e9ce32eb967db2d252b34f330"));
var reopenPayment = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => str(obj(value).id, "Booking")).handler(createSsrRpc("30b05d31b449ccc6a3028f5522d9ba3cc5d9dc2e03598e1e6fd146ad49df5d07"));
var markPreparing = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => str(obj(value).id, "Booking")).handler(createSsrRpc("5b0eb872d746b4e940b2b8305487142541c4703e3809757df01fcc95834dbf04"));
var recordHandover = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => {
	const o = obj(value);
	const customerOdometer = Number(o.customerOdometer ?? o.odometer);
	const hubOdometer = o.hubOdometer != null && o.hubOdometer !== "" ? Number(o.hubOdometer) : customerOdometer;
	const fuel = Number(o.fuel);
	const fastagBalancePaise = Math.max(0, Math.round(Number(o.fastagBalancePaise ?? 0) || 0));
	if (!Number.isInteger(customerOdometer) || customerOdometer < 0) throw new Error("Enter the handover odometer with customer.");
	if (!Number.isInteger(hubOdometer) || hubOdometer < 0 || hubOdometer > customerOdometer) throw new Error("Hub odometer must be a whole number not exceeding the customer handover odometer.");
	if (!Number.isInteger(fuel) || fuel < 0 || fuel > 100) throw new Error("Fuel is a percentage from 0 to 100.");
	return {
		id: str(o.id, "Booking"),
		hubOdometer,
		customerOdometer,
		fuel,
		fastagBalancePaise,
		deliveryAddress: opt(o.deliveryAddress).slice(0, 240),
		checklist: o.checklist ? normalizeChecklist(o.checklist) : defaultChecklist(true),
		carMarks: o.carMarks ? normalizeCarMarks(o.carMarks) : [],
		remarks: opt(o.remarks || o.note).slice(0, 500),
		officeSignedBy: opt(o.officeSignedBy).slice(0, 80),
		photo: opt(o.photo)
	};
}).handler(createSsrRpc("2ec9c1909e8c7ca3fbc4b630fc41d0230c50e67ff360e9f507883a6693268c29"));
var deskHandover = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => ({
	id: str(obj(value).id, "Booking"),
	signerName: opt(obj(value).signerName).slice(0, 80)
})).handler(createSsrRpc("705c9b6a80451163bf5134f860e1ab4372953a438d862059ec1b2e11f7082568"));
var recordReturn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => {
	const o = obj(value);
	const customerOdometer = Number(o.customerOdometer ?? o.odometer);
	const hubOdometer = o.hubOdometer != null && o.hubOdometer !== "" ? Number(o.hubOdometer) : customerOdometer;
	const fuel = Number(o.fuel);
	const fastagBalancePaise = Math.max(0, Math.round(Number(o.fastagBalancePaise ?? 0) || 0));
	if (!Number.isInteger(customerOdometer) || customerOdometer < 0) throw new Error("Enter the return odometer from customer.");
	if (!Number.isInteger(hubOdometer) || hubOdometer < customerOdometer) throw new Error("Hub return odometer must be a whole number at or above the customer return odometer.");
	if (!Number.isInteger(fuel) || fuel < 0 || fuel > 100) throw new Error("Fuel is a percentage from 0 to 100.");
	return {
		id: str(o.id, "Booking"),
		customerOdometer,
		hubOdometer,
		fuel,
		fastagBalancePaise,
		checklist: o.checklist ? normalizeChecklist(o.checklist) : defaultChecklist(true),
		carMarks: o.carMarks ? normalizeCarMarks(o.carMarks) : [],
		remarks: opt(o.remarks || o.note).slice(0, 500),
		officeSignedBy: opt(o.officeSignedBy).slice(0, 80),
		photo: opt(o.photo)
	};
}).handler(createSsrRpc("54692eb6e27c24de4836b81e73526eebac5770ce7a88313ef4e61c4cbcb18ccc"));
var settleBooking = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => {
	const o = obj(value);
	const int = (key) => {
		const raw = o[key];
		if (raw == null || raw === "") return 0;
		const n = Number(raw);
		if (!Number.isInteger(n) || n < 0) throw new Error(`${key} must be a non-negative whole number.`);
		return n;
	};
	const damagePaise = int("damagePaise");
	const downtimeDays = int("downtimeDays");
	const remarks = opt(o.remarks || o.note).slice(0, 500);
	if ((damagePaise > 0 || downtimeDays > 0) && remarks.length < 3) throw new Error("Describe the damage or downtime assessment in remarks.");
	return {
		id: str(o.id, "Booking"),
		actualReturn: opt(o.actualReturn),
		fuelRefillPaise: int("fuelRefillPaise"),
		fastagPaise: int("fastagPaise"),
		overspeed126Count: int("overspeed126Count"),
		overspeed136Count: int("overspeed136Count"),
		dirtyReturned: Boolean(o.dirtyReturned),
		cleaningPaise: int("cleaningPaise"),
		damagePaise,
		downtimeDays,
		challanPaise: int("challanPaise"),
		otherPaise: int("otherPaise"),
		remarks,
		officeSignedBy: opt(o.officeSignedBy).slice(0, 80)
	};
}).handler(createSsrRpc("0679b501940db230717f480ed094d964327c2c118c2b691e9c81e688ab93f0a1"));
var recordChallan = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => {
	const o = obj(value);
	const amountPaise = Number(o.amountPaise);
	if (!Number.isInteger(amountPaise) || amountPaise <= 0) throw new Error("Challan amount must be greater than zero.");
	return {
		id: str(o.id, "Booking"),
		amountPaise,
		reference: opt(o.reference).slice(0, 80),
		note: str(o.note, "Challan details").slice(0, 240)
	};
}).handler(createSsrRpc("18a74e79752cb530c9b9a4cef981b9cd73cbfa012628a15c7dd90cefcd37dc10"));
var confirmSettlementPayment = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => ({
	id: str(obj(value).id, "Payment"),
	reference: opt(obj(value).reference).slice(0, 80)
})).handler(createSsrRpc("9aa219b671e0caf2e4be477d051f864401f6d2d634c1f2828a9150035e05932e"));
var markRefund = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => ({
	id: str(obj(value).id, "Refund"),
	decision: opt(obj(value).decision) === "rejected" ? "rejected" : "refunded"
})).handler(createSsrRpc("007c224972c02c76593bd4ce473abfd94b7fac96351ca348bf1e3066bcfdf9a2"));
var decideExtension = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => ({
	id: str(obj(value).id, "Request"),
	accept: Boolean(obj(value).accept)
})).handler(createSsrRpc("677cd01a2e4291bc6158c4cb040a863648a85286a02456a10c15666939cbe220"));
var reassignVehicle = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => ({
	id: str(obj(value).id, "Booking"),
	vehicleId: str(obj(value).vehicleId, "Vehicle")
})).handler(createSsrRpc("25e411af6fe4eca61c939c8da6f2229f0131ce6d1a528b36ce9381623151e088"));
var createDeskBooking = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => {
	const data = searchBody(value);
	const o = obj(value);
	return {
		...data,
		guestName: str(o.guestName, "Guest name").slice(0, 80),
		guestPhone: str(o.guestPhone, "Phone").slice(0, 20),
		guestEmail: opt(o.guestEmail).toLowerCase().slice(0, 120),
		deliveryAddress: opt(o.deliveryAddress).slice(0, 240),
		reference: opt(o.reference).slice(0, 80),
		source: o.source === "offline" ? "offline" : "telephone"
	};
}).handler(createSsrRpc("04aaf1d5a16a6e022103212b246b367ef1c368b32f7aab5fcb45e4f70d1af9a3"));
var opsCancel = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => str(obj(value).id, "Booking")).handler(createSsrRpc("82a30ae7e39786cdc704660c72e4c4afa3f68850fbfae519950a8cf0a5cdee53"));
var savePolicies = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => asPolicy(value)).handler(createSsrRpc("29276a423b91b321cd41d9b9fc9dbafa5d66a05b0ef1796b15cf78ea313d5ae2"));
var saveSeason = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => {
	const o = obj(value);
	const pct = Number(o.surchargePct);
	if (!Number.isInteger(pct) || pct < 0 || pct > 100) throw new Error("Season percent looks wrong.");
	return {
		id: opt(o.id) || crypto.randomUUID(),
		name: str(o.name, "Name").slice(0, 60),
		starts: str(o.starts, "Start"),
		ends: str(o.ends, "End"),
		pct,
		active: o.active !== false
	};
}).handler(createSsrRpc("1bd847813842d48a3eaa71831176fdc97eda307d72394e9c09ec4709bc4e5238"));
var saveCoupon = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => {
	const o = obj(value);
	const kind = o.kind === "flat" ? "flat" : "percent";
	const amount = Number(o.amount);
	if (!Number.isInteger(amount) || amount <= 0) throw new Error("Coupon amount looks wrong.");
	if (kind === "percent" && amount > 80) throw new Error("Keep a percent coupon at 80 or below.");
	return {
		code: str(o.code, "Code").toUpperCase().slice(0, 20),
		label: str(o.label, "Label").slice(0, 80),
		kind,
		amount,
		minDays: Math.max(1, Number(o.minDays) || 1),
		maxUses: o.maxUses === "" || o.maxUses == null ? null : Number(o.maxUses),
		active: o.active !== false
	};
}).handler(createSsrRpc("828171567614c7a32a67244fce24b2105c7d58fa6d226b883dfb143431a55a37"));
var saveLocation = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => {
	const o = obj(value);
	const isHub = Boolean(o.isHub);
	const distanceKm = isHub ? 0 : Math.max(0, Math.round(Number(o.distanceKm ?? 0) || 0));
	const transitHours = isHub ? 0 : Math.max(0, Math.round(Number(o.transitHours ?? 0) || 0));
	const fee = isHub ? 0 : Number(o.deliveryFeePaise ?? 0);
	if (!Number.isInteger(fee) || fee < 0) throw new Error("Delivery fee looks wrong.");
	return {
		id: opt(o.id) || crypto.randomUUID(),
		city: str(o.city, "City").slice(0, 40),
		name: str(o.name, "Name").slice(0, 60),
		address: str(o.address, "Address").slice(0, 160),
		lat: Number(o.lat),
		lng: Number(o.lng),
		deliveryFeePaise: fee,
		isHub,
		distanceKm,
		transitHours,
		open: str(o.open, "Opens"),
		close: str(o.close, "Closes"),
		active: o.active !== false
	};
}).handler(createSsrRpc("702aecbb5b55251e67bf0e210e3d93510950229d51ea403a75716de4f0c2d4e1"));
var opsCatalog = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("fcb624dd4362e246ff0f3354e137d43f9d5c95a6a1b0e56c5dedf89cc4be4300"));
var saveRazorpayConfig = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => {
	const o = obj(value);
	return {
		enabled: Boolean(o.enabled),
		keyId: opt(o.keyId).slice(0, 100),
		keySecret: opt(o.keySecret).slice(0, 160),
		webhookSecret: opt(o.webhookSecret).slice(0, 160)
	};
}).handler(createSsrRpc("9a54a76cb05cc4194ae4fcf8e40c221e9e3f40e8d803fb42b6d8347c4e1b60ca"));
var saveSmsConfig = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => {
	const o = obj(value);
	return {
		provider: o.provider === "msg91" || o.provider === "twilio" ? o.provider : "disabled",
		msg91AuthKey: opt(o.msg91AuthKey).slice(0, 160),
		msg91TemplateId: opt(o.msg91TemplateId).slice(0, 120),
		twilioAccountSid: opt(o.twilioAccountSid).slice(0, 120),
		twilioAuthToken: opt(o.twilioAuthToken).slice(0, 160),
		twilioFromNumber: opt(o.twilioFromNumber).slice(0, 30)
	};
}).handler(createSsrRpc("b4386d359bd6b50c179a0bdc76bdc95464bf16715ebc44b7792ef380880ee200"));
var saveNotificationConfig = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => {
	const o = obj(value);
	return {
		provider: o.provider === "resend" ? "resend" : "disabled",
		resendApiKey: opt(o.resendApiKey).slice(0, 200),
		fromEmail: opt(o.fromEmail).slice(0, 120),
		adminEmail: opt(o.adminEmail).toLowerCase().slice(0, 120),
		adminPhone: opt(o.adminPhone).slice(0, 24)
	};
}).handler(createSsrRpc("15076c3ab445d8360d688a76455b825bea544a9077ef451dd548f0f6924bc9b8"));
var setInvite = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => {
	const code = str(obj(value).code, "Invite code");
	if (code.length < 10) throw new Error("Invite code must be at least 10 characters.");
	return code.slice(0, 64);
}).handler(createSsrRpc("5b27fac2e05c3580219e640dc199f7e072d9fdecaa5b497df9697ccb3a2f5542"));
var setUserRole = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => {
	const o = obj(value);
	const role = o.role === "admin" ? "admin" : o.role === "customer" ? "customer" : "";
	if (!role) throw new Error("Invalid role.");
	return {
		userId: str(o.userId, "User"),
		role
	};
}).handler(createSsrRpc("841edf036568e555339e5803c1e177762f0a7f95bb278abfc4bd1966ae05809e"));
var opsCustomers = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("087adbd5558097d93786b317c08925a247947fbd2d5d8ec042c134d32f7b2d79"));
var readDocument = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => str(obj(value).id, "Document")).handler(createSsrRpc("da566a70255ccde075acde4160414c0c4b795da491be2c6db43f2b6d85b114e0"));
var opsSupport = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("e548ebcd9a8ec44c56c95dc9a9c17d38fd3eae32242f568961e0e1b2d3b61c4a"));
var replySupport = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => {
	const o = obj(value);
	const status = o.status === "resolved" ? "resolved" : o.status === "in_progress" ? "in_progress" : "open";
	return {
		id: str(o.id, "Request"),
		reply: str(o.reply, "Reply").slice(0, 800),
		status
	};
}).handler(createSsrRpc("b52cec91db6a8c97d6a311ced26810a5e0231ac3ee5b6116b03a53dcfbd1b5db"));
var exportLedger = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => ({
	from: str(obj(value).from, "From"),
	to: str(obj(value).to, "To")
})).handler(createSsrRpc("0edb17d8baa316d764ec4fda886e640596bb8fc98f9793f0c81560807f4bb44f"));
var $$splitComponentImporter$8 = () => import("./routes-B9UiGkSK.mjs");
var Route$12 = createFileRoute("/")({
	loader: () => getHome(),
	head: () => ({ meta: [{ title: "JPR Cars — Premium Self-Drive Rentals" }, {
		name: "description",
		content: "Book a self-drive car from JPR Cars with upfront tariff rules, direct hub handover, SMS OTP verification, and digital inspection sheets."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$8, "component")
});
var NAV_ITEMS = [
	{
		key: "desk",
		label: "Desk",
		icon: LayoutDashboard
	},
	{
		key: "fleet",
		label: "Fleet",
		icon: Car
	},
	{
		key: "bookings",
		label: "Bookings",
		icon: CalendarCheck2
	},
	{
		key: "pricing",
		label: "Pricing",
		icon: BadgeIndianRupee
	},
	{
		key: "places",
		label: "Places",
		icon: MapPin
	},
	{
		key: "people",
		label: "People",
		icon: Users
	},
	{
		key: "support",
		label: "Support",
		icon: LifeBuoy
	},
	{
		key: "integrations",
		label: "Integrations",
		icon: Plug
	}
];
var $$splitComponentImporter$7 = () => import("./admin-hpfCK8ef.mjs");
var SECTIONS = NAV_ITEMS.map((n) => n.key);
function readSearch$2(search) {
	const section = search.section;
	return {
		section: SECTIONS.includes(section) ? section : "desk",
		id: typeof search.id === "string" ? search.id : "",
		status: typeof search.status === "string" ? search.status : void 0
	};
}
var Route$11 = createFileRoute("/admin")({
	validateSearch: readSearch$2,
	head: () => ({ meta: [{ title: "Admin — JPR Cars" }, {
		name: "robots",
		content: "noindex"
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$7, "component")
});
var $$splitComponentImporter$6 = () => import("./fleet-B91j2RNj.mjs");
function readSearch$1(search) {
	return {
		location: typeof search.location === "string" ? search.location : "",
		returnLocation: typeof search.returnLocation === "string" ? search.returnLocation : "",
		pickup: typeof search.pickup === "string" ? search.pickup : "",
		returnAt: typeof search.returnAt === "string" ? search.returnAt : "",
		category: typeof search.category === "string" ? search.category : "",
		transmission: typeof search.transmission === "string" ? search.transmission : "",
		fuel: typeof search.fuel === "string" ? search.fuel : "",
		seats: typeof search.seats === "string" ? search.seats : "",
		kmPlan: search.kmPlan === "unlimited" ? "unlimited" : "fixed",
		fuelPlan: search.fuelPlan === "inclusive" ? "inclusive" : "exclusive",
		fulfillment: search.fulfillment === "doorstep" ? "doorstep" : "self"
	};
}
var Route$10 = createFileRoute("/fleet")({
	validateSearch: readSearch$1,
	loaderDeps: ({ search }) => search,
	loader: ({ deps }) => searchFleet({ data: deps }),
	head: () => ({ meta: [{ title: "Fleet — JPR Cars" }, {
		name: "description",
		content: "Self-drive hatchbacks, sedans, SUVs and 7-seater MUVs with live availability and upfront tariff."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$6, "component")
});
var $$splitComponentImporter$5 = () => import("./ops-BqKrx2zP.mjs");
var Route$9 = createFileRoute("/ops")({ component: lazyRouteComponent($$splitComponentImporter$5, "component") });
var $$splitComponentImporter$4 = () => import("./policies-Bvncp-z0.mjs");
var Route$8 = createFileRoute("/policies")({
	loader: async () => {
		const [policies, home] = await Promise.all([getPolicies(), getHome()]);
		return {
			...policies,
			locations: home.locations
		};
	},
	head: () => ({ meta: [{ title: "Rental terms — JPR Cars" }, {
		name: "description",
		content: "Pickup, outstation deliveries, deposit, distance allowance, speed limits, fuel, damage, challans and GST."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$4, "component")
});
var Route$7 = createFileRoute("/sitemap.xml")({ server: { handlers: { GET: async ({ request }) => {
	const origin = new URL(request.url).origin;
	const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[
		"/",
		"/fleet",
		"/policies",
		"/support",
		...(await (await getSql())`select slug from models where active = true`).map((m) => `/cars/${m.slug}`)
	].map((u) => `<url><loc>${origin}${u}</loc></url>`).join("\n")}\n</urlset>`;
	return new Response(xml, { headers: { "content-type": "application/xml" } });
} } } });
var $$splitComponentImporter$3 = () => import("./support--v1_VMdf.mjs");
var Route$6 = createFileRoute("/support")({
	head: () => ({ meta: [{ title: "Support — JPR Cars" }, {
		name: "description",
		content: "Reach the JPR Cars desk or request roadside assistance for an active rental."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$3, "component")
});
var $$splitComponentImporter$2 = () => import("./bookings._id-HJWc6oEY.mjs");
var Route$5 = createFileRoute("/bookings/$id")({
	validateSearch: (search) => ({ token: typeof search.token === "string" ? search.token : "" }),
	head: () => ({ meta: [{ title: "Booking & Receipt — JPR Cars" }, {
		name: "robots",
		content: "noindex"
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$2, "component")
});
var $$splitComponentImporter$1 = () => import("./bookings.lookup-CL8A4JKS.mjs");
var Route$4 = createFileRoute("/bookings/lookup")({
	head: () => ({ meta: [{ title: "Find booking — JPR Cars" }, {
		name: "description",
		content: "Access your JPR Cars reservation, invoice, and handover sheet using your Booking ID and mobile OTP."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$1, "component")
});
var $$splitComponentImporter = () => import("./cars._slug-lH0mPUua.mjs");
function readSearch(search) {
	return {
		location: typeof search.location === "string" ? search.location : "",
		returnLocation: typeof search.returnLocation === "string" ? search.returnLocation : "",
		pickup: typeof search.pickup === "string" ? search.pickup : "",
		returnAt: typeof search.returnAt === "string" ? search.returnAt : "",
		kmPlan: search.kmPlan === "unlimited" ? "unlimited" : "fixed",
		fuelPlan: search.fuelPlan === "inclusive" ? "inclusive" : "exclusive",
		fulfillment: search.fulfillment === "doorstep" ? "doorstep" : "self",
		coupon: typeof search.coupon === "string" ? search.coupon : ""
	};
}
var Route$3 = createFileRoute("/cars/$slug")({
	validateSearch: readSearch,
	loaderDeps: ({ search }) => search,
	loader: ({ params, deps }) => getCar({ data: {
		...deps,
		slug: params.slug
	} }),
	head: () => ({ meta: [{ title: "Reserve vehicle — JPR Cars" }, {
		name: "description",
		content: "View the server-calculated rental cost, refundable deposit, delivery charges, verify your mobile via OTP, and reserve directly."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
var Route$2 = createFileRoute("/api/auth/$")({ server: { handlers: {
	GET: ({ request }) => auth.handler(request),
	POST: ({ request }) => {
		const pathname = new URL(request.url).pathname;
		if (pathname.endsWith("/sign-up/email") || pathname.includes("/sign-up/")) return Response.json({ error: "Customer account creation is disabled. This portal is for administrator access only." }, { status: 403 });
		return auth.handler(request);
	}
} } });
var ALLOWED_SERVE_MIME = /* @__PURE__ */ new Set([
	"image/jpeg",
	"image/png",
	"image/webp"
]);
var Route$1 = createFileRoute("/api/images/$id")({ server: { handlers: { GET: async ({ params }) => {
	const id = params.id?.trim() ?? "";
	if (!id || id.length > 100) return new Response("Not found", { status: 404 });
	const row = (await (await getSql())`
          select mime, case when bytes is not null then encode(bytes, 'base64') else null end as base64
          from model_images
          where id = ${id}
        `)[0];
	if (!row?.base64 || !row.mime || !ALLOWED_SERVE_MIME.has(row.mime)) return new Response("Not found", { status: 404 });
	const body = Buffer.from(row.base64, "base64");
	return new Response(body, {
		status: 200,
		headers: {
			"Content-Type": row.mime,
			"Content-Length": String(body.byteLength),
			"X-Content-Type-Options": "nosniff",
			"Cache-Control": "public, max-age=31536000, immutable"
		}
	});
} } } });
var Route = createFileRoute("/api/payments/razorpay")({ server: { handlers: { POST: ({ request }) => handleRazorpayWebhook(request) } } });
var rootRouteChildren = {
	IndexRoute: Route$12.update({
		id: "/",
		path: "/",
		getParentRoute: () => Route$13
	}),
	AdminRoute: Route$11.update({
		id: "/admin",
		path: "/admin",
		getParentRoute: () => Route$13
	}),
	FleetRoute: Route$10.update({
		id: "/fleet",
		path: "/fleet",
		getParentRoute: () => Route$13
	}),
	OpsRoute: Route$9.update({
		id: "/ops",
		path: "/ops",
		getParentRoute: () => Route$13
	}),
	PoliciesRoute: Route$8.update({
		id: "/policies",
		path: "/policies",
		getParentRoute: () => Route$13
	}),
	SitemapDotxmlRoute: Route$7.update({
		id: "/sitemap.xml",
		path: "/sitemap.xml",
		getParentRoute: () => Route$13
	}),
	SupportRoute: Route$6.update({
		id: "/support",
		path: "/support",
		getParentRoute: () => Route$13
	}),
	BookingsIdRoute: Route$5.update({
		id: "/bookings/$id",
		path: "/bookings/$id",
		getParentRoute: () => Route$13
	}),
	BookingsLookupRoute: Route$4.update({
		id: "/bookings/lookup",
		path: "/bookings/lookup",
		getParentRoute: () => Route$13
	}),
	CarsSlugRoute: Route$3.update({
		id: "/cars/$slug",
		path: "/cars/$slug",
		getParentRoute: () => Route$13
	}),
	ApiAuthSplatRoute: Route$2.update({
		id: "/api/auth/$",
		path: "/api/auth/$",
		getParentRoute: () => Route$13
	}),
	ApiImagesIdRoute: Route$1.update({
		id: "/api/images/$id",
		path: "/api/images/$id",
		getParentRoute: () => Route$13
	}),
	ApiPaymentsRazorpayRoute: Route.update({
		id: "/api/payments/razorpay",
		path: "/api/payments/razorpay",
		getParentRoute: () => Route$13
	})
};
var routeTree = Route$13._addFileChildren(rootRouteChildren)._addFileTypes();
var router_exports = /* @__PURE__ */ __exportAll({ getRouter: () => getRouter });
function getRouter() {
	return createRouter({
		routeTree,
		rewrite: previewPathRewrite(),
		defaultErrorComponent: AppErrorComponent
	});
}
export { reviewDocument as $, getGuestBooking as A, opsOverview as B, decideExtension as C, failPayment as D, exportLedger as E, opsBookings as F, reassignVehicle as G, readDocument as H, opsCancel as I, recordReturn as J, recordChallan as K, opsCatalog as L, markPreparing as M, markRefund as N, finishMaintenance as O, opsBooking as P, requestReturn as Q, opsCustomers as R, createSupport as S, useI18n as St, deskHandover as T, readInspectionPhoto as U, opsSupport as V, readInspectionPhotoGuest as W, replySupport as X, reopenPayment as Y, requestExtension as Z, confirmHandover as _, uploadDocument as _t, Route$10 as a, savePrices as at, createGuestReservation as b, verifyLookupOtp as bt, Route$12 as c, saveSmsConfig as ct, addVehicle as d, setInvite as dt, saveCoupon as et, approveOutstationBooking as f, setUserRole as ft, claimDesk as g, uploadAccidentPhoto as gt, capturePayment as h, submitPaymentReference as ht, Route$8 as i, savePolicies as it, getOpsAccess as j, getAdminAuthStatus as k, addMaintenance as l, sendBookingOtp as lt, cancelGuestBooking as m, settleBooking as mt, Route$3 as n, saveModel as nt, Route$11 as o, saveRazorpayConfig as ot, bootstrapAdmin as p, setVehicleStatus as pt, recordHandover as q, Route$5 as r, saveNotificationConfig as rt, NAV_ITEMS as s, saveSeason as st, router_exports as t, saveLocation as tt, addModelImageUrl as u, sendLookupOtp as ut, confirmSettlementPayment as v, uploadModelImage as vt, deleteModelImage as w, createPaymentOrder as x, verifyRazorpayPayment as xt, createDeskBooking as y, verifyBookingOtp as yt, opsFleet as z };
