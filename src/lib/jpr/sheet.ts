export const CHECKLIST_ITEMS = [
  { key: "registration_certificate", label: "Registration certificate" },
  { key: "insurance", label: "Insurance" },
  { key: "roof_lamp", label: "Roof lamp" },
  { key: "air_conditioning", label: "Air conditioning" },
  { key: "horn", label: "Horn" },
  { key: "windscreen_glass", label: "Windscreen and glass" },
  { key: "toolkit_jack", label: "Toolkit and jack" },
  { key: "spare_wheel", label: "Spare wheel" },
  { key: "four_wheel_covers", label: "Four wheel covers" },
  { key: "four_mud_flaps", label: "Four mud flaps" },
  { key: "headlamps_tail_lamps", label: "Headlamps and tail lamps" },
  { key: "tyre_condition", label: "Tyre condition" },
  { key: "tyre_serial_numbers", label: "Tyre serial numbers" },
  { key: "pending_e_challan", label: "Pending e-challan" },
  { key: "speed_limit_briefing", label: "Speed-limit briefing" },
] as const;

export type ChecklistKey = (typeof CHECKLIST_ITEMS)[number]["key"];

export type ChecklistEntry = {
  ok: boolean;
  note: string;
};

export type ChecklistMap = Record<ChecklistKey, ChecklistEntry>;

export type CarMark = {
  id: string;
  zone: string;
  x: number;
  y: number;
  note: string;
};

export type SheetCharges = {
  extraKmPaise: number;
  fastagPaise: number;
  fuelPaise: number;
  damagePaise: number;
  downtimePaise: number;
  overspeedPaise: number;
  cleaningPaise: number;
  latePaise: number;
  challanPaise: number;
  otherPaise: number;
};

export type HandoverSheet = {
  phase: "delivery" | "return";
  hubOdometer: number | null;
  customerOdometer: number | null;
  fuelLevel: number | null;
  fastagBalancePaise: number;
  checklist: ChecklistMap;
  carMarks: CarMark[];
  charges: SheetCharges;
  remarks: string;
  officeSignedBy: string;
  officeSignedAt: string | null;
  customerSignedBy: string;
  customerSignatureData: string;
  customerSignedAt: string | null;
  updatedAt: string | null;
};

export function defaultChecklist(ok = true): ChecklistMap {
  const out = {} as ChecklistMap;
  for (const item of CHECKLIST_ITEMS) {
    out[item.key] = { ok, note: "" };
  }
  return out;
}

export function normalizeChecklist(raw: unknown): ChecklistMap {
  const src = raw && typeof raw === "object" && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {};
  const out = defaultChecklist(false);
  for (const item of CHECKLIST_ITEMS) {
    const val = src[item.key];
    if (val && typeof val === "object" && !Array.isArray(val)) {
      const o = val as Record<string, unknown>;
      out[item.key] = {
        ok: Boolean(o.ok),
        note: typeof o.note === "string" ? o.note.slice(0, 160) : "",
      };
    }
  }
  return out;
}

export function normalizeCarMarks(raw: unknown): CarMark[] {
  if (!Array.isArray(raw)) return [];
  const out: CarMark[] = [];
  for (const entry of raw.slice(0, 40)) {
    if (!entry || typeof entry !== "object") continue;
    const o = entry as Record<string, unknown>;
    const x = Number(o.x);
    const y = Number(o.y);
    if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
    out.push({
      id: typeof o.id === "string" && o.id ? o.id.slice(0, 40) : crypto.randomUUID(),
      zone: typeof o.zone === "string" ? o.zone.slice(0, 40) : "Body",
      x: Math.max(0, Math.min(100, Math.round(x))),
      y: Math.max(0, Math.min(100, Math.round(y))),
      note: typeof o.note === "string" ? o.note.slice(0, 160) : "",
    });
  }
  return out;
}

export function emptySheetCharges(): SheetCharges {
  return {
    extraKmPaise: 0,
    fastagPaise: 0,
    fuelPaise: 0,
    damagePaise: 0,
    downtimePaise: 0,
    overspeedPaise: 0,
    cleaningPaise: 0,
    latePaise: 0,
    challanPaise: 0,
    otherPaise: 0,
  };
}

export function normalizeSheetCharges(raw: unknown): SheetCharges {
  const src = raw && typeof raw === "object" && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {};
  const int = (key: keyof SheetCharges) => {
    const n = Number(src[key]);
    return Number.isFinite(n) && n >= 0 ? Math.round(n) : 0;
  };
  return {
    extraKmPaise: int("extraKmPaise"),
    fastagPaise: int("fastagPaise"),
    fuelPaise: int("fuelPaise"),
    damagePaise: int("damagePaise"),
    downtimePaise: int("downtimePaise"),
    overspeedPaise: int("overspeedPaise"),
    cleaningPaise: int("cleaningPaise"),
    latePaise: int("latePaise"),
    challanPaise: int("challanPaise"),
    otherPaise: int("otherPaise"),
  };
}
