import { o as __toESM } from "../_runtime.mjs";
import { h as require_react, m as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { i as lineLabel, o as when, t as inr } from "./format-CQO4T6qy.mjs";
import { mt as useI18n } from "./router-DX9iuUQ6.mjs";
import { o as defaultChecklist, t as CHECKLIST_ITEMS } from "./sheet-BFL3o23A.mjs";
import { l as primaryBtn } from "./shell-CaPY8koQ.mjs";
// node_modules/.nitro/vite/services/ssr/assets/handover-sheet-B8EddXRQ.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function zoneForPoint(x, y) {
	if (x < 24) return "Front";
	if (x > 76) return "Rear";
	if (y < 28) return "Left side";
	if (y > 72) return "Right side";
	return "Roof / Cabin";
}
function CarDiagram({ deliveryMarks = [], returnMarks = [], onAddPoint }) {
	return /* @__PURE__ */ import_jsx_runtime.jsx("div", {
		className: "relative w-full max-w-md border border-line bg-paper p-2",
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("svg", {
			viewBox: "0 0 200 100",
			style: { fontFamily: "var(--font-sans)" },
			className: `h-auto w-full select-none ${onAddPoint ? "cursor-crosshair" : ""}`,
			onClick: (e) => {
				if (!onAddPoint) return;
				const rect = e.currentTarget.getBoundingClientRect();
				const x = Math.max(0, Math.min(100, Math.round((e.clientX - rect.left) / rect.width * 100)));
				const y = Math.max(0, Math.min(100, Math.round((e.clientY - rect.top) / rect.height * 100)));
				onAddPoint(x, y, zoneForPoint(x, y));
			},
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("rect", {
					x: "20",
					y: "18",
					width: "160",
					height: "64",
					rx: "18",
					fill: "none",
					stroke: "currentColor",
					strokeWidth: "1.5"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("rect", {
					x: "52",
					y: "24",
					width: "92",
					height: "52",
					rx: "8",
					fill: "none",
					stroke: "currentColor",
					strokeWidth: "1",
					opacity: "0.6"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("line", {
					x1: "72",
					y1: "24",
					x2: "72",
					y2: "76",
					stroke: "currentColor",
					strokeWidth: "1",
					opacity: "0.5"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("line", {
					x1: "126",
					y1: "24",
					x2: "126",
					y2: "76",
					stroke: "currentColor",
					strokeWidth: "1",
					opacity: "0.5"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("rect", {
					x: "34",
					y: "13",
					width: "24",
					height: "5",
					rx: "2",
					fill: "currentColor",
					opacity: "0.35"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("rect", {
					x: "142",
					y: "13",
					width: "24",
					height: "5",
					rx: "2",
					fill: "currentColor",
					opacity: "0.35"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("rect", {
					x: "34",
					y: "82",
					width: "24",
					height: "5",
					rx: "2",
					fill: "currentColor",
					opacity: "0.35"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("rect", {
					x: "142",
					y: "82",
					width: "24",
					height: "5",
					rx: "2",
					fill: "currentColor",
					opacity: "0.35"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("text", {
					x: "8",
					y: "53",
					fontSize: "6",
					fontWeight: "500",
					fill: "currentColor",
					opacity: "0.55",
					children: "FRONT"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("text", {
					x: "182",
					y: "53",
					fontSize: "6",
					fontWeight: "500",
					fill: "currentColor",
					opacity: "0.55",
					children: "REAR"
				}),
				deliveryMarks.map((m, i) => /* @__PURE__ */ import_jsx_runtime.jsxs("g", {
					transform: `translate(${m.x * 2}, ${m.y})`,
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
						r: "4.2",
						fill: "#9a7b4f"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("text", {
						textAnchor: "middle",
						dy: "1.8",
						fontSize: "4.5",
						fill: "#fff",
						children: i + 1
					})]
				}, `d-${m.id}`)),
				returnMarks.map((m, i) => /* @__PURE__ */ import_jsx_runtime.jsxs("g", {
					transform: `translate(${m.x * 2}, ${m.y})`,
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
						r: "4.2",
						fill: "#b42318"
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("text", {
						textAnchor: "middle",
						dy: "1.8",
						fontSize: "4.5",
						fill: "#fff",
						children: ["R", i + 1]
					})]
				}, `r-${m.id}`))
			]
		})
	});
}
function HandoverSheetDocument({ booking }) {
	const { t } = useI18n();
	const del = booking.deliverySheet;
	const ret = booking.returnSheet;
	const checklistDel = del?.checklist ?? null;
	const checklistRet = ret?.checklist ?? null;
	const charges = ret?.charges;
	const chargeRows = charges ? [
		[t("Extra kilometres"), charges.extraKmPaise],
		[t("FASTag"), charges.fastagPaise],
		[t("Fuel"), charges.fuelPaise],
		[t("New damage"), charges.damagePaise],
		[t("Downtime"), charges.downtimePaise],
		[t("Late return"), charges.latePaise],
		[t("Overspeeding"), charges.overspeedPaise],
		[t("Cleaning"), charges.cleaningPaise],
		[t("Traffic challans"), charges.challanPaise],
		[t("Other charges"), charges.otherPaise]
	].filter(([, v]) => v > 0) : [];
	return /* @__PURE__ */ import_jsx_runtime.jsxs("section", {
		className: "mt-8 border border-line bg-paper p-5 text-sm md:p-6",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex flex-wrap items-center justify-between gap-3 border-b border-obsidian pb-4",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex items-center gap-3",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("img", {
						src: "/images/jpr-logo.jpg",
						alt: "JPR Cars",
						className: "h-10 w-auto bg-black p-0.5"
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
						className: "text-xs font-bold uppercase tracking-[0.14em] text-mist",
						children: [
							booking.policy.legal_name,
							" · ",
							booking.policy.operator
						]
					}), /* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "text-xl font-extrabold tracking-tight",
						children: t("Handover and return sheet")
					})] })]
				}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "text-xs font-bold tracking-wider tabular-nums text-ink",
					children: booking.publicCode
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("dl", {
				className: "mt-4 grid gap-3 sm:grid-cols-2 md:grid-cols-3",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("dt", {
						className: "text-xs text-mist",
						children: t("Customer name")
					}), /* @__PURE__ */ import_jsx_runtime.jsx("dd", { children: booking.customerName })] }),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("dt", {
						className: "text-xs text-mist",
						children: t("Phone")
					}), /* @__PURE__ */ import_jsx_runtime.jsx("dd", {
						className: "tabular-nums",
						children: booking.customerPhone || "—"
					})] }),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("dt", {
						className: "text-xs text-mist",
						children: t("Car model and registration")
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("dd", { children: [
						booking.modelName,
						" · ",
						booking.registration ?? t("Unassigned")
					] })] }),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("dt", {
						className: "text-xs text-mist",
						children: t("Start")
					}), /* @__PURE__ */ import_jsx_runtime.jsx("dd", { children: when(booking.pickupAt) })] }),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("dt", {
						className: "text-xs text-mist",
						children: t("End")
					}), /* @__PURE__ */ import_jsx_runtime.jsx("dd", { children: when(booking.returnAt) })] }),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("dt", {
						className: "text-xs text-mist",
						children: t("Address")
					}), /* @__PURE__ */ import_jsx_runtime.jsx("dd", { children: booking.deliveryAddress })] })
				]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "mt-5 overflow-x-auto",
				children: /* @__PURE__ */ import_jsx_runtime.jsxs("table", {
					className: "w-full border-collapse text-left text-xs md:text-sm",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("thead", { children: /* @__PURE__ */ import_jsx_runtime.jsxs("tr", {
						className: "border-y border-line text-mist",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx("th", {
								className: "py-2 pr-3 font-normal",
								children: t("Reading")
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("th", {
								className: "py-2 pr-3 font-normal",
								children: t("Delivery")
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("th", {
								className: "py-2 font-normal",
								children: t("Return")
							})
						]
					}) }), /* @__PURE__ */ import_jsx_runtime.jsxs("tbody", {
						className: "divide-y divide-line tabular-nums",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("tr", { children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("td", {
									className: "py-2 pr-3 text-mist",
									children: t("Odometer at hub")
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("td", {
									className: "py-2 pr-3",
									children: del?.hubOdometer != null ? `${del.hubOdometer} km` : "—"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("td", {
									className: "py-2",
									children: ret?.hubOdometer != null ? `${ret.hubOdometer} km` : "—"
								})
							] }),
							/* @__PURE__ */ import_jsx_runtime.jsxs("tr", { children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("td", {
									className: "py-2 pr-3 text-mist",
									children: t("Odometer with customer")
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("td", {
									className: "py-2 pr-3",
									children: del?.customerOdometer != null ? `${del.customerOdometer} km` : "—"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("td", {
									className: "py-2",
									children: ret?.customerOdometer != null ? `${ret.customerOdometer} km` : "—"
								})
							] }),
							/* @__PURE__ */ import_jsx_runtime.jsxs("tr", { children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("td", {
									className: "py-2 pr-3 text-mist",
									children: t("Fuel level")
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("td", {
									className: "py-2 pr-3",
									children: del?.fuelLevel != null ? `${del.fuelLevel}%` : "—"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("td", {
									className: "py-2",
									children: ret?.fuelLevel != null ? `${ret.fuelLevel}%` : "—"
								})
							] }),
							/* @__PURE__ */ import_jsx_runtime.jsxs("tr", { children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("td", {
									className: "py-2 pr-3 text-mist",
									children: t("FASTag balance")
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("td", {
									className: "py-2 pr-3",
									children: del ? inr(del.fastagBalancePaise) : "—"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("td", {
									className: "py-2",
									children: ret ? inr(ret.fastagBalancePaise) : "—"
								})
							] })
						]
					})]
				})
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "mt-6",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("h3", {
					className: "text-base font-bold tracking-tight",
					children: t("Inspection checklist")
				}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "mt-2 overflow-x-auto",
					children: /* @__PURE__ */ import_jsx_runtime.jsxs("table", {
						className: "w-full border-collapse text-left text-xs",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("thead", { children: /* @__PURE__ */ import_jsx_runtime.jsxs("tr", {
							className: "border-y border-line text-mist",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("th", {
									className: "py-2 pr-3 font-normal",
									children: t("Item")
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("th", {
									className: "py-2 pr-3 font-normal",
									children: t("Delivery")
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("th", {
									className: "py-2 font-normal",
									children: t("Return")
								})
							]
						}) }), /* @__PURE__ */ import_jsx_runtime.jsx("tbody", {
							className: "divide-y divide-line",
							children: CHECKLIST_ITEMS.map((item) => {
								const d = checklistDel?.[item.key];
								const r = checklistRet?.[item.key];
								return /* @__PURE__ */ import_jsx_runtime.jsxs("tr", { children: [
									/* @__PURE__ */ import_jsx_runtime.jsx("td", {
										className: "py-1.5 pr-3",
										children: t(item.label)
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("td", {
										className: "py-1.5 pr-3",
										children: d ? `${d.ok ? t("OK") : t("Check")}${d.note ? ` — ${d.note}` : ""}` : "—"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("td", {
										className: "py-1.5",
										children: r ? `${r.ok ? t("OK") : t("Issue")}${r.note ? ` — ${r.note}` : ""}` : "—"
									})
								] }, item.key);
							})
						})]
					})
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "mt-6 grid gap-4 md:grid-cols-2",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("h3", {
						className: "text-base font-bold tracking-tight",
						children: t("Marks on the car")
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "mt-2",
						children: /* @__PURE__ */ import_jsx_runtime.jsx(CarDiagram, {
							deliveryMarks: del?.carMarks ?? [],
							returnMarks: ret?.carMarks ?? []
						})
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("ul", {
						className: "mt-2 space-y-1 text-xs text-mist",
						children: [
							(del?.carMarks ?? []).map((m, i) => /* @__PURE__ */ import_jsx_runtime.jsxs("li", { children: [
								t("Delivery"),
								" #",
								i + 1,
								" (",
								m.zone,
								"): ",
								m.note || t("Marked")
							] }, `dm-${m.id}`)),
							(ret?.carMarks ?? []).map((m, i) => /* @__PURE__ */ import_jsx_runtime.jsxs("li", {
								className: "text-danger",
								children: [
									t("Return"),
									" R",
									i + 1,
									" (",
									m.zone,
									"): ",
									m.note || t("New mark")
								]
							}, `rm-${m.id}`)),
							!(del?.carMarks.length || ret?.carMarks.length) ? /* @__PURE__ */ import_jsx_runtime.jsx("li", { children: t("No body marks recorded.") }) : null
						]
					})
				] }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "space-y-4",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h3", {
						className: "text-base font-bold tracking-tight",
						children: t("Pre-invoice lines")
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "mt-2 space-y-1 text-xs",
						children: [
							booking.quote.lines.map((l) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex justify-between gap-2",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: t(lineLabel(l.code)) }), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "tabular-nums",
									children: inr(l.paise)
								})]
							}, l.code)),
							booking.quote.discountPaise > 0 ? /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex justify-between gap-2",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: t("Discount") }), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
									className: "tabular-nums",
									children: ["−", inr(booking.quote.discountPaise)]
								})]
							}) : null,
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex justify-between gap-2",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [
									t("Tax"),
									" (",
									booking.quote.gstPct,
									"%)"
								] }), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "tabular-nums",
									children: inr(booking.quote.gstPaise)
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex justify-between gap-2",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: t("Deposit") }), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "tabular-nums",
									children: inr(booking.quote.depositPaise)
								})]
							})
						]
					})] }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("h3", {
							className: "text-base font-bold tracking-tight",
							children: t("Additional charges")
						}),
						chargeRows.length ? /* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "mt-2 space-y-1 text-xs",
							children: chargeRows.map(([label, amount]) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex justify-between gap-2",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: label }), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "tabular-nums",
									children: inr(amount)
								})]
							}, label))
						}) : /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "mt-1 text-xs text-mist",
							children: t("No additional charges recorded yet.")
						}),
						del?.remarks || ret?.remarks ? /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
							className: "mt-2 text-xs text-mist",
							children: [
								t("Remarks"),
								": ",
								[del?.remarks, ret?.remarks].filter(Boolean).join(" | ")
							]
						}) : null
					] })]
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "mt-6 grid gap-4 border-t border-line pt-4 md:grid-cols-2",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "space-y-1 text-xs",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("h3", {
							className: "text-base font-bold tracking-tight",
							children: t("Office block")
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex justify-between",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: t("Deposit") }), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "tabular-nums",
								children: inr(booking.quote.depositPaise)
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex justify-between",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: t("Total payment") }), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "tabular-nums",
								children: inr(booking.totalPaidPaise)
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex justify-between",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: t("Refund") }), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "tabular-nums",
								children: inr(booking.refundTotalPaise)
							})]
						}),
						booking.balanceDuePaise > 0 ? /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex justify-between text-danger",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: t("Balance due") }), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "tabular-nums",
								children: inr(booking.balanceDuePaise)
							})]
						}) : null,
						/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
							className: "pt-1 text-mist",
							children: [
								t("Desk signature"),
								": ",
								ret?.officeSignedBy || del?.officeSignedBy || "—"
							]
						})
					]
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "space-y-2 text-xs",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("h3", {
							className: "text-base font-bold tracking-tight",
							children: t("Customer signature")
						}),
						del?.customerSignatureData ? /* @__PURE__ */ import_jsx_runtime.jsx("img", {
							src: del.customerSignatureData,
							alt: del.customerSignedBy,
							className: "h-16 border border-line bg-paper object-contain px-2"
						}) : null,
						/* @__PURE__ */ import_jsx_runtime.jsx("p", { children: del?.customerSignedBy ? `${del.customerSignedBy}${del.customerSignedAt ? ` · ${when(del.customerSignedAt)}` : ""}` : t("Pending customer signature at handover.") })
					]
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "mt-5 space-y-1 border-t border-line pt-3 text-xs text-mist",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: [
					t("Fuel notice"),
					": ",
					t("Fuel must be returned at the handover level. Otherwise refill cost plus"),
					" ",
					inr(booking.policy.fuel_service_fee_paise),
					" ",
					t("applies.")
				] }), /* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: [
					t("Challan notice"),
					": ",
					t("All traffic challans during the hire period belong to the customer, including challans notified after return.")
				] })]
			})
		]
	});
}
function SignaturePad({ defaultName, busy, onSign }) {
	const { t } = useI18n();
	const canvasRef = import_react.useRef(null);
	const drawing = import_react.useRef(false);
	const [hasStroke, setHasStroke] = import_react.useState(false);
	const [name, setName] = import_react.useState(defaultName);
	const [error, setError] = import_react.useState("");
	const pointOf = (e) => {
		const canvas = canvasRef.current;
		const rect = canvas.getBoundingClientRect();
		return {
			x: (e.clientX - rect.left) / rect.width * canvas.width,
			y: (e.clientY - rect.top) / rect.height * canvas.height
		};
	};
	const clear = () => {
		const canvas = canvasRef.current;
		if (!canvas) return;
		canvas.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height);
		setHasStroke(false);
	};
	return /* @__PURE__ */ import_jsx_runtime.jsxs("form", {
		className: "no-print mt-6 space-y-3 border border-line bg-platinum p-4 text-sm",
		onSubmit: (e) => {
			e.preventDefault();
			if (!hasStroke) {
				setError(t("Please draw your signature in the box before confirming."));
				return;
			}
			setError("");
			const dataUrl = canvasRef.current?.toDataURL("image/png") ?? "";
			onSign(name.trim() || defaultName || "Customer", dataUrl);
		},
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsx("h3", {
				className: "text-lg font-extrabold tracking-tight",
				children: t("Sign to take the car")
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("p", {
				className: "text-xs text-mist",
				children: t("Confirm odometer, fuel level, FASTag balance, checklist, and car marks on the handover sheet above.")
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
				className: "block text-sm",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
					className: "mb-1 block text-mist",
					children: t("Full name")
				}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
					className: "h-11 w-full border border-line bg-paper px-3",
					value: name,
					onChange: (e) => setName(e.target.value),
					required: true
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "mb-1 flex items-center justify-between text-xs text-mist",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: t("Draw signature") }), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
					type: "button",
					className: "underline",
					onClick: clear,
					children: t("Clear")
				})]
			}), /* @__PURE__ */ import_jsx_runtime.jsx("canvas", {
				ref: canvasRef,
				width: 560,
				height: 150,
				className: "h-32 w-full touch-none border border-line bg-paper",
				onPointerDown: (e) => {
					const canvas = canvasRef.current;
					const ctx = canvas?.getContext("2d");
					if (!canvas || !ctx) return;
					drawing.current = true;
					canvas.setPointerCapture(e.pointerId);
					const pt = pointOf(e);
					ctx.beginPath();
					ctx.moveTo(pt.x, pt.y);
					ctx.lineWidth = 2.2;
					ctx.lineCap = "round";
					ctx.strokeStyle = "#111214";
				},
				onPointerMove: (e) => {
					if (!drawing.current) return;
					const ctx = canvasRef.current?.getContext("2d");
					if (!ctx) return;
					const pt = pointOf(e);
					ctx.lineTo(pt.x, pt.y);
					ctx.stroke();
					setHasStroke(true);
				},
				onPointerUp: () => {
					drawing.current = false;
				},
				onPointerCancel: () => {
					drawing.current = false;
				}
			})] }),
			error ? /* @__PURE__ */ import_jsx_runtime.jsx("p", {
				className: "text-xs text-danger",
				children: error
			}) : null,
			/* @__PURE__ */ import_jsx_runtime.jsx("button", {
				className: primaryBtn,
				type: "submit",
				disabled: busy,
				children: busy ? "…" : t("I have the car")
			})
		]
	});
}
function DeskSheetForm({ phase, initial, defaultAddress, onSubmit }) {
	const [hubOdometer, setHubOdometer] = import_react.useState(initial?.hubOdometer != null ? String(initial.hubOdometer) : "");
	const [customerOdometer, setCustomerOdometer] = import_react.useState(initial?.customerOdometer != null ? String(initial.customerOdometer) : "");
	const [fuel, setFuel] = import_react.useState(initial?.fuelLevel != null ? String(initial.fuelLevel) : "100");
	const [fastag, setFastag] = import_react.useState(initial ? String(initial.fastagBalancePaise) : "0");
	const [address, setAddress] = import_react.useState(defaultAddress ?? "");
	const [checklist, setChecklist] = import_react.useState(() => initial?.checklist ?? defaultChecklist(true));
	const [marks, setMarks] = import_react.useState(() => initial?.carMarks ?? []);
	const [markNote, setMarkNote] = import_react.useState("");
	const [remarks, setRemarks] = import_react.useState(initial?.remarks ?? "");
	const [officeSignedBy, setOfficeSignedBy] = import_react.useState(initial?.officeSignedBy ?? "");
	const toggleItem = (key, ok) => {
		setChecklist((prev) => ({
			...prev,
			[key]: {
				...prev[key],
				ok
			}
		}));
	};
	const setItemNote = (key, note) => {
		setChecklist((prev) => ({
			...prev,
			[key]: {
				...prev[key],
				note
			}
		}));
	};
	return /* @__PURE__ */ import_jsx_runtime.jsxs("form", {
		className: "mt-4 space-y-4 border border-white/15 p-4 text-sm",
		onSubmit: (e) => {
			e.preventDefault();
			const file = new FormData(e.currentTarget).get("photo");
			const send = (photo) => onSubmit({
				hubOdometer: Number(hubOdometer),
				customerOdometer: Number(customerOdometer),
				fuel: Number(fuel),
				fastagBalancePaise: Number(fastag || 0),
				deliveryAddress: address,
				checklist,
				carMarks: marks,
				remarks,
				officeSignedBy,
				photo
			});
			if (file instanceof File && file.size > 0) {
				const reader = new FileReader();
				reader.onload = () => send(typeof reader.result === "string" ? reader.result : "");
				reader.readAsDataURL(file);
				return;
			}
			send("");
		},
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsx("h3", {
				className: "text-lg font-extrabold tracking-tight",
				children: phase === "delivery" ? "Delivery handover sheet" : "Return inspection sheet"
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "grid gap-2 md:grid-cols-4",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
						className: "text-xs text-silver",
						children: ["Hub odometer (km)", /* @__PURE__ */ import_jsx_runtime.jsx("input", {
							type: "number",
							className: "mt-1 h-11 w-full border border-white/20 bg-transparent px-2 text-sm text-platinum",
							value: hubOdometer,
							onChange: (e) => setHubOdometer(e.target.value),
							required: true
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
						className: "text-xs text-silver",
						children: ["Customer odometer (km)", /* @__PURE__ */ import_jsx_runtime.jsx("input", {
							type: "number",
							className: "mt-1 h-11 w-full border border-white/20 bg-transparent px-2 text-sm text-platinum",
							value: customerOdometer,
							onChange: (e) => setCustomerOdometer(e.target.value),
							required: true
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
						className: "text-xs text-silver",
						children: ["Fuel %", /* @__PURE__ */ import_jsx_runtime.jsx("input", {
							type: "number",
							min: 0,
							max: 100,
							className: "mt-1 h-11 w-full border border-white/20 bg-transparent px-2 text-sm text-platinum",
							value: fuel,
							onChange: (e) => setFuel(e.target.value),
							required: true
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
						className: "text-xs text-silver",
						children: ["FASTag balance (paise)", /* @__PURE__ */ import_jsx_runtime.jsx("input", {
							type: "number",
							min: 0,
							className: "mt-1 h-11 w-full border border-white/20 bg-transparent px-2 text-sm text-platinum",
							value: fastag,
							onChange: (e) => setFastag(e.target.value)
						})]
					})
				]
			}),
			phase === "delivery" ? /* @__PURE__ */ import_jsx_runtime.jsxs("label", {
				className: "block text-xs text-silver",
				children: ["Handover / delivery address", /* @__PURE__ */ import_jsx_runtime.jsx("input", {
					className: "mt-1 h-11 w-full border border-white/20 bg-transparent px-2 text-sm text-platinum",
					value: address,
					onChange: (e) => setAddress(e.target.value)
				})]
			}) : null,
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
				className: "mb-2 text-xs text-silver",
				children: "15-point checklist"
			}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "grid gap-2 md:grid-cols-2",
				children: CHECKLIST_ITEMS.map((item) => {
					const val = checklist[item.key];
					return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-center gap-2 border border-white/10 px-2 py-1.5 text-xs",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx("input", {
								type: "checkbox",
								checked: val.ok,
								onChange: (e) => toggleItem(item.key, e.target.checked)
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "min-w-36",
								children: item.label
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("input", {
								placeholder: "Note / serial",
								value: val.note,
								onChange: (e) => setItemNote(item.key, e.target.value),
								className: "h-8 flex-1 border border-white/15 bg-transparent px-2 text-xs text-platinum"
							})
						]
					}, item.key);
				})
			})] }),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "grid gap-3 md:grid-cols-2",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "mb-1 text-xs text-silver",
						children: "Tap vehicle silhouette to mark scratches or dents"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("input", {
						placeholder: "Note for next mark (e.g. Rear bumper scuff)",
						value: markNote,
						onChange: (e) => setMarkNote(e.target.value),
						className: "mb-2 h-9 w-full border border-white/20 bg-transparent px-2 text-xs text-platinum"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "text-ink",
						children: /* @__PURE__ */ import_jsx_runtime.jsx(CarDiagram, {
							deliveryMarks: phase === "delivery" ? marks : [],
							returnMarks: phase === "return" ? marks : [],
							onAddPoint: (x, y, zone) => {
								setMarks((prev) => [...prev, {
									id: crypto.randomUUID(),
									x,
									y,
									zone,
									note: markNote.trim() || `${zone} mark`
								}]);
								setMarkNote("");
							}
						})
					})
				] }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "space-y-1 text-xs",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
						className: "text-silver",
						children: [
							"Recorded marks (",
							marks.length,
							")"
						]
					}), marks.map((m, i) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-center justify-between gap-2 border border-white/10 px-2 py-1",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [
							"#",
							i + 1,
							" ",
							m.zone,
							": ",
							m.note
						] }), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "button",
							className: "underline",
							onClick: () => setMarks((prev) => prev.filter((x) => x.id !== m.id)),
							children: "Remove"
						})]
					}, m.id))]
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "grid gap-2 md:grid-cols-2",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
					className: "text-xs text-silver",
					children: ["Remarks", /* @__PURE__ */ import_jsx_runtime.jsx("input", {
						className: "mt-1 h-11 w-full border border-white/20 bg-transparent px-2 text-sm text-platinum",
						value: remarks,
						onChange: (e) => setRemarks(e.target.value)
					})]
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("label", {
					className: "text-xs text-silver",
					children: ["Desk signature (name)", /* @__PURE__ */ import_jsx_runtime.jsx("input", {
						className: "mt-1 h-11 w-full border border-white/20 bg-transparent px-2 text-sm text-platinum",
						value: officeSignedBy,
						onChange: (e) => setOfficeSignedBy(e.target.value),
						placeholder: "Operator name"
					})]
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex flex-wrap items-center gap-3",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("input", {
					name: "photo",
					type: "file",
					accept: "image/jpeg,image/png,image/webp",
					className: "max-w-full text-xs text-silver"
				}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
					className: primaryBtn,
					type: "submit",
					children: phase === "delivery" ? "Save delivery sheet" : "Save return sheet"
				})]
			})
		]
	});
}
export { HandoverSheetDocument as n, SignaturePad as r, DeskSheetForm as t };
