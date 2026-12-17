import { o as __toESM } from "../_runtime.mjs";
import { Jt as require_react, S as require_jsx_runtime, v as Link, y as Navigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { $ as setInvite, A as opsBooking, B as recordHandover, D as markPreparing, F as opsFleet, H as reopenPayment, I as opsOverview, J as saveLocation, K as reviewDocument, L as opsSupport, M as opsCancel, N as opsCatalog, O as markRefund, P as opsCustomers, Q as saveSeason, R as readDocument, S as finishMaintenance, T as getOpsAccess, U as replySupport, V as recordReturn, X as savePrices, Y as savePolicies, a as Route$7, b as exportLedger, c as addMaintenance, et as setVehicleStatus, f as capturePayment, h as createDeskBooking, j as opsBookings, p as claimDesk, q as saveCoupon, tt as settleBooking, u as addVehicle, v as decideExtension, x as failPayment, y as deskHandover, z as reassignVehicle } from "./router-DZ4O3LqS.mjs";
import { a as statusLabel, o as when, t as inr } from "./format-BUIfBGNc.mjs";
import { a as primaryBtn, i as ghostBtn, o as useCurrentUserState } from "./shell-B6w0cJ2w.mjs";
// node_modules/.nitro/vite/services/ssr/assets/ops-BxnvO5mv.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function OpsPage() {
	const { user, isPending } = useCurrentUserState();
	const search = Route$7.useSearch();
	const [access, setAccess] = (0, import_react.useState)(null);
	const [code, setCode] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		if (!user) return;
		getOpsAccess().then(setAccess).catch((err) => setError(err instanceof Error ? err.message : "Could not open the desk"));
	}, [user?.id]);
	if (isPending) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "bg-obsidian px-4 py-16 text-platinum",
		children: "…"
	});
	if (!user) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigate, { to: "/login" });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-obsidian text-platinum",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "flex items-center gap-4 border-b border-white/10 px-4 py-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: "/brand-mark.png",
					alt: "JPR Cars",
					className: "h-10 w-auto"
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
				className: "flex gap-3 overflow-x-auto text-sm text-silver",
				children: [
					"desk",
					"fleet",
					"bookings",
					"pricing",
					"places",
					"people",
					"support"
				].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/ops",
					search: {
						section: s,
						id: ""
					},
					className: search.section === s ? "text-platinum" : "",
					children: s
				}, s))
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
			className: "mx-auto max-w-6xl px-4 py-6",
			children: [
				error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mb-4 text-sm text-silver",
					children: error
				}) : null,
				!access ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-silver",
					children: "…"
				}) : null,
				access && access.role !== "admin" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					className: "max-w-md space-y-3",
					onSubmit: (e) => {
						e.preventDefault();
						claimDesk({ data: { code } }).then(() => getOpsAccess()).then(setAccess).catch((err) => setError(err instanceof Error ? err.message : "Could not claim"));
					},
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "font-serif text-4xl",
							children: "Operations desk"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-silver",
							children: access.adminCount === 0 ? "No operator is assigned yet. The first signed-in person can establish the desk." : "Enter the invite code from the current desk."
						}),
						access.adminCount > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "h-11 w-full border border-white/20 bg-transparent px-3",
							value: code,
							onChange: (e) => setCode(e.target.value),
							placeholder: "Invite code"
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							className: primaryBtn,
							type: "submit",
							children: access.adminCount === 0 ? "Establish the desk" : "Join the desk"
						})
					]
				}) : null,
				access?.role === "admin" && search.section === "desk" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Desk, {}) : null,
				access?.role === "admin" && search.section === "fleet" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fleet, {}) : null,
				access?.role === "admin" && search.section === "bookings" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bookings, { id: search.id }) : null,
				access?.role === "admin" && search.section === "pricing" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pricing, {}) : null,
				access?.role === "admin" && search.section === "places" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Places, {}) : null,
				access?.role === "admin" && search.section === "people" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(People, {}) : null,
				access?.role === "admin" && search.section === "support" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SupportDesk, {}) : null
			]
		})]
	});
}
function Desk() {
	const [data, setData] = (0, import_react.useState)(null);
	const [from, setFrom] = (0, import_react.useState)("2026-12-01");
	const [to, setTo] = (0, import_react.useState)("2027-01-01");
	(0, import_react.useEffect)(() => {
		opsOverview().then(setData);
	}, []);
	if (!data) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "…" });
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
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "font-serif text-4xl",
			children: "Desk"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4",
			children: cards.map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "border border-white/10 p-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-silver",
					children: k
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 font-serif text-2xl tabular-nums",
					children: v
				})]
			}, k))
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "mt-8 font-serif text-2xl",
			children: "Popular cars"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "mt-2 text-sm",
			children: data.popular.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
				p.model_slug,
				" · ",
				p.n
			] }, p.model_slug))
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "mt-8 font-serif text-2xl",
			children: "Documents expiring"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "mt-2 text-sm",
			children: data.expiring.map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
				v.registration,
				" · insurance ",
				v.insurance_expires,
				" · PUC ",
				v.puc_expires
			] }, v.id))
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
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
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "date",
					className: "h-11 border border-white/20 bg-transparent px-3",
					value: from,
					onChange: (e) => setFrom(e.target.value)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "date",
					className: "h-11 border border-white/20 bg-transparent px-3",
					value: to,
					onChange: (e) => setTo(e.target.value)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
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
	const [data, setData] = (0, import_react.useState)(null);
	const [msg, setMsg] = (0, import_react.useState)("");
	const reload = () => opsFleet().then(setData);
	(0, import_react.useEffect)(() => {
		reload();
	}, []);
	if (!data) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "…" });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-serif text-4xl",
				children: "Fleet"
			}),
			msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-silver",
				children: msg
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "overflow-x-auto",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("table", {
					className: "w-full text-left text-sm",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: data.vehicles.map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "border-t border-white/10",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "py-2",
								children: v.registration
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: v.model_name }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "text-silver",
								children: v.location_name
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: v.status }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "text-silver",
								children: v.insurance_expires
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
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
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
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
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
						name: "model",
						className: "h-11 border border-white/20 bg-obsidian px-2",
						children: data.models.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: m.slug,
							children: m.name
						}, m.slug))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
						name: "location",
						className: "h-11 border border-white/20 bg-obsidian px-2",
						children: data.locations.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: l.id,
							children: l.name
						}, l.id))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						name: "registration",
						placeholder: "Registration",
						className: "h-11 border border-white/20 bg-transparent px-3",
						required: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						name: "color",
						placeholder: "Colour",
						className: "h-11 border border-white/20 bg-transparent px-3",
						required: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						name: "year",
						type: "number",
						placeholder: "Year",
						className: "h-11 border border-white/20 bg-transparent px-3",
						required: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						name: "odometer",
						type: "number",
						placeholder: "Odometer",
						className: "h-11 border border-white/20 bg-transparent px-3",
						required: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						name: "insurance",
						type: "date",
						className: "h-11 border border-white/20 bg-transparent px-3"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						name: "puc",
						type: "date",
						className: "h-11 border border-white/20 bg-transparent px-3"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: primaryBtn,
						type: "submit",
						children: "Add car"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-serif text-2xl",
				children: "Tariffs"
			}), data.models.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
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
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "md:col-span-4",
						children: m.name
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Num, {
						name: "hourly",
						label: "Hourly paise",
						def: m.hourly_paise
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Num, {
						name: "daily",
						label: "Daily paise",
						def: m.daily_paise
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Num, {
						name: "weekly",
						label: "Weekly paise",
						def: m.weekly_paise
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Num, {
						name: "monthly",
						label: "Monthly paise",
						def: m.monthly_paise
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Num, {
						name: "km",
						label: "Km / day",
						def: m.included_km_per_day
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Num, {
						name: "extra",
						label: "Extra km paise",
						def: m.extra_km_paise
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Num, {
						name: "unlimited",
						label: "Unlimited / day",
						def: m.unlimited_per_day_paise
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Num, {
						name: "fuel",
						label: "Fuel / day",
						def: m.fuel_inclusive_per_day_paise
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Num, {
						name: "weekend",
						label: "Weekend %",
						def: m.weekend_surcharge_pct
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Num, {
						name: "min",
						label: "Min hours",
						def: m.min_hours
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Num, {
						name: "deposit",
						label: "Deposit paise",
						def: m.deposit_paise
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: ghostBtn,
						type: "submit",
						children: "Save tariff"
					})
				]
			}, m.slug))] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-serif text-2xl",
					children: "Service"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-2 text-sm",
					children: data.jobs.map((j) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex gap-3 border-t border-white/10 py-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								j.kind,
								" · ",
								j.status
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-silver",
								children: j.startsAt ? when(j.startsAt) : ""
							}),
							j.status !== "done" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "underline",
								onClick: () => void finishMaintenance({ data: { id: j.id } }).then(reload),
								children: "Close"
							}) : null
						]
					}, j.id))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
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
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							name: "vehicle",
							className: "h-11 border border-white/20 bg-obsidian px-2",
							children: data.vehicles.map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: v.id,
								children: v.registration
							}, v.id))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							name: "kind",
							placeholder: "Kind",
							className: "h-11 border border-white/20 bg-transparent px-3",
							required: true
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							name: "starts",
							type: "datetime-local",
							className: "h-11 border border-white/20 bg-transparent px-3",
							required: true
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							name: "ends",
							type: "datetime-local",
							className: "h-11 border border-white/20 bg-transparent px-3",
							required: true
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							name: "notes",
							placeholder: "Notes",
							className: "h-11 border border-white/20 bg-transparent px-3 md:col-span-3"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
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
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "text-xs text-silver",
		children: [label, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
			name,
			type: "number",
			defaultValue: def,
			className: "mt-1 h-11 w-full border border-white/20 bg-transparent px-2 text-sm text-platinum"
		})]
	});
}
function Bookings({ id }) {
	const [rows, setRows] = (0, import_react.useState)([]);
	const [status, setStatus] = (0, import_react.useState)("");
	const [one, setOne] = (0, import_react.useState)(null);
	const [msg, setMsg] = (0, import_react.useState)("");
	const reload = () => opsBookings({ data: { status } }).then(setRows);
	(0, import_react.useEffect)(() => {
		reload();
	}, [status]);
	(0, import_react.useEffect)(() => {
		if (id) opsBooking({ data: { id } }).then(setOne);
	}, [id]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "font-serif text-4xl",
			children: "Bookings"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
			className: "mt-4 h-11 border border-white/20 bg-obsidian px-2",
			value: status,
			onChange: (e) => setStatus(e.target.value),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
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
			].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
				value: s,
				children: statusLabel(s)
			}, s))]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "mt-4 divide-y divide-white/10 text-sm",
			children: rows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
				className: "py-2",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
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
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DeskBooking, {
			modelsHint: rows[0]?.model,
			onDone: (text) => setMsg(text)
		}),
		msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-3 text-sm text-silver",
			children: msg
		}) : null,
		one ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookingEditor, {
			booking: one,
			onChange: () => {
				opsBooking({ data: { id: one.id } }).then(setOne);
				reload();
			}
		}) : null
	] });
}
function DeskBooking({ onDone }) {
	const [catalog, setCatalog] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		opsCatalog().then(setCatalog);
	}, []);
	if (!catalog) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		className: "mt-8 grid gap-2 md:grid-cols-3",
		onSubmit: (e) => {
			e.preventDefault();
			const fd = new FormData(e.currentTarget);
			createDeskBooking({ data: {
				slug: String(fd.get("slug")),
				location: String(fd.get("location")),
				pickup: new Date(String(fd.get("pickup"))).toISOString(),
				returnAt: new Date(String(fd.get("return"))).toISOString(),
				guestName: String(fd.get("name")),
				guestPhone: String(fd.get("phone")),
				reference: String(fd.get("reference") || ""),
				source: "telephone",
				kmPlan: "fixed",
				fuelPlan: "exclusive",
				fulfillment: "self",
				coupon: "",
				category: "",
				transmission: "",
				fuel: "",
				seats: ""
			} }).then((res) => onDone(res.public_code)).catch((err) => onDone(err instanceof Error ? err.message : "Failed"));
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-serif text-2xl md:col-span-3",
				children: "Telephone booking"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
				name: "slug",
				className: "h-11 border border-white/20 bg-obsidian px-2",
				children: catalog.models.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
					value: m.slug,
					children: m.name
				}, m.slug))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
				name: "location",
				className: "h-11 border border-white/20 bg-obsidian px-2",
				children: catalog.locations.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
					value: String(l.id),
					children: String(l.name)
				}, String(l.id)))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				name: "name",
				placeholder: "Guest",
				className: "h-11 border border-white/20 bg-transparent px-3",
				required: true
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				name: "phone",
				placeholder: "Phone",
				className: "h-11 border border-white/20 bg-transparent px-3",
				required: true
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				name: "pickup",
				type: "datetime-local",
				className: "h-11 border border-white/20 bg-transparent px-3",
				required: true
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				name: "return",
				type: "datetime-local",
				className: "h-11 border border-white/20 bg-transparent px-3",
				required: true
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				name: "reference",
				placeholder: "Payment reference, if already paid",
				className: "h-11 border border-white/20 bg-transparent px-3 md:col-span-2"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: primaryBtn,
				type: "submit",
				children: "Create"
			})
		]
	});
}
function BookingEditor({ booking, onChange }) {
	const [note, setNote] = (0, import_react.useState)("");
	const run = (fn) => void fn().then(onChange).catch((err) => setNote(err instanceof Error ? err.message : "Failed"));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mt-8 border border-white/10 p-4 text-sm",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-serif text-3xl",
				children: booking.publicCode
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-silver",
				children: [
					statusLabel(booking.status),
					" · ",
					booking.registration,
					" · ",
					inr(booking.quote.payableNowPaise)
				]
			}),
			note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-silver",
				children: note
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 flex flex-wrap gap-2",
				children: [
					booking.status === "payment_due" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: primaryBtn,
						type: "button",
						onClick: () => run(() => capturePayment({ data: {
							id: booking.id,
							reference: ""
						} })),
						children: "Confirm payment"
					}) : null,
					booking.status === "payment_due" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: ghostBtn,
						type: "button",
						onClick: () => run(() => failPayment({ data: { id: booking.id } })),
						children: "Payment failed"
					}) : null,
					booking.status === "payment_failed" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: primaryBtn,
						type: "button",
						onClick: () => run(() => reopenPayment({ data: { id: booking.id } })),
						children: "Reopen payment"
					}) : null,
					booking.status === "confirmed" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: primaryBtn,
						type: "button",
						onClick: () => run(() => markPreparing({ data: { id: booking.id } })),
						children: "Prepare car"
					}) : null,
					booking.status === "handover" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: primaryBtn,
						type: "button",
						onClick: () => run(() => deskHandover({ data: { id: booking.id } })),
						children: "Release car"
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: ghostBtn,
						type: "button",
						onClick: () => run(() => opsCancel({ data: { id: booking.id } })),
						children: "Cancel"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-3",
				children: booking.documents.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex flex-wrap gap-2 py-1",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							d.kind,
							" · ",
							d.status
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "underline",
							onClick: () => void readDocument({ data: { id: d.id } }).then((file) => window.open(`data:${file.mime};base64,${file.base64}`)),
							children: "Open"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "underline",
							onClick: () => run(() => reviewDocument({ data: {
								id: d.id,
								decision: "approved",
								note: ""
							} })),
							children: "Approve"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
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
			["preparing", "handover"].includes(booking.status) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReadingForm, {
				label: "Handover",
				onSubmit: (odometer, fuel, text, photo) => run(() => recordHandover({ data: {
					id: booking.id,
					odometer,
					fuel,
					note: text,
					photo
				} }))
			}) : null,
			["active", "returned"].includes(booking.status) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReadingForm, {
				label: "Return",
				onSubmit: (odometer, fuel, text, photo) => run(() => recordReturn({ data: {
					id: booking.id,
					odometer,
					fuel,
					note: text,
					photo
				} }))
			}) : null,
			booking.status === "inspection" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "mt-3 flex gap-2",
				onSubmit: (e) => {
					e.preventDefault();
					const fd = new FormData(e.currentTarget);
					run(() => settleBooking({ data: {
						id: booking.id,
						damagePaise: Number(fd.get("damage") || 0),
						note: String(fd.get("note") || ""),
						actualReturn: ""
					} }));
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						name: "damage",
						type: "number",
						placeholder: "Damage paise",
						className: "h-11 border border-white/20 bg-transparent px-3"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						name: "note",
						placeholder: "Note",
						className: "h-11 flex-1 border border-white/20 bg-transparent px-3"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: primaryBtn,
						type: "submit",
						children: "Settle"
					})
				]
			}) : null,
			booking.refunds.map((r) => r.status === "pending" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				className: `${ghostBtn} mt-2`,
				type: "button",
				onClick: () => run(() => markRefund({ data: {
					id: r.id,
					decision: "refunded"
				} })),
				children: ["Mark refund ", inr(r.amount_paise)]
			}, r.id) : null),
			booking.adjustments.filter((a) => a.kind === "extension" && a.status === "proposed").map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-2 flex gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: primaryBtn,
					type: "button",
					onClick: () => run(() => decideExtension({ data: {
						id: a.id,
						accept: true
					} })),
					children: "Approve extension"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: ghostBtn,
					type: "button",
					onClick: () => run(() => decideExtension({ data: {
						id: a.id,
						accept: false
					} })),
					children: "Decline"
				})]
			}, a.id)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "mt-3 flex gap-2",
				onSubmit: (e) => {
					e.preventDefault();
					const fd = new FormData(e.currentTarget);
					run(() => reassignVehicle({ data: {
						id: booking.id,
						vehicleId: String(fd.get("vehicle"))
					} }));
				},
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
					name: "vehicle",
					className: "h-11 border border-white/20 bg-obsidian px-2",
					children: booking.units.map((u) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: u.id,
						children: u.registration
					}, u.id))
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: ghostBtn,
					type: "submit",
					children: "Reassign"
				})]
			})
		]
	});
}
function ReadingForm({ label, onSubmit }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		className: "mt-3 flex flex-wrap gap-2",
		onSubmit: (e) => {
			e.preventDefault();
			const fd = new FormData(e.currentTarget);
			const file = fd.get("photo");
			const send = (photo) => onSubmit(Number(fd.get("odo")), Number(fd.get("fuel")), String(fd.get("note") || ""), photo);
			if (file instanceof File && file.size > 0) {
				const reader = new FileReader();
				reader.onload = () => send(typeof reader.result === "string" ? reader.result : "");
				reader.readAsDataURL(file);
				return;
			}
			send("");
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				name: "odo",
				type: "number",
				placeholder: `${label} km`,
				className: "h-11 border border-white/20 bg-transparent px-3",
				required: true
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				name: "fuel",
				type: "number",
				placeholder: "Fuel %",
				className: "h-11 border border-white/20 bg-transparent px-3",
				required: true
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				name: "note",
				placeholder: "Note",
				className: "h-11 border border-white/20 bg-transparent px-3"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				name: "photo",
				type: "file",
				accept: "image/jpeg,image/png,image/webp",
				className: "max-w-full text-xs text-silver"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: primaryBtn,
				type: "submit",
				children: label
			})
		]
	});
}
function Pricing() {
	const [data, setData] = (0, import_react.useState)(null);
	const [msg, setMsg] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		opsCatalog().then(setData);
	}, []);
	if (!data) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "…" });
	const p = data.policy;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-serif text-4xl",
				children: "Pricing"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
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
						reservation_hold_minutes: n("hold"),
						payment_hold_hours: n("pay"),
						max_days: n("max"),
						support_phone: String(fd.get("phone")),
						support_email: String(fd.get("email"))
					} }).then(() => setMsg("Policies saved"));
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Num, {
						name: "gst",
						label: "GST %",
						def: p.gst_pct
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Num, {
						name: "free",
						label: "Free cancel hours",
						def: p.free_cancel_hours
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Num, {
						name: "fee",
						label: "Cancel fee %",
						def: p.cancel_fee_pct
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Num, {
						name: "after",
						label: "After start %",
						def: p.cancel_fee_pct_after_start
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Num, {
						name: "late",
						label: "Late paise / hour",
						def: p.late_per_hour_paise
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Num, {
						name: "fuel",
						label: "Fuel short / 10%",
						def: p.fuel_short_per_10pct_paise
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Num, {
						name: "hold",
						label: "Reserve minutes",
						def: p.reservation_hold_minutes
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Num, {
						name: "pay",
						label: "Payment hours",
						def: p.payment_hold_hours
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Num, {
						name: "max",
						label: "Max days",
						def: p.max_days
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-xs text-silver",
						children: ["Phone", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							name: "phone",
							defaultValue: p.support_phone,
							className: "mt-1 h-11 w-full border border-white/20 bg-transparent px-2 text-sm text-platinum"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-xs text-silver",
						children: ["Email", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							name: "email",
							defaultValue: p.support_email,
							className: "mt-1 h-11 w-full border border-white/20 bg-transparent px-2 text-sm text-platinum"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: primaryBtn,
						type: "submit",
						children: "Save policies"
					})
				]
			}),
			msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-silver",
				children: msg
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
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
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-serif text-2xl md:col-span-4",
						children: "Coupons"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "text-sm md:col-span-4",
						children: data.coupons.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							String(c.code),
							" · ",
							String(c.kind),
							" ",
							String(c.amount),
							" · used ",
							String(c.used_count)
						] }, String(c.code)))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						name: "code",
						placeholder: "CODE",
						className: "h-11 border border-white/20 bg-transparent px-3",
						required: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						name: "label",
						placeholder: "Label",
						className: "h-11 border border-white/20 bg-transparent px-3",
						required: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						name: "kind",
						className: "h-11 border border-white/20 bg-obsidian px-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "percent",
							children: "percent"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "flat",
							children: "flat paise"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						name: "amount",
						type: "number",
						placeholder: "Amount",
						className: "h-11 border border-white/20 bg-transparent px-3",
						required: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						name: "min",
						type: "number",
						placeholder: "Min days",
						defaultValue: 1,
						className: "h-11 border border-white/20 bg-transparent px-3"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						name: "max",
						type: "number",
						placeholder: "Max uses",
						className: "h-11 border border-white/20 bg-transparent px-3"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: primaryBtn,
						type: "submit",
						children: "Save coupon"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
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
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-serif text-2xl md:col-span-4",
						children: "Seasons"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "text-sm md:col-span-4",
						children: data.seasons.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							String(s.name),
							" · ",
							String(s.surcharge_pct),
							"%"
						] }, String(s.id)))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						name: "name",
						placeholder: "Name",
						className: "h-11 border border-white/20 bg-transparent px-3",
						required: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						name: "starts",
						type: "date",
						className: "h-11 border border-white/20 bg-transparent px-3",
						required: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						name: "ends",
						type: "date",
						className: "h-11 border border-white/20 bg-transparent px-3",
						required: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						name: "pct",
						type: "number",
						placeholder: "%",
						className: "h-11 border border-white/20 bg-transparent px-3",
						required: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: primaryBtn,
						type: "submit",
						children: "Save season"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "flex gap-2",
				onSubmit: (e) => {
					e.preventDefault();
					const fd = new FormData(e.currentTarget);
					setInvite({ data: { code: String(fd.get("code")) } }).then(() => setMsg("Invite updated"));
				},
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					name: "code",
					defaultValue: data.invite,
					className: "h-11 border border-white/20 bg-transparent px-3"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: ghostBtn,
					type: "submit",
					children: "Rotate invite"
				})]
			})
		]
	});
}
function Places() {
	const [data, setData] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		opsCatalog().then(setData);
	}, []);
	if (!data) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "…" });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "font-serif text-4xl",
			children: "Places"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "mt-4 text-sm",
			children: data.locations.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
				String(l.city),
				" · ",
				String(l.name),
				" · ",
				String(l.operating_open),
				"–",
				String(l.operating_close)
			] }, String(l.id)))
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			className: "mt-6 grid gap-2 md:grid-cols-3",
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
					deliveryFeePaise: Number(fd.get("fee")),
					open: String(fd.get("open")),
					close: String(fd.get("close")),
					active: true
				} }).then(() => opsCatalog()).then(setData);
			},
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					name: "city",
					placeholder: "City",
					className: "h-11 border border-white/20 bg-transparent px-3",
					required: true
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					name: "name",
					placeholder: "Desk name",
					className: "h-11 border border-white/20 bg-transparent px-3",
					required: true
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					name: "address",
					placeholder: "Address",
					className: "h-11 border border-white/20 bg-transparent px-3",
					required: true
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					name: "lat",
					placeholder: "Lat",
					className: "h-11 border border-white/20 bg-transparent px-3",
					required: true
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					name: "lng",
					placeholder: "Lng",
					className: "h-11 border border-white/20 bg-transparent px-3",
					required: true
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					name: "fee",
					type: "number",
					placeholder: "Delivery paise one way",
					className: "h-11 border border-white/20 bg-transparent px-3",
					required: true
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					name: "open",
					defaultValue: "06:00",
					className: "h-11 border border-white/20 bg-transparent px-3"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					name: "close",
					defaultValue: "22:00",
					className: "h-11 border border-white/20 bg-transparent px-3"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: primaryBtn,
					type: "submit",
					children: "Save desk"
				})
			]
		})
	] });
}
function People() {
	const [data, setData] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		opsCustomers().then(setData);
	}, []);
	if (!data) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "…" });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "font-serif text-4xl",
			children: "People"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "mt-6 font-serif text-2xl",
			children: "Documents waiting"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "text-sm",
			children: data.queue.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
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
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "mt-6 font-serif text-2xl",
			children: "Customers"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "text-sm",
			children: data.people.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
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
	const [rows, setRows] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => {
		opsSupport().then(setRows);
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
		className: "font-serif text-4xl",
		children: "Support"
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mt-4 space-y-4",
		children: rows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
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
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-silver",
					children: [
						r.category,
						" · ",
						r.status
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1",
					children: r.message
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
					name: "reply",
					defaultValue: r.reply ?? "",
					className: "mt-2 min-h-16 w-full border border-white/20 bg-transparent px-2 py-1"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-2 flex gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						name: "status",
						defaultValue: r.status,
						className: "h-11 border border-white/20 bg-obsidian px-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "open",
								children: "open"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "in_progress",
								children: "in progress"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "resolved",
								children: "resolved"
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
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
