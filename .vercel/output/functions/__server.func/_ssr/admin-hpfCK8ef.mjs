import { o as __toESM } from "../_runtime.mjs";
import { $ as reviewDocument, B as opsOverview, C as decideExtension, D as failPayment, E as exportLedger, F as opsBookings, G as reassignVehicle, H as readDocument, I as opsCancel, J as recordReturn, K as recordChallan, L as opsCatalog, M as markPreparing, N as markRefund, O as finishMaintenance, P as opsBooking, R as opsCustomers, T as deskHandover, U as readInspectionPhoto, V as opsSupport, X as replySupport, Y as reopenPayment, at as savePrices, ct as saveSmsConfig, d as addVehicle, dt as setInvite, et as saveCoupon, f as approveOutstationBooking, ft as setUserRole, g as claimDesk, h as capturePayment, it as savePolicies, j as getOpsAccess, k as getAdminAuthStatus, l as addMaintenance, mt as settleBooking, nt as saveModel, o as Route$11, ot as saveRazorpayConfig, p as bootstrapAdmin, pt as setVehicleStatus, q as recordHandover, rt as saveNotificationConfig, s as NAV_ITEMS, st as saveSeason, tt as saveLocation, u as addModelImageUrl, v as confirmSettlementPayment, vt as uploadModelImage, w as deleteModelImage, y as createDeskBooking, z as opsFleet } from "./router-CjqK-1ym.mjs";
import { f as useNavigate, h as require_react, m as require_jsx_runtime, u as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { d as LogOut, g as ExternalLink, l as Menu, o as Search, t as X } from "../_libs/lucide-react.mjs";
import { r as getBaseURL } from "./server-DqKYX9VS.mjs";
import { bt as toKebabCase, c as isSafeUrlScheme, i as createFetch, yt as capitalizeFirstLetter } from "../_libs/@better-auth/core+[...].mjs";
import { a as atom, i as onSet, n as STORE_UNMOUNT_DELAY, r as onMount, t as listenKeys } from "../_libs/nanostores.mjs";
import { n as defu } from "../_libs/defu.mjs";
import { a as statusLabel, n as isoToIstLocal, o as when, r as istLocalToIso, t as inr } from "./format-BXVlgKx2.mjs";
import { n as HandoverSheetDocument, t as DeskSheetForm } from "./handover-sheet-CvpMpGVi.mjs";
import { a as lightBtn, n as CarImage, t as BrandLogo } from "./shell-DdE17GqY.mjs";
// node_modules/.nitro/vite/services/ssr/assets/admin-hpfCK8ef.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var PROTO_POLLUTION_PATTERNS = {
	proto: /"(?:_|\\u0{2}5[Ff]){2}(?:p|\\u0{2}70)(?:r|\\u0{2}72)(?:o|\\u0{2}6[Ff])(?:t|\\u0{2}74)(?:o|\\u0{2}6[Ff])(?:_|\\u0{2}5[Ff]){2}"\s*:/,
	constructor: /"(?:c|\\u0063)(?:o|\\u006[Ff])(?:n|\\u006[Ee])(?:s|\\u0073)(?:t|\\u0074)(?:r|\\u0072)(?:u|\\u0075)(?:c|\\u0063)(?:t|\\u0074)(?:o|\\u006[Ff])(?:r|\\u0072)"\s*:/,
	protoShort: /"__proto__"\s*:/,
	constructorShort: /"constructor"\s*:/
};
var JSON_SIGNATURE = /^\s*["[{]|^\s*-?\d{1,16}(\.\d{1,17})?([Ee][+-]?\d+)?\s*$/;
var SPECIAL_VALUES = {
	true: true,
	false: false,
	null: null,
	undefined: void 0,
	nan: NaN,
	infinity: Number.POSITIVE_INFINITY,
	"-infinity": Number.NEGATIVE_INFINITY
};
var ISO_DATE_REGEX = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,7}))?(?:Z|([+-])(\d{2}):(\d{2}))$/;
function isValidDate(date) {
	return date instanceof Date && !isNaN(date.getTime());
}
function parseISODate(value) {
	const match = ISO_DATE_REGEX.exec(value);
	if (!match) return null;
	const [, year, month, day, hour, minute, second, ms, offsetSign, offsetHour, offsetMinute] = match;
	const date = new Date(Date.UTC(parseInt(year, 10), parseInt(month, 10) - 1, parseInt(day, 10), parseInt(hour, 10), parseInt(minute, 10), parseInt(second, 10), ms ? parseInt(ms.padEnd(3, "0"), 10) : 0));
	if (offsetSign) {
		const offset = (parseInt(offsetHour, 10) * 60 + parseInt(offsetMinute, 10)) * (offsetSign === "+" ? -1 : 1);
		date.setUTCMinutes(date.getUTCMinutes() + offset);
	}
	return isValidDate(date) ? date : null;
}
function betterJSONParse(value, options = {}) {
	const { strict = false, warnings = false, reviver, parseDates = true } = options;
	if (typeof value !== "string") return value;
	const trimmed = value.trim();
	const lowerValue = trimmed.toLowerCase();
	if (lowerValue.length <= 9 && lowerValue in SPECIAL_VALUES) return SPECIAL_VALUES[lowerValue];
	if (!JSON_SIGNATURE.test(trimmed)) {
		if (strict) throw new SyntaxError("[better-json] Invalid JSON");
		return value;
	}
	if (Object.entries(PROTO_POLLUTION_PATTERNS).some(([key, pattern]) => {
		const matches = pattern.test(trimmed);
		if (matches && warnings) console.warn(`[better-json] Detected potential prototype pollution attempt using ${key} pattern`);
		return matches;
	}) && strict) throw new Error("[better-json] Potential prototype pollution attempt detected");
	try {
		const secureReviver = (key, value) => {
			if (key === "__proto__" || key === "constructor" && value && typeof value === "object" && "prototype" in value) {
				if (warnings) console.warn(`[better-json] Dropping "${key}" key to prevent prototype pollution`);
				return;
			}
			if (parseDates && typeof value === "string") {
				const date = parseISODate(value);
				if (date) return date;
			}
			return reviver ? reviver(key, value) : value;
		};
		return JSON.parse(trimmed, secureReviver);
	} catch (error) {
		if (strict) throw error;
		return value;
	}
}
function parseJSON(value, options = { strict: true }) {
	return betterJSONParse(value, options);
}
var redirectPlugin = {
	id: "redirect",
	name: "Redirect",
	hooks: { onSuccess(context) {
		if (context.data?.url && context.data?.redirect && isSafeUrlScheme(context.data.url)) {
			if (typeof window !== "undefined" && window.location) {
				if (window.location) try {
					window.location.href = context.data.url;
				} catch {}
			}
		}
	} }
};
function isPlainObject(value) {
	if (typeof value !== "object" || value === null) return false;
	const prototype = Object.getPrototypeOf(value);
	return prototype === Object.prototype || prototype === null;
}
/**
* Deep structural equality for JSON-serializable values.
* Handles: primitives, null, arrays, and plain objects.
* Short-circuits on referential equality at every recursion level.
*/
function isJsonEqual(a, b) {
	if (a === b) return true;
	if (Array.isArray(a) && Array.isArray(b)) {
		if (a.length !== b.length) return false;
		for (let i = 0; i < a.length; i++) if (!isJsonEqual(a[i], b[i])) return false;
		return true;
	}
	if (isPlainObject(a) && isPlainObject(b)) {
		const keysA = Object.keys(a);
		const keysB = Object.keys(b);
		if (keysA.length !== keysB.length) return false;
		for (const key of keysA) if (!(key in b) || !isJsonEqual(a[key], b[key])) return false;
		return true;
	}
	return false;
}
/**
* Attach an equality gate to a nanostores atom via `onSet`.
* When `isEqual(currentValue, newValue)` returns true, the `set()` call
* is aborted: no listeners fire, no framework re-renders occur.
*
* Returns the unsubscribe function from `onSet`.
*/
function withEquality(store, isEqual) {
	return onSet(store, ({ newValue, abort }) => {
		if (isEqual(store.value, newValue)) abort();
	});
}
var kBroadcastChannel = Symbol.for("better-auth:broadcast-channel");
var now$1 = () => Math.floor(Date.now() / 1e3);
var WindowBroadcastChannel = class {
	listeners = /* @__PURE__ */ new Set();
	name;
	constructor(name = "better-auth.message") {
		this.name = name;
	}
	subscribe(listener) {
		this.listeners.add(listener);
		return () => {
			this.listeners.delete(listener);
		};
	}
	post(message) {
		if (typeof window === "undefined") return;
		try {
			localStorage.setItem(this.name, JSON.stringify({
				...message,
				timestamp: now$1()
			}));
		} catch {}
	}
	setup() {
		if (typeof window === "undefined" || typeof window.addEventListener === "undefined") return () => {};
		const handler = (event) => {
			if (event.key !== this.name) return;
			const message = JSON.parse(event.newValue ?? "{}");
			if (message?.event !== "session" || !message?.data) return;
			this.listeners.forEach((listener) => listener(message));
		};
		window.addEventListener("storage", handler);
		return () => {
			window.removeEventListener("storage", handler);
		};
	}
};
function getGlobalBroadcastChannel(name = "better-auth.message") {
	if (!globalThis[kBroadcastChannel]) globalThis[kBroadcastChannel] = new WindowBroadcastChannel(name);
	return globalThis[kBroadcastChannel];
}
var kFocusManager = Symbol.for("better-auth:focus-manager");
var WindowFocusManager = class {
	listeners = /* @__PURE__ */ new Set();
	subscribe(listener) {
		this.listeners.add(listener);
		return () => {
			this.listeners.delete(listener);
		};
	}
	setFocused(focused) {
		this.listeners.forEach((listener) => listener(focused));
	}
	setup() {
		if (typeof window === "undefined" || typeof document === "undefined" || typeof window.addEventListener === "undefined") return () => {};
		const visibilityHandler = () => {
			if (document.visibilityState === "visible") this.setFocused(true);
		};
		document.addEventListener("visibilitychange", visibilityHandler, false);
		return () => {
			document.removeEventListener("visibilitychange", visibilityHandler, false);
		};
	}
};
function getGlobalFocusManager() {
	if (!globalThis[kFocusManager]) globalThis[kFocusManager] = new WindowFocusManager();
	return globalThis[kFocusManager];
}
var kOnlineManager = Symbol.for("better-auth:online-manager");
var WindowOnlineManager = class {
	listeners = /* @__PURE__ */ new Set();
	isOnline = typeof navigator !== "undefined" ? navigator.onLine : true;
	subscribe(listener) {
		this.listeners.add(listener);
		return () => {
			this.listeners.delete(listener);
		};
	}
	setOnline(online) {
		this.isOnline = online;
		this.listeners.forEach((listener) => listener(online));
	}
	setup() {
		if (typeof window === "undefined" || typeof window.addEventListener === "undefined") return () => {};
		const onOnline = () => this.setOnline(true);
		const onOffline = () => this.setOnline(false);
		window.addEventListener("online", onOnline, false);
		window.addEventListener("offline", onOffline, false);
		return () => {
			window.removeEventListener("online", onOnline, false);
			window.removeEventListener("offline", onOffline, false);
		};
	}
};
function getGlobalOnlineManager() {
	if (!globalThis[kOnlineManager]) globalThis[kOnlineManager] = new WindowOnlineManager();
	return globalThis[kOnlineManager];
}
var now = () => Math.floor(Date.now() / 1e3);
/**
* Rate limit: don't refetch on focus if a session request was made within this many seconds
*/
var FOCUS_REFETCH_RATE_LIMIT_SECONDS = 5;
function createSessionRefreshManager(opts) {
	const { fetchSession, shouldPollSession = () => true, sessionSignal, options = {} } = opts;
	const refetchInterval = options.sessionOptions?.refetchInterval ?? 0;
	const refetchOnWindowFocus = options.sessionOptions?.refetchOnWindowFocus ?? true;
	const refetchWhenOffline = options.sessionOptions?.refetchWhenOffline ?? false;
	const state = {
		isInitialized: false,
		lastSessionRequest: 0
	};
	const shouldRefetch = () => {
		return refetchWhenOffline || getGlobalOnlineManager().isOnline;
	};
	const triggerRefetch = (event) => {
		if (!shouldRefetch()) return;
		if (event?.event === "storage") {
			fetchSession();
			return;
		}
		if (event?.event === "poll") {
			state.lastSessionRequest = now();
			fetchSession();
			return;
		}
		if (event?.event === "visibilitychange") {
			if (now() - state.lastSessionRequest < FOCUS_REFETCH_RATE_LIMIT_SECONDS) return;
			state.lastSessionRequest = now();
			fetchSession();
			return;
		}
		fetchSession();
	};
	const broadcastSessionUpdate = (trigger) => {
		getGlobalBroadcastChannel().post({
			event: "session",
			data: { trigger },
			clientId: Math.random().toString(36).substring(7)
		});
	};
	const setupPolling = () => {
		if (refetchInterval && refetchInterval > 0) state.pollInterval = setInterval(() => {
			if (shouldPollSession()) triggerRefetch({ event: "poll" });
		}, refetchInterval * 1e3);
	};
	const setupBroadcast = () => {
		state.unsubscribeBroadcast = getGlobalBroadcastChannel().subscribe(() => {
			triggerRefetch({ event: "storage" });
		});
	};
	const setupFocusRefetch = () => {
		if (!refetchOnWindowFocus) return;
		state.unsubscribeFocus = getGlobalFocusManager().subscribe(() => {
			triggerRefetch({ event: "visibilitychange" });
		});
	};
	const setupOnlineRefetch = () => {
		state.unsubscribeOnline = getGlobalOnlineManager().subscribe((online) => {
			if (online) triggerRefetch({ event: "visibilitychange" });
		});
	};
	const setupSignalSubscription = () => {
		state.unsubscribeSignal = sessionSignal.listen(() => {
			fetchSession();
		});
	};
	const init = () => {
		if (state.isInitialized) return;
		state.isInitialized = true;
		setupPolling();
		setupBroadcast();
		setupFocusRefetch();
		setupOnlineRefetch();
		setupSignalSubscription();
		state.cleanupBroadcastSetup = getGlobalBroadcastChannel().setup();
		state.cleanupFocusSetup = getGlobalFocusManager().setup();
		state.cleanupOnlineSetup = getGlobalOnlineManager().setup();
	};
	const cleanup = () => {
		if (!state.isInitialized) return;
		if (state.pollInterval) {
			clearInterval(state.pollInterval);
			state.pollInterval = void 0;
		}
		if (state.unsubscribeBroadcast) {
			state.unsubscribeBroadcast();
			state.unsubscribeBroadcast = void 0;
		}
		if (state.unsubscribeFocus) {
			state.unsubscribeFocus();
			state.unsubscribeFocus = void 0;
		}
		if (state.unsubscribeOnline) {
			state.unsubscribeOnline();
			state.unsubscribeOnline = void 0;
		}
		if (state.unsubscribeSignal) {
			state.unsubscribeSignal();
			state.unsubscribeSignal = void 0;
		}
		if (state.cleanupBroadcastSetup) {
			state.cleanupBroadcastSetup();
			state.cleanupBroadcastSetup = void 0;
		}
		if (state.cleanupFocusSetup) {
			state.cleanupFocusSetup();
			state.cleanupFocusSetup = void 0;
		}
		if (state.cleanupOnlineSetup) {
			state.cleanupOnlineSetup();
			state.cleanupOnlineSetup = void 0;
		}
		state.isInitialized = false;
		state.lastSessionRequest = 0;
	};
	return {
		init,
		cleanup,
		triggerRefetch,
		broadcastSessionUpdate
	};
}
var isServer = () => typeof window === "undefined";
var SESSION_MOUNT_DEDUPE_INTERVAL = STORE_UNMOUNT_DELAY;
/**
* Normalize $fetch response: `throw: true` returns data directly,
* otherwise `{ data, error }`.
*/
function normalizeSessionResponse(res) {
	if (typeof res === "object" && res !== null && "data" in res && "error" in res) return res;
	return {
		data: res,
		error: null
	};
}
function normalizeSessionData(data) {
	if (!data) return null;
	if (data.session === null && data.user === null) return null;
	return data;
}
function isSessionAtomEqual(a, b) {
	return isJsonEqual(a.data, b.data) && a.error === b.error && a.isPending === b.isPending && a.isRefetching === b.isRefetching && a.refetch === b.refetch;
}
function getSessionAtom($fetch, options) {
	const $signal = /* @__PURE__ */ atom(false);
	let flight;
	let freshUntil = 0;
	let sessionRevision = 0;
	$signal.listen(() => {
		sessionRevision++;
		freshUntil = 0;
	});
	const refetch = (queryParams) => fetchSession(queryParams);
	const session = /* @__PURE__ */ atom({
		data: null,
		error: null,
		isPending: true,
		isRefetching: false,
		refetch
	});
	withEquality(session, isSessionAtomEqual);
	const executeSessionFetch = async (signal, queryParams) => {
		const current = session.value;
		session.set({
			...current,
			isPending: current.data === null,
			isRefetching: true,
			error: null,
			refetch
		});
		if (signal.aborted) return "aborted";
		try {
			const res = await $fetch("/get-session", {
				method: "GET",
				query: queryParams?.query,
				signal
			});
			if (signal.aborted) return "aborted";
			let { data, error } = normalizeSessionResponse(res);
			let outcome = "fresh";
			if (data?.needsRefresh) try {
				const refreshRes = await $fetch("/get-session", {
					method: "POST",
					signal
				});
				if (signal.aborted) return "aborted";
				({data, error} = normalizeSessionResponse(refreshRes));
			} catch {
				if (signal.aborted) return "aborted";
				outcome = "stale";
			}
			if (error) {
				const latest = session.value;
				const isUnauthorized = error?.status === 401;
				session.set({
					data: isUnauthorized ? null : latest.data,
					error,
					isPending: false,
					isRefetching: false,
					refetch
				});
				return "failed";
			}
			const sessionData = normalizeSessionData(data);
			const current = session.value;
			const stableData = current.data != null && sessionData != null && isJsonEqual(current.data, sessionData) ? current.data : sessionData;
			session.set({
				data: stableData,
				error: null,
				isPending: false,
				isRefetching: false,
				refetch
			});
			return outcome;
		} catch (fetchError) {
			if (signal.aborted) return "aborted";
			const latest = session.value;
			session.set({
				data: latest.data,
				error: fetchError,
				isPending: false,
				isRefetching: false,
				refetch
			});
			return "failed";
		}
	};
	const getFreshUntil = () => {
		const expiresAt = session.value.data?.session?.expiresAt;
		const sessionExpiresAt = expiresAt instanceof Date ? expiresAt.getTime() : Number.POSITIVE_INFINITY;
		return Math.min(Date.now() + SESSION_MOUNT_DEDUPE_INTERVAL, sessionExpiresAt);
	};
	const fetchSession = (queryParams) => {
		freshUntil = 0;
		flight?.cancel();
		const controller = new AbortController();
		const request = {
			cancel: () => controller.abort(),
			promise: Promise.resolve().then(() => {
				if (controller.signal.aborted) return "aborted";
				return executeSessionFetch(controller.signal, queryParams);
			}),
			revision: sessionRevision
		};
		flight = request;
		const settleFlight = (outcome) => {
			if (flight !== request) return;
			flight = void 0;
			if (outcome === "fresh" && request.revision === sessionRevision) freshUntil = getFreshUntil();
		};
		request.promise.then(settleFlight, () => settleFlight("failed"));
		return request.promise.then(() => void 0);
	};
	const fetchSessionOnMount = () => {
		if (flight?.revision === sessionRevision) return flight.promise.then(() => void 0);
		if (Date.now() < freshUntil) return Promise.resolve();
		return fetchSession();
	};
	let broadcastSessionUpdate = () => {};
	onMount(session, () => {
		let timeoutId;
		if (!isServer()) timeoutId = setTimeout(() => {
			fetchSessionOnMount();
		}, 0);
		const refreshManager = createSessionRefreshManager({
			fetchSession,
			shouldPollSession: () => session.value.data != null,
			sessionSignal: $signal,
			options
		});
		refreshManager.init();
		broadcastSessionUpdate = refreshManager.broadcastSessionUpdate;
		return () => {
			if (timeoutId) clearTimeout(timeoutId);
			refreshManager.cleanup();
		};
	});
	return {
		session,
		$sessionSignal: $signal,
		broadcastSessionUpdate: (trigger) => broadcastSessionUpdate(trigger)
	};
}
var resolvePublicAuthUrl = (basePath) => {
	if (typeof process === "undefined") return void 0;
	const path = basePath ?? "/api/auth";
	if (process.env.NEXT_PUBLIC_AUTH_URL) return process.env.NEXT_PUBLIC_AUTH_URL;
	if (typeof window === "undefined") {
		if (process.env.NEXTAUTH_URL) try {
			return process.env.NEXTAUTH_URL;
		} catch {}
		if (process.env.VERCEL_URL) try {
			const protocol = process.env.VERCEL_URL.startsWith("http") ? "" : "https://";
			return `${new URL(`${protocol}${process.env.VERCEL_URL}`).origin}${path}`;
		} catch {}
	}
};
var getClientConfig = (options, loadEnv) => {
	const isCredentialsSupported = "credentials" in Request.prototype;
	const baseURL = getBaseURL(options?.baseURL, options?.basePath, void 0, loadEnv) ?? resolvePublicAuthUrl(options?.basePath) ?? "/api/auth";
	const pluginsFetchPlugins = options?.plugins?.flatMap((plugin) => plugin.fetchPlugins).filter((pl) => pl !== void 0) || [];
	const lifeCyclePlugin = {
		id: "lifecycle-hooks",
		name: "lifecycle-hooks",
		hooks: {
			onSuccess: options?.fetchOptions?.onSuccess,
			onError: options?.fetchOptions?.onError,
			onRequest: options?.fetchOptions?.onRequest,
			onResponse: options?.fetchOptions?.onResponse
		}
	};
	const { onSuccess: _onSuccess, onError: _onError, onRequest: _onRequest, onResponse: _onResponse, ...restOfFetchOptions } = options?.fetchOptions || {};
	const $fetch = createFetch({
		baseURL,
		...isCredentialsSupported ? { credentials: "include" } : {},
		method: "GET",
		jsonParser(text) {
			if (!text) return null;
			return parseJSON(text, { strict: false });
		},
		customFetchImpl: fetch,
		...restOfFetchOptions,
		plugins: [
			lifeCyclePlugin,
			...restOfFetchOptions.plugins || [],
			...options?.disableDefaultFetchPlugins ? [] : [redirectPlugin],
			...pluginsFetchPlugins
		]
	});
	const { $sessionSignal, session, broadcastSessionUpdate } = getSessionAtom($fetch, options);
	const plugins = options?.plugins || [];
	let pluginsActions = {};
	const pluginsAtoms = {
		$sessionSignal,
		session
	};
	const pluginPathMethods = {
		"/sign-out": "POST",
		"/revoke-sessions": "POST",
		"/revoke-other-sessions": "POST",
		"/delete-user": "POST"
	};
	const atomListeners = [{
		signal: "$sessionSignal",
		matcher(path) {
			return path === "/sign-out" || path === "/update-user" || path === "/update-session" || path === "/sign-up/email" || path === "/sign-in/email" || path === "/delete-user" || path === "/verify-email" || path === "/revoke-sessions" || path === "/revoke-session" || path === "/revoke-other-sessions" || path === "/change-email" || path === "/change-password";
		},
		callback(path) {
			if (path === "/sign-out") broadcastSessionUpdate("signout");
			else if (path === "/update-user" || path === "/update-session") broadcastSessionUpdate("updateUser");
		}
	}];
	for (const plugin of plugins) {
		if (plugin.getAtoms) Object.assign(pluginsAtoms, plugin.getAtoms?.($fetch));
		if (plugin.pathMethods) Object.assign(pluginPathMethods, plugin.pathMethods);
		if (plugin.atomListeners) atomListeners.push(...plugin.atomListeners);
	}
	const $store = {
		notify: (signal) => {
			pluginsAtoms[signal].set(!pluginsAtoms[signal].get());
		},
		listen: (signal, listener) => {
			pluginsAtoms[signal].subscribe(listener);
		},
		atoms: pluginsAtoms
	};
	for (const plugin of plugins) if (plugin.getActions) pluginsActions = defu(plugin.getActions?.($fetch, $store, options) ?? {}, pluginsActions);
	return {
		get baseURL() {
			return baseURL;
		},
		pluginsActions,
		pluginsAtoms,
		pluginPathMethods,
		atomListeners,
		$fetch,
		$store
	};
};
function isAtom(value) {
	return typeof value === "object" && value !== null && "get" in value && typeof value.get === "function" && "lc" in value && typeof value.lc === "number";
}
function getMethod(path, knownPathMethods, args) {
	const method = knownPathMethods[path];
	const { fetchOptions, query: _query, ...body } = args || {};
	if (method) return method;
	if (fetchOptions?.method) return fetchOptions.method;
	if (body && Object.keys(body).length > 0) return "POST";
	return "GET";
}
function createDynamicPathProxy(routes, client, knownPathMethods, atoms, atomListeners) {
	function createProxy(path = []) {
		return new Proxy(function() {}, {
			get(_, prop) {
				if (typeof prop !== "string") return;
				if (prop === "then" || prop === "catch" || prop === "finally") return;
				const fullPath = [...path, prop];
				let current = routes;
				for (const segment of fullPath) if (current && typeof current === "object" && segment in current) current = current[segment];
				else {
					current = void 0;
					break;
				}
				if (typeof current === "function") return current;
				if (isAtom(current)) return current;
				return createProxy(fullPath);
			},
			apply: async (_, __, args) => {
				const routePath = "/" + path.map(toKebabCase).join("/");
				const arg = args[0] || {};
				const fetchOptions = args[1] || {};
				const { query, fetchOptions: argFetchOptions, ...body } = arg;
				const options = {
					...fetchOptions,
					...argFetchOptions
				};
				const method = getMethod(routePath, knownPathMethods, arg);
				return await client(routePath, {
					...options,
					body: method === "GET" ? void 0 : {
						...body,
						...options?.body || {}
					},
					query: query || options?.query,
					method,
					async onSuccess(context) {
						await options?.onSuccess?.(context);
						if (!atomListeners || options.disableSignal) return;
						/**
						* We trigger listeners
						*/
						const matches = atomListeners.filter((s) => s.matcher(routePath));
						if (!matches.length) return;
						const visited = /* @__PURE__ */ new Set();
						for (const match of matches) {
							const signal = atoms[match.signal];
							if (!signal) return;
							if (visited.has(match.signal)) continue;
							visited.add(match.signal);
							/**
							* To avoid race conditions we set the signal in a setTimeout
							*/
							const val = signal.get();
							setTimeout(() => {
								signal.set(!val);
							}, 10);
							match.callback?.(routePath);
						}
					}
				});
			}
		});
	}
	return createProxy();
}
/**
* Subscribe to store changes and get store's value.
*
* Can be used with store builder too.
*
* ```js
* import { useStore } from 'nanostores/react'
*
* import { router } from '../store/router'
*
* export const Layout = () => {
*   let page = useStore(router)
*   if (page.route === 'home') {
*     return <HomePage />
*   } else {
*     return <Error404 />
*   }
* }
* ```
*
* @param store Store instance.
* @returns Store value.
*/
function useStore(store, options = {}) {
	const snapshotRef = import_react.useRef(store.get());
	const { keys, deps = [store, keys] } = options;
	const subscribe = import_react.useCallback((onChange) => {
		const emitChange = (value) => {
			if (snapshotRef.current === value) return;
			snapshotRef.current = value;
			onChange();
		};
		emitChange(store.value);
		if (keys?.length) return listenKeys(store, keys, emitChange);
		return store.listen(emitChange);
	}, deps);
	const get = () => snapshotRef.current;
	return import_react.useSyncExternalStore(subscribe, get, get);
}
function getAtomKey(str) {
	return `use${capitalizeFirstLetter(str)}`;
}
function createAuthClient(options) {
	const { pluginPathMethods, pluginsActions, pluginsAtoms, $fetch, $store, atomListeners } = getClientConfig(options);
	const resolvedHooks = {};
	for (const [key, value] of Object.entries(pluginsAtoms)) resolvedHooks[getAtomKey(key)] = () => useStore(value);
	return createDynamicPathProxy({
		...pluginsActions,
		...resolvedHooks,
		$fetch,
		$store
	}, $fetch, pluginPathMethods, pluginsAtoms, atomListeners);
}
/**
* The sign-out sequence used by `src/lib/auth/client.ts`, kept here as a pure
* module so its effects can be unit-tested (`node --test` only covers
* `scripts/`), the same split `migration-plan.mjs` uses for the two appliers.
*
* The two environments authenticate differently, so they need different
* answers to "the server did not reply":
*
* - **Live preview** — a partitioned iframe with no readable session cookie;
*   the session rides the bearer token in `sessionStorage`. Dropping that token
*   IS being signed out, so the server call is best effort and a wedged request
*   must never strand the button. This is where the hang actually happens.
* - **Deployed** — the session rides an HttpOnly `__Host-` cookie that JS
*   cannot delete. ONLY a completed sign-out response clears it, and
*   `server.ts` enables `session.cookieCache` (maxAge 300), so `/get-session`
*   would keep answering from the cached cookie for minutes afterwards.
*   Redirecting on a timeout would show the visitor "signed out" while their
*   session is still live — so here we fail loudly instead of pretending.
*/
/**
* Live preview: aggressive, because the local clear is what signs the user out.
* The same-origin POST normally answers in tens of ms; lower would start
* abandoning slow-but-working sign-outs for no gain.
*/
var PREVIEW_SIGN_OUT_TIMEOUT_MS = 1500;
/**
* Deployed: generous, because only the server can end this session — but still
* bounded, so a wedged request reports failure the visitor can retry instead of
* spinning forever. A sign-out still unanswered at 10s is not going to land.
*/
var DEPLOYED_SIGN_OUT_TIMEOUT_MS = 1e4;
/**
* How long to wait for a sign-out in this environment. Every sign-out network
* call picks its bound here, so the preview/deployed split cannot drift apart
* between callers.
* @param {boolean} livePreview
* @returns {number}
*/
function signOutTimeoutMs(livePreview) {
	return livePreview ? PREVIEW_SIGN_OUT_TIMEOUT_MS : DEPLOYED_SIGN_OUT_TIMEOUT_MS;
}
/**
* Run `start()` but give up after `timeoutMs`, reporting which happened. Never
* rejects — callers decide what a failure means, and a `try/catch` around an
* `await` does nothing for a promise that never settles.
* @param {() => unknown} start
* @param {number} timeoutMs
* @returns {Promise<"ok" | "failed" | "timeout">}
*/
function settleWithin(start, timeoutMs) {
	return new Promise((resolve) => {
		const timer = setTimeout(() => resolve("timeout"), timeoutMs);
		/** @param {"ok" | "failed"} outcome */
		const done = (outcome) => {
			clearTimeout(timer);
			resolve(outcome);
		};
		try {
			Promise.resolve(start()).then(() => done("ok"), () => done("failed"));
		} catch {
			done("failed");
		}
	});
}
/**
* @typedef {object} SignOutSteps
* @property {boolean} livePreview Whether the app is the sandbox preview iframe.
* @property {boolean} hasBearer Whether a preview bearer token is stored.
* @property {() => unknown} requestSignOut Ask the server to end the session; must reject on a failed response.
* @property {() => void} clearToken Drop the stored bearer token.
* @property {() => void} redirect Leave the page.
* @property {number} [timeoutMs]
*/
/**
* End the session, then clear the local token and redirect.
*
* In the live preview those last two always run. When deployed they run only if
* the server confirmed, because nothing else can clear the cookie — a failed or
* timed-out sign-out throws rather than reporting a sign-out that did not
* happen.
* @param {SignOutSteps} steps
* @returns {Promise<void>}
*/
async function runSignOut({ livePreview, hasBearer, requestSignOut, clearToken, redirect, timeoutMs }) {
	if (livePreview) {
		if (hasBearer) await settleWithin(requestSignOut, timeoutMs ?? signOutTimeoutMs(livePreview));
		clearToken();
		redirect();
		return;
	}
	const outcome = await settleWithin(requestSignOut, timeoutMs ?? signOutTimeoutMs(livePreview));
	if (outcome !== "ok") throw new Error(outcome === "timeout" ? "Sign-out timed out — you are still signed in. Please try again." : "Sign-out failed — you are still signed in. Please try again.");
	clearToken();
	redirect();
}
/**
* Better Auth browser client for JPR Cars.
*
* Uses same-origin `/api/auth/*` endpoints with HttpOnly session cookies.
*/
var authClient = createAuthClient({});
/**
* Sign out of the current Better Auth session and redirect.
* Rejects if the server does not confirm sign-out so the caller can let the user retry.
*/
async function signOut(redirectTo = "/") {
	await runSignOut({
		livePreview: false,
		hasBearer: false,
		requestSignOut: async () => {
			const { error } = await authClient.signOut();
			if (error) throw new Error(error.message ?? "Sign-out failed");
		},
		clearToken: () => {},
		redirect: () => {
			window.location.href = redirectTo;
		}
	});
}
/**
* Current user + loading state resolved from Better Auth `useSession()`.
*/
function useCurrentUserState() {
	const { data, isPending } = authClient.useSession();
	const id = data?.user.id;
	const displayName = data?.user.name ?? null;
	const primaryEmail = data?.user.email ?? null;
	const profileImageUrl = data?.user.image ?? null;
	const user = import_react.useMemo(() => id ? {
		id,
		displayName,
		primaryEmail,
		profileImageUrl,
		isDevFallback: false
	} : null, [
		id,
		displayName,
		primaryEmail,
		profileImageUrl
	]);
	return import_react.useMemo(() => ({
		user,
		isPending
	}), [user, isPending]);
}
var primaryBtn = `${lightBtn} whitespace-nowrap shrink-0`;
var ghostBtn = "inline-flex h-11 shrink-0 whitespace-nowrap items-center justify-center border border-white/15 bg-transparent px-4 text-sm font-semibold tracking-[0.01em] text-platinum transition-colors hover:border-silver hover:bg-white/5 disabled:opacity-40";
var inputCls = "h-11 w-full border border-white/15 bg-obsidian px-3 text-sm text-platinum outline-none transition-colors placeholder:text-silver/45 focus:border-paper";
function errMsg(err, fallback) {
	return err instanceof Error ? err.message : fallback;
}
function locTitle(city, name) {
	return name && name !== city ? `${city} — ${name}` : city;
}
function Notice({ message, tone = "ok" }) {
	if (!message) return null;
	return /* @__PURE__ */ import_jsx_runtime.jsx("div", {
		className: `border px-4 py-2.5 text-sm ${tone === "error" ? "border-rose-500/40 bg-rose-950/30 text-rose-200" : "border-emerald-500/35 bg-emerald-950/25 text-emerald-200"}`,
		children: message
	});
}
function AdminPage() {
	const { user, isPending } = useCurrentUserState();
	const userId = user?.id ?? "";
	const search = Route$11.useSearch();
	const [access, setAccess] = import_react.useState(null);
	const [code, setCode] = import_react.useState("");
	const [error, setError] = import_react.useState("");
	const [drawerOpen, setDrawerOpen] = import_react.useState(false);
	import_react.useEffect(() => {
		if (!userId) {
			setAccess(null);
			return;
		}
		getOpsAccess().then(setAccess).catch((err) => setError(errMsg(err, "Could not load administrator access.")));
	}, [userId]);
	if (isPending) return /* @__PURE__ */ import_jsx_runtime.jsx("main", {
		className: "flex min-h-screen items-center justify-center bg-obsidian px-4 text-sm text-silver",
		children: "Checking administrator session…"
	});
	if (!user) return /* @__PURE__ */ import_jsx_runtime.jsx(AdminSignInScreen, {});
	const activeNav = NAV_ITEMS.find((n) => n.key === search.section) ?? NAV_ITEMS[0];
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "flex min-h-screen bg-obsidian text-platinum",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("aside", {
				className: "hidden w-60 shrink-0 flex-col border-r border-white/10 bg-panel lg:flex",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "flex h-16 items-center border-b border-white/10 px-5",
						children: /* @__PURE__ */ import_jsx_runtime.jsx(Link, {
							to: "/",
							className: "shrink-0 transition-opacity hover:opacity-90",
							children: /* @__PURE__ */ import_jsx_runtime.jsx(BrandLogo, { className: "h-9" })
						})
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("nav", {
						className: "flex-1 space-y-0.5 px-3 py-4",
						children: NAV_ITEMS.map(({ key, label, icon: Icon }) => {
							const active = search.section === key;
							return /* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
								to: "/admin",
								search: {
									section: key,
									id: ""
								},
								className: `flex items-center gap-3 px-3 py-2.5 text-sm font-medium transition-colors ${active ? "bg-white/10 font-semibold text-paper" : "text-silver/80 hover:bg-white/5 hover:text-paper"}`,
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(Icon, {
									className: "size-4 shrink-0",
									strokeWidth: 1.75
								}), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: label })]
							}, key);
						})
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "space-y-2 border-t border-white/10 p-4 text-xs",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "truncate px-2 text-silver/75",
								children: user.primaryEmail || user.displayName || "Administrator"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
								to: "/",
								className: "flex items-center gap-2 px-2 py-2 font-medium text-silver transition-colors hover:text-paper",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(ExternalLink, { className: "size-3.5" }), "View storefront"]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
								type: "button",
								className: "flex w-full items-center gap-2 px-2 py-2 font-medium text-silver transition-colors hover:text-paper",
								onClick: () => void signOut("/admin"),
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(LogOut, { className: "size-3.5" }), "Sign out"]
							})
						]
					})
				]
			}),
			drawerOpen ? /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "fixed inset-0 z-50 flex lg:hidden",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "fixed inset-0 bg-black/70",
					onClick: () => setDrawerOpen(false)
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("aside", {
					className: "relative z-10 flex w-64 flex-col border-r border-white/10 bg-panel",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex h-16 items-center justify-between border-b border-white/10 px-4",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(BrandLogo, { className: "h-8" }), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
								type: "button",
								className: "inline-flex h-9 w-9 items-center justify-center border border-white/15 text-platinum",
								onClick: () => setDrawerOpen(false),
								"aria-label": "Close navigation",
								children: /* @__PURE__ */ import_jsx_runtime.jsx(X, { className: "size-4" })
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("nav", {
							className: "flex-1 space-y-0.5 px-3 py-4",
							children: NAV_ITEMS.map(({ key, label, icon: Icon }) => {
								const active = search.section === key;
								return /* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
									to: "/admin",
									search: {
										section: key,
										id: ""
									},
									onClick: () => setDrawerOpen(false),
									className: `flex items-center gap-3 px-3 py-2.5 text-sm font-medium ${active ? "bg-white/10 font-semibold text-paper" : "text-silver hover:bg-white/5 hover:text-paper"}`,
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(Icon, {
										className: "size-4 shrink-0",
										strokeWidth: 1.75
									}), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: label })]
								}, key);
							})
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "border-t border-white/10 p-4 text-xs",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
								to: "/",
								className: "flex items-center gap-2 py-2 text-silver hover:text-paper",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(ExternalLink, { className: "size-3.5" }), " View storefront"]
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
								type: "button",
								className: "flex w-full items-center gap-2 py-2 text-silver hover:text-paper",
								onClick: () => void signOut("/admin"),
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(LogOut, { className: "size-3.5" }), " Sign out"]
							})]
						})
					]
				})]
			}) : null,
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex min-w-0 flex-1 flex-col",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("header", {
					className: "sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-white/10 bg-obsidian/95 px-4 backdrop-blur-md sm:px-6 lg:px-8",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex min-w-0 items-center gap-3",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "button",
							className: "inline-flex h-9 w-9 shrink-0 items-center justify-center border border-white/15 text-platinum lg:hidden",
							onClick: () => setDrawerOpen(true),
							"aria-label": "Open navigation",
							children: /* @__PURE__ */ import_jsx_runtime.jsx(Menu, { className: "size-4" })
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex min-w-0 items-center gap-2 text-sm",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "text-silver/60",
									children: "Admin"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "text-silver/40",
									children: "/"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "truncate font-semibold text-paper",
									children: activeNav.label
								})
							]
						})]
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex shrink-0 items-center gap-3",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
							to: "/",
							className: "hidden h-9 items-center gap-1.5 whitespace-nowrap border border-white/15 px-3 text-xs font-semibold text-silver transition-colors hover:border-paper hover:text-paper sm:inline-flex",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(ExternalLink, { className: "size-3.5" }), "Storefront"]
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
							type: "button",
							className: "inline-flex h-9 items-center gap-1.5 whitespace-nowrap border border-white/15 px-3 text-xs font-semibold text-silver transition-colors hover:border-paper hover:text-paper",
							onClick: () => void signOut("/admin"),
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(LogOut, { className: "size-3.5" }), "Sign out"]
						})]
					})]
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("main", {
					className: "mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8",
					children: [
						error ? /* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "mb-6",
							children: /* @__PURE__ */ import_jsx_runtime.jsx(Notice, {
								message: error,
								tone: "error"
							})
						}) : null,
						!access && !error ? /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-sm text-silver",
							children: "Loading desk…"
						}) : null,
						access && access.role !== "admin" ? /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "max-w-md space-y-4 border border-white/10 bg-panel p-6",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
								className: "text-3xl font-extrabold tracking-tight",
								children: "Administrator Access"
							}), access.emailAuthorized ? /* @__PURE__ */ import_jsx_runtime.jsxs("form", {
								className: "space-y-3",
								onSubmit: (e) => {
									e.preventDefault();
									setError("");
									claimDesk({ data: { code: "" } }).then(() => getOpsAccess()).then(setAccess).catch((err) => setError(errMsg(err, "Could not activate")));
								},
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "text-sm text-silver",
									children: "Your email is authorised for administrator access."
								}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
									className: primaryBtn,
									type: "submit",
									children: "Activate admin access"
								})]
							}) : access.setupConfigured ? /* @__PURE__ */ import_jsx_runtime.jsxs("form", {
								className: "space-y-3",
								onSubmit: (e) => {
									e.preventDefault();
									setError("");
									claimDesk({ data: { code } }).then(() => getOpsAccess()).then(setAccess).catch((err) => setError(errMsg(err, "Could not verify code")));
								},
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsx("p", {
										className: "text-sm text-silver",
										children: "Enter the administrator setup or invite code."
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("input", {
										type: "password",
										className: inputCls,
										value: code,
										onChange: (e) => setCode(e.target.value),
										placeholder: "Setup or invite code",
										required: true
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("button", {
										className: primaryBtn,
										type: "submit",
										children: "Verify and join"
									})
								]
							}) : /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-sm text-silver",
								children: "This account does not have administrator privileges. Sign in with an administrator account or ask an existing admin to promote you."
							})]
						}) : null,
						access?.role === "admin" && search.section === "desk" ? /* @__PURE__ */ import_jsx_runtime.jsx(Desk, {}) : null,
						access?.role === "admin" && search.section === "fleet" ? /* @__PURE__ */ import_jsx_runtime.jsx(Fleet, {}) : null,
						access?.role === "admin" && search.section === "bookings" ? /* @__PURE__ */ import_jsx_runtime.jsx(Bookings, {
							id: search.id,
							initialStatus: search.status ?? ""
						}) : null,
						access?.role === "admin" && search.section === "pricing" ? /* @__PURE__ */ import_jsx_runtime.jsx(Pricing, {}) : null,
						access?.role === "admin" && search.section === "places" ? /* @__PURE__ */ import_jsx_runtime.jsx(Places, {}) : null,
						access?.role === "admin" && search.section === "people" ? /* @__PURE__ */ import_jsx_runtime.jsx(People, {}) : null,
						access?.role === "admin" && search.section === "support" ? /* @__PURE__ */ import_jsx_runtime.jsx(SupportDesk, {}) : null,
						access?.role === "admin" && search.section === "integrations" ? /* @__PURE__ */ import_jsx_runtime.jsx(Integrations, {}) : null
					]
				})]
			})
		]
	});
}
function AdminSignInScreen() {
	const [status, setStatus] = import_react.useState(null);
	const [name, setName] = import_react.useState("");
	const [email, setEmail] = import_react.useState("");
	const [password, setPassword] = import_react.useState("");
	const [setupCode, setSetupCode] = import_react.useState("");
	const [busy, setBusy] = import_react.useState(false);
	const [error, setError] = import_react.useState("");
	import_react.useEffect(() => {
		getAdminAuthStatus().then(setStatus).catch(() => setStatus({
			hasAdmin: true,
			envEmailConfigured: false,
			setupCodeConfigured: false
		}));
	}, []);
	const showBootstrap = status !== null && !status.hasAdmin;
	const handleSignIn = async (e) => {
		e.preventDefault();
		setBusy(true);
		setError("");
		try {
			const res = await authClient.signIn.email({
				email: email.trim().toLowerCase(),
				password
			});
			if (res.error) setError(res.error.message || "Invalid email or password.");
			else window.location.href = "/admin";
		} catch (err) {
			setError(errMsg(err, "Could not sign in."));
		} finally {
			setBusy(false);
		}
	};
	const handleBootstrap = async (e) => {
		e.preventDefault();
		setBusy(true);
		setError("");
		try {
			await bootstrapAdmin({ data: {
				name: name.trim(),
				email: email.trim().toLowerCase(),
				password,
				setupCode: setupCode.trim()
			} });
			const res = await authClient.signIn.email({
				email: email.trim().toLowerCase(),
				password
			});
			if (res.error) setError(res.error.message || "Admin created. Please sign in.");
			else window.location.href = "/admin";
		} catch (err) {
			setError(errMsg(err, "Could not complete initial setup."));
		} finally {
			setBusy(false);
		}
	};
	return /* @__PURE__ */ import_jsx_runtime.jsx("div", {
		className: "flex min-h-screen flex-col items-center justify-center bg-obsidian px-4 py-12 text-platinum",
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "w-full max-w-md border border-white/10 bg-panel p-8",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx(Link, {
					to: "/",
					className: "inline-block",
					children: /* @__PURE__ */ import_jsx_runtime.jsx(BrandLogo, { className: "h-10" })
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "mt-6 text-xs font-bold tracking-[0.2em] text-silver uppercase",
					children: "Operations Console"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
					className: "mt-1.5 text-3xl font-extrabold tracking-tight text-paper",
					children: showBootstrap ? "Initial Admin Setup" : "Administrator Sign In"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "mt-2 text-xs text-silver",
					children: showBootstrap ? "Create the primary administrator account. Public customer sign-up is disabled." : "Restricted console for JPR Cars operations staff. Customers book directly without an account."
				}),
				showBootstrap ? /* @__PURE__ */ import_jsx_runtime.jsxs("form", {
					className: "mt-6 space-y-4",
					onSubmit: handleBootstrap,
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
							className: "block text-xs text-silver",
							children: ["Full name", /* @__PURE__ */ import_jsx_runtime.jsx("input", {
								className: `mt-1.5 ${inputCls}`,
								value: name,
								onChange: (e) => setName(e.target.value),
								required: true
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
							className: "block text-xs text-silver",
							children: ["Admin email", /* @__PURE__ */ import_jsx_runtime.jsx("input", {
								type: "email",
								className: `mt-1.5 ${inputCls}`,
								value: email,
								onChange: (e) => setEmail(e.target.value),
								required: true
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
							className: "block text-xs text-silver",
							children: ["Password (8+ characters)", /* @__PURE__ */ import_jsx_runtime.jsx("input", {
								type: "password",
								minLength: 8,
								className: `mt-1.5 ${inputCls}`,
								value: password,
								onChange: (e) => setPassword(e.target.value),
								required: true
							})]
						}),
						status?.setupCodeConfigured ? /* @__PURE__ */ import_jsx_runtime.jsxs("label", {
							className: "block text-xs text-silver",
							children: ["Setup code", /* @__PURE__ */ import_jsx_runtime.jsx("input", {
								type: "password",
								className: `mt-1.5 ${inputCls}`,
								value: setupCode,
								onChange: (e) => setSetupCode(e.target.value),
								required: true
							})]
						}) : null,
						error ? /* @__PURE__ */ import_jsx_runtime.jsx(Notice, {
							message: error,
							tone: "error"
						}) : null,
						/* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "submit",
							className: `${primaryBtn} w-full`,
							disabled: busy,
							children: busy ? "Creating…" : "Create administrator & enter"
						})
					]
				}) : /* @__PURE__ */ import_jsx_runtime.jsxs("form", {
					className: "mt-6 space-y-4",
					onSubmit: handleSignIn,
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
							className: "block text-xs text-silver",
							children: ["Email", /* @__PURE__ */ import_jsx_runtime.jsx("input", {
								type: "email",
								className: `mt-1.5 ${inputCls}`,
								value: email,
								onChange: (e) => setEmail(e.target.value),
								required: true
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
							className: "block text-xs text-silver",
							children: ["Password", /* @__PURE__ */ import_jsx_runtime.jsx("input", {
								type: "password",
								className: `mt-1.5 ${inputCls}`,
								value: password,
								onChange: (e) => setPassword(e.target.value),
								required: true
							})]
						}),
						error ? /* @__PURE__ */ import_jsx_runtime.jsx(Notice, {
							message: error,
							tone: "error"
						}) : null,
						/* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "submit",
							className: `${primaryBtn} w-full`,
							disabled: busy,
							children: busy ? "Signing in…" : "Sign in"
						})
					]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "mt-6 border-t border-white/10 pt-4 text-xs text-silver",
					children: /* @__PURE__ */ import_jsx_runtime.jsx(Link, {
						to: "/",
						className: "underline hover:text-paper",
						children: "← Return to storefront"
					})
				})
			]
		})
	});
}
function Desk() {
	const [data, setData] = import_react.useState(null);
	const [loadErr, setLoadErr] = import_react.useState("");
	const [from, setFrom] = import_react.useState("2026-12-01");
	const [to, setTo] = import_react.useState("2027-01-01");
	const [exporting, setExporting] = import_react.useState(false);
	const [notice, setNotice] = import_react.useState({
		msg: "",
		tone: "ok"
	});
	import_react.useEffect(() => {
		opsOverview().then(setData).catch((err) => setLoadErr(errMsg(err, "Could not load overview.")));
	}, []);
	if (loadErr) return /* @__PURE__ */ import_jsx_runtime.jsx(Notice, {
		message: loadErr,
		tone: "error"
	});
	if (!data) return /* @__PURE__ */ import_jsx_runtime.jsx("p", {
		className: "text-sm text-silver",
		children: "Loading overview…"
	});
	const util = data.fleet ? Math.round(data.onRent / data.fleet * 100) : 0;
	const cards = [
		{
			label: "Awaiting approval",
			value: String(data.awaitingApproval),
			toSection: "bookings",
			status: "awaiting_approval"
		},
		{
			label: "Payments captured",
			value: inr(data.capturedPaise),
			toSection: "bookings",
			status: "confirmed"
		},
		{
			label: "Deposits held",
			value: inr(data.depositsHeldPaise),
			toSection: "bookings",
			status: "active"
		},
		{
			label: "On the road",
			value: String(data.active),
			toSection: "bookings",
			status: "active"
		},
		{
			label: "Upcoming",
			value: String(data.upcoming),
			toSection: "bookings",
			status: "confirmed"
		},
		{
			label: "Fleet on rent now",
			value: `${util}%`,
			toSection: "fleet"
		},
		{
			label: "Unconfirmed payments",
			value: inr(data.outstandingPaise),
			toSection: "bookings",
			status: "payment_due"
		},
		{
			label: "Refunds waiting",
			value: inr(data.refundsPaise),
			toSection: "bookings",
			status: "deposit_refund"
		}
	];
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [
		/* @__PURE__ */ import_jsx_runtime.jsx("p", {
			className: "text-xs font-bold tracking-[0.2em] text-silver uppercase",
			children: "Overview"
		}),
		/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
			className: "mt-1 text-3xl font-extrabold tracking-tight text-paper sm:text-4xl",
			children: "Desk"
		}),
		/* @__PURE__ */ import_jsx_runtime.jsx("div", {
			className: "mt-6 grid gap-px border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-4",
			children: cards.map((c) => /* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
				to: "/admin",
				search: {
					section: c.toSection,
					id: "",
					status: c.status
				},
				className: "bg-panel p-5 transition-colors hover:bg-white/[0.04]",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "text-xs font-semibold tracking-[0.06em] text-silver/85 uppercase",
					children: c.label
				}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "mt-2 text-2xl font-extrabold tracking-tight text-paper tabular-nums",
					children: c.value
				})]
			}, c.label))
		}),
		/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "mt-8 grid gap-6 md:grid-cols-2",
			children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "border border-white/10 bg-panel p-5",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex items-center justify-between gap-2",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "text-lg font-bold tracking-tight text-paper",
						children: "Popular cars"
					}), /* @__PURE__ */ import_jsx_runtime.jsx(Link, {
						to: "/admin",
						search: {
							section: "fleet",
							id: ""
						},
						className: "text-xs text-silver underline hover:text-paper",
						children: "Manage fleet"
					})]
				}), data.popular.length === 0 ? /* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "mt-3 text-sm text-silver",
					children: "No bookings recorded yet."
				}) : /* @__PURE__ */ import_jsx_runtime.jsx("ul", {
					className: "mt-3 divide-y divide-white/10 text-sm",
					children: data.popular.map((p) => /* @__PURE__ */ import_jsx_runtime.jsxs("li", {
						className: "flex justify-between py-2",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: p.model_name }), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "font-semibold text-silver tabular-nums",
							children: p.n
						})]
					}, p.model_slug))
				})]
			}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "border border-white/10 bg-panel p-5",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex items-center justify-between gap-2",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "text-lg font-bold tracking-tight text-paper",
						children: "Documents expiring"
					}), /* @__PURE__ */ import_jsx_runtime.jsx(Link, {
						to: "/admin",
						search: {
							section: "fleet",
							id: ""
						},
						className: "text-xs text-silver underline hover:text-paper",
						children: "View vehicles"
					})]
				}), data.expiring.length === 0 ? /* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "mt-3 text-sm text-silver",
					children: "No expiring vehicle documents."
				}) : /* @__PURE__ */ import_jsx_runtime.jsx("ul", {
					className: "mt-3 divide-y divide-white/10 text-sm tabular-nums",
					children: data.expiring.map((v) => /* @__PURE__ */ import_jsx_runtime.jsxs("li", {
						className: "py-2",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "font-semibold text-paper",
							children: v.registration
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
							className: "ml-2 text-xs text-silver",
							children: [
								"Insurance ",
								v.insurance_expires,
								" · PUC ",
								v.puc_expires
							]
						})]
					}, v.id))
				})]
			})]
		}),
		/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
			className: "mt-8 border border-white/10 bg-panel p-5",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
					className: "text-lg font-bold tracking-tight text-paper",
					children: "Excel & CSV Ledger Export"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "mt-1 text-xs text-silver",
					children: "Generates a 4-sheet .xlsx workbook (Summary, Bookings, Payments & Refunds, Fleet Utilisation) plus a formula-safe CSV."
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("form", {
					className: "mt-4 flex flex-wrap items-end gap-3",
					onSubmit: (e) => {
						e.preventDefault();
						setExporting(true);
						setNotice({
							msg: "",
							tone: "ok"
						});
						exportLedger({ data: {
							from: new Date(from).toISOString(),
							to: new Date(to).toISOString()
						} }).then((file) => {
							downloadBase64("jpr-report.xlsx", file.xlsxBase64, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
							download("jpr-bookings.csv", file.csv, "text/csv;charset=utf-8");
							setNotice({
								msg: "Downloaded jpr-report.xlsx and jpr-bookings.csv.",
								tone: "ok"
							});
						}).catch((err) => setNotice({
							msg: errMsg(err, "Export failed"),
							tone: "error"
						})).finally(() => setExporting(false));
					},
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
							className: "text-xs text-silver",
							children: ["From", /* @__PURE__ */ import_jsx_runtime.jsx("input", {
								type: "date",
								className: `mt-1 block w-auto ${inputCls}`,
								value: from,
								onChange: (e) => setFrom(e.target.value)
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
							className: "text-xs text-silver",
							children: ["To", /* @__PURE__ */ import_jsx_runtime.jsx("input", {
								type: "date",
								className: `mt-1 block w-auto ${inputCls}`,
								value: to,
								onChange: (e) => setTo(e.target.value)
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("button", {
							className: primaryBtn,
							disabled: exporting,
							type: "submit",
							children: exporting ? "Generating…" : "Download XLSX & CSV"
						})
					]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "mt-3",
					children: /* @__PURE__ */ import_jsx_runtime.jsx(Notice, {
						message: notice.msg,
						tone: notice.tone
					})
				})
			]
		})
	] });
}
function download(name, body, type) {
	const blob = new Blob([body], { type });
	const url = URL.createObjectURL(blob);
	const a = document.createElement("a");
	a.href = url;
	a.download = name;
	a.click();
	URL.revokeObjectURL(url);
}
function downloadBase64(name, base64, type) {
	const binary = atob(base64);
	const bytes = new Uint8Array(binary.length);
	for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
	const blob = new Blob([bytes], { type });
	const url = URL.createObjectURL(blob);
	const a = document.createElement("a");
	a.href = url;
	a.download = name;
	a.click();
	URL.revokeObjectURL(url);
}
function Fleet() {
	const [data, setData] = import_react.useState(null);
	const [notice, setNotice] = import_react.useState({
		msg: "",
		tone: "ok"
	});
	const [editingModel, setEditingModel] = import_react.useState(null);
	const reload = import_react.useCallback(() => opsFleet().then(setData).catch((err) => setNotice({
		msg: errMsg(err, "Could not load fleet."),
		tone: "error"
	})), []);
	import_react.useEffect(() => {
		reload();
	}, [reload]);
	if (!data) return notice.msg ? /* @__PURE__ */ import_jsx_runtime.jsx(Notice, {
		message: notice.msg,
		tone: notice.tone
	}) : /* @__PURE__ */ import_jsx_runtime.jsx("p", {
		className: "text-sm text-silver",
		children: "Loading fleet…"
	});
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "space-y-8",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "text-xs font-bold tracking-[0.2em] text-silver uppercase",
					children: "Inventory & Media"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
					className: "mt-1 text-3xl font-extrabold tracking-tight text-paper sm:text-4xl",
					children: "Fleet"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "mt-2 text-xs text-silver",
					children: "Vehicle images are compressed and stored directly in PostgreSQL. External HTTPS image URLs are also supported."
				})
			] }),
			/* @__PURE__ */ import_jsx_runtime.jsx(Notice, {
				message: notice.msg,
				tone: notice.tone
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
				id: "model-form",
				className: "border border-white/10 bg-panel p-5",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex flex-wrap items-center justify-between gap-2",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "text-lg font-bold tracking-tight text-paper",
						children: editingModel ? `Edit model: ${editingModel.name}` : "Add car model"
					}), editingModel ? /* @__PURE__ */ import_jsx_runtime.jsx("button", {
						type: "button",
						className: `${ghostBtn} h-9 px-3 text-xs`,
						onClick: () => setEditingModel(null),
						children: "Cancel edit"
					}) : null]
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("form", {
					className: "mt-4 grid gap-3 md:grid-cols-4",
					onSubmit: (e) => {
						e.preventDefault();
						const form = e.currentTarget;
						const fd = new FormData(form);
						const n = (k) => Number(fd.get(k));
						saveModel({ data: {
							slug: String(fd.get("slug")),
							name: String(fd.get("name")),
							category: String(fd.get("category")),
							transmission: String(fd.get("transmission")),
							fuel: String(fd.get("fuel")),
							seats: n("seats"),
							blurb: String(fd.get("blurb") || ""),
							features: String(fd.get("features") || ""),
							heroImage: String(fd.get("heroImage") || ""),
							depositPaise: n("depositPaise"),
							dailyPaise: n("dailyPaise"),
							hourlyPaise: n("hourlyPaise"),
							weeklyPaise: n("weeklyPaise"),
							monthlyPaise: n("monthlyPaise"),
							includedKm: n("includedKm"),
							extraKmPaise: n("extraKmPaise"),
							active: fd.get("active") === "on"
						} }).then((res) => {
							if (!editingModel) form.reset();
							setEditingModel(null);
							setNotice({
								msg: `Model ${res.slug} saved.`,
								tone: "ok"
							});
							return reload();
						}).catch((err) => setNotice({
							msg: errMsg(err, "Could not save model"),
							tone: "error"
						}));
					},
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("input", {
							name: "name",
							defaultValue: editingModel?.name ?? "",
							placeholder: "Model name (e.g. Innova Crysta)",
							className: inputCls,
							required: true
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("input", {
							name: "slug",
							defaultValue: editingModel?.slug ?? "",
							placeholder: "Slug (e.g. innova-crysta)",
							className: inputCls,
							required: true
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("select", {
							name: "category",
							defaultValue: editingModel?.category ?? "hatchback",
							className: inputCls,
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("option", {
									value: "hatchback",
									children: "Hatchback"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("option", {
									value: "sedan",
									children: "Sedan"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("option", {
									value: "suv",
									children: "SUV"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("option", {
									value: "muv",
									children: "MUV"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("option", {
									value: "premium",
									children: "Premium"
								})
							]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("select", {
							name: "transmission",
							defaultValue: editingModel?.transmission ?? "manual",
							className: inputCls,
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("option", {
								value: "manual",
								children: "Manual"
							}), /* @__PURE__ */ import_jsx_runtime.jsx("option", {
								value: "automatic",
								children: "Automatic"
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("select", {
							name: "fuel",
							defaultValue: editingModel?.fuel ?? "petrol",
							className: inputCls,
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("option", {
									value: "petrol",
									children: "Petrol"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("option", {
									value: "diesel",
									children: "Diesel"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("option", {
									value: "electric",
									children: "Electric"
								})
							]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx(Num, {
							name: "seats",
							label: "Seats",
							def: editingModel?.seats ?? 5
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx(Num, {
							name: "dailyPaise",
							label: "Daily paise",
							def: editingModel?.daily_paise ?? 25e4
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx(Num, {
							name: "depositPaise",
							label: "Deposit paise",
							def: editingModel?.deposit_paise ?? 3e5
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx(Num, {
							name: "hourlyPaise",
							label: "Hourly paise",
							def: editingModel?.hourly_paise ?? 18e3
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx(Num, {
							name: "weeklyPaise",
							label: "Weekly paise",
							def: editingModel?.weekly_paise ?? 15e5
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx(Num, {
							name: "monthlyPaise",
							label: "Monthly paise",
							def: editingModel?.monthly_paise ?? 52e5
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx(Num, {
							name: "includedKm",
							label: "Included km/24h",
							def: editingModel?.included_km_per_day ?? 300
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx(Num, {
							name: "extraKmPaise",
							label: "Extra km paise",
							def: editingModel?.extra_km_paise ?? 800
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("input", {
							name: "heroImage",
							defaultValue: editingModel?.hero_image ?? "",
							placeholder: "Hero image URL (optional)",
							className: `${inputCls} md:col-span-2`
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("input", {
							name: "features",
							defaultValue: (editingModel?.features ?? []).join(", "),
							placeholder: "Features (comma separated)",
							className: inputCls
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("input", {
							name: "blurb",
							defaultValue: editingModel?.blurb ?? "",
							placeholder: "Short description",
							className: `${inputCls} md:col-span-2`
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
							className: "flex items-center gap-2 text-xs text-silver",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("input", {
								name: "active",
								type: "checkbox",
								defaultChecked: editingModel ? editingModel.active : true
							}), " Published"]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("button", {
							className: primaryBtn,
							type: "submit",
							children: editingModel ? "Update model" : "Save model"
						})
					]
				}, editingModel?.slug ?? "new-model")]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
				className: "border border-white/10 bg-panel p-5",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("h2", {
						className: "text-lg font-bold tracking-tight text-paper",
						children: [
							"Vehicles (",
							data.vehicles.length,
							")"
						]
					}),
					data.vehicles.length === 0 ? /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "mt-2 text-sm text-silver",
						children: "No registrations added yet."
					}) : /* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "mt-4 overflow-x-auto",
						children: /* @__PURE__ */ import_jsx_runtime.jsxs("table", {
							className: "w-full text-left text-sm",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("thead", {
								className: "text-xs uppercase text-silver/80",
								children: /* @__PURE__ */ import_jsx_runtime.jsxs("tr", { children: [
									/* @__PURE__ */ import_jsx_runtime.jsx("th", {
										className: "py-2 pr-3 font-semibold",
										children: "Registration"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("th", {
										className: "py-2 pr-3 font-semibold",
										children: "Model"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("th", {
										className: "py-2 pr-3 font-semibold",
										children: "Hub"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("th", {
										className: "py-2 pr-3 font-semibold",
										children: "Odometer"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("th", {
										className: "py-2 pr-3 font-semibold",
										children: "Insurance"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("th", {
										className: "py-2 font-semibold",
										children: "Status"
									})
								] })
							}), /* @__PURE__ */ import_jsx_runtime.jsx("tbody", { children: data.vehicles.map((v) => /* @__PURE__ */ import_jsx_runtime.jsxs("tr", {
								className: "border-t border-white/10 tabular-nums",
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsx("td", {
										className: "py-2.5 pr-3 font-semibold text-paper",
										children: v.registration
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("td", {
										className: "py-2.5 pr-3",
										children: v.model_name
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("td", {
										className: "py-2.5 pr-3 text-silver",
										children: v.location_name
									}),
									/* @__PURE__ */ import_jsx_runtime.jsxs("td", {
										className: "py-2.5 pr-3 text-silver",
										children: [v.odometer_km, " km"]
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("td", {
										className: "py-2.5 pr-3 text-silver",
										children: v.insurance_expires || "—"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("td", {
										className: "py-2.5",
										children: /* @__PURE__ */ import_jsx_runtime.jsxs("select", {
											value: v.status,
											"aria-label": `Status for ${v.registration}`,
											className: "h-9 border border-white/15 bg-obsidian px-2 text-xs font-semibold text-platinum outline-none focus:border-paper",
											onChange: (e) => {
												const next = e.target.value;
												setVehicleStatus({ data: {
													id: v.id,
													status: next
												} }).then(() => {
													setNotice({
														msg: `${v.registration} set to ${next}.`,
														tone: "ok"
													});
													return reload();
												}).catch((err) => setNotice({
													msg: errMsg(err, "Could not update status"),
													tone: "error"
												}));
											},
											children: [
												/* @__PURE__ */ import_jsx_runtime.jsx("option", {
													value: "active",
													children: "active"
												}),
												/* @__PURE__ */ import_jsx_runtime.jsx("option", {
													value: "maintenance",
													children: "maintenance"
												}),
												/* @__PURE__ */ import_jsx_runtime.jsx("option", {
													value: "inactive",
													children: "inactive"
												})
											]
										})
									})
								]
							}, v.id)) })]
						})
					}),
					data.models.length > 0 ? /* @__PURE__ */ import_jsx_runtime.jsxs("form", {
						className: "mt-5 grid gap-2 border-t border-white/10 pt-5 md:grid-cols-3",
						onSubmit: (e) => {
							e.preventDefault();
							const form = e.currentTarget;
							const fd = new FormData(form);
							addVehicle({ data: {
								model: String(fd.get("model")),
								location: String(fd.get("location")),
								registration: String(fd.get("registration")),
								color: String(fd.get("color")),
								year: Number(fd.get("year")),
								odometer: Number(fd.get("odometer")),
								insurance: String(fd.get("insurance") || ""),
								puc: String(fd.get("puc") || "")
							} }).then(() => {
								form.reset();
								setNotice({
									msg: "Vehicle registration added.",
									tone: "ok"
								});
								return reload();
							}).catch((err) => setNotice({
								msg: errMsg(err, "Could not add vehicle"),
								tone: "error"
							}));
						},
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx("select", {
								name: "model",
								className: inputCls,
								children: data.models.map((m) => /* @__PURE__ */ import_jsx_runtime.jsx("option", {
									value: m.slug,
									children: m.name
								}, m.slug))
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("select", {
								name: "location",
								className: inputCls,
								children: data.locations.map((l) => /* @__PURE__ */ import_jsx_runtime.jsx("option", {
									value: l.id,
									children: locTitle(l.city, l.name)
								}, l.id))
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("input", {
								name: "registration",
								placeholder: "Registration (e.g. TN38AB1234)",
								className: inputCls,
								required: true
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("input", {
								name: "color",
								placeholder: "Colour",
								className: inputCls,
								required: true
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("input", {
								name: "year",
								type: "number",
								placeholder: "Year",
								className: inputCls,
								required: true
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("input", {
								name: "odometer",
								type: "number",
								placeholder: "Odometer km",
								className: inputCls,
								required: true
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("input", {
								name: "insurance",
								type: "date",
								"aria-label": "Insurance expiry",
								className: inputCls
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("input", {
								name: "puc",
								type: "date",
								"aria-label": "PUC expiry",
								className: inputCls
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("button", {
								className: primaryBtn,
								type: "submit",
								children: "Add vehicle"
							})
						]
					}) : null
				]
			}),
			data.models.length > 0 ? /* @__PURE__ */ import_jsx_runtime.jsxs("section", {
				className: "space-y-6",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
					className: "text-2xl font-extrabold tracking-tight text-paper",
					children: "Photos & Tariffs"
				}), data.models.map((m) => {
					const imgs = data.images.filter((i) => i.model_slug === m.slug);
					return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "space-y-4 border border-white/10 bg-panel p-5",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex flex-wrap items-start justify-between gap-3",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h3", {
									className: "text-lg font-bold tracking-tight text-paper",
									children: m.name
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
									className: "text-xs uppercase tracking-[0.06em] text-silver",
									children: [
										m.category,
										" · ",
										m.transmission,
										" · ",
										m.fuel,
										" · ",
										m.seats,
										" seats · ",
										m.active ? "Published" : "Hidden"
									]
								})] }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex flex-wrap gap-2",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx("button", {
										type: "button",
										className: `${ghostBtn} h-9 px-3 text-xs`,
										onClick: () => {
											setEditingModel(m);
											document.getElementById("model-form")?.scrollIntoView({ behavior: "smooth" });
										},
										children: "Edit model"
									}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
										type: "button",
										className: `${ghostBtn} h-9 px-3 text-xs`,
										onClick: () => {
											saveModel({ data: {
												slug: m.slug,
												name: m.name,
												category: m.category,
												transmission: m.transmission,
												fuel: m.fuel,
												seats: m.seats,
												blurb: m.blurb,
												features: m.features.join(", "),
												heroImage: m.hero_image,
												depositPaise: m.deposit_paise,
												dailyPaise: m.daily_paise,
												hourlyPaise: m.hourly_paise,
												weeklyPaise: m.weekly_paise,
												monthlyPaise: m.monthly_paise,
												includedKm: m.included_km_per_day,
												extraKmPaise: m.extra_km_paise,
												active: !m.active
											} }).then(() => {
												setNotice({
													msg: `${m.name} ${m.active ? "hidden" : "published"}.`,
													tone: "ok"
												});
												return reload();
											}).catch((err) => setNotice({
												msg: errMsg(err, "Could not update visibility"),
												tone: "error"
											}));
										},
										children: m.active ? "Hide" : "Publish"
									})]
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "space-y-3 border-t border-white/10 pt-4",
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
										className: "text-xs font-semibold uppercase tracking-[0.06em] text-silver",
										children: [
											"Model images (",
											imgs.length,
											")"
										]
									}),
									imgs.length > 0 ? /* @__PURE__ */ import_jsx_runtime.jsx("div", {
										className: "flex flex-wrap gap-3",
										children: imgs.map((img) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
											className: "border border-white/15 bg-obsidian p-1.5",
											children: [/* @__PURE__ */ import_jsx_runtime.jsx(CarImage, {
												src: img.url,
												alt: m.name,
												className: "h-20 w-32 object-cover"
											}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
												type: "button",
												className: "mt-1 block w-full text-center text-[11px] text-silver underline hover:text-paper",
												onClick: () => void deleteModelImage({ data: { id: img.id } }).then(() => {
													setNotice({
														msg: `Removed image from ${m.name}.`,
														tone: "ok"
													});
													return reload();
												}).catch((err) => setNotice({
													msg: errMsg(err, "Could not remove"),
													tone: "error"
												})),
												children: "Remove"
											})]
										}, img.id))
									}) : null,
									/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "flex flex-wrap items-center gap-3",
										children: [/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
											className: `${ghostBtn} cursor-pointer`,
											children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Upload photo" }), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
												type: "file",
												accept: "image/jpeg,image/png,image/webp",
												className: "hidden",
												onChange: (e) => {
													const file = e.target.files?.[0];
													if (!file) return;
													e.target.value = "";
													setNotice({
														msg: `Optimizing photo for ${m.name}…`,
														tone: "ok"
													});
													optimizeVehicleImage(file).then(({ mime, base64 }) => uploadModelImage({ data: {
														modelSlug: m.slug,
														mime,
														base64,
														makeHero: imgs.length === 0
													} })).then(() => {
														setNotice({
															msg: `Saved optimized photo for ${m.name}.`,
															tone: "ok"
														});
														return reload();
													}).catch((err) => setNotice({
														msg: errMsg(err, "Upload failed"),
														tone: "error"
													}));
												}
											})]
										}), /* @__PURE__ */ import_jsx_runtime.jsxs("form", {
											className: "flex flex-1 flex-wrap gap-2",
											onSubmit: (e) => {
												e.preventDefault();
												const form = e.currentTarget;
												const fd = new FormData(form);
												addModelImageUrl({ data: {
													modelSlug: m.slug,
													url: String(fd.get("url")),
													makeHero: imgs.length === 0
												} }).then(() => {
													form.reset();
													setNotice({
														msg: `Added image URL for ${m.name}.`,
														tone: "ok"
													});
													return reload();
												}).catch((err) => setNotice({
													msg: errMsg(err, "Could not add URL"),
													tone: "error"
												}));
											},
											children: [/* @__PURE__ */ import_jsx_runtime.jsx("input", {
												name: "url",
												placeholder: "https://... image URL",
												className: `${inputCls} min-w-56 flex-1`,
												required: true
											}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
												className: ghostBtn,
												type: "submit",
												children: "Add URL"
											})]
										})]
									})
								]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("form", {
								className: "grid gap-2 border-t border-white/10 pt-4 md:grid-cols-4",
								onSubmit: (e) => {
									e.preventDefault();
									const fd = new FormData(e.currentTarget);
									const n = (k) => Number(fd.get(k));
									savePrices({ data: {
										slug: m.slug,
										hourlyPaise: n("hourly"),
										dailyPaise: n("daily"),
										weeklyPaise: n("weekly"),
										monthlyPaise: n("monthly"),
										includedKm: n("km"),
										extraKmPaise: n("extra"),
										unlimitedPaise: n("unlimited"),
										fuelPaise: n("fuel"),
										weekendPct: n("weekend"),
										minHours: n("min"),
										depositPaise: n("deposit")
									} }).then(() => {
										setNotice({
											msg: `${m.name} tariff saved.`,
											tone: "ok"
										});
										return reload();
									}).catch((err) => setNotice({
										msg: errMsg(err, "Could not save tariff"),
										tone: "error"
									}));
								},
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsx(Num, {
										name: "hourly",
										label: "Hourly paise",
										def: m.hourly_paise
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx(Num, {
										name: "daily",
										label: "Daily paise",
										def: m.daily_paise
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx(Num, {
										name: "weekly",
										label: "Weekly paise",
										def: m.weekly_paise
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx(Num, {
										name: "monthly",
										label: "Monthly paise",
										def: m.monthly_paise
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx(Num, {
										name: "km",
										label: "Km / day",
										def: m.included_km_per_day
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx(Num, {
										name: "extra",
										label: "Extra km paise",
										def: m.extra_km_paise
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx(Num, {
										name: "unlimited",
										label: "Unlimited / day",
										def: m.unlimited_per_day_paise
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx(Num, {
										name: "fuel",
										label: "Fuel / day",
										def: m.fuel_inclusive_per_day_paise
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx(Num, {
										name: "weekend",
										label: "Weekend %",
										def: m.weekend_surcharge_pct
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx(Num, {
										name: "min",
										label: "Min hours",
										def: m.min_hours
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx(Num, {
										name: "deposit",
										label: "Deposit paise",
										def: m.deposit_paise
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("div", {
										className: "flex items-end",
										children: /* @__PURE__ */ import_jsx_runtime.jsx("button", {
											className: `${ghostBtn} w-full`,
											type: "submit",
											children: "Save tariff"
										})
									})
								]
							})
						]
					}, m.slug);
				})]
			}) : null,
			/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
				className: "border border-white/10 bg-panel p-5",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "text-lg font-bold tracking-tight text-paper",
						children: "Service schedule"
					}),
					data.jobs.length === 0 ? /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "mt-2 text-sm text-silver",
						children: "No maintenance windows scheduled."
					}) : /* @__PURE__ */ import_jsx_runtime.jsx("ul", {
						className: "mt-3 divide-y divide-white/10 text-sm",
						children: data.jobs.map((j) => /* @__PURE__ */ import_jsx_runtime.jsxs("li", {
							className: "flex flex-wrap items-center gap-3 py-2.5",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "font-semibold text-paper",
									children: j.kind
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "text-xs uppercase tracking-[0.06em] text-silver",
									children: j.status
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "text-xs text-silver tabular-nums",
									children: j.startsAt ? when(j.startsAt) : ""
								}),
								j.status !== "done" ? /* @__PURE__ */ import_jsx_runtime.jsx("button", {
									type: "button",
									className: "ml-auto text-xs font-semibold underline hover:text-paper",
									onClick: () => void finishMaintenance({ data: { id: j.id } }).then(() => {
										setNotice({
											msg: `Maintenance "${j.kind}" closed.`,
											tone: "ok"
										});
										return reload();
									}).catch((err) => setNotice({
										msg: errMsg(err, "Could not close maintenance"),
										tone: "error"
									})),
									children: "Mark done"
								}) : null
							]
						}, j.id))
					}),
					data.vehicles.length > 0 ? /* @__PURE__ */ import_jsx_runtime.jsxs("form", {
						className: "mt-4 grid gap-2 border-t border-white/10 pt-4 md:grid-cols-4",
						onSubmit: (e) => {
							e.preventDefault();
							const form = e.currentTarget;
							const fd = new FormData(form);
							addMaintenance({ data: {
								vehicleId: String(fd.get("vehicle")),
								kind: String(fd.get("kind")),
								notes: String(fd.get("notes") || ""),
								startsAt: new Date(String(fd.get("starts"))).toISOString(),
								endsAt: new Date(String(fd.get("ends"))).toISOString()
							} }).then(() => {
								form.reset();
								setNotice({
									msg: "Maintenance window scheduled.",
									tone: "ok"
								});
								return reload();
							}).catch((err) => setNotice({
								msg: errMsg(err, "Could not schedule"),
								tone: "error"
							}));
						},
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx("select", {
								name: "vehicle",
								className: inputCls,
								children: data.vehicles.map((v) => /* @__PURE__ */ import_jsx_runtime.jsx("option", {
									value: v.id,
									children: v.registration
								}, v.id))
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("input", {
								name: "kind",
								placeholder: "Service type",
								className: inputCls,
								required: true
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("input", {
								name: "starts",
								type: "datetime-local",
								className: inputCls,
								required: true
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("input", {
								name: "ends",
								type: "datetime-local",
								className: inputCls,
								required: true
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("input", {
								name: "notes",
								placeholder: "Notes",
								className: `${inputCls} md:col-span-3`
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("button", {
								className: primaryBtn,
								type: "submit",
								children: "Schedule"
							})
						]
					}) : null
				]
			})
		]
	});
}
function Num({ name, label, def }) {
	return /* @__PURE__ */ import_jsx_runtime.jsxs("label", {
		className: "text-xs text-silver",
		children: [label, /* @__PURE__ */ import_jsx_runtime.jsx("input", {
			name,
			type: "number",
			defaultValue: def,
			className: `mt-1 ${inputCls}`
		})]
	});
}
function Bookings({ id, initialStatus }) {
	const navigate = useNavigate();
	const [rows, setRows] = import_react.useState([]);
	const [status, setStatus] = import_react.useState(initialStatus);
	const [query, setQuery] = import_react.useState("");
	const [one, setOne] = import_react.useState(null);
	const [notice, setNotice] = import_react.useState({
		msg: "",
		tone: "ok"
	});
	import_react.useEffect(() => {
		setStatus(initialStatus);
	}, [initialStatus]);
	const reload = import_react.useCallback(() => opsBookings({ data: { status } }).then(setRows).catch((err) => setNotice({
		msg: errMsg(err, "Could not load bookings."),
		tone: "error"
	})), [status]);
	import_react.useEffect(() => {
		reload();
	}, [reload]);
	import_react.useEffect(() => {
		if (!id) {
			setOne(null);
			return;
		}
		opsBooking({ data: { id } }).then(setOne).catch((err) => setNotice({
			msg: errMsg(err, "Could not load booking details."),
			tone: "error"
		}));
	}, [id]);
	const filtered = import_react.useMemo(() => {
		const q = query.trim().toLowerCase();
		if (!q) return rows;
		return rows.filter((r) => [
			r.code,
			r.model,
			r.city,
			r.guest,
			r.status
		].some((v) => String(v || "").toLowerCase().includes(q)));
	}, [rows, query]);
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
				className: "text-xs font-bold tracking-[0.2em] text-silver uppercase",
				children: "Operations"
			}), /* @__PURE__ */ import_jsx_runtime.jsx("h1", {
				className: "mt-1 text-3xl font-extrabold tracking-tight text-paper sm:text-4xl",
				children: "Bookings"
			})] }),
			/* @__PURE__ */ import_jsx_runtime.jsx(Notice, {
				message: notice.msg,
				tone: notice.tone
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex flex-wrap gap-3",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "relative min-w-56 flex-1",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(Search, { className: "pointer-events-none absolute top-3.5 left-3 size-4 text-silver/60" }), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
						value: query,
						onChange: (e) => setQuery(e.target.value),
						placeholder: "Search by booking ID, guest, car or city",
						className: `${inputCls} pl-9`
					})]
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("select", {
					className: `${inputCls} w-auto min-w-48`,
					value: status,
					onChange: (e) => {
						setStatus(e.target.value);
						navigate({
							to: "/admin",
							search: {
								section: "bookings",
								id: "",
								status: e.target.value || void 0
							}
						});
					},
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("option", {
						value: "",
						children: "All statuses"
					}), [
						"awaiting_approval",
						"payment_due",
						"payment_failed",
						"confirmed",
						"preparing",
						"handover",
						"active",
						"returned",
						"inspection",
						"settlement",
						"deposit_refund",
						"completed",
						"cancelled",
						"expired"
					].map((s) => /* @__PURE__ */ import_jsx_runtime.jsx("option", {
						value: s,
						children: statusLabel(s)
					}, s))]
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "overflow-x-auto border border-white/10 bg-panel",
				children: /* @__PURE__ */ import_jsx_runtime.jsxs("table", {
					className: "w-full text-left text-sm",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("thead", {
						className: "border-b border-white/10 text-xs uppercase text-silver/80",
						children: /* @__PURE__ */ import_jsx_runtime.jsxs("tr", { children: [
							/* @__PURE__ */ import_jsx_runtime.jsx("th", {
								className: "px-4 py-3 font-semibold",
								children: "Booking ID"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("th", {
								className: "px-4 py-3 font-semibold",
								children: "Car"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("th", {
								className: "px-4 py-3 font-semibold",
								children: "Guest"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("th", {
								className: "px-4 py-3 font-semibold",
								children: "City"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("th", {
								className: "px-4 py-3 font-semibold",
								children: "Status"
							})
						] })
					}), /* @__PURE__ */ import_jsx_runtime.jsx("tbody", {
						className: "divide-y divide-white/10",
						children: filtered.length === 0 ? /* @__PURE__ */ import_jsx_runtime.jsx("tr", { children: /* @__PURE__ */ import_jsx_runtime.jsx("td", {
							colSpan: 5,
							className: "px-4 py-6 text-center text-sm text-silver",
							children: "No bookings match this filter."
						}) }) : filtered.map((r) => /* @__PURE__ */ import_jsx_runtime.jsxs("tr", {
							className: `transition-colors hover:bg-white/[0.04] ${id === r.id ? "bg-white/[0.06]" : ""}`,
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("td", {
									className: "px-4 py-3",
									children: /* @__PURE__ */ import_jsx_runtime.jsx(Link, {
										to: "/admin",
										search: {
											section: "bookings",
											id: r.id,
											status: status || void 0
										},
										className: "font-bold text-paper underline decoration-white/25 underline-offset-4 hover:decoration-paper tabular-nums",
										children: r.code
									})
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("td", {
									className: "px-4 py-3",
									children: r.model
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("td", {
									className: "px-4 py-3 text-silver",
									children: r.guest || "Guest"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("td", {
									className: "px-4 py-3 text-silver",
									children: r.city
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("td", {
									className: "px-4 py-3 text-xs font-semibold uppercase tracking-[0.06em] text-silver",
									children: statusLabel(r.status)
								})
							]
						}, r.id))
					})]
				})
			}),
			one ? /* @__PURE__ */ import_jsx_runtime.jsx(BookingEditor, {
				booking: one,
				onClose: () => void navigate({
					to: "/admin",
					search: {
						section: "bookings",
						id: "",
						status: status || void 0
					}
				}),
				onChange: () => {
					opsBooking({ data: { id: one.id } }).then(setOne).catch((err) => setNotice({
						msg: errMsg(err, "Could not refresh booking."),
						tone: "error"
					}));
					reload();
				}
			}) : null,
			/* @__PURE__ */ import_jsx_runtime.jsx(DeskBooking, { onDone: (res) => {
				if (res.ok) {
					setNotice({
						msg: `Created ${res.code}`,
						tone: "ok"
					});
					reload();
					navigate({
						to: "/admin",
						search: {
							section: "bookings",
							id: res.id,
							status: status || void 0
						}
					});
				} else setNotice({
					msg: res.message,
					tone: "error"
				});
			} })
		]
	});
}
function DeskBooking({ onDone }) {
	const [catalog, setCatalog] = import_react.useState(null);
	import_react.useEffect(() => {
		opsCatalog().then(setCatalog).catch(() => setCatalog(null));
	}, []);
	if (!catalog || catalog.models.length === 0) return null;
	return /* @__PURE__ */ import_jsx_runtime.jsxs("form", {
		className: "grid gap-3 border border-white/10 bg-panel p-5 md:grid-cols-3",
		onSubmit: (e) => {
			e.preventDefault();
			const form = e.currentTarget;
			const fd = new FormData(form);
			const locId = String(fd.get("location"));
			const loc = catalog.locations.find((l) => l.id === locId);
			createDeskBooking({ data: {
				slug: String(fd.get("slug")),
				location: locId,
				pickup: new Date(String(fd.get("pickup"))).toISOString(),
				returnAt: new Date(String(fd.get("return"))).toISOString(),
				guestName: String(fd.get("name")),
				guestPhone: String(fd.get("phone")),
				deliveryAddress: String(fd.get("address") || ""),
				reference: String(fd.get("reference") || ""),
				source: "telephone",
				kmPlan: "fixed",
				fuelPlan: "exclusive",
				fulfillment: loc?.is_hub ? "self" : "doorstep",
				coupon: "",
				category: "",
				transmission: "",
				fuel: "",
				seats: ""
			} }).then((res) => {
				form.reset();
				onDone({
					ok: true,
					id: res.id,
					code: res.public_code
				});
			}).catch((err) => onDone({
				ok: false,
				message: errMsg(err, "Could not create booking")
			}));
		},
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
				className: "text-xl font-bold tracking-tight text-paper md:col-span-3",
				children: "Telephone / desk booking"
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("select", {
				name: "slug",
				className: inputCls,
				children: catalog.models.map((m) => /* @__PURE__ */ import_jsx_runtime.jsx("option", {
					value: m.slug,
					children: m.name
				}, m.slug))
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("select", {
				name: "location",
				className: inputCls,
				children: catalog.locations.map((l) => /* @__PURE__ */ import_jsx_runtime.jsx("option", {
					value: l.id,
					children: locTitle(l.city, l.name)
				}, l.id))
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("input", {
				name: "name",
				placeholder: "Guest name",
				className: inputCls,
				required: true
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("input", {
				name: "phone",
				placeholder: "Mobile number",
				className: inputCls,
				required: true
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("input", {
				name: "address",
				placeholder: "Delivery address (if outstation)",
				className: `${inputCls} md:col-span-2`
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("input", {
				name: "pickup",
				type: "datetime-local",
				className: inputCls,
				required: true
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("input", {
				name: "return",
				type: "datetime-local",
				className: inputCls,
				required: true
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("input", {
				name: "reference",
				placeholder: "Payment ref, if already paid",
				className: inputCls
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("button", {
				className: primaryBtn,
				type: "submit",
				children: "Create booking"
			})
		]
	});
}
function BookingEditor({ booking, onClose, onChange }) {
	const [notice, setNotice] = import_react.useState({
		msg: "",
		tone: "ok"
	});
	const [manualRef, setManualRef] = import_react.useState("");
	const [viewer, setViewer] = import_react.useState(null);
	const run = (fn, successText) => void fn().then(() => {
		setNotice({
			msg: successText,
			tone: "ok"
		});
		onChange();
	}).catch((err) => setNotice({
		msg: errMsg(err, "Action failed"),
		tone: "error"
	}));
	const currentDelivery = booking.quote.lines.find((l) => l.code === "delivery")?.paise ?? 0;
	const currentCollection = booking.quote.lines.find((l) => l.code === "collection")?.paise ?? 0;
	return /* @__PURE__ */ import_jsx_runtime.jsxs("section", {
		className: "space-y-4 border border-white/15 bg-panel p-5 text-sm",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-4",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "text-2xl font-extrabold tracking-tight text-paper tabular-nums",
						children: booking.publicCode
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
						className: "mt-1 text-silver",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx("strong", {
								className: "text-paper",
								children: statusLabel(booking.status)
							}),
							" · ",
							booking.registration ?? "Unassigned",
							" ·",
							" ",
							/* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "tabular-nums",
								children: inr(booking.quote.payableNowPaise)
							}),
							" · ",
							booking.customerName,
							" (",
							booking.customerPhone || "no phone",
							" · ",
							booking.customerEmail || "no email",
							")"
						]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
						className: "mt-0.5 text-xs text-silver",
						children: [
							booking.city,
							" → ",
							booking.returnCity,
							booking.deliveryAddress && booking.deliveryAddress !== booking.city ? ` (${booking.deliveryAddress})` : "",
							" ·",
							" ",
							when(booking.pickupAt),
							" → ",
							when(booking.returnAt),
							booking.transitHours > 0 ? ` · Blocked ${when(booking.blockStartAt)} → ${when(booking.blockEndAt)}` : ""
						]
					}),
					booking.phoneVerifiedAt ? /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
						className: "mt-1 text-xs text-emerald-300",
						children: ["Mobile OTP verified at ", when(booking.phoneVerifiedAt)]
					}) : null,
					booking.termsAcceptedAt ? /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
						className: "text-xs text-silver",
						children: [
							"Terms accepted (",
							booking.termsVersion,
							") at ",
							when(booking.termsAcceptedAt)
						]
					}) : null
				] }), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
					type: "button",
					className: `${ghostBtn} h-9 px-3 text-xs`,
					onClick: onClose,
					children: "Close"
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx(Notice, {
				message: notice.msg,
				tone: notice.tone
			}),
			booking.status === "awaiting_approval" ? /* @__PURE__ */ import_jsx_runtime.jsxs("form", {
				className: "grid gap-3 border border-white/20 bg-obsidian p-4 md:grid-cols-4",
				onSubmit: (e) => {
					e.preventDefault();
					const fd = new FormData(e.currentTarget);
					run(() => approveOutstationBooking({ data: {
						id: booking.id,
						deliveryPaise: Number(fd.get("deliveryPaise") || 0),
						collectionPaise: Number(fd.get("collectionPaise") || 0),
						transitHours: Number(fd.get("transitHours") || 0),
						note: String(fd.get("note") || "")
					} }), "Outstation delivery approved and payment opened.");
				},
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-xs font-bold uppercase tracking-[0.1em] text-paper md:col-span-4",
						children: "Approve outstation delivery charges & lead time"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(Num, {
						name: "deliveryPaise",
						label: "Outbound delivery paise",
						def: currentDelivery
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(Num, {
						name: "collectionPaise",
						label: "Return collection paise",
						def: currentCollection
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(Num, {
						name: "transitHours",
						label: "Transit hours each way",
						def: booking.transitHours
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
						className: "text-xs text-silver",
						children: ["Note to customer", /* @__PURE__ */ import_jsx_runtime.jsx("input", {
							name: "note",
							placeholder: "Approved for dispatch",
							className: `mt-1 ${inputCls}`
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("button", {
						className: `${primaryBtn} md:col-span-4`,
						type: "submit",
						children: "Approve & open online payment"
					})
				]
			}) : null,
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex flex-wrap items-center gap-2",
				children: [
					booking.status === "payment_due" ? /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("input", {
							value: manualRef,
							onChange: (e) => setManualRef(e.target.value),
							placeholder: "UPI / cash / bank ref (optional)",
							className: `${inputCls} w-auto min-w-56`
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("button", {
							className: primaryBtn,
							type: "button",
							onClick: () => run(() => capturePayment({ data: {
								id: booking.id,
								reference: manualRef.trim()
							} }), "Payment confirmed."),
							children: "Confirm payment"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("button", {
							className: ghostBtn,
							type: "button",
							onClick: () => run(() => failPayment({ data: { id: booking.id } }), "Payment marked failed."),
							children: "Payment failed"
						})
					] }) : null,
					booking.status === "payment_failed" ? /* @__PURE__ */ import_jsx_runtime.jsx("button", {
						className: primaryBtn,
						type: "button",
						onClick: () => run(() => reopenPayment({ data: { id: booking.id } }), "Payment reopened."),
						children: "Reopen payment"
					}) : null,
					booking.status === "confirmed" ? /* @__PURE__ */ import_jsx_runtime.jsx("button", {
						className: primaryBtn,
						type: "button",
						onClick: () => run(() => markPreparing({ data: { id: booking.id } }), "Moved to preparing."),
						children: "Prepare car"
					}) : null,
					booking.status === "handover" ? /* @__PURE__ */ import_jsx_runtime.jsx("button", {
						className: primaryBtn,
						type: "button",
						onClick: () => run(() => deskHandover({ data: {
							id: booking.id,
							signerName: booking.customerName
						} }), "Car released."),
						children: "Release car"
					}) : null,
					[
						"awaiting_approval",
						"reserved",
						"verification",
						"verification_rejected",
						"payment_due",
						"payment_failed",
						"confirmed",
						"preparing",
						"handover"
					].includes(booking.status) ? /* @__PURE__ */ import_jsx_runtime.jsx("button", {
						className: ghostBtn,
						type: "button",
						onClick: () => run(() => opsCancel({ data: { id: booking.id } }), "Booking cancelled."),
						children: "Cancel booking"
					}) : null
				]
			}),
			booking.documents.length > 0 ? /* @__PURE__ */ import_jsx_runtime.jsx("ul", {
				className: "divide-y divide-white/10 border border-white/10 bg-obsidian px-4",
				children: booking.documents.map((d) => /* @__PURE__ */ import_jsx_runtime.jsxs("li", {
					className: "flex flex-wrap items-center gap-3 py-2.5 text-xs",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "font-semibold text-paper",
							children: d.kind
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "uppercase tracking-[0.06em] text-silver",
							children: d.status
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "button",
							className: "underline hover:text-paper",
							onClick: () => {
								readDocument({ data: { id: d.id } }).then((file) => setViewer({
									title: `${d.kind} — ${file.filename}`,
									mime: file.mime,
									base64: file.base64
								})).catch((err) => setNotice({
									msg: errMsg(err, "Could not open document"),
									tone: "error"
								}));
							},
							children: "Open"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "button",
							className: "text-emerald-300 underline",
							onClick: () => run(() => reviewDocument({ data: {
								id: d.id,
								decision: "approved",
								note: ""
							} }), `${d.kind} approved.`),
							children: "Approve"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "button",
							className: "text-rose-300 underline",
							onClick: () => run(() => reviewDocument({ data: {
								id: d.id,
								decision: "rejected",
								note: "Please upload a clearer copy."
							} }), `${d.kind} rejected.`),
							children: "Reject"
						})
					]
				}, d.id))
			}) : null,
			booking.photos.length ? /* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "flex flex-wrap gap-2",
				children: booking.photos.map((p, i) => /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
					type: "button",
					className: `${ghostBtn} h-9 px-3 text-xs`,
					onClick: () => {
						readInspectionPhoto({ data: { id: p.id } }).then((file) => setViewer({
							title: `${p.phase} photo #${i + 1}`,
							mime: file.mime,
							base64: file.base64
						})).catch((err) => setNotice({
							msg: errMsg(err, "Could not open photo"),
							tone: "error"
						}));
					},
					children: [
						p.phase,
						" #",
						i + 1
					]
				}, p.id))
			}) : null,
			booking.payments.filter((p) => ["initiated", "reference_submitted"].includes(p.status) && [
				"settlement",
				"adjustment",
				"challan"
			].includes(p.kind)).map((p) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex flex-wrap items-center justify-between gap-2 border border-white/15 bg-obsidian p-3",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [
					"Open ",
					p.kind,
					": ",
					/* @__PURE__ */ import_jsx_runtime.jsx("strong", {
						className: "tabular-nums",
						children: inr(p.amount_paise)
					}),
					" (",
					p.status,
					p.reference ? ` · ${p.reference}` : "",
					")"
				] }), /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
					type: "button",
					className: primaryBtn,
					onClick: () => run(() => confirmSettlementPayment({ data: {
						id: p.id,
						reference: p.reference ?? ""
					} }), `${p.kind} marked paid.`),
					children: [
						"Mark ",
						p.kind,
						" paid"
					]
				})]
			}, p.id)),
			["preparing", "handover"].includes(booking.status) ? /* @__PURE__ */ import_jsx_runtime.jsx(DeskSheetForm, {
				phase: "delivery",
				initial: booking.deliverySheet,
				defaultAddress: booking.deliveryAddress,
				onSubmit: (payload) => run(() => recordHandover({ data: {
					id: booking.id,
					...payload
				} }), "Delivery handover sheet saved.")
			}) : null,
			["active", "returned"].includes(booking.status) ? /* @__PURE__ */ import_jsx_runtime.jsx(DeskSheetForm, {
				phase: "return",
				initial: booking.returnSheet,
				onSubmit: (payload) => run(() => recordReturn({ data: {
					id: booking.id,
					...payload
				} }), "Return inspection sheet saved.")
			}) : null,
			booking.status === "inspection" ? /* @__PURE__ */ import_jsx_runtime.jsxs("form", {
				className: "grid gap-3 border border-white/15 bg-obsidian p-4 md:grid-cols-3",
				onSubmit: (e) => {
					e.preventDefault();
					const fd = new FormData(e.currentTarget);
					const actualRaw = String(fd.get("actualReturn") || "");
					run(() => settleBooking({ data: {
						id: booking.id,
						actualReturn: actualRaw ? istLocalToIso(actualRaw) : "",
						fuelRefillPaise: Number(fd.get("fuelRefill") || 0),
						fastagPaise: Number(fd.get("fastag") || 0),
						overspeed126Count: Number(fd.get("os126") || 0),
						overspeed136Count: Number(fd.get("os136") || 0),
						dirtyReturned: fd.get("dirty") === "on",
						cleaningPaise: Number(fd.get("cleaning") || 0),
						damagePaise: Number(fd.get("damage") || 0),
						downtimeDays: Number(fd.get("downtimeDays") || 0),
						challanPaise: Number(fd.get("challan") || 0),
						otherPaise: Number(fd.get("other") || 0),
						remarks: String(fd.get("remarks") || ""),
						officeSignedBy: String(fd.get("signedBy") || "")
					} }), "Settlement finalised.");
				},
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("h3", {
						className: "text-lg font-bold tracking-tight text-paper md:col-span-3",
						children: "Final inspection & settlement"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
						className: "text-xs text-silver",
						children: ["Actual return time", /* @__PURE__ */ import_jsx_runtime.jsx("input", {
							name: "actualReturn",
							type: "datetime-local",
							defaultValue: isoToIstLocal(booking.returnAt),
							className: `mt-1 ${inputCls}`
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(Num, {
						name: "fuelRefill",
						label: "Fuel refill paise (+₹500 auto)",
						def: 0
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(Num, {
						name: "fastag",
						label: "FASTag usage paise",
						def: 0
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(Num, {
						name: "os126",
						label: "Overspeed 126-135 count",
						def: 0
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(Num, {
						name: "os136",
						label: "Overspeed >135 count",
						def: 0
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
						className: "flex items-center gap-2 pt-5 text-xs text-silver",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("input", {
							name: "dirty",
							type: "checkbox"
						}), " Returned dirty"]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(Num, {
						name: "cleaning",
						label: "Cleaning override paise",
						def: 0
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(Num, {
						name: "damage",
						label: "New damage paise",
						def: 0
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(Num, {
						name: "downtimeDays",
						label: "Damage downtime days",
						def: 0
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(Num, {
						name: "challan",
						label: "Traffic challan paise",
						def: 0
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(Num, {
						name: "other",
						label: "Other charges paise",
						def: 0
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
						className: "text-xs text-silver",
						children: ["Desk signature", /* @__PURE__ */ import_jsx_runtime.jsx("input", {
							name: "signedBy",
							defaultValue: booking.returnSheet?.officeSignedBy ?? "",
							className: `mt-1 ${inputCls}`
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("input", {
						name: "remarks",
						placeholder: "Inspection remarks",
						className: `${inputCls} md:col-span-2`
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("button", {
						className: primaryBtn,
						type: "submit",
						children: "Finalise settlement"
					})
				]
			}) : null,
			[
				"active",
				"returned",
				"inspection",
				"settlement",
				"deposit_refund",
				"completed"
			].includes(booking.status) ? /* @__PURE__ */ import_jsx_runtime.jsxs("form", {
				className: "grid gap-2 border border-white/15 bg-obsidian p-3 md:grid-cols-4",
				onSubmit: (e) => {
					e.preventDefault();
					const form = e.currentTarget;
					const fd = new FormData(form);
					run(() => recordChallan({ data: {
						id: booking.id,
						amountPaise: Number(fd.get("amount") || 0),
						reference: String(fd.get("reference") || ""),
						note: String(fd.get("note") || "")
					} }).then(() => form.reset()), "Traffic challan recorded.");
				},
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-xs font-semibold uppercase tracking-[0.06em] text-silver md:col-span-4",
						children: "Traffic challan"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("input", {
						name: "amount",
						type: "number",
						placeholder: "Challan paise",
						className: inputCls,
						required: true
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("input", {
						name: "reference",
						placeholder: "E-challan number",
						className: inputCls
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("input", {
						name: "note",
						placeholder: "Violation details",
						className: inputCls,
						required: true
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("button", {
						className: ghostBtn,
						type: "submit",
						children: "Add challan"
					})
				]
			}) : null,
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex flex-wrap items-center gap-2",
				children: [booking.refunds.map((r) => r.status === "pending" ? /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
					className: ghostBtn,
					type: "button",
					onClick: () => run(() => markRefund({ data: {
						id: r.id,
						decision: "refunded"
					} }), "Refund marked complete."),
					children: ["Mark refund ", inr(r.amount_paise)]
				}, r.id) : null), booking.adjustments.filter((a) => a.kind === "extension" && a.status === "proposed").map((a) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex gap-2",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("button", {
						className: primaryBtn,
						type: "button",
						onClick: () => run(() => decideExtension({ data: {
							id: a.id,
							accept: true
						} }), "Extension approved."),
						children: "Approve extension"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
						className: ghostBtn,
						type: "button",
						onClick: () => run(() => decideExtension({ data: {
							id: a.id,
							accept: false
						} }), "Extension declined."),
						children: "Decline"
					})]
				}, a.id))]
			}),
			booking.units.length > 0 ? /* @__PURE__ */ import_jsx_runtime.jsxs("form", {
				className: "flex flex-wrap gap-2",
				onSubmit: (e) => {
					e.preventDefault();
					const fd = new FormData(e.currentTarget);
					run(() => reassignVehicle({ data: {
						id: booking.id,
						vehicleId: String(fd.get("vehicle"))
					} }), "Vehicle reassigned.");
				},
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("select", {
					name: "vehicle",
					className: `${inputCls} w-auto min-w-48`,
					children: booking.units.map((u) => /* @__PURE__ */ import_jsx_runtime.jsx("option", {
						value: u.id,
						children: u.registration
					}, u.id))
				}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
					className: ghostBtn,
					type: "submit",
					children: "Reassign vehicle"
				})]
			}) : null,
			booking.notificationLog.length > 0 ? /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "border-t border-white/10 pt-4",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "text-xs font-bold uppercase tracking-[0.08em] text-silver",
					children: "Notification delivery log"
				}), /* @__PURE__ */ import_jsx_runtime.jsx("ul", {
					className: "mt-2 space-y-1 text-xs text-silver",
					children: booking.notificationLog.map((n) => /* @__PURE__ */ import_jsx_runtime.jsxs("li", {
						className: "tabular-nums",
						children: [
							n.at ? when(n.at) : "",
							" · ",
							n.channel,
							" · ",
							n.event_type,
							" · ",
							/* @__PURE__ */ import_jsx_runtime.jsx("strong", {
								className: "text-paper",
								children: n.status
							}),
							" → ",
							n.recipient,
							n.error ? ` (${n.error})` : ""
						]
					}, n.id))
				})]
			}) : null,
			/* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "pt-2 text-ink",
				children: /* @__PURE__ */ import_jsx_runtime.jsx(HandoverSheetDocument, { booking })
			}),
			viewer ? /* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4",
				children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "max-h-[90vh] max-w-3xl overflow-auto border border-white/20 bg-obsidian p-4 text-platinum",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "mb-3 flex items-center justify-between gap-4",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-sm font-semibold",
							children: viewer.title
						}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "button",
							className: ghostBtn,
							onClick: () => setViewer(null),
							children: "Close"
						})]
					}), viewer.mime === "application/pdf" ? /* @__PURE__ */ import_jsx_runtime.jsx("iframe", {
						title: viewer.title,
						src: `data:application/pdf;base64,${viewer.base64}`,
						className: "h-[75vh] w-[75vw] max-w-2xl bg-paper"
					}) : /* @__PURE__ */ import_jsx_runtime.jsx("img", {
						src: `data:${viewer.mime};base64,${viewer.base64}`,
						alt: viewer.title,
						className: "max-h-[75vh] w-auto object-contain"
					})]
				})
			}) : null
		]
	});
}
function Pricing() {
	const [data, setData] = import_react.useState(null);
	const [notice, setNotice] = import_react.useState({
		msg: "",
		tone: "ok"
	});
	const reload = import_react.useCallback(() => opsCatalog().then(setData).catch((err) => setNotice({
		msg: errMsg(err, "Could not load pricing config."),
		tone: "error"
	})), []);
	import_react.useEffect(() => {
		reload();
	}, [reload]);
	if (!data) return notice.msg ? /* @__PURE__ */ import_jsx_runtime.jsx(Notice, {
		message: notice.msg,
		tone: notice.tone
	}) : /* @__PURE__ */ import_jsx_runtime.jsx("p", {
		className: "text-sm text-silver",
		children: "Loading policies…"
	});
	const p = data.policy;
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "space-y-8",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
				className: "text-xs font-bold tracking-[0.2em] text-silver uppercase",
				children: "Rules & Tariffs"
			}), /* @__PURE__ */ import_jsx_runtime.jsx("h1", {
				className: "mt-1 text-3xl font-extrabold tracking-tight text-paper sm:text-4xl",
				children: "Business Info & Pricing"
			})] }),
			/* @__PURE__ */ import_jsx_runtime.jsx(Notice, {
				message: notice.msg,
				tone: notice.tone
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("form", {
				className: "grid gap-3 border border-white/10 bg-panel p-5 md:grid-cols-3",
				onSubmit: (e) => {
					e.preventDefault();
					const fd = new FormData(e.currentTarget);
					const n = (k) => Number(fd.get(k));
					savePolicies({ data: {
						...p,
						legal_name: String(fd.get("legalName") || p.legal_name),
						operator: String(fd.get("operator") || p.operator),
						hub_address: String(fd.get("hubAddress") || p.hub_address),
						terms_version: String(fd.get("termsVersion") || p.terms_version),
						support_phone: String(fd.get("phone") || ""),
						support_email: String(fd.get("email") || ""),
						gst_pct: n("gst"),
						free_cancel_hours: n("free"),
						cancel_fee_pct: n("fee"),
						cancel_fee_pct_after_start: n("after"),
						late_per_hour_paise: n("late"),
						fuel_short_per_10pct_paise: n("fuel"),
						fuel_service_fee_paise: n("fuelFee"),
						delivery_rate_per_km_paise: n("deliveryRate"),
						default_deposit_paise: n("deposit"),
						speed_limit_kmh: n("speedLimit"),
						speed_tier1_max_kmh: n("speedTier1Max"),
						speed_tier1_fee_paise: n("speedTier1Fee"),
						speed_tier2_fee_paise: n("speedTier2Fee"),
						cleaning_fee_paise: n("cleaning"),
						reservation_hold_minutes: n("hold"),
						payment_hold_hours: n("pay"),
						max_days: n("max")
					} }).then(() => {
						setNotice({
							msg: "Business info and rental policies saved.",
							tone: "ok"
						});
						return reload();
					}).catch((err) => setNotice({
						msg: errMsg(err, "Could not save policies"),
						tone: "error"
					}));
				},
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
						className: "text-xs text-silver",
						children: ["Brand / Legal Name", /* @__PURE__ */ import_jsx_runtime.jsx("input", {
							name: "legalName",
							defaultValue: p.legal_name,
							className: `mt-1 ${inputCls}`
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
						className: "text-xs text-silver",
						children: ["Operator", /* @__PURE__ */ import_jsx_runtime.jsx("input", {
							name: "operator",
							defaultValue: p.operator,
							className: `mt-1 ${inputCls}`
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
						className: "text-xs text-silver",
						children: ["Terms Version", /* @__PURE__ */ import_jsx_runtime.jsx("input", {
							name: "termsVersion",
							defaultValue: p.terms_version,
							className: `mt-1 ${inputCls}`
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
						className: "text-xs text-silver md:col-span-3",
						children: ["Hub Label / Location", /* @__PURE__ */ import_jsx_runtime.jsx("input", {
							name: "hubAddress",
							defaultValue: p.hub_address,
							className: `mt-1 ${inputCls}`
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
						className: "text-xs text-silver",
						children: ["Support Phone", /* @__PURE__ */ import_jsx_runtime.jsx("input", {
							name: "phone",
							defaultValue: p.support_phone,
							className: `mt-1 ${inputCls}`
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
						className: "text-xs text-silver",
						children: ["Support Email", /* @__PURE__ */ import_jsx_runtime.jsx("input", {
							name: "email",
							defaultValue: p.support_email,
							className: `mt-1 ${inputCls}`
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(Num, {
						name: "deliveryRate",
						label: "Delivery paise / km",
						def: p.delivery_rate_per_km_paise
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(Num, {
						name: "deposit",
						label: "Default deposit paise",
						def: p.default_deposit_paise
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(Num, {
						name: "fuelFee",
						label: "Fuel service fee paise",
						def: p.fuel_service_fee_paise
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(Num, {
						name: "speedLimit",
						label: "Speed limit km/h",
						def: p.speed_limit_kmh
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(Num, {
						name: "speedTier1Max",
						label: "Tier 1 max km/h",
						def: p.speed_tier1_max_kmh
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(Num, {
						name: "speedTier1Fee",
						label: "Overspeed tier 1 paise",
						def: p.speed_tier1_fee_paise
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(Num, {
						name: "speedTier2Fee",
						label: "Overspeed tier 2 paise",
						def: p.speed_tier2_fee_paise
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(Num, {
						name: "cleaning",
						label: "Cleaning fee paise",
						def: p.cleaning_fee_paise
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(Num, {
						name: "gst",
						label: "GST %",
						def: p.gst_pct
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(Num, {
						name: "free",
						label: "Free cancel hours",
						def: p.free_cancel_hours
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(Num, {
						name: "fee",
						label: "Cancel fee %",
						def: p.cancel_fee_pct
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(Num, {
						name: "after",
						label: "After start %",
						def: p.cancel_fee_pct_after_start
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(Num, {
						name: "late",
						label: "Late paise / hour",
						def: p.late_per_hour_paise
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(Num, {
						name: "fuel",
						label: "Fuel short / 10%",
						def: p.fuel_short_per_10pct_paise
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(Num, {
						name: "hold",
						label: "Reserve minutes",
						def: p.reservation_hold_minutes
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(Num, {
						name: "pay",
						label: "Payment hours",
						def: p.payment_hold_hours
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(Num, {
						name: "max",
						label: "Max days",
						def: p.max_days
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("button", {
						className: `${primaryBtn} md:col-span-3`,
						type: "submit",
						children: "Save business info & policies"
					})
				]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
				className: "space-y-4 border border-white/10 bg-panel p-5",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "text-xl font-bold tracking-tight text-paper",
						children: "Coupons"
					}),
					data.coupons.length > 0 ? /* @__PURE__ */ import_jsx_runtime.jsx("ul", {
						className: "divide-y divide-white/10 text-sm",
						children: data.coupons.map((c) => /* @__PURE__ */ import_jsx_runtime.jsxs("li", {
							className: "flex flex-wrap items-center justify-between gap-2 py-2.5 tabular-nums",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("strong", {
									className: "text-paper",
									children: c.code
								}),
								" · ",
								c.kind === "flat" ? inr(c.amount) : `${c.amount}%`,
								" · min ",
								c.min_days,
								"d · used ",
								c.used_count,
								" ·",
								" ",
								/* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "text-xs uppercase text-silver",
									children: c.active ? "active" : "paused"
								})
							] }), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
								type: "button",
								className: "text-xs font-semibold underline hover:text-paper",
								onClick: () => void saveCoupon({ data: {
									code: c.code,
									label: c.label,
									kind: c.kind,
									amount: c.amount,
									minDays: c.min_days,
									maxUses: c.max_uses,
									active: !c.active
								} }).then(() => {
									setNotice({
										msg: `Coupon ${c.code} ${c.active ? "paused" : "activated"}.`,
										tone: "ok"
									});
									return reload();
								}).catch((err) => setNotice({
									msg: errMsg(err, "Could not update coupon"),
									tone: "error"
								})),
								children: c.active ? "Pause" : "Activate"
							})]
						}, c.code))
					}) : /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-sm text-silver",
						children: "No coupons created yet."
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("form", {
						className: "grid gap-2 border-t border-white/10 pt-4 md:grid-cols-4",
						onSubmit: (e) => {
							e.preventDefault();
							const form = e.currentTarget;
							const fd = new FormData(form);
							saveCoupon({ data: {
								code: String(fd.get("code")),
								label: String(fd.get("label")),
								kind: String(fd.get("kind")),
								amount: Number(fd.get("amount")),
								minDays: Number(fd.get("min")),
								maxUses: fd.get("max") ? Number(fd.get("max")) : null,
								active: true
							} }).then(() => {
								form.reset();
								setNotice({
									msg: "Coupon saved.",
									tone: "ok"
								});
								return reload();
							}).catch((err) => setNotice({
								msg: errMsg(err, "Could not save coupon"),
								tone: "error"
							}));
						},
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx("input", {
								name: "code",
								placeholder: "CODE",
								className: inputCls,
								required: true
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("input", {
								name: "label",
								placeholder: "Label",
								className: inputCls,
								required: true
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("select", {
								name: "kind",
								className: inputCls,
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("option", {
									value: "percent",
									children: "percent"
								}), /* @__PURE__ */ import_jsx_runtime.jsx("option", {
									value: "flat",
									children: "flat paise"
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("input", {
								name: "amount",
								type: "number",
								placeholder: "Amount",
								className: inputCls,
								required: true
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("input", {
								name: "min",
								type: "number",
								placeholder: "Min days",
								defaultValue: 1,
								className: inputCls
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("input", {
								name: "max",
								type: "number",
								placeholder: "Max uses (optional)",
								className: inputCls
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("button", {
								className: primaryBtn,
								type: "submit",
								children: "Save coupon"
							})
						]
					})
				]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
				className: "space-y-4 border border-white/10 bg-panel p-5",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "text-xl font-bold tracking-tight text-paper",
						children: "Seasons"
					}),
					data.seasons.length > 0 ? /* @__PURE__ */ import_jsx_runtime.jsx("ul", {
						className: "divide-y divide-white/10 text-sm",
						children: data.seasons.map((s) => /* @__PURE__ */ import_jsx_runtime.jsxs("li", {
							className: "flex flex-wrap items-center justify-between gap-2 py-2.5 tabular-nums",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("strong", {
									className: "text-paper",
									children: s.name
								}),
								" · ",
								s.starts_on,
								" – ",
								s.ends_on,
								" · ",
								s.surcharge_pct,
								"% ·",
								" ",
								/* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "text-xs uppercase text-silver",
									children: s.active ? "active" : "paused"
								})
							] }), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
								type: "button",
								className: "text-xs font-semibold underline hover:text-paper",
								onClick: () => void saveSeason({ data: {
									id: s.id,
									name: s.name,
									starts: s.starts_on,
									ends: s.ends_on,
									surchargePct: s.surcharge_pct,
									active: !s.active
								} }).then(() => {
									setNotice({
										msg: `Season "${s.name}" ${s.active ? "paused" : "activated"}.`,
										tone: "ok"
									});
									return reload();
								}).catch((err) => setNotice({
									msg: errMsg(err, "Could not update season"),
									tone: "error"
								})),
								children: s.active ? "Pause" : "Activate"
							})]
						}, s.id))
					}) : /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-sm text-silver",
						children: "No peak seasons configured."
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("form", {
						className: "grid gap-2 border-t border-white/10 pt-4 md:grid-cols-5",
						onSubmit: (e) => {
							e.preventDefault();
							const form = e.currentTarget;
							const fd = new FormData(form);
							saveSeason({ data: {
								id: "",
								name: String(fd.get("name")),
								starts: String(fd.get("starts")),
								ends: String(fd.get("ends")),
								surchargePct: Number(fd.get("pct")),
								active: true
							} }).then(() => {
								form.reset();
								setNotice({
									msg: "Season saved.",
									tone: "ok"
								});
								return reload();
							}).catch((err) => setNotice({
								msg: errMsg(err, "Could not save season"),
								tone: "error"
							}));
						},
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx("input", {
								name: "name",
								placeholder: "Name",
								className: inputCls,
								required: true
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("input", {
								name: "starts",
								type: "date",
								className: inputCls,
								required: true
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("input", {
								name: "ends",
								type: "date",
								className: inputCls,
								required: true
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("input", {
								name: "pct",
								type: "number",
								placeholder: "Surcharge %",
								className: inputCls,
								required: true
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("button", {
								className: primaryBtn,
								type: "submit",
								children: "Save season"
							})
						]
					})
				]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("form", {
				className: "space-y-3 border border-white/10 bg-panel p-5",
				onSubmit: (e) => {
					e.preventDefault();
					const form = e.currentTarget;
					const fd = new FormData(form);
					setInvite({ data: { code: String(fd.get("code") || "") } }).then(() => {
						form.reset();
						setNotice({
							msg: "Admin invite code updated.",
							tone: "ok"
						});
						return reload();
					}).catch((err) => setNotice({
						msg: errMsg(err, "Could not update invite code"),
						tone: "error"
					}));
				},
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
					className: "text-sm text-silver",
					children: ["Admin invite code: ", /* @__PURE__ */ import_jsx_runtime.jsx("strong", {
						className: "text-paper",
						children: data.inviteConfigured ? "configured (hashed)" : "not set"
					})]
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex flex-wrap gap-2",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("input", {
						name: "code",
						type: "password",
						minLength: 10,
						placeholder: "New invite code (10+ chars)",
						className: `${inputCls} w-auto min-w-64`,
						required: true
					}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
						className: ghostBtn,
						type: "submit",
						children: "Set invite code"
					})]
				})]
			})
		]
	});
}
function Integrations() {
	const [data, setData] = import_react.useState(null);
	const [notice, setNotice] = import_react.useState({
		msg: "",
		tone: "ok"
	});
	import_react.useEffect(() => {
		opsCatalog().then(setData).catch((err) => setNotice({
			msg: errMsg(err, "Could not load integration settings."),
			tone: "error"
		}));
	}, []);
	if (!data) return notice.msg ? /* @__PURE__ */ import_jsx_runtime.jsx(Notice, {
		message: notice.msg,
		tone: notice.tone
	}) : /* @__PURE__ */ import_jsx_runtime.jsx("p", {
		className: "text-sm text-silver",
		children: "Loading integrations…"
	});
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "text-xs font-bold tracking-[0.2em] text-silver uppercase",
					children: "Live Credentials"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
					className: "mt-1 text-3xl font-extrabold tracking-tight text-paper sm:text-4xl",
					children: "Integrations"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "mt-2 text-xs text-silver",
					children: "All integration secrets are stored inside PostgreSQL and never echoed back to the browser. Unconfigured services fail honestly instead of simulating responses."
				})
			] }),
			/* @__PURE__ */ import_jsx_runtime.jsx(Notice, {
				message: notice.msg,
				tone: notice.tone
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx(RazorpaySettingsCard, {
				initial: data.razorpay,
				onSaved: (next) => setData({
					...data,
					razorpay: next
				}),
				onNotice: setNotice
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx(SmsSettingsCard, {
				initial: data.sms,
				onSaved: (next) => setData({
					...data,
					sms: next
				}),
				onNotice: setNotice
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx(NotificationSettingsCard, {
				initial: data.notifications,
				onSaved: (next) => setData({
					...data,
					notifications: next
				}),
				onNotice: setNotice
			})
		]
	});
}
function RazorpaySettingsCard({ initial, onSaved, onNotice }) {
	const [enabled, setEnabled] = import_react.useState(initial.enabled);
	const [keyId, setKeyId] = import_react.useState(initial.keyId);
	const [keySecret, setKeySecret] = import_react.useState("");
	const [webhookSecret, setWebhookSecret] = import_react.useState("");
	const [busy, setBusy] = import_react.useState(false);
	return /* @__PURE__ */ import_jsx_runtime.jsxs("section", {
		className: "space-y-3 border border-white/10 bg-panel p-5",
		children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
			className: "text-xl font-bold tracking-tight text-paper",
			children: "Razorpay Online Payments"
		}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
			className: "mt-1 text-xs text-silver",
			children: ["Status: ", /* @__PURE__ */ import_jsx_runtime.jsx("strong", {
				className: initial.configured ? "text-emerald-300" : "text-paper",
				children: initial.configured ? "Active" : "Not configured"
			})]
		})] }), /* @__PURE__ */ import_jsx_runtime.jsxs("form", {
			className: "grid gap-3 md:grid-cols-2",
			onSubmit: (e) => {
				e.preventDefault();
				setBusy(true);
				saveRazorpayConfig({ data: {
					enabled,
					keyId: keyId.trim(),
					keySecret: keySecret.trim(),
					webhookSecret: webhookSecret.trim()
				} }).then((next) => {
					setKeySecret("");
					setWebhookSecret("");
					setEnabled(next.enabled);
					setKeyId(next.keyId);
					onSaved(next);
					onNotice({
						msg: next.configured ? "Razorpay enabled for live checkout." : "Razorpay settings saved.",
						tone: "ok"
					});
				}).catch((err) => onNotice({
					msg: errMsg(err, "Could not save Razorpay settings"),
					tone: "error"
				})).finally(() => setBusy(false));
			},
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
					className: "flex items-center gap-2 text-sm text-platinum md:col-span-2",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("input", {
						type: "checkbox",
						checked: enabled,
						onChange: (e) => setEnabled(e.target.checked)
					}), "Enable live Razorpay checkout & server verification"]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
					className: "text-xs text-silver",
					children: ["Key ID", /* @__PURE__ */ import_jsx_runtime.jsx("input", {
						value: keyId,
						onChange: (e) => setKeyId(e.target.value),
						placeholder: "rzp_live_...",
						className: `mt-1 ${inputCls}`
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
					className: "text-xs text-silver",
					children: [
						"Key Secret (",
						initial.hasKeySecret ? "stored — blank to keep" : "not set",
						")",
						/* @__PURE__ */ import_jsx_runtime.jsx("input", {
							type: "password",
							value: keySecret,
							onChange: (e) => setKeySecret(e.target.value),
							placeholder: initial.hasKeySecret ? "••••••••" : "Enter Key Secret",
							className: `mt-1 ${inputCls}`
						})
					]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
					className: "text-xs text-silver",
					children: [
						"Webhook Secret (",
						initial.hasWebhookSecret ? "stored — blank to keep" : "not set",
						")",
						/* @__PURE__ */ import_jsx_runtime.jsx("input", {
							type: "password",
							value: webhookSecret,
							onChange: (e) => setWebhookSecret(e.target.value),
							placeholder: initial.hasWebhookSecret ? "••••••••" : "Enter Webhook Secret",
							className: `mt-1 ${inputCls}`
						})
					]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "flex items-end",
					children: /* @__PURE__ */ import_jsx_runtime.jsx("button", {
						className: primaryBtn,
						disabled: busy,
						type: "submit",
						children: busy ? "Saving…" : "Save Razorpay settings"
					})
				})
			]
		})]
	});
}
function SmsSettingsCard({ initial, onSaved, onNotice }) {
	const [provider, setProvider] = import_react.useState(initial.provider);
	const [msg91AuthKey, setMsg91AuthKey] = import_react.useState("");
	const [msg91TemplateId, setMsg91TemplateId] = import_react.useState(initial.msg91TemplateId);
	const [twilioAccountSid, setTwilioAccountSid] = import_react.useState(initial.twilioAccountSid);
	const [twilioAuthToken, setTwilioAuthToken] = import_react.useState("");
	const [twilioFromNumber, setTwilioFromNumber] = import_react.useState(initial.twilioFromNumber);
	const [busy, setBusy] = import_react.useState(false);
	return /* @__PURE__ */ import_jsx_runtime.jsxs("section", {
		className: "space-y-3 border border-white/10 bg-panel p-5",
		children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
			className: "text-xl font-bold tracking-tight text-paper",
			children: "SMS OTP Provider"
		}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
			className: "mt-1 text-xs text-silver",
			children: ["Status: ", /* @__PURE__ */ import_jsx_runtime.jsx("strong", {
				className: initial.configured ? "text-emerald-300" : "text-paper",
				children: initial.configured ? `Active (${initial.provider.toUpperCase()})` : "Not configured"
			})]
		})] }), /* @__PURE__ */ import_jsx_runtime.jsxs("form", {
			className: "grid gap-3 md:grid-cols-2",
			onSubmit: (e) => {
				e.preventDefault();
				setBusy(true);
				saveSmsConfig({ data: {
					provider,
					msg91AuthKey: msg91AuthKey.trim(),
					msg91TemplateId: msg91TemplateId.trim(),
					twilioAccountSid: twilioAccountSid.trim(),
					twilioAuthToken: twilioAuthToken.trim(),
					twilioFromNumber: twilioFromNumber.trim()
				} }).then((next) => {
					setMsg91AuthKey("");
					setTwilioAuthToken("");
					onSaved(next);
					onNotice({
						msg: next.configured ? `SMS OTP enabled (${next.provider.toUpperCase()}).` : "SMS OTP disabled.",
						tone: "ok"
					});
				}).catch((err) => onNotice({
					msg: errMsg(err, "Could not save SMS settings"),
					tone: "error"
				})).finally(() => setBusy(false));
			},
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
					className: "text-xs text-silver md:col-span-2",
					children: ["Provider", /* @__PURE__ */ import_jsx_runtime.jsxs("select", {
						value: provider,
						onChange: (e) => setProvider(e.target.value),
						className: `mt-1 block max-w-xs ${inputCls}`,
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx("option", {
								value: "disabled",
								children: "Disabled"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("option", {
								value: "msg91",
								children: "MSG91 (India DLT)"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("option", {
								value: "twilio",
								children: "Twilio SMS"
							})
						]
					})]
				}),
				provider === "msg91" ? /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
					className: "text-xs text-silver",
					children: [
						"MSG91 Auth Key (",
						initial.hasMsg91AuthKey ? "stored — blank to keep" : "not set",
						")",
						/* @__PURE__ */ import_jsx_runtime.jsx("input", {
							type: "password",
							value: msg91AuthKey,
							onChange: (e) => setMsg91AuthKey(e.target.value),
							className: `mt-1 ${inputCls}`
						})
					]
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("label", {
					className: "text-xs text-silver",
					children: ["MSG91 DLT Template ID", /* @__PURE__ */ import_jsx_runtime.jsx("input", {
						value: msg91TemplateId,
						onChange: (e) => setMsg91TemplateId(e.target.value),
						className: `mt-1 ${inputCls}`
					})]
				})] }) : null,
				provider === "twilio" ? /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
						className: "text-xs text-silver",
						children: ["Twilio Account SID", /* @__PURE__ */ import_jsx_runtime.jsx("input", {
							value: twilioAccountSid,
							onChange: (e) => setTwilioAccountSid(e.target.value),
							className: `mt-1 ${inputCls}`
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
						className: "text-xs text-silver",
						children: [
							"Twilio Auth Token (",
							initial.hasTwilioAuthToken ? "stored — blank to keep" : "not set",
							")",
							/* @__PURE__ */ import_jsx_runtime.jsx("input", {
								type: "password",
								value: twilioAuthToken,
								onChange: (e) => setTwilioAuthToken(e.target.value),
								className: `mt-1 ${inputCls}`
							})
						]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
						className: "text-xs text-silver",
						children: ["Twilio From Number", /* @__PURE__ */ import_jsx_runtime.jsx("input", {
							value: twilioFromNumber,
							onChange: (e) => setTwilioFromNumber(e.target.value),
							placeholder: "+1...",
							className: `mt-1 ${inputCls}`
						})]
					})
				] }) : null,
				/* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "flex items-end md:col-span-2",
					children: /* @__PURE__ */ import_jsx_runtime.jsx("button", {
						className: primaryBtn,
						disabled: busy,
						type: "submit",
						children: busy ? "Saving…" : "Save SMS OTP settings"
					})
				})
			]
		})]
	});
}
function NotificationSettingsCard({ initial, onSaved, onNotice }) {
	const [provider, setProvider] = import_react.useState(initial.provider);
	const [resendApiKey, setResendApiKey] = import_react.useState("");
	const [fromEmail, setFromEmail] = import_react.useState(initial.fromEmail);
	const [adminEmail, setAdminEmail] = import_react.useState(initial.adminEmail);
	const [adminPhone, setAdminPhone] = import_react.useState(initial.adminPhone);
	const [busy, setBusy] = import_react.useState(false);
	return /* @__PURE__ */ import_jsx_runtime.jsxs("section", {
		className: "space-y-3 border border-white/10 bg-panel p-5",
		children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
			className: "text-xl font-bold tracking-tight text-paper",
			children: "Email & Admin Notifications (Resend)"
		}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
			className: "mt-1 text-xs text-silver",
			children: ["Status: ", /* @__PURE__ */ import_jsx_runtime.jsx("strong", {
				className: initial.configured ? "text-emerald-300" : "text-paper",
				children: initial.configured ? "Active (Resend)" : "Not configured"
			})]
		})] }), /* @__PURE__ */ import_jsx_runtime.jsxs("form", {
			className: "grid gap-3 md:grid-cols-2",
			onSubmit: (e) => {
				e.preventDefault();
				setBusy(true);
				saveNotificationConfig({ data: {
					provider,
					resendApiKey: resendApiKey.trim(),
					fromEmail: fromEmail.trim(),
					adminEmail: adminEmail.trim(),
					adminPhone: adminPhone.trim()
				} }).then((next) => {
					setResendApiKey("");
					onSaved(next);
					onNotice({
						msg: next.configured ? "Email notifications enabled." : "Email notifications disabled.",
						tone: "ok"
					});
				}).catch((err) => onNotice({
					msg: errMsg(err, "Could not save notification settings"),
					tone: "error"
				})).finally(() => setBusy(false));
			},
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
					className: "text-xs text-silver md:col-span-2",
					children: ["Email Provider", /* @__PURE__ */ import_jsx_runtime.jsxs("select", {
						value: provider,
						onChange: (e) => setProvider(e.target.value),
						className: `mt-1 block max-w-xs ${inputCls}`,
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("option", {
							value: "disabled",
							children: "Disabled"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("option", {
							value: "resend",
							children: "Resend API"
						})]
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
					className: "text-xs text-silver",
					children: [
						"Resend API Key (",
						initial.hasResendApiKey ? "stored — blank to keep" : "not set",
						")",
						/* @__PURE__ */ import_jsx_runtime.jsx("input", {
							type: "password",
							value: resendApiKey,
							onChange: (e) => setResendApiKey(e.target.value),
							className: `mt-1 ${inputCls}`
						})
					]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
					className: "text-xs text-silver",
					children: ["Verified From Email", /* @__PURE__ */ import_jsx_runtime.jsx("input", {
						type: "email",
						value: fromEmail,
						onChange: (e) => setFromEmail(e.target.value),
						placeholder: "bookings@jprcars.in",
						className: `mt-1 ${inputCls}`
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
					className: "text-xs text-silver",
					children: ["Admin Alert Email", /* @__PURE__ */ import_jsx_runtime.jsx("input", {
						type: "email",
						value: adminEmail,
						onChange: (e) => setAdminEmail(e.target.value),
						placeholder: "ops@jprcars.in",
						className: `mt-1 ${inputCls}`
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
					className: "text-xs text-silver",
					children: ["Admin Alert Mobile (uses SMS OTP provider)", /* @__PURE__ */ import_jsx_runtime.jsx("input", {
						type: "tel",
						value: adminPhone,
						onChange: (e) => setAdminPhone(e.target.value),
						placeholder: "+91...",
						className: `mt-1 ${inputCls}`
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "flex items-end md:col-span-2",
					children: /* @__PURE__ */ import_jsx_runtime.jsx("button", {
						className: primaryBtn,
						disabled: busy,
						type: "submit",
						children: busy ? "Saving…" : "Save notification settings"
					})
				})
			]
		})]
	});
}
async function optimizeVehicleImage(file) {
	const bitmap = await createImageBitmap(file);
	const maxWidth = 1600;
	const scale = bitmap.width > maxWidth ? maxWidth / bitmap.width : 1;
	const width = Math.max(1, Math.round(bitmap.width * scale));
	const height = Math.max(1, Math.round(bitmap.height * scale));
	const canvas = document.createElement("canvas");
	canvas.width = width;
	canvas.height = height;
	const ctx = canvas.getContext("2d");
	if (!ctx) throw new Error("Canvas image optimization unavailable.");
	ctx.drawImage(bitmap, 0, 0, width, height);
	bitmap.close();
	const preferredMime = "image/webp";
	let dataUrl = canvas.toDataURL(preferredMime, .82);
	let mime = preferredMime;
	if (!dataUrl.startsWith("data:image/webp")) {
		dataUrl = canvas.toDataURL("image/jpeg", .84);
		mime = "image/jpeg";
	}
	const base64 = dataUrl.includes(",") ? dataUrl.split(",")[1] : dataUrl;
	return {
		mime,
		base64
	};
}
function Places() {
	const [data, setData] = import_react.useState(null);
	const [notice, setNotice] = import_react.useState({
		msg: "",
		tone: "ok"
	});
	const reload = import_react.useCallback(() => opsCatalog().then(setData).catch((err) => setNotice({
		msg: errMsg(err, "Could not load locations."),
		tone: "error"
	})), []);
	import_react.useEffect(() => {
		reload();
	}, [reload]);
	if (!data) return notice.msg ? /* @__PURE__ */ import_jsx_runtime.jsx(Notice, {
		message: notice.msg,
		tone: notice.tone
	}) : /* @__PURE__ */ import_jsx_runtime.jsx("p", {
		className: "text-sm text-silver",
		children: "Loading places…"
	});
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "text-xs font-bold tracking-[0.2em] text-silver uppercase",
					children: "Hub & Delivery"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
					className: "mt-1 text-3xl font-extrabold tracking-tight text-paper sm:text-4xl",
					children: "Places"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
					className: "mt-2 text-xs text-silver",
					children: [
						"Outstation rate: ",
						/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
							className: "font-semibold text-paper tabular-nums",
							children: [inr(data.policy.delivery_rate_per_km_paise), "/km"]
						}),
						" each way."
					]
				})
			] }),
			/* @__PURE__ */ import_jsx_runtime.jsx(Notice, {
				message: notice.msg,
				tone: notice.tone
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "space-y-4",
				children: data.locations.map((l) => /* @__PURE__ */ import_jsx_runtime.jsxs("form", {
					className: "grid gap-3 border border-white/10 bg-panel p-5 md:grid-cols-4",
					onSubmit: (e) => {
						e.preventDefault();
						const fd = new FormData(e.currentTarget);
						saveLocation({ data: {
							id: l.id,
							city: String(fd.get("city")),
							name: String(fd.get("name")),
							address: String(fd.get("address")),
							lat: l.lat,
							lng: l.lng,
							isHub: fd.get("isHub") === "on",
							distanceKm: Number(fd.get("distance") || 0),
							transitHours: Number(fd.get("transit") || 0),
							deliveryFeePaise: Number(fd.get("fee") || 0),
							open: String(fd.get("open")),
							close: String(fd.get("close")),
							active: fd.get("active") === "on"
						} }).then(() => {
							setNotice({
								msg: `Updated ${String(fd.get("city"))}.`,
								tone: "ok"
							});
							return reload();
						}).catch((err) => setNotice({
							msg: errMsg(err, "Could not update city"),
							tone: "error"
						}));
					},
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex flex-wrap items-center justify-between gap-2 md:col-span-4",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "text-sm font-bold text-paper",
								children: locTitle(l.city, l.name)
							}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "text-xs font-semibold uppercase tracking-[0.08em] text-silver tabular-nums",
								children: l.is_hub ? "Primary hub (free)" : `${l.active ? "Active" : "Inactive"} · ${inr(l.distance_km * data.policy.delivery_rate_per_km_paise)} each way`
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("input", {
							name: "city",
							defaultValue: l.city,
							className: inputCls,
							required: true
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("input", {
							name: "name",
							defaultValue: l.name,
							className: inputCls,
							required: true
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("input", {
							name: "address",
							defaultValue: l.address,
							className: `${inputCls} md:col-span-2`,
							required: true
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx(Num, {
							name: "distance",
							label: "One-way km",
							def: l.distance_km
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx(Num, {
							name: "transit",
							label: "Transit hours",
							def: l.transit_hours
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx(Num, {
							name: "fee",
							label: "Fallback fee paise",
							def: l.delivery_fee_paise
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex items-end gap-4 pb-2 text-xs",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
								className: "flex items-center gap-1.5",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("input", {
									name: "isHub",
									type: "checkbox",
									defaultChecked: l.is_hub
								}), " Hub"]
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("label", {
								className: "flex items-center gap-1.5",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("input", {
									name: "active",
									type: "checkbox",
									defaultChecked: l.active
								}), " Active"]
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("input", {
							name: "open",
							defaultValue: l.operating_open,
							className: inputCls
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("input", {
							name: "close",
							defaultValue: l.operating_close,
							className: inputCls
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("button", {
							className: `${ghostBtn} md:col-span-2`,
							type: "submit",
							children: "Update city"
						})
					]
				}, l.id))
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("form", {
				className: "grid gap-3 border border-white/10 bg-panel p-5 md:grid-cols-3",
				onSubmit: (e) => {
					e.preventDefault();
					const form = e.currentTarget;
					const fd = new FormData(form);
					saveLocation({ data: {
						id: "",
						city: String(fd.get("city")),
						name: String(fd.get("name")),
						address: String(fd.get("address")),
						lat: Number(fd.get("lat")),
						lng: Number(fd.get("lng")),
						isHub: false,
						distanceKm: Number(fd.get("distance") || 0),
						transitHours: Number(fd.get("transit") || 0),
						deliveryFeePaise: Number(fd.get("fee") || 0),
						open: String(fd.get("open")),
						close: String(fd.get("close")),
						active: true
					} }).then(() => {
						form.reset();
						setNotice({
							msg: "Delivery city added.",
							tone: "ok"
						});
						return reload();
					}).catch((err) => setNotice({
						msg: errMsg(err, "Could not add city"),
						tone: "error"
					}));
				},
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "text-xl font-bold tracking-tight text-paper md:col-span-3",
						children: "Add delivery city"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("input", {
						name: "city",
						placeholder: "City",
						className: inputCls,
						required: true
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("input", {
						name: "name",
						placeholder: "Label",
						className: inputCls,
						required: true
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("input", {
						name: "address",
						placeholder: "Dispatch note",
						className: inputCls,
						required: true
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("input", {
						name: "lat",
						placeholder: "Lat",
						className: inputCls,
						required: true
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("input", {
						name: "lng",
						placeholder: "Lng",
						className: inputCls,
						required: true
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("input", {
						name: "distance",
						type: "number",
						placeholder: "One-way km",
						className: inputCls,
						required: true
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("input", {
						name: "transit",
						type: "number",
						placeholder: "Transit hours",
						className: inputCls,
						required: true
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("input", {
						name: "fee",
						type: "number",
						placeholder: "Fallback fee paise",
						defaultValue: 0,
						className: inputCls
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("input", {
						name: "open",
						defaultValue: "06:00",
						className: inputCls
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("input", {
						name: "close",
						defaultValue: "22:00",
						className: inputCls
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("button", {
						className: primaryBtn,
						type: "submit",
						children: "Add city"
					})
				]
			})
		]
	});
}
function People() {
	const [data, setData] = import_react.useState(null);
	const [notice, setNotice] = import_react.useState({
		msg: "",
		tone: "ok"
	});
	const reload = import_react.useCallback(() => opsCustomers().then(setData).catch((err) => setNotice({
		msg: errMsg(err, "Could not load people."),
		tone: "error"
	})), []);
	import_react.useEffect(() => {
		reload();
	}, [reload]);
	if (!data) return notice.msg ? /* @__PURE__ */ import_jsx_runtime.jsx(Notice, {
		message: notice.msg,
		tone: notice.tone
	}) : /* @__PURE__ */ import_jsx_runtime.jsx("p", {
		className: "text-sm text-silver",
		children: "Loading people…"
	});
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "space-y-8",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
				className: "text-xs font-bold tracking-[0.2em] text-silver uppercase",
				children: "Directory & Roles"
			}), /* @__PURE__ */ import_jsx_runtime.jsx("h1", {
				className: "mt-1 text-3xl font-extrabold tracking-tight text-paper sm:text-4xl",
				children: "Customers & Admins"
			})] }),
			/* @__PURE__ */ import_jsx_runtime.jsx(Notice, {
				message: notice.msg,
				tone: notice.tone
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
				className: "border border-white/10 bg-panel p-5",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("h2", {
					className: "text-lg font-bold tracking-tight text-paper",
					children: [
						"Documents waiting (",
						data.queue.length,
						")"
					]
				}), data.queue.length === 0 ? /* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "mt-2 text-sm text-silver",
					children: "No pending documents."
				}) : /* @__PURE__ */ import_jsx_runtime.jsx("ul", {
					className: "mt-3 divide-y divide-white/10 text-sm",
					children: data.queue.map((d) => /* @__PURE__ */ import_jsx_runtime.jsx("li", {
						className: "py-2",
						children: /* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
							to: "/admin",
							search: {
								section: "bookings",
								id: d.booking_id
							},
							className: "font-semibold text-paper underline hover:text-silver",
							children: [
								d.public_code,
								" · ",
								d.kind
							]
						})
					}, d.id))
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
				className: "border border-white/10 bg-panel p-5",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("h2", {
					className: "text-lg font-bold tracking-tight text-paper",
					children: [
						"Booking customers (",
						data.customers.length,
						")"
					]
				}), data.customers.length === 0 ? /* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "mt-2 text-sm text-silver",
					children: "No customer bookings yet."
				}) : /* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "mt-3 overflow-x-auto",
					children: /* @__PURE__ */ import_jsx_runtime.jsxs("table", {
						className: "w-full text-left text-sm",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("thead", {
							className: "text-xs uppercase text-silver/80",
							children: /* @__PURE__ */ import_jsx_runtime.jsxs("tr", { children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("th", {
									className: "py-2 pr-3 font-semibold",
									children: "Name"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("th", {
									className: "py-2 pr-3 font-semibold",
									children: "Phone"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("th", {
									className: "py-2 pr-3 font-semibold",
									children: "Email"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("th", {
									className: "py-2 pr-3 font-semibold",
									children: "Trips"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("th", {
									className: "py-2 font-semibold",
									children: "Last pickup"
								})
							] })
						}), /* @__PURE__ */ import_jsx_runtime.jsx("tbody", { children: data.customers.map((c) => /* @__PURE__ */ import_jsx_runtime.jsxs("tr", {
							className: "border-t border-white/10 tabular-nums",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("td", {
									className: "py-2.5 pr-3 font-semibold text-paper",
									children: c.guest_name
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("td", {
									className: "py-2.5 pr-3",
									children: c.guest_phone
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("td", {
									className: "py-2.5 pr-3 text-silver",
									children: c.guest_email || "—"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("td", {
									className: "py-2.5 pr-3",
									children: c.trips
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("td", {
									className: "py-2.5 text-silver",
									children: c.lastPickup ? when(c.lastPickup) : "—"
								})
							]
						}, c.guest_phone)) })]
					})
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
				className: "border border-white/10 bg-panel p-5",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("h2", {
					className: "text-lg font-bold tracking-tight text-paper",
					children: [
						"Administrator accounts (",
						data.admins.length,
						")"
					]
				}), /* @__PURE__ */ import_jsx_runtime.jsx("ul", {
					className: "mt-2 divide-y divide-white/10 text-sm",
					children: data.admins.map((p) => /* @__PURE__ */ import_jsx_runtime.jsxs("li", {
						className: "flex flex-wrap items-center justify-between gap-2 py-2.5",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [
							/* @__PURE__ */ import_jsx_runtime.jsx("strong", {
								className: "text-paper",
								children: p.display_name
							}),
							" · ",
							p.email,
							" · ",
							/* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "capitalize text-silver",
								children: p.role
							})
						] }), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "button",
							className: `${ghostBtn} h-9 px-3 text-xs`,
							onClick: () => {
								const nextRole = p.role === "admin" ? "customer" : "admin";
								setUserRole({ data: {
									userId: p.user_id,
									role: nextRole
								} }).then(() => {
									setNotice({
										msg: `${p.email} updated to ${nextRole}.`,
										tone: "ok"
									});
									return reload();
								}).catch((err) => setNotice({
									msg: errMsg(err, "Could not update role"),
									tone: "error"
								}));
							},
							children: p.role === "admin" ? "Revoke admin" : "Grant admin"
						})]
					}, p.user_id))
				})]
			})
		]
	});
}
function SupportDesk() {
	const [rows, setRows] = import_react.useState([]);
	const [filter, setFilter] = import_react.useState("all");
	const [notice, setNotice] = import_react.useState({
		msg: "",
		tone: "ok"
	});
	const reload = import_react.useCallback(() => opsSupport().then(setRows).catch((err) => setNotice({
		msg: errMsg(err, "Could not load support tickets."),
		tone: "error"
	})), []);
	import_react.useEffect(() => {
		reload();
	}, [reload]);
	const visible = filter === "all" ? rows : rows.filter((r) => r.status === filter);
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex flex-wrap items-end justify-between gap-4",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "text-xs font-bold tracking-[0.2em] text-silver uppercase",
					children: "Desk & Roadside"
				}), /* @__PURE__ */ import_jsx_runtime.jsx("h1", {
					className: "mt-1 text-3xl font-extrabold tracking-tight text-paper sm:text-4xl",
					children: "Support"
				})] }), /* @__PURE__ */ import_jsx_runtime.jsxs("select", {
					value: filter,
					onChange: (e) => setFilter(e.target.value),
					className: `${inputCls} w-auto min-w-44`,
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("option", {
							value: "all",
							children: "All requests"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("option", {
							value: "open",
							children: "Open"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("option", {
							value: "in_progress",
							children: "In progress"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("option", {
							value: "resolved",
							children: "Resolved"
						})
					]
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx(Notice, {
				message: notice.msg,
				tone: notice.tone
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "space-y-4",
				children: [visible.length === 0 ? /* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "border border-white/10 bg-panel p-6 text-sm text-silver",
					children: "No support requests in this view."
				}) : null, visible.map((r) => /* @__PURE__ */ import_jsx_runtime.jsxs("form", {
					className: "border border-white/10 bg-panel p-5 text-sm",
					onSubmit: (e) => {
						e.preventDefault();
						const fd = new FormData(e.currentTarget);
						replySupport({ data: {
							id: r.id,
							reply: String(fd.get("reply")),
							status: String(fd.get("status"))
						} }).then(() => {
							setNotice({
								msg: `Saved reply for ${r.contact_name || "guest"}.`,
								tone: "ok"
							});
							return reload();
						}).catch((err) => setNotice({
							msg: errMsg(err, "Could not save reply"),
							tone: "error"
						}));
					},
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
							className: "text-xs uppercase tracking-[0.06em] text-silver",
							children: [
								r.category,
								" · ",
								r.status.replace("_", " "),
								" ",
								r.booking_code ? `· ${r.booking_code}` : ""
							]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
							className: "mt-1 font-semibold text-paper",
							children: [
								r.contact_name || "Guest",
								" ",
								r.contact_phone ? `· ${r.contact_phone}` : "",
								" ",
								r.contact_email ? `· ${r.contact_email}` : ""
							]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "mt-2 text-platinum/90",
							children: r.message
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("textarea", {
							name: "reply",
							defaultValue: r.reply ?? "",
							placeholder: "Write desk response or action taken…",
							className: "mt-3 min-h-20 w-full border border-white/15 bg-obsidian px-3 py-2 text-sm text-platinum outline-none focus:border-paper"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "mt-3 flex flex-wrap gap-2",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("select", {
								name: "status",
								defaultValue: r.status,
								className: `${inputCls} w-auto min-w-36`,
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsx("option", {
										value: "open",
										children: "open"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("option", {
										value: "in_progress",
										children: "in progress"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("option", {
										value: "resolved",
										children: "resolved"
									})
								]
							}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
								className: primaryBtn,
								type: "submit",
								children: "Save reply"
							})]
						})
					]
				}, r.id))]
			})
		]
	});
}
export { AdminPage as component };
