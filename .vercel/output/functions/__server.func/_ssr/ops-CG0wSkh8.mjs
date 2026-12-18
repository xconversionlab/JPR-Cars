import { o as __toESM } from "../_runtime.mjs";
import { d as Navigate, h as require_react, m as require_jsx_runtime, u as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { $ as savePrices, B as readInspectionPhoto, C as finishMaintenance, E as getOpsAccess, F as opsCustomers, G as reopenPayment, H as recordChallan, I as opsFleet, K as replySupport, L as opsOverview, M as opsBookings, N as opsCancel, O as markPreparing, P as opsCatalog, Q as savePolicies, R as opsSupport, S as failPayment, U as recordHandover, V as reassignVehicle, W as recordReturn, X as saveCoupon, Y as reviewDocument, Z as saveLocation, a as Route$7, b as deskHandover, c as addMaintenance, f as capturePayment, g as createDeskBooking, h as confirmSettlementPayment, it as settleBooking, j as opsBooking, k as markRefund, nt as setInvite, p as claimDesk, rt as setVehicleStatus, tt as saveSeason, u as addVehicle, x as exportLedger, y as decideExtension, z as readDocument } from "./router-B9lJB_MI.mjs";
import { a as statusLabel, n as isoToIstLocal, o as when, r as istLocalToIso, t as inr } from "./format-jTaSPYi3.mjs";
import { a as primaryBtn, i as ghostBtn, o as useCurrentUserState } from "./shell-CFdxeFPF.mjs";
import { n as HandoverSheetDocument, t as DeskSheetForm } from "./handover-sheet-DyRzVxFt.mjs";
// node_modules/.nitro/vite/services/ssr/assets/ops-CG0wSkh8.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function OpsPage() {
	const { user, isPending } = useCurrentUserState();
	const search = Route$7.useSearch();
	const [access, setAccess] = import_react.useState(null);
	const [code, setCode] = import_react.useState("");
	const [error, setError] = import_react.useState("");
	import_react.useEffect(() => {
		if (!user) return;
		getOpsAccess().then(setAccess).catch((err) => setError(err instanceof Error ? err.message : "Could not open the desk"));
	}, [user?.id]);
	if (isPending) return /* @__PURE__ */ import_jsx_runtime.jsx("main", {
		className: "bg-obsidian px-4 py-16 text-platinum",
		children: "…"
	});
	if (!user) return /* @__PURE__ */ import_jsx_runtime.jsx(Navigate, { to: "/login" });
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "min-h-screen bg-obsidian text-platinum",
		children: [/* @__PURE__ */ import_jsx_runtime.jsxs("header", {
			className: "flex items-center gap-4 border-b border-white/10 px-4 py-3",
			children: [/* @__PURE__ */ import_jsx_runtime.jsx(Link, {
				to: "/",
				children: /* @__PURE__ */ import_jsx_runtime.jsx("img", {
					src: "/brand-mark.png",
					alt: "JPR Cars",
					className: "h-10 w-auto"
				})
			}), /* @__PURE__ */ import_jsx_runtime.jsx("nav", {
				className: "flex gap-3 overflow-x-auto text-sm text-silver",
				children: [
					"desk",
					"fleet",
					"bookings",
					"pricing",
					"places",
					"people",
					"support"
				].map((s) => /* @__PURE__ */ import_jsx_runtime.jsx(Link, {
					to: "/ops",
					search: {
						section: s,
						id: ""
					},
					className: search.section === s ? "text-platinum" : "",
					children: s
				}, s))
			})]
		}), /* @__PURE__ */ import_jsx_runtime.jsxs("main", {
			className: "mx-auto max-w-6xl px-4 py-6",
			children: [
				error ? /* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "mb-4 text-sm text-silver",
					children: error
				}) : null,
				!access ? /* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "text-sm text-silver",
					children: "…"
				}) : null,
				access && access.role !== "admin" ? /* @__PURE__ */ import_jsx_runtime.jsxs("form", {
					className: "max-w-md space-y-3",
					onSubmit: (e) => {
						e.preventDefault();
						claimDesk({ data: { code } }).then(() => getOpsAccess()).then(setAccess).catch((err) => setError(err instanceof Error ? err.message : "Could not claim"));
					},
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
							className: "font-serif text-4xl",
							children: "Operations desk"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-sm text-silver",
							children: access.adminCount === 0 ? "No operator is assigned yet. The first signed-in person can establish the desk." : "Enter the invite code from the current desk."
						}),
						access.adminCount > 0 ? /* @__PURE__ */ import_jsx_runtime.jsx("input", {
							className: "h-11 w-full border border-white/20 bg-transparent px-3",
							value: code,
							onChange: (e) => setCode(e.target.value),
							placeholder: "Invite code"
						}) : null,
						/* @__PURE__ */ import_jsx_runtime.jsx("button", {
							className: primaryBtn,
							type: "submit",
							children: access.adminCount === 0 ? "Establish the desk" : "Join the desk"
						})
					]
				}) : null,
				access?.role === "admin" && search.section === "desk" ? /* @__PURE__ */ import_jsx_runtime.jsx(Desk, {}) : null,
				access?.role === "admin" && search.section === "fleet" ? /* @__PURE__ */ import_jsx_runtime.jsx(Fleet, {}) : null,
				access?.role === "admin" && search.section === "bookings" ? /* @__PURE__ */ import_jsx_runtime.jsx(Bookings, { id: search.id }) : null,
				access?.role === "admin" && search.section === "pricing" ? /* @__PURE__ */ import_jsx_runtime.jsx(Pricing, {}) : null,
				access?.role === "admin" && search.section === "places" ? /* @__PURE__ */ import_jsx_runtime.jsx(Places, {}) : null,
				access?.role === "admin" && search.section === "people" ? /* @__PURE__ */ import_jsx_runtime.jsx(People, {}) : null,
				access?.role === "admin" && search.section === "support" ? /* @__PURE__ */ import_jsx_runtime.jsx(SupportDesk, {}) : null
			]
		})]
	});
}
function Desk() {
	const [data, setData] = import_react.useState(null);
	const [from, setFrom] = import_react.useState("2026-12-01");
	const [to, setTo] = import_react.useState("2027-01-01");
	import_react.useEffect(() => {
		opsOverview().then(setData);
	}, []);
	if (!data) return /* @__PURE__ */ import_jsx_runtime.jsx("p", { children: "…" });
	const util = data.fleet ? Math.round(data.onRent / data.fleet * 100) : 0;
	const cards = [
		["Payments captured", inr(data.capturedPaise)],
		["Deposits still held", inr(data.depositsHeldPaise)],
		["On the road", String(data.active)],
		["Upcoming", String(data.upcoming)],
		["Fleet on rent now", `${util}%`],
		["Unconfirmed payments", inr(data.outstandingPaise)],
		["Refunds waiting", inr(data.refundsPaise)]
	];
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [
		/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
			className: "font-serif text-4xl",
			children: "Desk"
		}),
		/* @__PURE__ */ import_jsx_runtime.jsx("div", {
			className: "mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4",
			children: cards.map(([k, v]) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "border border-white/10 p-3",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "text-xs text-silver",
					children: k
				}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "mt-2 font-serif text-2xl tabular-nums",
					children: v
				})]
			}, k))
		}),
		/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
			className: "mt-8 font-serif text-2xl",
			children: "Popular cars"
		}),
		/* @__PURE__ */ import_jsx_runtime.jsx("ul", {
			className: "mt-2 text-sm",
			children: data.popular.map((p) => /* @__PURE__ */ import_jsx_runtime.jsxs("li", { children: [
				p.model_slug,
				" · ",
				p.n
			] }, p.model_slug))
		}),
		/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
			className: "mt-8 font-serif text-2xl",
			children: "Documents expiring"
		}),
		/* @__PURE__ */ import_jsx_runtime.jsx("ul", {
			className: "mt-2 text-sm",
			children: data.expiring.map((v) => /* @__PURE__ */ import_jsx_runtime.jsxs("li", { children: [
				v.registration,
				" · insurance ",
				v.insurance_expires,
				" · PUC ",
				v.puc_expires
			] }, v.id))
		}),
		/* @__PURE__ */ import_jsx_runtime.jsxs("form", {
			className: "mt-8 flex flex-wrap gap-2",
			onSubmit: (e) => {
				e.preventDefault();
				exportLedger({ data: {
					from: new Date(from).toISOString(),
					to: new Date(to).toISOString()
				} }).then((file) => {
					download("jpr-bookings.csv", file.csv, "text/csv");
					download("jpr-bookings.xls", file.xls, "application/vnd.ms-excel");
				});
			},
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("input", {
					type: "date",
					className: "h-11 border border-white/20 bg-transparent px-3",
					value: from,
					onChange: (e) => setFrom(e.target.value)
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("input", {
					type: "date",
					className: "h-11 border border-white/20 bg-transparent px-3",
					value: to,
					onChange: (e) => setTo(e.target.value)
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("button", {
					className: primaryBtn,
					type: "submit",
					children: "Excel and CSV"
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
function Fleet() {
	const [data, setData] = import_react.useState(null);
	const [msg, setMsg] = import_react.useState("");
	const reload = () => opsFleet().then(setData);
	import_react.useEffect(() => {
		reload();
	}, []);
	if (!data) return /* @__PURE__ */ import_jsx_runtime.jsx("p", { children: "…" });
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "space-y-8",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
				className: "font-serif text-4xl",
				children: "Fleet"
			}),
			msg ? /* @__PURE__ */ import_jsx_runtime.jsx("p", {
				className: "text-sm text-silver",
				children: msg
			}) : null,
			/* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "overflow-x-auto",
				children: /* @__PURE__ */ import_jsx_runtime.jsx("table", {
					className: "w-full text-left text-sm",
					children: /* @__PURE__ */ import_jsx_runtime.jsx("tbody", { children: data.vehicles.map((v) => /* @__PURE__ */ import_jsx_runtime.jsxs("tr", {
						className: "border-t border-white/10",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx("td", {
								className: "py-2",
								children: v.registration
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("td", { children: v.model_name }),
							/* @__PURE__ */ import_jsx_runtime.jsx("td", {
								className: "text-silver",
								children: v.location_name
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("td", { children: v.status }),
							/* @__PURE__ */ import_jsx_runtime.jsx("td", {
								className: "text-silver",
								children: v.insurance_expires
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("td", { children: /* @__PURE__ */ import_jsx_runtime.jsx("button", {
								type: "button",
								className: "underline",
								onClick: () => void setVehicleStatus({ data: {
									id: v.id,
									status: v.status === "active" ? "inactive" : "active"
								} }).then(reload),
								children: "Toggle"
							}) })
						]
					}, v.id)) })
				})
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("form", {
				className: "grid gap-2 md:grid-cols-3",
				onSubmit: (e) => {
					e.preventDefault();
					const fd = new FormData(e.currentTarget);
					addVehicle({ data: {
						model: String(fd.get("model")),
						location: String(fd.get("location")),
						registration: String(fd.get("registration")),
						color: String(fd.get("color")),
						year: Number(fd.get("year")),
						odometer: Number(fd.get("odometer")),
						insurance: String(fd.get("insurance") || ""),
						puc: String(fd.get("puc") || "")
					} }).then(reload).catch((err) => setMsg(err instanceof Error ? err.message : "Could not add"));
				},
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("select", {
						name: "model",
						className: "h-11 border border-white/20 bg-obsidian px-2",
						children: data.models.map((m) => /* @__PURE__ */ import_jsx_runtime.jsx("option", {
							value: m.slug,
							children: m.name
						}, m.slug))
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("select", {
						name: "location",
						className: "h-11 border border-white/20 bg-obsidian px-2",
						children: data.locations.map((l) => /* @__PURE__ */ import_jsx_runtime.jsx("option", {
							value: l.id,
							children: l.name
						}, l.id))
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("input", {
						name: "registration",
						placeholder: "Registration",
						className: "h-11 border border-white/20 bg-transparent px-3",
						required: true
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("input", {
						name: "color",
						placeholder: "Colour",
						className: "h-11 border border-white/20 bg-transparent px-3",
						required: true
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("input", {
						name: "year",
						type: "number",
						placeholder: "Year",
						className: "h-11 border border-white/20 bg-transparent px-3",
						required: true
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("input", {
						name: "odometer",
						type: "number",
						placeholder: "Odometer",
						className: "h-11 border border-white/20 bg-transparent px-3",
						required: true
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("input", {
						name: "insurance",
						type: "date",
						className: "h-11 border border-white/20 bg-transparent px-3"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("input", {
						name: "puc",
						type: "date",
						className: "h-11 border border-white/20 bg-transparent px-3"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("button", {
						className: primaryBtn,
						type: "submit",
						children: "Add car"
					})
				]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
				className: "font-serif text-2xl",
				children: "Tariffs"
			}), data.models.map((m) => /* @__PURE__ */ import_jsx_runtime.jsxs("form", {
				className: "mt-4 grid gap-2 border-t border-white/10 pt-3 md:grid-cols-4",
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
					} }).then(() => setMsg(`${m.name} saved`));
				},
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "md:col-span-4",
						children: m.name
					}),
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
					/* @__PURE__ */ import_jsx_runtime.jsx("button", {
						className: ghostBtn,
						type: "submit",
						children: "Save tariff"
					})
				]
			}, m.slug))] }),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
					className: "font-serif text-2xl",
					children: "Service"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("ul", {
					className: "mt-2 text-sm",
					children: data.jobs.map((j) => /* @__PURE__ */ import_jsx_runtime.jsxs("li", {
						className: "flex gap-3 border-t border-white/10 py-2",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [
								j.kind,
								" · ",
								j.status
							] }),
							/* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "text-silver",
								children: j.startsAt ? when(j.startsAt) : ""
							}),
							j.status !== "done" ? /* @__PURE__ */ import_jsx_runtime.jsx("button", {
								type: "button",
								className: "underline",
								onClick: () => void finishMaintenance({ data: { id: j.id } }).then(reload),
								children: "Close"
							}) : null
						]
					}, j.id))
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("form", {
					className: "mt-3 grid gap-2 md:grid-cols-4",
					onSubmit: (e) => {
						e.preventDefault();
						const fd = new FormData(e.currentTarget);
						addMaintenance({ data: {
							vehicleId: String(fd.get("vehicle")),
							kind: String(fd.get("kind")),
							notes: String(fd.get("notes") || ""),
							startsAt: new Date(String(fd.get("starts"))).toISOString(),
							endsAt: new Date(String(fd.get("ends"))).toISOString()
						} }).then(reload).catch((err) => setMsg(err instanceof Error ? err.message : "Could not schedule"));
					},
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("select", {
							name: "vehicle",
							className: "h-11 border border-white/20 bg-obsidian px-2",
							children: data.vehicles.map((v) => /* @__PURE__ */ import_jsx_runtime.jsx("option", {
								value: v.id,
								children: v.registration
							}, v.id))
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("input", {
							name: "kind",
							placeholder: "Kind",
							className: "h-11 border border-white/20 bg-transparent px-3",
							required: true
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("input", {
							name: "starts",
							type: "datetime-local",
							className: "h-11 border border-white/20 bg-transparent px-3",
							required: true
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("input", {
							name: "ends",
							type: "datetime-local",
							className: "h-11 border border-white/20 bg-transparent px-3",
							required: true
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("input", {
							name: "notes",
							placeholder: "Notes",
							className: "h-11 border border-white/20 bg-transparent px-3 md:col-span-3"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("button", {
							className: primaryBtn,
							type: "submit",
							children: "Schedule"
						})
					]
				})
			] })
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
			className: "mt-1 h-11 w-full border border-white/20 bg-transparent px-2 text-sm text-platinum"
		})]
	});
}
function Bookings({ id }) {
	const [rows, setRows] = import_react.useState([]);
	const [status, setStatus] = import_react.useState("");
	const [one, setOne] = import_react.useState(null);
	const [msg, setMsg] = import_react.useState("");
	const reload = () => opsBookings({ data: { status } }).then(setRows);
	import_react.useEffect(() => {
		reload();
	}, [status]);
	import_react.useEffect(() => {
		if (id) opsBooking({ data: { id } }).then(setOne);
	}, [id]);
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [
		/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
			className: "font-serif text-4xl",
			children: "Bookings"
		}),
		/* @__PURE__ */ import_jsx_runtime.jsxs("select", {
			className: "mt-4 h-11 border border-white/20 bg-obsidian px-2",
			value: status,
			onChange: (e) => setStatus(e.target.value),
			children: [/* @__PURE__ */ import_jsx_runtime.jsx("option", {
				value: "",
				children: "All"
			}), [
				"reserved",
				"verification",
				"payment_due",
				"confirmed",
				"preparing",
				"handover",
				"active",
				"inspection",
				"deposit_refund",
				"completed",
				"cancelled"
			].map((s) => /* @__PURE__ */ import_jsx_runtime.jsx("option", {
				value: s,
				children: statusLabel(s)
			}, s))]
		}),
		/* @__PURE__ */ import_jsx_runtime.jsx("ul", {
			className: "mt-4 divide-y divide-white/10 text-sm",
			children: rows.map((r) => /* @__PURE__ */ import_jsx_runtime.jsx("li", {
				className: "py-2",
				children: /* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
					to: "/ops",
					search: {
						section: "bookings",
						id: r.id
					},
					children: [
						r.code,
						" · ",
						r.model,
						" · ",
						statusLabel(r.status)
					]
				})
			}, r.id))
		}),
		/* @__PURE__ */ import_jsx_runtime.jsx(DeskBooking, {
			modelsHint: rows[0]?.model,
			onDone: (text) => setMsg(text)
		}),
		msg ? /* @__PURE__ */ import_jsx_runtime.jsx("p", {
			className: "mt-3 text-sm text-silver",
			children: msg
		}) : null,
		one ? /* @__PURE__ */ import_jsx_runtime.jsx(BookingEditor, {
			booking: one,
			onChange: () => {
				opsBooking({ data: { id: one.id } }).then(setOne);
				reload();
			}
		}) : null
	] });
}
function DeskBooking({ onDone }) {
	const [catalog, setCatalog] = import_react.useState(null);
	import_react.useEffect(() => {
		opsCatalog().then(setCatalog);
	}, []);
	if (!catalog) return null;
	return /* @__PURE__ */ import_jsx_runtime.jsxs("form", {
		className: "mt-8 grid gap-2 md:grid-cols-3",
		onSubmit: (e) => {
			e.preventDefault();
			const fd = new FormData(e.currentTarget);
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
			} }).then((res) => onDone(res.public_code)).catch((err) => onDone(err instanceof Error ? err.message : "Failed"));
		},
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
				className: "font-serif text-2xl md:col-span-3",
				children: "Telephone booking"
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("select", {
				name: "slug",
				className: "h-11 border border-white/20 bg-obsidian px-2",
				children: catalog.models.map((m) => /* @__PURE__ */ import_jsx_runtime.jsx("option", {
					value: m.slug,
					children: m.name
				}, m.slug))
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("select", {
				name: "location",
				className: "h-11 border border-white/20 bg-obsidian px-2",
				children: catalog.locations.map((l) => /* @__PURE__ */ import_jsx_runtime.jsxs("option", {
					value: String(l.id),
					children: [
						String(l.city),
						" — ",
						String(l.name)
					]
				}, String(l.id)))
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("input", {
				name: "name",
				placeholder: "Guest",
				className: "h-11 border border-white/20 bg-transparent px-3",
				required: true
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("input", {
				name: "phone",
				placeholder: "Phone",
				className: "h-11 border border-white/20 bg-transparent px-3",
				required: true
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("input", {
				name: "address",
				placeholder: "Delivery address (required outside Coimbatore)",
				className: "h-11 border border-white/20 bg-transparent px-3 md:col-span-2"
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("input", {
				name: "pickup",
				type: "datetime-local",
				className: "h-11 border border-white/20 bg-transparent px-3",
				required: true
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("input", {
				name: "return",
				type: "datetime-local",
				className: "h-11 border border-white/20 bg-transparent px-3",
				required: true
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("input", {
				name: "reference",
				placeholder: "Payment reference, if already paid",
				className: "h-11 border border-white/20 bg-transparent px-3"
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("button", {
				className: primaryBtn,
				type: "submit",
				children: "Create"
			})
		]
	});
}
function BookingEditor({ booking, onChange }) {
	const [note, setNote] = import_react.useState("");
	const [viewer, setViewer] = import_react.useState(null);
	const run = (fn) => void fn().then(() => {
		setNote("");
		onChange();
	}).catch((err) => setNote(err instanceof Error ? err.message : "Failed"));
	return /* @__PURE__ */ import_jsx_runtime.jsxs("section", {
		className: "mt-8 border border-white/10 p-4 text-sm",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
				className: "font-serif text-3xl",
				children: booking.publicCode
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
				className: "text-silver",
				children: [
					statusLabel(booking.status),
					" · ",
					booking.registration ?? "Unassigned",
					" · ",
					inr(booking.quote.payableNowPaise),
					" · ",
					booking.customerName,
					" (",
					booking.customerPhone || "no phone",
					")"
				]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
				className: "text-xs text-silver",
				children: [
					booking.city,
					" (",
					booking.deliveryAddress,
					") · Hire ",
					when(booking.pickupAt),
					" → ",
					when(booking.returnAt),
					booking.transitHours > 0 ? ` · Blocked ${when(booking.blockStartAt)} → ${when(booking.blockEndAt)}` : ""
				]
			}),
			note ? /* @__PURE__ */ import_jsx_runtime.jsx("p", {
				className: "mt-2 text-silver",
				children: note
			}) : null,
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "mt-3 flex flex-wrap gap-2",
				children: [
					booking.status === "payment_due" ? /* @__PURE__ */ import_jsx_runtime.jsx("button", {
						className: primaryBtn,
						type: "button",
						onClick: () => run(() => capturePayment({ data: {
							id: booking.id,
							reference: ""
						} })),
						children: "Confirm payment"
					}) : null,
					booking.status === "payment_due" ? /* @__PURE__ */ import_jsx_runtime.jsx("button", {
						className: ghostBtn,
						type: "button",
						onClick: () => run(() => failPayment({ data: { id: booking.id } })),
						children: "Payment failed"
					}) : null,
					booking.status === "payment_failed" ? /* @__PURE__ */ import_jsx_runtime.jsx("button", {
						className: primaryBtn,
						type: "button",
						onClick: () => run(() => reopenPayment({ data: { id: booking.id } })),
						children: "Reopen payment"
					}) : null,
					booking.status === "confirmed" ? /* @__PURE__ */ import_jsx_runtime.jsx("button", {
						className: primaryBtn,
						type: "button",
						onClick: () => run(() => markPreparing({ data: { id: booking.id } })),
						children: "Prepare car"
					}) : null,
					booking.status === "handover" ? /* @__PURE__ */ import_jsx_runtime.jsx("button", {
						className: primaryBtn,
						type: "button",
						onClick: () => run(() => deskHandover({ data: {
							id: booking.id,
							signerName: booking.customerName
						} })),
						children: "Release car"
					}) : null,
					[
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
						onClick: () => run(() => opsCancel({ data: { id: booking.id } })),
						children: "Cancel"
					}) : null
				]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("ul", {
				className: "mt-4 space-y-1",
				children: booking.documents.map((d) => /* @__PURE__ */ import_jsx_runtime.jsxs("li", {
					className: "flex flex-wrap items-center gap-2 py-1",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [
							d.kind,
							" · ",
							d.status
						] }),
						/* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "button",
							className: "underline",
							onClick: () => {
								readDocument({ data: { id: d.id } }).then((file) => setViewer({
									title: `${d.kind} — ${file.filename}`,
									mime: file.mime,
									base64: file.base64
								})).catch((err) => setNote(err instanceof Error ? err.message : "Could not open document"));
							},
							children: "Open"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "button",
							className: "underline",
							onClick: () => run(() => reviewDocument({ data: {
								id: d.id,
								decision: "approved",
								note: ""
							} })),
							children: "Approve"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "button",
							className: "underline",
							onClick: () => run(() => reviewDocument({ data: {
								id: d.id,
								decision: "rejected",
								note: "Please upload a clearer copy."
							} })),
							children: "Reject"
						})
					]
				}, d.id))
			}),
			booking.photos.length ? /* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "mt-3 flex flex-wrap gap-2",
				children: booking.photos.map((p, i) => /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
					type: "button",
					className: ghostBtn,
					onClick: () => {
						readInspectionPhoto({ data: { id: p.id } }).then((file) => setViewer({
							title: `${p.phase} photo #${i + 1}`,
							mime: file.mime,
							base64: file.base64
						})).catch((err) => setNote(err instanceof Error ? err.message : "Could not open photo"));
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
				className: "mt-3 flex flex-wrap items-center gap-2 border border-white/15 p-2",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [
					"Open ",
					p.kind,
					": ",
					inr(p.amount_paise),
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
					} })),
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
				} }))
			}) : null,
			["active", "returned"].includes(booking.status) ? /* @__PURE__ */ import_jsx_runtime.jsx(DeskSheetForm, {
				phase: "return",
				initial: booking.returnSheet,
				onSubmit: (payload) => run(() => recordReturn({ data: {
					id: booking.id,
					...payload
				} }))
			}) : null,
			booking.status === "inspection" ? /* @__PURE__ */ import_jsx_runtime.jsxs("form", {
				className: "mt-4 grid gap-2 border border-white/15 p-4 md:grid-cols-3",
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
					} }));
				},
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("h3", {
						className: "font-serif text-xl md:col-span-3",
						children: "Final inspection & settlement"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
						className: "text-xs text-silver",
						children: ["Actual return time (optional)", /* @__PURE__ */ import_jsx_runtime.jsx("input", {
							name: "actualReturn",
							type: "datetime-local",
							defaultValue: isoToIstLocal(booking.returnAt),
							className: "mt-1 h-11 w-full border border-white/20 bg-transparent px-2 text-sm text-platinum"
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(Num, {
						name: "fuelRefill",
						label: "Fuel refill paise (+₹500 fee auto)",
						def: 0
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(Num, {
						name: "fastag",
						label: "FASTag usage paise",
						def: 0
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(Num, {
						name: "os126",
						label: "Overspeed 126-135 count (₹1,000 ea)",
						def: 0
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(Num, {
						name: "os136",
						label: "Overspeed >135 count (₹2,500 ea)",
						def: 0
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
						className: "flex items-center gap-2 text-xs text-silver pt-5",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("input", {
							name: "dirty",
							type: "checkbox"
						}), " Returned dirty (smoking/alcohol/pets/soil)"]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(Num, {
						name: "cleaning",
						label: "Cleaning override paise (0 = default)",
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
							placeholder: "Operator name",
							className: "mt-1 h-11 w-full border border-white/20 bg-transparent px-2 text-sm text-platinum"
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("input", {
						name: "remarks",
						placeholder: "Inspection / damage remarks",
						className: "h-11 border border-white/20 bg-transparent px-3 md:col-span-2"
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
				className: "mt-4 grid gap-2 border border-white/15 p-3 md:grid-cols-4",
				onSubmit: (e) => {
					e.preventDefault();
					const fd = new FormData(e.currentTarget);
					run(() => recordChallan({ data: {
						id: booking.id,
						amountPaise: Number(fd.get("amount") || 0),
						reference: String(fd.get("reference") || ""),
						note: String(fd.get("note") || "")
					} }));
				},
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-xs text-silver md:col-span-4",
						children: "Post-return or active traffic challan"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("input", {
						name: "amount",
						type: "number",
						placeholder: "Challan paise",
						className: "h-11 border border-white/20 bg-transparent px-3",
						required: true
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("input", {
						name: "reference",
						placeholder: "E-challan number",
						className: "h-11 border border-white/20 bg-transparent px-3"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("input", {
						name: "note",
						placeholder: "Violation details & date",
						className: "h-11 border border-white/20 bg-transparent px-3",
						required: true
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("button", {
						className: ghostBtn,
						type: "submit",
						children: "Add challan"
					})
				]
			}) : null,
			booking.refunds.map((r) => r.status === "pending" ? /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
				className: `${ghostBtn} mt-2`,
				type: "button",
				onClick: () => run(() => markRefund({ data: {
					id: r.id,
					decision: "refunded"
				} })),
				children: ["Mark refund ", inr(r.amount_paise)]
			}, r.id) : null),
			booking.adjustments.filter((a) => a.kind === "extension" && a.status === "proposed").map((a) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "mt-2 flex gap-2",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("button", {
					className: primaryBtn,
					type: "button",
					onClick: () => run(() => decideExtension({ data: {
						id: a.id,
						accept: true
					} })),
					children: "Approve extension"
				}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
					className: ghostBtn,
					type: "button",
					onClick: () => run(() => decideExtension({ data: {
						id: a.id,
						accept: false
					} })),
					children: "Decline"
				})]
			}, a.id)),
			/* @__PURE__ */ import_jsx_runtime.jsxs("form", {
				className: "mt-3 flex gap-2",
				onSubmit: (e) => {
					e.preventDefault();
					const fd = new FormData(e.currentTarget);
					run(() => reassignVehicle({ data: {
						id: booking.id,
						vehicleId: String(fd.get("vehicle"))
					} }));
				},
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("select", {
					name: "vehicle",
					className: "h-11 border border-white/20 bg-obsidian px-2",
					children: booking.units.map((u) => /* @__PURE__ */ import_jsx_runtime.jsx("option", {
						value: u.id,
						children: u.registration
					}, u.id))
				}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
					className: ghostBtn,
					type: "submit",
					children: "Reassign"
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "mt-6 text-ink",
				children: /* @__PURE__ */ import_jsx_runtime.jsx(HandoverSheetDocument, { booking })
			}),
			viewer ? /* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4",
				children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "max-h-[90vh] max-w-3xl overflow-auto border border-white/20 bg-obsidian p-4 text-platinum",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "mb-3 flex items-center justify-between gap-4",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-sm",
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
	const [msg, setMsg] = import_react.useState("");
	import_react.useEffect(() => {
		opsCatalog().then(setData);
	}, []);
	if (!data) return /* @__PURE__ */ import_jsx_runtime.jsx("p", { children: "…" });
	const p = data.policy;
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "space-y-8",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
				className: "font-serif text-4xl",
				children: "Pricing"
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("form", {
				className: "grid gap-2 md:grid-cols-3",
				onSubmit: (e) => {
					e.preventDefault();
					const fd = new FormData(e.currentTarget);
					const n = (k) => Number(fd.get(k));
					savePolicies({ data: {
						...p,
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
						max_days: n("max"),
						support_phone: String(fd.get("phone")),
						support_email: String(fd.get("email"))
					} }).then(() => setMsg("Policies saved"));
				},
				children: [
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
					/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
						className: "text-xs text-silver",
						children: ["Phone", /* @__PURE__ */ import_jsx_runtime.jsx("input", {
							name: "phone",
							defaultValue: p.support_phone,
							className: "mt-1 h-11 w-full border border-white/20 bg-transparent px-2 text-sm text-platinum"
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
						className: "text-xs text-silver",
						children: ["Email", /* @__PURE__ */ import_jsx_runtime.jsx("input", {
							name: "email",
							defaultValue: p.support_email,
							className: "mt-1 h-11 w-full border border-white/20 bg-transparent px-2 text-sm text-platinum"
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("button", {
						className: primaryBtn,
						type: "submit",
						children: "Save policies"
					})
				]
			}),
			msg ? /* @__PURE__ */ import_jsx_runtime.jsx("p", {
				className: "text-sm text-silver",
				children: msg
			}) : null,
			/* @__PURE__ */ import_jsx_runtime.jsxs("form", {
				className: "grid gap-2 md:grid-cols-4",
				onSubmit: (e) => {
					e.preventDefault();
					const fd = new FormData(e.currentTarget);
					saveCoupon({ data: {
						code: String(fd.get("code")),
						label: String(fd.get("label")),
						kind: String(fd.get("kind")),
						amount: Number(fd.get("amount")),
						minDays: Number(fd.get("min")),
						maxUses: Number(fd.get("max")),
						active: true
					} }).then(() => opsCatalog()).then(setData);
				},
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "font-serif text-2xl md:col-span-4",
						children: "Coupons"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("ul", {
						className: "text-sm md:col-span-4",
						children: data.coupons.map((c) => /* @__PURE__ */ import_jsx_runtime.jsxs("li", { children: [
							String(c.code),
							" · ",
							String(c.kind),
							" ",
							String(c.amount),
							" · used ",
							String(c.used_count)
						] }, String(c.code)))
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("input", {
						name: "code",
						placeholder: "CODE",
						className: "h-11 border border-white/20 bg-transparent px-3",
						required: true
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("input", {
						name: "label",
						placeholder: "Label",
						className: "h-11 border border-white/20 bg-transparent px-3",
						required: true
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("select", {
						name: "kind",
						className: "h-11 border border-white/20 bg-obsidian px-2",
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
						className: "h-11 border border-white/20 bg-transparent px-3",
						required: true
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("input", {
						name: "min",
						type: "number",
						placeholder: "Min days",
						defaultValue: 1,
						className: "h-11 border border-white/20 bg-transparent px-3"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("input", {
						name: "max",
						type: "number",
						placeholder: "Max uses",
						className: "h-11 border border-white/20 bg-transparent px-3"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("button", {
						className: primaryBtn,
						type: "submit",
						children: "Save coupon"
					})
				]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("form", {
				className: "grid gap-2 md:grid-cols-4",
				onSubmit: (e) => {
					e.preventDefault();
					const fd = new FormData(e.currentTarget);
					saveSeason({ data: {
						id: "",
						name: String(fd.get("name")),
						starts: String(fd.get("starts")),
						ends: String(fd.get("ends")),
						surchargePct: Number(fd.get("pct")),
						active: true
					} }).then(() => opsCatalog()).then(setData);
				},
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "font-serif text-2xl md:col-span-4",
						children: "Seasons"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("ul", {
						className: "text-sm md:col-span-4",
						children: data.seasons.map((s) => /* @__PURE__ */ import_jsx_runtime.jsxs("li", { children: [
							String(s.name),
							" · ",
							String(s.surcharge_pct),
							"%"
						] }, String(s.id)))
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("input", {
						name: "name",
						placeholder: "Name",
						className: "h-11 border border-white/20 bg-transparent px-3",
						required: true
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("input", {
						name: "starts",
						type: "date",
						className: "h-11 border border-white/20 bg-transparent px-3",
						required: true
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("input", {
						name: "ends",
						type: "date",
						className: "h-11 border border-white/20 bg-transparent px-3",
						required: true
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("input", {
						name: "pct",
						type: "number",
						placeholder: "%",
						className: "h-11 border border-white/20 bg-transparent px-3",
						required: true
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("button", {
						className: primaryBtn,
						type: "submit",
						children: "Save season"
					})
				]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("form", {
				className: "flex gap-2",
				onSubmit: (e) => {
					e.preventDefault();
					const fd = new FormData(e.currentTarget);
					setInvite({ data: { code: String(fd.get("code")) } }).then(() => setMsg("Invite updated"));
				},
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("input", {
					name: "code",
					defaultValue: data.invite,
					className: "h-11 border border-white/20 bg-transparent px-3"
				}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
					className: ghostBtn,
					type: "submit",
					children: "Rotate invite"
				})]
			})
		]
	});
}
function Places() {
	const [data, setData] = import_react.useState(null);
	import_react.useEffect(() => {
		opsCatalog().then(setData);
	}, []);
	if (!data) return /* @__PURE__ */ import_jsx_runtime.jsx("p", { children: "…" });
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
				className: "font-serif text-4xl",
				children: "Places"
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "space-y-3",
				children: data.locations.map((l) => /* @__PURE__ */ import_jsx_runtime.jsxs("form", {
					className: "grid gap-2 border border-white/10 p-3 md:grid-cols-4",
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
						} }).then(() => opsCatalog()).then(setData);
					},
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("input", {
							name: "city",
							defaultValue: l.city,
							className: "h-10 border border-white/20 bg-transparent px-2 text-sm",
							required: true
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("input", {
							name: "name",
							defaultValue: l.name,
							className: "h-10 border border-white/20 bg-transparent px-2 text-sm",
							required: true
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("input", {
							name: "address",
							defaultValue: l.address,
							className: "h-10 border border-white/20 bg-transparent px-2 text-sm md:col-span-2",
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
							label: "One-way fee paise",
							def: l.delivery_fee_paise
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex items-end gap-3 text-xs",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
								className: "flex items-center gap-1",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("input", {
									name: "isHub",
									type: "checkbox",
									defaultChecked: l.is_hub
								}), " Hub"]
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("label", {
								className: "flex items-center gap-1",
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
							className: "h-10 border border-white/20 bg-transparent px-2 text-sm"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("input", {
							name: "close",
							defaultValue: l.operating_close,
							className: "h-10 border border-white/20 bg-transparent px-2 text-sm"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("button", {
							className: ghostBtn,
							type: "submit",
							children: "Update city"
						})
					]
				}, l.id))
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("form", {
				className: "grid gap-2 border-t border-white/10 pt-4 md:grid-cols-3",
				onSubmit: (e) => {
					e.preventDefault();
					const fd = new FormData(e.currentTarget);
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
					} }).then(() => opsCatalog()).then(setData);
				},
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "font-serif text-2xl md:col-span-3",
						children: "Add delivery city"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("input", {
						name: "city",
						placeholder: "City",
						className: "h-11 border border-white/20 bg-transparent px-3",
						required: true
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("input", {
						name: "name",
						placeholder: "Delivery label",
						className: "h-11 border border-white/20 bg-transparent px-3",
						required: true
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("input", {
						name: "address",
						placeholder: "Dispatch note / base address",
						className: "h-11 border border-white/20 bg-transparent px-3",
						required: true
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("input", {
						name: "lat",
						placeholder: "Lat",
						className: "h-11 border border-white/20 bg-transparent px-3",
						required: true
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("input", {
						name: "lng",
						placeholder: "Lng",
						className: "h-11 border border-white/20 bg-transparent px-3",
						required: true
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("input", {
						name: "distance",
						type: "number",
						placeholder: "One-way km from Coimbatore",
						className: "h-11 border border-white/20 bg-transparent px-3",
						required: true
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("input", {
						name: "transit",
						type: "number",
						placeholder: "Road transit hours each way",
						className: "h-11 border border-white/20 bg-transparent px-3",
						required: true
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("input", {
						name: "fee",
						type: "number",
						placeholder: "Fallback fee paise (optional)",
						defaultValue: 0,
						className: "h-11 border border-white/20 bg-transparent px-3"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("input", {
						name: "open",
						defaultValue: "06:00",
						className: "h-11 border border-white/20 bg-transparent px-3"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("input", {
						name: "close",
						defaultValue: "22:00",
						className: "h-11 border border-white/20 bg-transparent px-3"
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
	import_react.useEffect(() => {
		opsCustomers().then(setData);
	}, []);
	if (!data) return /* @__PURE__ */ import_jsx_runtime.jsx("p", { children: "…" });
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [
		/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
			className: "font-serif text-4xl",
			children: "People"
		}),
		/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
			className: "mt-6 font-serif text-2xl",
			children: "Documents waiting"
		}),
		/* @__PURE__ */ import_jsx_runtime.jsx("ul", {
			className: "text-sm",
			children: data.queue.map((d) => /* @__PURE__ */ import_jsx_runtime.jsx("li", { children: /* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
				to: "/ops",
				search: {
					section: "bookings",
					id: d.booking_id
				},
				children: [
					d.public_code,
					" · ",
					d.kind
				]
			}) }, d.id))
		}),
		/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
			className: "mt-6 font-serif text-2xl",
			children: "Customers"
		}),
		/* @__PURE__ */ import_jsx_runtime.jsx("ul", {
			className: "text-sm",
			children: data.people.map((p) => /* @__PURE__ */ import_jsx_runtime.jsxs("li", { children: [
				p.display_name,
				" · ",
				p.email,
				" · ",
				p.phone,
				" · ",
				p.trips,
				" trips · ",
				p.role
			] }, p.user_id))
		})
	] });
}
function SupportDesk() {
	const [rows, setRows] = import_react.useState([]);
	import_react.useEffect(() => {
		opsSupport().then(setRows);
	}, []);
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
		className: "font-serif text-4xl",
		children: "Support"
	}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
		className: "mt-4 space-y-4",
		children: rows.map((r) => /* @__PURE__ */ import_jsx_runtime.jsxs("form", {
			className: "border border-white/10 p-3 text-sm",
			onSubmit: (e) => {
				e.preventDefault();
				const fd = new FormData(e.currentTarget);
				replySupport({ data: {
					id: r.id,
					reply: String(fd.get("reply")),
					status: String(fd.get("status"))
				} }).then(() => opsSupport()).then(setRows);
			},
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
					className: "text-silver",
					children: [
						r.category,
						" · ",
						r.status
					]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "mt-1",
					children: r.message
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("textarea", {
					name: "reply",
					defaultValue: r.reply ?? "",
					className: "mt-2 min-h-16 w-full border border-white/20 bg-transparent px-2 py-1"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "mt-2 flex gap-2",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("select", {
						name: "status",
						defaultValue: r.status,
						className: "h-11 border border-white/20 bg-obsidian px-2",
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
						children: "Reply"
					})]
				})
			]
		}, r.id))
	})] });
}
export { OpsPage as component };
