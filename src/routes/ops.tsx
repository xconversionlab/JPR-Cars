import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  addMaintenance,
  addVehicle,
  capturePayment,
  claimDesk,
  createDeskBooking,
  deskHandover,
  decideExtension,
  exportLedger,
  failPayment,
  finishMaintenance,
  getOpsAccess,
  markPreparing,
  markRefund,
  opsBooking,
  opsBookings,
  opsCancel,
  opsCatalog,
  opsCustomers,
  opsFleet,
  opsOverview,
  opsSupport,
  readDocument,
  recordHandover,
  recordReturn,
  reassignVehicle,
  reopenPayment,
  replySupport,
  reviewDocument,
  saveCoupon,
  saveLocation,
  savePolicies,
  savePrices,
  saveSeason,
  setInvite,
  setVehicleStatus,
  settleBooking,
} from "@/lib/jpr/api";
import { inr, statusLabel, when } from "@/lib/jpr/format";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { primaryBtn, ghostBtn } from "@/components/jpr/shell";

type Section = "desk" | "fleet" | "bookings" | "pricing" | "places" | "people" | "support";

function readSearch(search: Record<string, unknown>): { section: Section; id: string } {
  const section = search.section;
  const allowed: Section[] = ["desk", "fleet", "bookings", "pricing", "places", "people", "support"];
  return {
    section: allowed.includes(section as Section) ? (section as Section) : "desk",
    id: typeof search.id === "string" ? search.id : "",
  };
}

export const Route = createFileRoute("/ops")({
  validateSearch: readSearch,
  head: () => ({ meta: [{ title: "Operations — JPR Cars" }, { name: "robots", content: "noindex" }] }),
  component: OpsPage,
});

function OpsPage() {
  const { user, isPending } = useCurrentUserState();
  const search = Route.useSearch();
  const [access, setAccess] = useState<{ role: string; adminCount: number } | null>(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    if (!user) return;
    void getOpsAccess().then(setAccess).catch((err: unknown) => setError(err instanceof Error ? err.message : "Could not open the desk"));
  }, [user?.id]);
  if (isPending) return <main className="bg-obsidian px-4 py-16 text-platinum">…</main>;
  if (!user) return <Navigate to="/login" />;
  return (
    <div className="min-h-screen bg-obsidian text-platinum">
      <header className="flex items-center gap-4 border-b border-white/10 px-4 py-3">
        <Link to="/"><img src="/brand-mark.png" alt="JPR Cars" className="h-10 w-auto" /></Link>
        <nav className="flex gap-3 overflow-x-auto text-sm text-silver">
          {(["desk", "fleet", "bookings", "pricing", "places", "people", "support"] as Section[]).map((s) => (
            <Link key={s} to="/ops" search={{ section: s, id: "" }} className={search.section === s ? "text-platinum" : ""}>{s}</Link>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">
        {error ? <p className="mb-4 text-sm text-silver">{error}</p> : null}
        {!access ? <p className="text-sm text-silver">…</p> : null}
        {access && access.role !== "admin" ? (
          <form className="max-w-md space-y-3" onSubmit={(e) => { e.preventDefault(); void claimDesk({ data: { code } }).then(() => getOpsAccess()).then(setAccess).catch((err: unknown) => setError(err instanceof Error ? err.message : "Could not claim")); }}>
            <h1 className="font-serif text-4xl">Operations desk</h1>
            <p className="text-sm text-silver">{access.adminCount === 0 ? "No operator is assigned yet. The first signed-in person can establish the desk." : "Enter the invite code from the current desk."}</p>
            {access.adminCount > 0 ? <input className="h-11 w-full border border-white/20 bg-transparent px-3" value={code} onChange={(e) => setCode(e.target.value)} placeholder="Invite code" /> : null}
            <button className={primaryBtn} type="submit">{access.adminCount === 0 ? "Establish the desk" : "Join the desk"}</button>
          </form>
        ) : null}
        {access?.role === "admin" && search.section === "desk" ? <Desk /> : null}
        {access?.role === "admin" && search.section === "fleet" ? <Fleet /> : null}
        {access?.role === "admin" && search.section === "bookings" ? <Bookings id={search.id} /> : null}
        {access?.role === "admin" && search.section === "pricing" ? <Pricing /> : null}
        {access?.role === "admin" && search.section === "places" ? <Places /> : null}
        {access?.role === "admin" && search.section === "people" ? <People /> : null}
        {access?.role === "admin" && search.section === "support" ? <SupportDesk /> : null}
      </main>
    </div>
  );
}

function Desk() {
  const [data, setData] = useState<Awaited<ReturnType<typeof opsOverview>> | null>(null);
  const [from, setFrom] = useState("2026-12-01");
  const [to, setTo] = useState("2027-01-01");
  useEffect(() => { void opsOverview().then(setData); }, []);
  if (!data) return <p>…</p>;
  const util = data.fleet ? Math.round((data.onRent / data.fleet) * 100) : 0;
  const cards = [
    ["Payments captured", inr(data.capturedPaise)],
    ["Deposits still held", inr(data.depositsHeldPaise)],
    ["On the road", String(data.active)],
    ["Upcoming", String(data.upcoming)],
    ["Fleet on rent now", `${util}%`],
    ["Unconfirmed payments", inr(data.outstandingPaise)],
    ["Refunds waiting", inr(data.refundsPaise)],
  ];
  return (
    <div>
      <h1 className="font-serif text-4xl">Desk</h1>
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(([k, v]) => <div key={k} className="border border-white/10 p-3"><p className="text-xs text-silver">{k}</p><p className="mt-2 font-serif text-2xl tabular-nums">{v}</p></div>)}
      </div>
      <h2 className="mt-8 font-serif text-2xl">Popular cars</h2>
      <ul className="mt-2 text-sm">{data.popular.map((p) => <li key={p.model_slug}>{p.model_slug} · {p.n}</li>)}</ul>
      <h2 className="mt-8 font-serif text-2xl">Documents expiring</h2>
      <ul className="mt-2 text-sm">{data.expiring.map((v) => <li key={v.id}>{v.registration} · insurance {v.insurance_expires} · PUC {v.puc_expires}</li>)}</ul>
      <form className="mt-8 flex flex-wrap gap-2" onSubmit={(e) => {
        e.preventDefault();
        void exportLedger({ data: { from: new Date(from).toISOString(), to: new Date(to).toISOString() } }).then((file) => {
          download("jpr-bookings.csv", file.csv, "text/csv");
          download("jpr-bookings.xls", file.xls, "application/vnd.ms-excel");
        });
      }}>
        <input type="date" className="h-11 border border-white/20 bg-transparent px-3" value={from} onChange={(e) => setFrom(e.target.value)} />
        <input type="date" className="h-11 border border-white/20 bg-transparent px-3" value={to} onChange={(e) => setTo(e.target.value)} />
        <button className={primaryBtn} type="submit">Excel and CSV</button>
      </form>
    </div>
  );
}

function download(name: string, body: string, type: string) {
  const blob = new Blob([body], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

function Fleet() {
  const [data, setData] = useState<Awaited<ReturnType<typeof opsFleet>> | null>(null);
  const [msg, setMsg] = useState("");
  const reload = () => opsFleet().then(setData);
  useEffect(() => { void reload(); }, []);
  if (!data) return <p>…</p>;
  return (
    <div className="space-y-8">
      <h1 className="font-serif text-4xl">Fleet</h1>
      {msg ? <p className="text-sm text-silver">{msg}</p> : null}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <tbody>
            {data.vehicles.map((v) => (
              <tr key={v.id} className="border-t border-white/10">
                <td className="py-2">{v.registration}</td>
                <td>{v.model_name}</td>
                <td className="text-silver">{v.location_name}</td>
                <td>{v.status}</td>
                <td className="text-silver">{v.insurance_expires}</td>
                <td>
                  <button type="button" className="underline" onClick={() => void setVehicleStatus({ data: { id: v.id, status: v.status === "active" ? "inactive" : "active" } }).then(reload)}>Toggle</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <form className="grid gap-2 md:grid-cols-3" onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        void addVehicle({ data: {
          model: String(fd.get("model")), location: String(fd.get("location")), registration: String(fd.get("registration")),
          color: String(fd.get("color")), year: Number(fd.get("year")), odometer: Number(fd.get("odometer")),
          insurance: String(fd.get("insurance") || ""), puc: String(fd.get("puc") || ""),
        } }).then(reload).catch((err: unknown) => setMsg(err instanceof Error ? err.message : "Could not add"));
      }}>
        <select name="model" className="h-11 border border-white/20 bg-obsidian px-2">{data.models.map((m) => <option key={m.slug} value={m.slug}>{m.name}</option>)}</select>
        <select name="location" className="h-11 border border-white/20 bg-obsidian px-2">{data.locations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}</select>
        <input name="registration" placeholder="Registration" className="h-11 border border-white/20 bg-transparent px-3" required />
        <input name="color" placeholder="Colour" className="h-11 border border-white/20 bg-transparent px-3" required />
        <input name="year" type="number" placeholder="Year" className="h-11 border border-white/20 bg-transparent px-3" required />
        <input name="odometer" type="number" placeholder="Odometer" className="h-11 border border-white/20 bg-transparent px-3" required />
        <input name="insurance" type="date" className="h-11 border border-white/20 bg-transparent px-3" />
        <input name="puc" type="date" className="h-11 border border-white/20 bg-transparent px-3" />
        <button className={primaryBtn} type="submit">Add car</button>
      </form>
      <div>
        <h2 className="font-serif text-2xl">Tariffs</h2>
        {data.models.map((m) => (
          <form key={m.slug} className="mt-4 grid gap-2 border-t border-white/10 pt-3 md:grid-cols-4" onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            const n = (k: string) => Number(fd.get(k));
            void savePrices({ data: {
              slug: m.slug, hourlyPaise: n("hourly"), dailyPaise: n("daily"), weeklyPaise: n("weekly"), monthlyPaise: n("monthly"),
              includedKm: n("km"), extraKmPaise: n("extra"), unlimitedPaise: n("unlimited"), fuelPaise: n("fuel"),
              weekendPct: n("weekend"), minHours: n("min"), depositPaise: n("deposit"),
            } }).then(() => setMsg(`${m.name} saved`));
          }}>
            <p className="md:col-span-4">{m.name}</p>
            <Num name="hourly" label="Hourly paise" def={m.hourly_paise} />
            <Num name="daily" label="Daily paise" def={m.daily_paise} />
            <Num name="weekly" label="Weekly paise" def={m.weekly_paise} />
            <Num name="monthly" label="Monthly paise" def={m.monthly_paise} />
            <Num name="km" label="Km / day" def={m.included_km_per_day} />
            <Num name="extra" label="Extra km paise" def={m.extra_km_paise} />
            <Num name="unlimited" label="Unlimited / day" def={m.unlimited_per_day_paise} />
            <Num name="fuel" label="Fuel / day" def={m.fuel_inclusive_per_day_paise} />
            <Num name="weekend" label="Weekend %" def={m.weekend_surcharge_pct} />
            <Num name="min" label="Min hours" def={m.min_hours} />
            <Num name="deposit" label="Deposit paise" def={m.deposit_paise} />
            <button className={ghostBtn} type="submit">Save tariff</button>
          </form>
        ))}
      </div>
      <div>
        <h2 className="font-serif text-2xl">Service</h2>
        <ul className="mt-2 text-sm">{data.jobs.map((j) => (
          <li key={j.id} className="flex gap-3 border-t border-white/10 py-2">
            <span>{j.kind} · {j.status}</span>
            <span className="text-silver">{j.startsAt ? when(j.startsAt) : ""}</span>
            {j.status !== "done" ? <button type="button" className="underline" onClick={() => void finishMaintenance({ data: { id: j.id } }).then(reload)}>Close</button> : null}
          </li>
        ))}</ul>
        <form className="mt-3 grid gap-2 md:grid-cols-4" onSubmit={(e) => {
          e.preventDefault();
          const fd = new FormData(e.currentTarget);
          void addMaintenance({ data: {
            vehicleId: String(fd.get("vehicle")), kind: String(fd.get("kind")), notes: String(fd.get("notes") || ""),
            startsAt: new Date(String(fd.get("starts"))).toISOString(), endsAt: new Date(String(fd.get("ends"))).toISOString(),
          } }).then(reload).catch((err: unknown) => setMsg(err instanceof Error ? err.message : "Could not schedule"));
        }}>
          <select name="vehicle" className="h-11 border border-white/20 bg-obsidian px-2">{data.vehicles.map((v) => <option key={v.id} value={v.id}>{v.registration}</option>)}</select>
          <input name="kind" placeholder="Kind" className="h-11 border border-white/20 bg-transparent px-3" required />
          <input name="starts" type="datetime-local" className="h-11 border border-white/20 bg-transparent px-3" required />
          <input name="ends" type="datetime-local" className="h-11 border border-white/20 bg-transparent px-3" required />
          <input name="notes" placeholder="Notes" className="h-11 border border-white/20 bg-transparent px-3 md:col-span-3" />
          <button className={primaryBtn} type="submit">Schedule</button>
        </form>
      </div>
    </div>
  );
}

function Num({ name, label, def }: { name: string; label: string; def: number }) {
  return <label className="text-xs text-silver">{label}<input name={name} type="number" defaultValue={def} className="mt-1 h-11 w-full border border-white/20 bg-transparent px-2 text-sm text-platinum" /></label>;
}

function Bookings({ id }: { id: string }) {
  const [rows, setRows] = useState<Awaited<ReturnType<typeof opsBookings>>>([]);
  const [status, setStatus] = useState("");
  const [one, setOne] = useState<Awaited<ReturnType<typeof opsBooking>> | null>(null);
  const [msg, setMsg] = useState("");
  const reload = () => opsBookings({ data: { status } }).then(setRows);
  useEffect(() => { void reload(); }, [status]);
  useEffect(() => { if (id) void opsBooking({ data: { id } }).then(setOne); }, [id]);
  return (
    <div>
      <h1 className="font-serif text-4xl">Bookings</h1>
      <select className="mt-4 h-11 border border-white/20 bg-obsidian px-2" value={status} onChange={(e) => setStatus(e.target.value)}>
        <option value="">All</option>
        {["reserved", "verification", "payment_due", "confirmed", "preparing", "handover", "active", "inspection", "deposit_refund", "completed", "cancelled"].map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}
      </select>
      <ul className="mt-4 divide-y divide-white/10 text-sm">
        {rows.map((r) => (
          <li key={r.id} className="py-2">
            <Link to="/ops" search={{ section: "bookings", id: r.id }}>{r.code} · {r.model} · {statusLabel(r.status)}</Link>
          </li>
        ))}
      </ul>
      <DeskBooking modelsHint={rows[0]?.model} onDone={(text) => setMsg(text)} />
      {msg ? <p className="mt-3 text-sm text-silver">{msg}</p> : null}
      {one ? <BookingEditor booking={one} onChange={() => { void opsBooking({ data: { id: one.id } }).then(setOne); void reload(); }} /> : null}
    </div>
  );
}

function DeskBooking({ onDone }: { modelsHint?: string; onDone: (s: string) => void }) {
  const [catalog, setCatalog] = useState<Awaited<ReturnType<typeof opsCatalog>> | null>(null);
  useEffect(() => { void opsCatalog().then(setCatalog); }, []);
  if (!catalog) return null;
  return (
    <form className="mt-8 grid gap-2 md:grid-cols-3" onSubmit={(e) => {
      e.preventDefault();
      const fd = new FormData(e.currentTarget);
      void createDeskBooking({ data: {
        slug: String(fd.get("slug")), location: String(fd.get("location")),
        pickup: new Date(String(fd.get("pickup"))).toISOString(), returnAt: new Date(String(fd.get("return"))).toISOString(),
        guestName: String(fd.get("name")), guestPhone: String(fd.get("phone")), reference: String(fd.get("reference") || ""),
        source: "telephone", kmPlan: "fixed", fuelPlan: "exclusive", fulfillment: "self", coupon: "",
        category: "", transmission: "", fuel: "", seats: "",
      } }).then((res) => onDone(res.public_code)).catch((err: unknown) => onDone(err instanceof Error ? err.message : "Failed"));
    }}>
      <h2 className="font-serif text-2xl md:col-span-3">Telephone booking</h2>
      <select name="slug" className="h-11 border border-white/20 bg-obsidian px-2">{catalog.models.map((m) => <option key={m.slug} value={m.slug}>{m.name}</option>)}</select>
      <select name="location" className="h-11 border border-white/20 bg-obsidian px-2">{catalog.locations.map((l) => <option key={String(l.id)} value={String(l.id)}>{String(l.name)}</option>)}</select>
      <input name="name" placeholder="Guest" className="h-11 border border-white/20 bg-transparent px-3" required />
      <input name="phone" placeholder="Phone" className="h-11 border border-white/20 bg-transparent px-3" required />
      <input name="pickup" type="datetime-local" className="h-11 border border-white/20 bg-transparent px-3" required />
      <input name="return" type="datetime-local" className="h-11 border border-white/20 bg-transparent px-3" required />
      <input name="reference" placeholder="Payment reference, if already paid" className="h-11 border border-white/20 bg-transparent px-3 md:col-span-2" />
      <button className={primaryBtn} type="submit">Create</button>
    </form>
  );
}

function BookingEditor({ booking, onChange }: { booking: Awaited<ReturnType<typeof opsBooking>>; onChange: () => void }) {
  const [note, setNote] = useState("");
  const run = (fn: () => Promise<unknown>) => void fn().then(onChange).catch((err: unknown) => setNote(err instanceof Error ? err.message : "Failed"));
  return (
    <section className="mt-8 border border-white/10 p-4 text-sm">
      <h2 className="font-serif text-3xl">{booking.publicCode}</h2>
      <p className="text-silver">{statusLabel(booking.status)} · {booking.registration} · {inr(booking.quote.payableNowPaise)}</p>
      {note ? <p className="mt-2 text-silver">{note}</p> : null}
      <div className="mt-3 flex flex-wrap gap-2">
        {booking.status === "payment_due" ? <button className={primaryBtn} type="button" onClick={() => run(() => capturePayment({ data: { id: booking.id, reference: "" } }))}>Confirm payment</button> : null}
        {booking.status === "payment_due" ? <button className={ghostBtn} type="button" onClick={() => run(() => failPayment({ data: { id: booking.id } }))}>Payment failed</button> : null}
        {booking.status === "payment_failed" ? <button className={primaryBtn} type="button" onClick={() => run(() => reopenPayment({ data: { id: booking.id } }))}>Reopen payment</button> : null}
        {booking.status === "confirmed" ? <button className={primaryBtn} type="button" onClick={() => run(() => markPreparing({ data: { id: booking.id } }))}>Prepare car</button> : null}
        {booking.status === "handover" ? <button className={primaryBtn} type="button" onClick={() => run(() => deskHandover({ data: { id: booking.id } }))}>Release car</button> : null}
        <button className={ghostBtn} type="button" onClick={() => run(() => opsCancel({ data: { id: booking.id } }))}>Cancel</button>
      </div>
      <ul className="mt-3">{booking.documents.map((d) => (
        <li key={d.id} className="flex flex-wrap gap-2 py-1">
          <span>{d.kind} · {d.status}</span>
          <button type="button" className="underline" onClick={() => void readDocument({ data: { id: d.id } }).then((file) => window.open(`data:${file.mime};base64,${file.base64}`))}>Open</button>
          <button type="button" className="underline" onClick={() => run(() => reviewDocument({ data: { id: d.id, decision: "approved", note: "" } }))}>Approve</button>
          <button type="button" className="underline" onClick={() => run(() => reviewDocument({ data: { id: d.id, decision: "rejected", note: "Please upload a clearer copy." } }))}>Reject</button>
        </li>
      ))}</ul>
      {["preparing", "handover"].includes(booking.status) ? (
        <ReadingForm label="Handover" onSubmit={(odometer, fuel, text, photo) => run(() => recordHandover({ data: { id: booking.id, odometer, fuel, note: text, photo } }))} />
      ) : null}
      {["active", "returned"].includes(booking.status) ? (
        <ReadingForm label="Return" onSubmit={(odometer, fuel, text, photo) => run(() => recordReturn({ data: { id: booking.id, odometer, fuel, note: text, photo } }))} />
      ) : null}
      {booking.status === "inspection" ? (
        <form className="mt-3 flex gap-2" onSubmit={(e) => {
          e.preventDefault();
          const fd = new FormData(e.currentTarget);
          run(() => settleBooking({ data: { id: booking.id, damagePaise: Number(fd.get("damage") || 0), note: String(fd.get("note") || ""), actualReturn: "" } }));
        }}>
          <input name="damage" type="number" placeholder="Damage paise" className="h-11 border border-white/20 bg-transparent px-3" />
          <input name="note" placeholder="Note" className="h-11 flex-1 border border-white/20 bg-transparent px-3" />
          <button className={primaryBtn} type="submit">Settle</button>
        </form>
      ) : null}
      {booking.refunds.map((r) => r.status === "pending" ? <button key={r.id} className={`${ghostBtn} mt-2`} type="button" onClick={() => run(() => markRefund({ data: { id: r.id, decision: "refunded" } }))}>Mark refund {inr(r.amount_paise)}</button> : null)}
      {booking.adjustments.filter((a) => a.kind === "extension" && a.status === "proposed").map((a) => (
        <div key={a.id} className="mt-2 flex gap-2">
          <button className={primaryBtn} type="button" onClick={() => run(() => decideExtension({ data: { id: a.id, accept: true } }))}>Approve extension</button>
          <button className={ghostBtn} type="button" onClick={() => run(() => decideExtension({ data: { id: a.id, accept: false } }))}>Decline</button>
        </div>
      ))}
      <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); const fd = new FormData(e.currentTarget); run(() => reassignVehicle({ data: { id: booking.id, vehicleId: String(fd.get("vehicle")) } })); }}>
        <select name="vehicle" className="h-11 border border-white/20 bg-obsidian px-2">{booking.units.map((u) => <option key={u.id} value={u.id}>{u.registration}</option>)}</select>
        <button className={ghostBtn} type="submit">Reassign</button>
      </form>
    </section>
  );
}

function ReadingForm({ label, onSubmit }: { label: string; onSubmit: (odo: number, fuel: number, note: string, photo: string) => void }) {
  return (
    <form className="mt-3 flex flex-wrap gap-2" onSubmit={(e) => {
      e.preventDefault();
      const fd = new FormData(e.currentTarget);
      const file = fd.get("photo");
      const send = (photo: string) => onSubmit(Number(fd.get("odo")), Number(fd.get("fuel")), String(fd.get("note") || ""), photo);
      if (file instanceof File && file.size > 0) {
        const reader = new FileReader();
        reader.onload = () => send(typeof reader.result === "string" ? reader.result : "");
        reader.readAsDataURL(file);
        return;
      }
      send("");
    }}>
      <input name="odo" type="number" placeholder={`${label} km`} className="h-11 border border-white/20 bg-transparent px-3" required />
      <input name="fuel" type="number" placeholder="Fuel %" className="h-11 border border-white/20 bg-transparent px-3" required />
      <input name="note" placeholder="Note" className="h-11 border border-white/20 bg-transparent px-3" />
      <input name="photo" type="file" accept="image/jpeg,image/png,image/webp" className="max-w-full text-xs text-silver" />
      <button className={primaryBtn} type="submit">{label}</button>
    </form>
  );
}

function Pricing() {
  const [data, setData] = useState<Awaited<ReturnType<typeof opsCatalog>> | null>(null);
  const [msg, setMsg] = useState("");
  useEffect(() => { void opsCatalog().then(setData); }, []);
  if (!data) return <p>…</p>;
  const p = data.policy;
  return (
    <div className="space-y-8">
      <h1 className="font-serif text-4xl">Pricing</h1>
      <form className="grid gap-2 md:grid-cols-3" onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        const n = (k: string) => Number(fd.get(k));
        void savePolicies({ data: {
          ...p,
          gst_pct: n("gst"), free_cancel_hours: n("free"), cancel_fee_pct: n("fee"), cancel_fee_pct_after_start: n("after"),
          late_per_hour_paise: n("late"), fuel_short_per_10pct_paise: n("fuel"), reservation_hold_minutes: n("hold"),
          payment_hold_hours: n("pay"), max_days: n("max"), support_phone: String(fd.get("phone")), support_email: String(fd.get("email")),
        } }).then(() => setMsg("Policies saved"));
      }}>
        <Num name="gst" label="GST %" def={p.gst_pct} />
        <Num name="free" label="Free cancel hours" def={p.free_cancel_hours} />
        <Num name="fee" label="Cancel fee %" def={p.cancel_fee_pct} />
        <Num name="after" label="After start %" def={p.cancel_fee_pct_after_start} />
        <Num name="late" label="Late paise / hour" def={p.late_per_hour_paise} />
        <Num name="fuel" label="Fuel short / 10%" def={p.fuel_short_per_10pct_paise} />
        <Num name="hold" label="Reserve minutes" def={p.reservation_hold_minutes} />
        <Num name="pay" label="Payment hours" def={p.payment_hold_hours} />
        <Num name="max" label="Max days" def={p.max_days} />
        <label className="text-xs text-silver">Phone<input name="phone" defaultValue={p.support_phone} className="mt-1 h-11 w-full border border-white/20 bg-transparent px-2 text-sm text-platinum" /></label>
        <label className="text-xs text-silver">Email<input name="email" defaultValue={p.support_email} className="mt-1 h-11 w-full border border-white/20 bg-transparent px-2 text-sm text-platinum" /></label>
        <button className={primaryBtn} type="submit">Save policies</button>
      </form>
      {msg ? <p className="text-sm text-silver">{msg}</p> : null}
      <form className="grid gap-2 md:grid-cols-4" onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        void saveCoupon({ data: { code: String(fd.get("code")), label: String(fd.get("label")), kind: String(fd.get("kind")), amount: Number(fd.get("amount")), minDays: Number(fd.get("min")), maxUses: Number(fd.get("max")), active: true } }).then(() => opsCatalog()).then(setData);
      }}>
        <h2 className="font-serif text-2xl md:col-span-4">Coupons</h2>
        <ul className="text-sm md:col-span-4">{data.coupons.map((c) => <li key={String(c.code)}>{String(c.code)} · {String(c.kind)} {String(c.amount)} · used {String(c.used_count)}</li>)}</ul>
        <input name="code" placeholder="CODE" className="h-11 border border-white/20 bg-transparent px-3" required />
        <input name="label" placeholder="Label" className="h-11 border border-white/20 bg-transparent px-3" required />
        <select name="kind" className="h-11 border border-white/20 bg-obsidian px-2"><option value="percent">percent</option><option value="flat">flat paise</option></select>
        <input name="amount" type="number" placeholder="Amount" className="h-11 border border-white/20 bg-transparent px-3" required />
        <input name="min" type="number" placeholder="Min days" defaultValue={1} className="h-11 border border-white/20 bg-transparent px-3" />
        <input name="max" type="number" placeholder="Max uses" className="h-11 border border-white/20 bg-transparent px-3" />
        <button className={primaryBtn} type="submit">Save coupon</button>
      </form>
      <form className="grid gap-2 md:grid-cols-4" onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        void saveSeason({ data: { id: "", name: String(fd.get("name")), starts: String(fd.get("starts")), ends: String(fd.get("ends")), surchargePct: Number(fd.get("pct")), active: true } }).then(() => opsCatalog()).then(setData);
      }}>
        <h2 className="font-serif text-2xl md:col-span-4">Seasons</h2>
        <ul className="text-sm md:col-span-4">{data.seasons.map((s) => <li key={String(s.id)}>{String(s.name)} · {String(s.surcharge_pct)}%</li>)}</ul>
        <input name="name" placeholder="Name" className="h-11 border border-white/20 bg-transparent px-3" required />
        <input name="starts" type="date" className="h-11 border border-white/20 bg-transparent px-3" required />
        <input name="ends" type="date" className="h-11 border border-white/20 bg-transparent px-3" required />
        <input name="pct" type="number" placeholder="%" className="h-11 border border-white/20 bg-transparent px-3" required />
        <button className={primaryBtn} type="submit">Save season</button>
      </form>
      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); const fd = new FormData(e.currentTarget); void setInvite({ data: { code: String(fd.get("code")) } }).then(() => setMsg("Invite updated")); }}>
        <input name="code" defaultValue={data.invite} className="h-11 border border-white/20 bg-transparent px-3" />
        <button className={ghostBtn} type="submit">Rotate invite</button>
      </form>
    </div>
  );
}

function Places() {
  const [data, setData] = useState<Awaited<ReturnType<typeof opsCatalog>> | null>(null);
  useEffect(() => { void opsCatalog().then(setData); }, []);
  if (!data) return <p>…</p>;
  return (
    <div>
      <h1 className="font-serif text-4xl">Places</h1>
      <ul className="mt-4 text-sm">{data.locations.map((l) => <li key={String(l.id)}>{String(l.city)} · {String(l.name)} · {String(l.operating_open)}–{String(l.operating_close)}</li>)}</ul>
      <form className="mt-6 grid gap-2 md:grid-cols-3" onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        void saveLocation({ data: {
          id: "", city: String(fd.get("city")), name: String(fd.get("name")), address: String(fd.get("address")),
          lat: Number(fd.get("lat")), lng: Number(fd.get("lng")), deliveryFeePaise: Number(fd.get("fee")),
          open: String(fd.get("open")), close: String(fd.get("close")), active: true,
        } }).then(() => opsCatalog()).then(setData);
      }}>
        <input name="city" placeholder="City" className="h-11 border border-white/20 bg-transparent px-3" required />
        <input name="name" placeholder="Desk name" className="h-11 border border-white/20 bg-transparent px-3" required />
        <input name="address" placeholder="Address" className="h-11 border border-white/20 bg-transparent px-3" required />
        <input name="lat" placeholder="Lat" className="h-11 border border-white/20 bg-transparent px-3" required />
        <input name="lng" placeholder="Lng" className="h-11 border border-white/20 bg-transparent px-3" required />
        <input name="fee" type="number" placeholder="Delivery paise one way" className="h-11 border border-white/20 bg-transparent px-3" required />
        <input name="open" defaultValue="06:00" className="h-11 border border-white/20 bg-transparent px-3" />
        <input name="close" defaultValue="22:00" className="h-11 border border-white/20 bg-transparent px-3" />
        <button className={primaryBtn} type="submit">Save desk</button>
      </form>
    </div>
  );
}

function People() {
  const [data, setData] = useState<Awaited<ReturnType<typeof opsCustomers>> | null>(null);
  useEffect(() => { void opsCustomers().then(setData); }, []);
  if (!data) return <p>…</p>;
  return (
    <div>
      <h1 className="font-serif text-4xl">People</h1>
      <h2 className="mt-6 font-serif text-2xl">Documents waiting</h2>
      <ul className="text-sm">{data.queue.map((d) => <li key={d.id}><Link to="/ops" search={{ section: "bookings", id: d.booking_id }}>{d.public_code} · {d.kind}</Link></li>)}</ul>
      <h2 className="mt-6 font-serif text-2xl">Customers</h2>
      <ul className="text-sm">{data.people.map((p) => <li key={p.user_id}>{p.display_name} · {p.email} · {p.phone} · {p.trips} trips · {p.role}</li>)}</ul>
    </div>
  );
}

function SupportDesk() {
  const [rows, setRows] = useState<Awaited<ReturnType<typeof opsSupport>>>([]);
  useEffect(() => { void opsSupport().then(setRows); }, []);
  return (
    <div>
      <h1 className="font-serif text-4xl">Support</h1>
      <div className="mt-4 space-y-4">
        {rows.map((r) => (
          <form key={r.id} className="border border-white/10 p-3 text-sm" onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            void replySupport({ data: { id: r.id, reply: String(fd.get("reply")), status: String(fd.get("status")) } }).then(() => opsSupport()).then(setRows);
          }}>
            <p className="text-silver">{r.category} · {r.status}</p>
            <p className="mt-1">{r.message}</p>
            <textarea name="reply" defaultValue={r.reply ?? ""} className="mt-2 min-h-16 w-full border border-white/20 bg-transparent px-2 py-1" />
            <div className="mt-2 flex gap-2">
              <select name="status" defaultValue={r.status} className="h-11 border border-white/20 bg-obsidian px-2"><option value="open">open</option><option value="in_progress">in progress</option><option value="resolved">resolved</option></select>
              <button className={primaryBtn} type="submit">Reply</button>
            </div>
          </form>
        ))}
      </div>
    </div>
  );
}
