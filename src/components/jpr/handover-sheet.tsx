import { useRef, useState } from "react";
import type { Policy, Quote } from "@/lib/jpr/engine";
import { inr, lineLabel, when } from "@/lib/jpr/format";
import { useI18n } from "@/lib/jpr/i18n";
import {
  CHECKLIST_ITEMS,
  defaultChecklist,
  type CarMark,
  type ChecklistKey,
  type ChecklistMap,
  type HandoverSheet,
} from "@/lib/jpr/sheet";
import { ghostBtn, primaryBtn } from "@/components/jpr/shell";

export type HandoverBookingView = {
  id: string;
  publicCode: string;
  status: string;
  modelName: string;
  registration: string | null;
  locationName: string;
  city: string;
  isHub: boolean;
  distanceKm: number;
  transitHours: number;
  deliveryAddress: string;
  pickupAt: string;
  returnAt: string;
  customerName: string;
  customerPhone: string;
  quote: Quote;
  policy: Policy;
  totalPaidPaise: number;
  refundTotalPaise: number;
  balanceDuePaise: number;
  deliverySheet: HandoverSheet | null;
  returnSheet: HandoverSheet | null;
};

function zoneForPoint(x: number, y: number) {
  if (x < 24) return "Front";
  if (x > 76) return "Rear";
  if (y < 28) return "Left side";
  if (y > 72) return "Right side";
  return "Roof / Cabin";
}

function CarDiagram({
  deliveryMarks = [],
  returnMarks = [],
  onAddPoint,
}: {
  deliveryMarks?: CarMark[];
  returnMarks?: CarMark[];
  onAddPoint?: (x: number, y: number, zone: string) => void;
}) {
  return (
    <div className="relative w-full max-w-md border border-line bg-paper p-2">
      <svg
        viewBox="0 0 200 100"
        style={{ fontFamily: "var(--font-sans)" }}
        className={`h-auto w-full select-none ${onAddPoint ? "cursor-crosshair" : ""}`}
        onClick={(e) => {
          if (!onAddPoint) return;
          const rect = e.currentTarget.getBoundingClientRect();
          const x = Math.max(0, Math.min(100, Math.round(((e.clientX - rect.left) / rect.width) * 100)));
          const y = Math.max(0, Math.min(100, Math.round(((e.clientY - rect.top) / rect.height) * 100)));
          onAddPoint(x, y, zoneForPoint(x, y));
        }}
      >
        <rect x="20" y="18" width="160" height="64" rx="18" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <rect x="52" y="24" width="92" height="52" rx="8" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.6" />
        <line x1="72" y1="24" x2="72" y2="76" stroke="currentColor" strokeWidth="1" opacity="0.5" />
        <line x1="126" y1="24" x2="126" y2="76" stroke="currentColor" strokeWidth="1" opacity="0.5" />
        <rect x="34" y="13" width="24" height="5" rx="2" fill="currentColor" opacity="0.35" />
        <rect x="142" y="13" width="24" height="5" rx="2" fill="currentColor" opacity="0.35" />
        <rect x="34" y="82" width="24" height="5" rx="2" fill="currentColor" opacity="0.35" />
        <rect x="142" y="82" width="24" height="5" rx="2" fill="currentColor" opacity="0.35" />
        <text x="8" y="53" fontSize="6" fontWeight="500" fill="currentColor" opacity="0.55">FRONT</text>
        <text x="182" y="53" fontSize="6" fontWeight="500" fill="currentColor" opacity="0.55">REAR</text>
        {deliveryMarks.map((m, i) => (
          <g key={`d-${m.id}`} transform={`translate(${m.x * 2}, ${m.y})`}>
            <circle r="4.2" fill="#9a7b4f" />
            <text textAnchor="middle" dy="1.8" fontSize="4.5" fill="#fff">{i + 1}</text>
          </g>
        ))}
        {returnMarks.map((m, i) => (
          <g key={`r-${m.id}`} transform={`translate(${m.x * 2}, ${m.y})`}>
            <circle r="4.2" fill="#b42318" />
            <text textAnchor="middle" dy="1.8" fontSize="4.5" fill="#fff">R{i + 1}</text>
          </g>
        ))}
      </svg>
    </div>
  );
}

export function HandoverSheetDocument({ booking }: { booking: HandoverBookingView }) {
  const { t } = useI18n();
  const del = booking.deliverySheet;
  const ret = booking.returnSheet;
  const checklistDel = del?.checklist ?? null;
  const checklistRet = ret?.checklist ?? null;
  const charges = ret?.charges;

  const chargeRows = charges
    ? ([
        [t("Extra kilometres"), charges.extraKmPaise],
        [t("FASTag"), charges.fastagPaise],
        [t("Fuel"), charges.fuelPaise],
        [t("New damage"), charges.damagePaise],
        [t("Downtime"), charges.downtimePaise],
        [t("Late return"), charges.latePaise],
        [t("Overspeeding"), charges.overspeedPaise],
        [t("Cleaning"), charges.cleaningPaise],
        [t("Traffic challans"), charges.challanPaise],
        [t("Other charges"), charges.otherPaise],
      ] as const).filter(([, v]) => v > 0)
    : [];

  return (
    <section className="mt-8 border border-line bg-paper p-5 text-sm md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-obsidian pb-4">
        <div className="flex items-center gap-3">
          <img src="/images/jpr-logo.jpg" alt="JPR Cars" className="h-10 w-auto bg-black p-0.5" />
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-mist">{booking.policy.legal_name} · {booking.policy.operator}</p>
            <h2 className="text-xl font-extrabold tracking-tight">{t("Handover and return sheet")}</h2>
          </div>
        </div>
        <p className="text-xs font-bold tracking-wider tabular-nums text-ink">{booking.publicCode}</p>
      </div>

      <dl className="mt-4 grid gap-3 sm:grid-cols-2 md:grid-cols-3">
        <div><dt className="text-xs text-mist">{t("Customer name")}</dt><dd>{booking.customerName}</dd></div>
        <div><dt className="text-xs text-mist">{t("Phone")}</dt><dd className="tabular-nums">{booking.customerPhone || "—"}</dd></div>
        <div><dt className="text-xs text-mist">{t("Car model and registration")}</dt><dd>{booking.modelName} · {booking.registration ?? t("Unassigned")}</dd></div>
        <div><dt className="text-xs text-mist">{t("Start")}</dt><dd>{when(booking.pickupAt)}</dd></div>
        <div><dt className="text-xs text-mist">{t("End")}</dt><dd>{when(booking.returnAt)}</dd></div>
        <div><dt className="text-xs text-mist">{t("Address")}</dt><dd>{booking.deliveryAddress}</dd></div>
      </dl>

      <div className="mt-5 overflow-x-auto">
        <table className="w-full border-collapse text-left text-xs md:text-sm">
          <thead>
            <tr className="border-y border-line text-mist">
              <th className="py-2 pr-3 font-normal">{t("Reading")}</th>
              <th className="py-2 pr-3 font-normal">{t("Delivery")}</th>
              <th className="py-2 font-normal">{t("Return")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line tabular-nums">
            <tr>
              <td className="py-2 pr-3 text-mist">{t("Odometer at hub")}</td>
              <td className="py-2 pr-3">{del?.hubOdometer != null ? `${del.hubOdometer} km` : "—"}</td>
              <td className="py-2">{ret?.hubOdometer != null ? `${ret.hubOdometer} km` : "—"}</td>
            </tr>
            <tr>
              <td className="py-2 pr-3 text-mist">{t("Odometer with customer")}</td>
              <td className="py-2 pr-3">{del?.customerOdometer != null ? `${del.customerOdometer} km` : "—"}</td>
              <td className="py-2">{ret?.customerOdometer != null ? `${ret.customerOdometer} km` : "—"}</td>
            </tr>
            <tr>
              <td className="py-2 pr-3 text-mist">{t("Fuel level")}</td>
              <td className="py-2 pr-3">{del?.fuelLevel != null ? `${del.fuelLevel}%` : "—"}</td>
              <td className="py-2">{ret?.fuelLevel != null ? `${ret.fuelLevel}%` : "—"}</td>
            </tr>
            <tr>
              <td className="py-2 pr-3 text-mist">{t("FASTag balance")}</td>
              <td className="py-2 pr-3">{del ? inr(del.fastagBalancePaise) : "—"}</td>
              <td className="py-2">{ret ? inr(ret.fastagBalancePaise) : "—"}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="mt-6">
        <h3 className="text-base font-bold tracking-tight">{t("Inspection checklist")}</h3>
        <div className="mt-2 overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-y border-line text-mist">
                <th className="py-2 pr-3 font-normal">{t("Item")}</th>
                <th className="py-2 pr-3 font-normal">{t("Delivery")}</th>
                <th className="py-2 font-normal">{t("Return")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {CHECKLIST_ITEMS.map((item) => {
                const d = checklistDel?.[item.key];
                const r = checklistRet?.[item.key];
                return (
                  <tr key={item.key}>
                    <td className="py-1.5 pr-3">{t(item.label)}</td>
                    <td className="py-1.5 pr-3">
                      {d ? `${d.ok ? t("OK") : t("Check")}${d.note ? ` — ${d.note}` : ""}` : "—"}
                    </td>
                    <td className="py-1.5">
                      {r ? `${r.ok ? t("OK") : t("Issue")}${r.note ? ` — ${r.note}` : ""}` : "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div>
          <h3 className="text-base font-bold tracking-tight">{t("Marks on the car")}</h3>
          <div className="mt-2">
            <CarDiagram deliveryMarks={del?.carMarks ?? []} returnMarks={ret?.carMarks ?? []} />
          </div>
          <ul className="mt-2 space-y-1 text-xs text-mist">
            {(del?.carMarks ?? []).map((m, i) => (
              <li key={`dm-${m.id}`}>{t("Delivery")} #{i + 1} ({m.zone}): {m.note || t("Marked")}</li>
            ))}
            {(ret?.carMarks ?? []).map((m, i) => (
              <li key={`rm-${m.id}`} className="text-danger">{t("Return")} R{i + 1} ({m.zone}): {m.note || t("New mark")}</li>
            ))}
            {!(del?.carMarks.length || ret?.carMarks.length) ? <li>{t("No body marks recorded.")}</li> : null}
          </ul>
        </div>

        <div className="space-y-4">
          <div>
            <h3 className="text-base font-bold tracking-tight">{t("Pre-invoice lines")}</h3>
            <div className="mt-2 space-y-1 text-xs">
              {booking.quote.lines.map((l) => (
                <div key={l.code} className="flex justify-between gap-2">
                  <span>{t(lineLabel(l.code))}</span>
                  <span className="tabular-nums">{inr(l.paise)}</span>
                </div>
              ))}
              {booking.quote.discountPaise > 0 ? (
                <div className="flex justify-between gap-2">
                  <span>{t("Discount")}</span>
                  <span className="tabular-nums">−{inr(booking.quote.discountPaise)}</span>
                </div>
              ) : null}
              <div className="flex justify-between gap-2">
                <span>{t("Tax")} ({booking.quote.gstPct}%)</span>
                <span className="tabular-nums">{inr(booking.quote.gstPaise)}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span>{t("Deposit")}</span>
                <span className="tabular-nums">{inr(booking.quote.depositPaise)}</span>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-base font-bold tracking-tight">{t("Additional charges")}</h3>
            {chargeRows.length ? (
              <div className="mt-2 space-y-1 text-xs">
                {chargeRows.map(([label, amount]) => (
                  <div key={label} className="flex justify-between gap-2">
                    <span>{label}</span>
                    <span className="tabular-nums">{inr(amount)}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-1 text-xs text-mist">{t("No additional charges recorded yet.")}</p>
            )}
            {del?.remarks || ret?.remarks ? (
              <p className="mt-2 text-xs text-mist">
                {t("Remarks")}: {[del?.remarks, ret?.remarks].filter(Boolean).join(" | ")}
              </p>
            ) : null}
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-4 border-t border-line pt-4 md:grid-cols-2">
        <div className="space-y-1 text-xs">
          <h3 className="text-base font-bold tracking-tight">{t("Office block")}</h3>
          <div className="flex justify-between"><span>{t("Deposit")}</span><span className="tabular-nums">{inr(booking.quote.depositPaise)}</span></div>
          <div className="flex justify-between"><span>{t("Total payment")}</span><span className="tabular-nums">{inr(booking.totalPaidPaise)}</span></div>
          <div className="flex justify-between"><span>{t("Refund")}</span><span className="tabular-nums">{inr(booking.refundTotalPaise)}</span></div>
          {booking.balanceDuePaise > 0 ? (
            <div className="flex justify-between text-danger"><span>{t("Balance due")}</span><span className="tabular-nums">{inr(booking.balanceDuePaise)}</span></div>
          ) : null}
          <p className="pt-1 text-mist">
            {t("Desk signature")}: {ret?.officeSignedBy || del?.officeSignedBy || "—"}
          </p>
        </div>

        <div className="space-y-2 text-xs">
          <h3 className="text-base font-bold tracking-tight">{t("Customer signature")}</h3>
          {del?.customerSignatureData ? (
            <img src={del.customerSignatureData} alt={del.customerSignedBy} className="h-16 border border-line bg-paper object-contain px-2" />
          ) : null}
          <p>
            {del?.customerSignedBy
              ? `${del.customerSignedBy}${del.customerSignedAt ? ` · ${when(del.customerSignedAt)}` : ""}`
              : t("Pending customer signature at handover.")}
          </p>
        </div>
      </div>

      <div className="mt-5 space-y-1 border-t border-line pt-3 text-xs text-mist">
        <p>{t("Fuel notice")}: {t("Fuel must be returned at the handover level. Otherwise refill cost plus")} {inr(booking.policy.fuel_service_fee_paise)} {t("applies.")}</p>
        <p>{t("Challan notice")}: {t("All traffic challans during the hire period belong to the customer, including challans notified after return.")}</p>
      </div>
    </section>
  );
}

export function SignaturePad({
  defaultName,
  busy,
  onSign,
}: {
  defaultName: string;
  busy?: boolean;
  onSign: (signerName: string, signatureData: string) => void;
}) {
  const { t } = useI18n();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawing = useRef(false);
  const [hasStroke, setHasStroke] = useState(false);
  const [name, setName] = useState(defaultName);
  const [error, setError] = useState("");

  const pointOf = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const clear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx?.clearRect(0, 0, canvas.width, canvas.height);
    setHasStroke(false);
  };

  return (
    <form
      className="no-print mt-6 space-y-3 border border-line bg-platinum p-4 text-sm"
      onSubmit={(e) => {
        e.preventDefault();
        if (!hasStroke) {
          setError(t("Please draw your signature in the box before confirming."));
          return;
        }
        setError("");
        const dataUrl = canvasRef.current?.toDataURL("image/png") ?? "";
        onSign(name.trim() || defaultName || "Customer", dataUrl);
      }}
    >
      <h3 className="text-lg font-extrabold tracking-tight">{t("Sign to take the car")}</h3>
      <p className="text-xs text-mist">{t("Confirm odometer, fuel level, FASTag balance, checklist, and car marks on the handover sheet above.")}</p>
      <label className="block text-sm">
        <span className="mb-1 block text-mist">{t("Full name")}</span>
        <input className="h-11 w-full border border-line bg-paper px-3" value={name} onChange={(e) => setName(e.target.value)} required />
      </label>
      <div>
        <div className="mb-1 flex items-center justify-between text-xs text-mist">
          <span>{t("Draw signature")}</span>
          <button type="button" className="underline" onClick={clear}>{t("Clear")}</button>
        </div>
        <canvas
          ref={canvasRef}
          width={560}
          height={150}
          className="h-32 w-full touch-none border border-line bg-paper"
          onPointerDown={(e) => {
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
          }}
          onPointerMove={(e) => {
            if (!drawing.current) return;
            const ctx = canvasRef.current?.getContext("2d");
            if (!ctx) return;
            const pt = pointOf(e);
            ctx.lineTo(pt.x, pt.y);
            ctx.stroke();
            setHasStroke(true);
          }}
          onPointerUp={() => { drawing.current = false; }}
          onPointerCancel={() => { drawing.current = false; }}
        />
      </div>
      {error ? <p className="text-xs text-danger">{error}</p> : null}
      <button className={primaryBtn} type="submit" disabled={busy}>{busy ? "…" : t("I have the car")}</button>
    </form>
  );
}

export function DeskSheetForm({
  phase,
  initial,
  defaultAddress,
  onSubmit,
}: {
  phase: "delivery" | "return";
  initial: HandoverSheet | null;
  defaultAddress?: string;
  onSubmit: (payload: {
    hubOdometer: number;
    customerOdometer: number;
    fuel: number;
    fastagBalancePaise: number;
    deliveryAddress: string;
    checklist: ChecklistMap;
    carMarks: CarMark[];
    remarks: string;
    officeSignedBy: string;
    photo: string;
  }) => void;
}) {
  const [hubOdometer, setHubOdometer] = useState(initial?.hubOdometer != null ? String(initial.hubOdometer) : "");
  const [customerOdometer, setCustomerOdometer] = useState(initial?.customerOdometer != null ? String(initial.customerOdometer) : "");
  const [fuel, setFuel] = useState(initial?.fuelLevel != null ? String(initial.fuelLevel) : "100");
  const [fastag, setFastag] = useState(initial ? String(initial.fastagBalancePaise) : "0");
  const [address, setAddress] = useState(defaultAddress ?? "");
  const [checklist, setChecklist] = useState<ChecklistMap>(() => initial?.checklist ?? defaultChecklist(true));
  const [marks, setMarks] = useState<CarMark[]>(() => initial?.carMarks ?? []);
  const [markNote, setMarkNote] = useState("");
  const [remarks, setRemarks] = useState(initial?.remarks ?? "");
  const [officeSignedBy, setOfficeSignedBy] = useState(initial?.officeSignedBy ?? "");

  const toggleItem = (key: ChecklistKey, ok: boolean) => {
    setChecklist((prev) => ({ ...prev, [key]: { ...prev[key], ok } }));
  };
  const setItemNote = (key: ChecklistKey, note: string) => {
    setChecklist((prev) => ({ ...prev, [key]: { ...prev[key], note } }));
  };

  return (
    <form
      className="mt-4 space-y-4 border border-white/15 p-4 text-sm"
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        const file = fd.get("photo");
        const send = (photo: string) =>
          onSubmit({
            hubOdometer: Number(hubOdometer),
            customerOdometer: Number(customerOdometer),
            fuel: Number(fuel),
            fastagBalancePaise: Number(fastag || 0),
            deliveryAddress: address,
            checklist,
            carMarks: marks,
            remarks,
            officeSignedBy,
            photo,
          });
        if (file instanceof File && file.size > 0) {
          const reader = new FileReader();
          reader.onload = () => send(typeof reader.result === "string" ? reader.result : "");
          reader.readAsDataURL(file);
          return;
        }
        send("");
      }}
    >
      <h3 className="text-lg font-extrabold tracking-tight">{phase === "delivery" ? "Delivery handover sheet" : "Return inspection sheet"}</h3>
      <div className="grid gap-2 md:grid-cols-4">
        <label className="text-xs text-silver">
          Hub odometer (km)
          <input type="number" className="mt-1 h-11 w-full border border-white/20 bg-transparent px-2 text-sm text-platinum" value={hubOdometer} onChange={(e) => setHubOdometer(e.target.value)} required />
        </label>
        <label className="text-xs text-silver">
          Customer odometer (km)
          <input type="number" className="mt-1 h-11 w-full border border-white/20 bg-transparent px-2 text-sm text-platinum" value={customerOdometer} onChange={(e) => setCustomerOdometer(e.target.value)} required />
        </label>
        <label className="text-xs text-silver">
          Fuel %
          <input type="number" min={0} max={100} className="mt-1 h-11 w-full border border-white/20 bg-transparent px-2 text-sm text-platinum" value={fuel} onChange={(e) => setFuel(e.target.value)} required />
        </label>
        <label className="text-xs text-silver">
          FASTag balance (paise)
          <input type="number" min={0} className="mt-1 h-11 w-full border border-white/20 bg-transparent px-2 text-sm text-platinum" value={fastag} onChange={(e) => setFastag(e.target.value)} />
        </label>
      </div>

      {phase === "delivery" ? (
        <label className="block text-xs text-silver">
          Handover / delivery address
          <input className="mt-1 h-11 w-full border border-white/20 bg-transparent px-2 text-sm text-platinum" value={address} onChange={(e) => setAddress(e.target.value)} />
        </label>
      ) : null}

      <div>
        <p className="mb-2 text-xs text-silver">15-point checklist</p>
        <div className="grid gap-2 md:grid-cols-2">
          {CHECKLIST_ITEMS.map((item) => {
            const val = checklist[item.key];
            return (
              <div key={item.key} className="flex items-center gap-2 border border-white/10 px-2 py-1.5 text-xs">
                <input
                  type="checkbox"
                  checked={val.ok}
                  onChange={(e) => toggleItem(item.key, e.target.checked)}
                />
                <span className="min-w-36">{item.label}</span>
                <input
                  placeholder="Note / serial"
                  value={val.note}
                  onChange={(e) => setItemNote(item.key, e.target.value)}
                  className="h-8 flex-1 border border-white/15 bg-transparent px-2 text-xs text-platinum"
                />
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <div>
          <p className="mb-1 text-xs text-silver">Tap vehicle silhouette to mark scratches or dents</p>
          <input
            placeholder="Note for next mark (e.g. Rear bumper scuff)"
            value={markNote}
            onChange={(e) => setMarkNote(e.target.value)}
            className="mb-2 h-9 w-full border border-white/20 bg-transparent px-2 text-xs text-platinum"
          />
          <div className="text-ink">
            <CarDiagram
              deliveryMarks={phase === "delivery" ? marks : []}
              returnMarks={phase === "return" ? marks : []}
              onAddPoint={(x, y, zone) => {
                setMarks((prev) => [
                  ...prev,
                  { id: crypto.randomUUID(), x, y, zone, note: markNote.trim() || `${zone} mark` },
                ]);
                setMarkNote("");
              }}
            />
          </div>
        </div>
        <div className="space-y-1 text-xs">
          <p className="text-silver">Recorded marks ({marks.length})</p>
          {marks.map((m, i) => (
            <div key={m.id} className="flex items-center justify-between gap-2 border border-white/10 px-2 py-1">
              <span>#{i + 1} {m.zone}: {m.note}</span>
              <button type="button" className="underline" onClick={() => setMarks((prev) => prev.filter((x) => x.id !== m.id))}>Remove</button>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-2 md:grid-cols-2">
        <label className="text-xs text-silver">
          Remarks
          <input className="mt-1 h-11 w-full border border-white/20 bg-transparent px-2 text-sm text-platinum" value={remarks} onChange={(e) => setRemarks(e.target.value)} />
        </label>
        <label className="text-xs text-silver">
          Desk signature (name)
          <input className="mt-1 h-11 w-full border border-white/20 bg-transparent px-2 text-sm text-platinum" value={officeSignedBy} onChange={(e) => setOfficeSignedBy(e.target.value)} placeholder="Operator name" />
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <input name="photo" type="file" accept="image/jpeg,image/png,image/webp" className="max-w-full text-xs text-silver" />
        <button className={primaryBtn} type="submit">
          {phase === "delivery" ? "Save delivery sheet" : "Save return sheet"}
        </button>
      </div>
    </form>
  );
}

export function ClearOutlineButton({ onClick, children }: { onClick: () => void; children: string }) {
  return <button type="button" className={ghostBtn} onClick={onClick}>{children}</button>;
}
