import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  addMaintenance,
  addModelImageUrl,
  addVehicle,
  capturePayment,
  claimDesk,
  confirmSettlementPayment,
  createDeskBooking,
  deleteModelImage,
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
  readInspectionPhoto,
  recordChallan,
  recordHandover,
  recordReturn,
  reassignVehicle,
  reopenPayment,
  replySupport,
  reviewDocument,
  saveCoupon,
  saveLocation,
  saveModel,
  savePolicies,
  savePrices,
  saveRazorpayConfig,
  saveSeason,
  setInvite,
  setUserRole,
  setVehicleStatus,
  settleBooking,
  uploadModelImage,
} from "@/lib/jpr/api";
import { inr, isoToIstLocal, istLocalToIso, statusLabel, when } from "@/lib/jpr/format";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { DeskSheetForm, HandoverSheetDocument } from "@/components/jpr/handover-sheet";
import { BrandLogo, CarImage, lightBtn } from "@/components/jpr/shell";

const primaryBtn = lightBtn;
const ghostBtn =
  "inline-flex h-11 items-center justify-center border border-white/20 bg-transparent px-4 text-sm font-semibold tracking-[0.01em] text-platinum transition-colors hover:border-silver hover:bg-panel disabled:opacity-40";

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
  const [access, setAccess] = useState<Awaited<ReturnType<typeof getOpsAccess>> | null>(null);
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
      <header className="sticky top-0 z-20 flex items-center gap-5 border-b border-white/10 bg-obsidian/95 px-4 py-3 backdrop-blur-md sm:px-6">
        <Link to="/" className="shrink-0"><BrandLogo className="h-9" /></Link>
        <nav className="flex gap-5 overflow-x-auto text-sm font-medium capitalize text-silver">
          {(["desk", "fleet", "bookings", "pricing", "places", "people", "support"] as Section[]).map((s) => (
            <Link key={s} to="/ops" search={{ section: s, id: "" }} className={search.section === s ? "font-bold text-paper" : "hover:text-paper"}>{s}</Link>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {error ? <p className="mb-4 text-sm text-silver">{error}</p> : null}
        {!access ? <p className="text-sm text-silver">Loading desk…</p> : null}
        {access && access.role !== "admin" ? (
          <div className="max-w-md space-y-4 border border-white/10 bg-panel p-6">
            <h1 className="text-3xl font-extrabold tracking-tight">Operations desk</h1>
            {access.emailAuthorized ? (
              <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); setError(""); void claimDesk({ data: { code: "" } }).then(() => getOpsAccess()).then(setAccess).catch((err: unknown) => setError(err instanceof Error ? err.message : "Could not activate")); }}>
                <p className="text-sm text-silver">Your account is authorised to activate the operations desk.</p>
                <button className={primaryBtn} type="submit">Activate desk access</button>
              </form>
            ) : access.setupConfigured ? (
              <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); setError(""); void claimDesk({ data: { code } }).then(() => getOpsAccess()).then(setAccess).catch((err: unknown) => setError(err instanceof Error ? err.message : "Could not verify code")); }}>
                <p className="text-sm text-silver">Enter the administrator setup or invite code.</p>
                <input type="password" className="h-11 w-full border border-white/20 bg-transparent px-3" value={code} onChange={(e) => setCode(e.target.value)} placeholder="Setup or invite code" required />
                <button className={primaryBtn} type="submit">Verify and join</button>
              </form>
            ) : (
              <p className="text-sm text-silver">Administrator access is restricted. Configure ADMIN_EMAIL or ADMIN_SETUP_CODE on the server, or ask an existing administrator to grant your account access.</p>
            )}
          </div>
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
  const [exporting, setExporting] = useState(false);
  const [msg, setMsg] = useState("");
  useEffect(() => { void opsOverview().then(setData); }, []);
  if (!data) return <p className="text-sm text-silver">Loading overview…</p>;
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
      <p className="text-xs font-bold tracking-[0.2em] text-silver uppercase">Overview</p>
      <h1 className="mt-1 text-4xl font-extrabold tracking-tight text-paper">Desk</h1>
      <div className="mt-6 grid gap-px border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(([k, v]) => (
          <div key={k} className="bg-panel p-5">
            <p className="text-xs font-semibold tracking-[0.06em] text-silver uppercase">{k}</p>
            <p className="mt-2 text-2xl font-extrabold tracking-tight text-paper tabular-nums">{v}</p>
          </div>
        ))}
      </div>
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <div className="border border-white/10 bg-panel p-5">
          <h2 className="text-lg font-bold tracking-tight text-paper">Popular cars</h2>
          {data.popular.length === 0 ? (
            <p className="mt-2 text-sm text-silver">No completed bookings yet.</p>
          ) : (
            <ul className="mt-3 space-y-1.5 text-sm">{data.popular.map((p) => <li key={p.model_slug}>{p.model_name} · <span className="tabular-nums text-silver">{p.n}</span></li>)}</ul>
          )}
        </div>
        <div className="border border-white/10 bg-panel p-5">
          <h2 className="text-lg font-bold tracking-tight text-paper">Documents expiring</h2>
          {data.expiring.length === 0 ? (
            <p className="mt-2 text-sm text-silver">No expiring vehicle documents.</p>
          ) : (
            <ul className="mt-3 space-y-1.5 text-sm tabular-nums">{data.expiring.map((v) => <li key={v.id}>{v.registration} · insurance {v.insurance_expires} · PUC {v.puc_expires}</li>)}</ul>
          )}
        </div>
      </div>
      <section className="mt-8 border border-white/10 bg-panel p-5">
        <h2 className="text-lg font-bold tracking-tight text-paper">Excel & CSV Ledger Export</h2>
        <p className="mt-1 text-xs text-silver">Generates a 4-sheet .xlsx workbook (Summary, Bookings, Payments & Refunds, Fleet Utilisation) plus a formula-safe CSV.</p>
        <form className="mt-4 flex flex-wrap items-end gap-3" onSubmit={(e) => {
          e.preventDefault();
          setExporting(true);
          setMsg("");
          void exportLedger({ data: { from: new Date(from).toISOString(), to: new Date(to).toISOString() } })
            .then((file) => {
              downloadBase64("jpr-report.xlsx", file.xlsxBase64, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
              download("jpr-bookings.csv", file.csv, "text/csv;charset=utf-8");
              setMsg("Downloaded jpr-report.xlsx and jpr-bookings.csv.");
            })
            .catch((err: unknown) => setMsg(err instanceof Error ? err.message : "Export failed"))
            .finally(() => setExporting(false));
        }}>
          <label className="text-xs text-silver">From<input type="date" className="mt-1 block h-11 border border-white/20 bg-obsidian px-3 text-sm text-platinum" value={from} onChange={(e) => setFrom(e.target.value)} /></label>
          <label className="text-xs text-silver">To<input type="date" className="mt-1 block h-11 border border-white/20 bg-obsidian px-3 text-sm text-platinum" value={to} onChange={(e) => setTo(e.target.value)} /></label>
          <button className={primaryBtn} disabled={exporting} type="submit">{exporting ? "Generating…" : "Download XLSX & CSV"}</button>
        </form>
        {msg ? <p className="mt-3 text-xs text-silver">{msg}</p> : null}
      </section>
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

function downloadBase64(name: string, base64: string, type: string) {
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
  const [data, setData] = useState<Awaited<ReturnType<typeof opsFleet>> | null>(null);
  const [msg, setMsg] = useState("");
  const reload = () => opsFleet().then(setData);
  useEffect(() => { void reload(); }, []);
  if (!data) return <p className="text-sm text-silver">Loading fleet…</p>;
  return (
    <div className="space-y-10">
      <div>
        <p className="text-xs font-bold tracking-[0.2em] text-silver uppercase">Inventory & Media</p>
        <h1 className="mt-1 text-4xl font-extrabold tracking-tight text-paper">Fleet</h1>
        <p className="mt-2 text-xs text-silver">
          Vehicle images are automatically compressed and stored directly in PostgreSQL (no S3 bucket required). External HTTPS image URLs are also supported.
        </p>
      </div>
      {msg ? <p className="border border-white/15 bg-panel px-4 py-2.5 text-sm text-paper">{msg}</p> : null}

      {/* Create / Update Model */}
      <section className="border border-white/10 bg-panel p-5">
        <h2 className="text-lg font-bold tracking-tight text-paper">Add or update car model</h2>
        <p className="mt-1 text-xs text-silver">Default policy terms pre-filled: 300 km/24h, ₹8/extra km, ₹3,000 refundable deposit.</p>
        <form className="mt-4 grid gap-3 md:grid-cols-4" onSubmit={(e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const fd = new FormData(form);
          const n = (k: string) => Number(fd.get(k));
          void saveModel({
            data: {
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
              active: fd.get("active") === "on",
            },
          })
            .then((res) => { form.reset(); setMsg(`Model ${res.slug} saved.`); return reload(); })
            .catch((err: unknown) => setMsg(err instanceof Error ? err.message : "Could not save model"));
        }}>
          <input name="name" placeholder="Model name (e.g. Innova Crysta)" className="h-11 border border-white/20 bg-obsidian px-3 text-sm" required />
          <input name="slug" placeholder="Slug (e.g. innova-crysta)" className="h-11 border border-white/20 bg-obsidian px-3 text-sm" required />
          <select name="category" className="h-11 border border-white/20 bg-obsidian px-2 text-sm">
            <option value="hatchback">Hatchback</option>
            <option value="sedan">Sedan</option>
            <option value="suv">SUV</option>
            <option value="muv">MUV</option>
            <option value="premium">Premium</option>
          </select>
          <select name="transmission" className="h-11 border border-white/20 bg-obsidian px-2 text-sm">
            <option value="manual">Manual</option>
            <option value="automatic">Automatic</option>
          </select>
          <select name="fuel" className="h-11 border border-white/20 bg-obsidian px-2 text-sm">
            <option value="petrol">Petrol</option>
            <option value="diesel">Diesel</option>
            <option value="electric">Electric</option>
          </select>
          <Num name="seats" label="Seats" def={5} />
          <Num name="dailyPaise" label="Daily paise" def={250000} />
          <Num name="depositPaise" label="Deposit paise" def={300000} />
          <Num name="hourlyPaise" label="Hourly paise" def={18000} />
          <Num name="weeklyPaise" label="Weekly paise" def={1500000} />
          <Num name="monthlyPaise" label="Monthly paise" def={5200000} />
          <Num name="includedKm" label="Included km/24h" def={300} />
          <Num name="extraKmPaise" label="Extra km paise" def={800} />
          <input name="heroImage" placeholder="Hero image URL (optional)" className="h-11 border border-white/20 bg-obsidian px-3 text-sm md:col-span-2" />
          <input name="features" placeholder="Features (comma separated)" className="h-11 border border-white/20 bg-obsidian px-3 text-sm" />
          <input name="blurb" placeholder="Short description" className="h-11 border border-white/20 bg-obsidian px-3 text-sm md:col-span-2" />
          <label className="flex items-center gap-2 text-xs text-silver"><input name="active" type="checkbox" defaultChecked /> Published</label>
          <button className={primaryBtn} type="submit">Save model</button>
        </form>
      </section>

      {/* Vehicles Table + Add Vehicle */}
      <section className="border border-white/10 bg-panel p-5">
        <h2 className="text-lg font-bold tracking-tight text-paper">Vehicles ({data.vehicles.length})</h2>
        {data.vehicles.length === 0 ? (
          <p className="mt-2 text-sm text-silver">No registrations added yet. Create a model above, then add your first vehicle.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase text-silver">
                <tr>
                  <th className="py-2 pr-3 font-semibold">Registration</th>
                  <th className="py-2 pr-3 font-semibold">Model</th>
                  <th className="py-2 pr-3 font-semibold">Hub</th>
                  <th className="py-2 pr-3 font-semibold">Status</th>
                  <th className="py-2 pr-3 font-semibold">Insurance</th>
                  <th className="py-2 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody>
                {data.vehicles.map((v) => (
                  <tr key={v.id} className="border-t border-white/10 tabular-nums">
                    <td className="py-2.5 pr-3 font-semibold">{v.registration}</td>
                    <td className="py-2.5 pr-3">{v.model_name}</td>
                    <td className="py-2.5 pr-3 text-silver">{v.location_name}</td>
                    <td className="py-2.5 pr-3">{v.status}</td>
                    <td className="py-2.5 pr-3 text-silver">{v.insurance_expires}</td>
                    <td className="py-2.5">
                      <button type="button" className="underline" onClick={() => void setVehicleStatus({ data: { id: v.id, status: v.status === "active" ? "inactive" : "active" } }).then(reload)}>Toggle</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {data.models.length > 0 ? (
          <form className="mt-5 grid gap-2 border-t border-white/10 pt-5 md:grid-cols-3" onSubmit={(e) => {
            e.preventDefault();
            const form = e.currentTarget;
            const fd = new FormData(form);
            void addVehicle({ data: {
              model: String(fd.get("model")), location: String(fd.get("location")), registration: String(fd.get("registration")),
              color: String(fd.get("color")), year: Number(fd.get("year")), odometer: Number(fd.get("odometer")),
              insurance: String(fd.get("insurance") || ""), puc: String(fd.get("puc") || ""),
            } }).then(() => { form.reset(); setMsg("Vehicle added."); return reload(); }).catch((err: unknown) => setMsg(err instanceof Error ? err.message : "Could not add"));
          }}>
            <select name="model" className="h-11 border border-white/20 bg-obsidian px-2">{data.models.map((m) => <option key={m.slug} value={m.slug}>{m.name}</option>)}</select>
            <select name="location" className="h-11 border border-white/20 bg-obsidian px-2">{data.locations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}</select>
            <input name="registration" placeholder="Registration" className="h-11 border border-white/20 bg-obsidian px-3" required />
            <input name="color" placeholder="Colour" className="h-11 border border-white/20 bg-obsidian px-3" required />
            <input name="year" type="number" placeholder="Year" className="h-11 border border-white/20 bg-obsidian px-3" required />
            <input name="odometer" type="number" placeholder="Odometer" className="h-11 border border-white/20 bg-obsidian px-3" required />
            <input name="insurance" type="date" className="h-11 border border-white/20 bg-obsidian px-3" />
            <input name="puc" type="date" className="h-11 border border-white/20 bg-obsidian px-3" />
            <button className={primaryBtn} type="submit">Add car</button>
          </form>
        ) : null}
      </section>

      {/* Model Images & Tariffs */}
      {data.models.length > 0 ? (
        <section className="space-y-6">
          <h2 className="text-2xl font-extrabold tracking-tight text-paper">Photos & Tariffs</h2>
          {data.models.map((m) => {
            const imgs = data.images.filter((i) => i.model_slug === m.slug);
            return (
              <div key={m.slug} className="space-y-4 border border-white/10 bg-panel p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-lg font-bold tracking-tight text-paper">{m.name}</h3>
                    <p className="text-xs text-silver uppercase tracking-[0.06em]">{m.category} · {m.transmission} · {m.fuel} · {m.seats} seats · {m.active ? "Active" : "Hidden"}</p>
                  </div>
                </div>

                {/* Image gallery manager */}
                <div className="space-y-3 border-t border-white/10 pt-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.06em] text-silver">Model images ({imgs.length})</p>
                  {imgs.length > 0 ? (
                    <div className="flex flex-wrap gap-3">
                      {imgs.map((img) => (
                        <div key={img.id} className="border border-white/15 bg-obsidian p-1.5">
                          <CarImage src={img.url} alt={m.name} className="h-20 w-32 object-cover" />
                          <button
                            type="button"
                            className="mt-1 block w-full text-center text-[11px] text-silver underline hover:text-paper"
                            onClick={() => void deleteModelImage({ data: { id: img.id } }).then(reload).catch((err: unknown) => setMsg(err instanceof Error ? err.message : "Could not remove"))}
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : null}
                  <div className="flex flex-wrap items-center gap-3">
                    <label className={ghostBtn}>
                      <span>Upload photo</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          e.target.value = "";
                          setMsg(`Optimizing photo for ${m.name}…`);
                          void optimizeVehicleImage(file)
                            .then(({ mime, base64 }) =>
                              uploadModelImage({
                                data: {
                                  modelSlug: m.slug,
                                  mime,
                                  base64,
                                  makeHero: imgs.length === 0,
                                },
                              }),
                            )
                            .then(() => {
                              setMsg(`Saved optimized photo for ${m.name} to PostgreSQL.`);
                              return reload();
                            })
                            .catch((err: unknown) =>
                              setMsg(err instanceof Error ? err.message : "Upload failed"),
                            );
                        }}
                      />
                    </label>
                    <form
                      className="flex flex-1 flex-wrap gap-2"
                      onSubmit={(e) => {
                        e.preventDefault();
                        const form = e.currentTarget;
                        const fd = new FormData(form);
                        void addModelImageUrl({ data: { modelSlug: m.slug, url: String(fd.get("url")), makeHero: imgs.length === 0 } })
                          .then(() => { form.reset(); setMsg(`Added image URL for ${m.name}.`); return reload(); })
                          .catch((err: unknown) => setMsg(err instanceof Error ? err.message : "Could not add URL"));
                      }}
                    >
                      <input name="url" placeholder="https://... image URL" className="h-11 min-w-56 flex-1 border border-white/20 bg-obsidian px-3 text-sm" required />
                      <button className={ghostBtn} type="submit">Add URL</button>
                    </form>
                  </div>
                </div>

                {/* Tariff editor */}
                <form className="grid gap-2 border-t border-white/10 pt-4 md:grid-cols-4" onSubmit={(e) => {
                  e.preventDefault();
                  const fd = new FormData(e.currentTarget);
                  const n = (k: string) => Number(fd.get(k));
                  void savePrices({ data: {
                    slug: m.slug, hourlyPaise: n("hourly"), dailyPaise: n("daily"), weeklyPaise: n("weekly"), monthlyPaise: n("monthly"),
                    includedKm: n("km"), extraKmPaise: n("extra"), unlimitedPaise: n("unlimited"), fuelPaise: n("fuel"),
                    weekendPct: n("weekend"), minHours: n("min"), depositPaise: n("deposit"),
                  } }).then(() => setMsg(`${m.name} tariff saved.`));
                }}>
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
              </div>
            );
          })}
        </section>
      ) : null}

      {/* Service / Maintenance */}
      <section className="border border-white/10 bg-panel p-5">
        <h2 className="text-lg font-bold tracking-tight text-paper">Service schedule</h2>
        {data.jobs.length === 0 ? (
          <p className="mt-2 text-sm text-silver">No maintenance windows scheduled.</p>
        ) : (
          <ul className="mt-3 text-sm">{data.jobs.map((j) => (
            <li key={j.id} className="flex flex-wrap gap-3 border-t border-white/10 py-2">
              <span>{j.kind} · {j.status}</span>
              <span className="text-silver">{j.startsAt ? when(j.startsAt) : ""}</span>
              {j.status !== "done" ? <button type="button" className="underline" onClick={() => void finishMaintenance({ data: { id: j.id } }).then(reload)}>Close</button> : null}
            </li>
          ))}</ul>
        )}
        {data.vehicles.length > 0 ? (
          <form className="mt-4 grid gap-2 border-t border-white/10 pt-4 md:grid-cols-4" onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            void addMaintenance({ data: {
              vehicleId: String(fd.get("vehicle")), kind: String(fd.get("kind")), notes: String(fd.get("notes") || ""),
              startsAt: new Date(String(fd.get("starts"))).toISOString(), endsAt: new Date(String(fd.get("ends"))).toISOString(),
            } }).then(reload).catch((err: unknown) => setMsg(err instanceof Error ? err.message : "Could not schedule"));
          }}>
            <select name="vehicle" className="h-11 border border-white/20 bg-obsidian px-2">{data.vehicles.map((v) => <option key={v.id} value={v.id}>{v.registration}</option>)}</select>
            <input name="kind" placeholder="Kind" className="h-11 border border-white/20 bg-obsidian px-3" required />
            <input name="starts" type="datetime-local" className="h-11 border border-white/20 bg-obsidian px-3" required />
            <input name="ends" type="datetime-local" className="h-11 border border-white/20 bg-obsidian px-3" required />
            <input name="notes" placeholder="Notes" className="h-11 border border-white/20 bg-obsidian px-3 md:col-span-3" />
            <button className={primaryBtn} type="submit">Schedule</button>
          </form>
        ) : null}
      </section>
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
      <h1 className="text-4xl font-extrabold tracking-tight text-paper">Bookings</h1>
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
      const locId = String(fd.get("location"));
      const loc = catalog.locations.find((l) => l.id === locId);
      void createDeskBooking({ data: {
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
        seats: "",
      } }).then((res) => onDone(res.public_code)).catch((err: unknown) => onDone(err instanceof Error ? err.message : "Failed"));
    }}>
      <h2 className="text-xl font-bold tracking-tight text-paper md:col-span-3">Telephone booking</h2>
      <select name="slug" className="h-11 border border-white/20 bg-obsidian px-2">{catalog.models.map((m) => <option key={m.slug} value={m.slug}>{m.name}</option>)}</select>
      <select name="location" className="h-11 border border-white/20 bg-obsidian px-2">{catalog.locations.map((l) => <option key={String(l.id)} value={String(l.id)}>{String(l.city)} — {String(l.name)}</option>)}</select>
      <input name="name" placeholder="Guest" className="h-11 border border-white/20 bg-transparent px-3" required />
      <input name="phone" placeholder="Phone" className="h-11 border border-white/20 bg-transparent px-3" required />
      <input name="address" placeholder="Delivery address (if not hub pickup)" className="h-11 border border-white/20 bg-transparent px-3 md:col-span-2" />
      <input name="pickup" type="datetime-local" className="h-11 border border-white/20 bg-transparent px-3" required />
      <input name="return" type="datetime-local" className="h-11 border border-white/20 bg-transparent px-3" required />
      <input name="reference" placeholder="Payment reference, if already paid" className="h-11 border border-white/20 bg-transparent px-3" />
      <button className={primaryBtn} type="submit">Create</button>
    </form>
  );
}

function BookingEditor({ booking, onChange }: { booking: Awaited<ReturnType<typeof opsBooking>>; onChange: () => void }) {
  const [note, setNote] = useState("");
  const [manualRef, setManualRef] = useState("");
  const [viewer, setViewer] = useState<{ title: string; mime: string; base64: string } | null>(null);
  const run = (fn: () => Promise<unknown>) => void fn().then(() => { setNote(""); onChange(); }).catch((err: unknown) => setNote(err instanceof Error ? err.message : "Failed"));
  return (
    <section className="mt-8 border border-white/10 p-4 text-sm">
      <h2 className="text-2xl font-extrabold tracking-tight text-paper">{booking.publicCode}</h2>
      <p className="text-silver">{statusLabel(booking.status)} · {booking.registration ?? "Unassigned"} · {inr(booking.quote.payableNowPaise)} · {booking.customerName} ({booking.customerPhone || "no phone"})</p>
      <p className="text-xs text-silver">
        {booking.city} ({booking.deliveryAddress}) · Hire {when(booking.pickupAt)} → {when(booking.returnAt)}
        {booking.transitHours > 0 ? ` · Blocked ${when(booking.blockStartAt)} → ${when(booking.blockEndAt)}` : ""}
      </p>
      {note ? <p className="mt-2 text-silver">{note}</p> : null}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {booking.status === "payment_due" ? (
          <>
            <input
              value={manualRef}
              onChange={(e) => setManualRef(e.target.value)}
              placeholder="UPI / cash / bank ref (optional)"
              className="h-11 min-w-52 border border-white/20 bg-obsidian px-3 text-sm text-platinum"
            />
            <button className={primaryBtn} type="button" onClick={() => run(() => capturePayment({ data: { id: booking.id, reference: manualRef.trim() } }))}>Confirm payment</button>
          </>
        ) : null}
        {booking.status === "payment_due" ? <button className={ghostBtn} type="button" onClick={() => run(() => failPayment({ data: { id: booking.id } }))}>Payment failed</button> : null}
        {booking.status === "payment_failed" ? <button className={primaryBtn} type="button" onClick={() => run(() => reopenPayment({ data: { id: booking.id } }))}>Reopen payment</button> : null}
        {booking.status === "confirmed" ? <button className={primaryBtn} type="button" onClick={() => run(() => markPreparing({ data: { id: booking.id } }))}>Prepare car</button> : null}
        {booking.status === "handover" ? <button className={primaryBtn} type="button" onClick={() => run(() => deskHandover({ data: { id: booking.id, signerName: booking.customerName } }))}>Release car</button> : null}
        {["reserved", "verification", "verification_rejected", "payment_due", "payment_failed", "confirmed", "preparing", "handover"].includes(booking.status) ? (
          <button className={ghostBtn} type="button" onClick={() => run(() => opsCancel({ data: { id: booking.id } }))}>Cancel</button>
        ) : null}
      </div>

      <ul className="mt-4 space-y-1">{booking.documents.map((d) => (
        <li key={d.id} className="flex flex-wrap items-center gap-2 py-1">
          <span>{d.kind} · {d.status}</span>
          <button
            type="button"
            className="underline"
            onClick={() => {
              void readDocument({ data: { id: d.id } })
                .then((file) => setViewer({ title: `${d.kind} — ${file.filename}`, mime: file.mime, base64: file.base64 }))
                .catch((err: unknown) => setNote(err instanceof Error ? err.message : "Could not open document"));
            }}
          >
            Open
          </button>
          <button type="button" className="underline" onClick={() => run(() => reviewDocument({ data: { id: d.id, decision: "approved", note: "" } }))}>Approve</button>
          <button type="button" className="underline" onClick={() => run(() => reviewDocument({ data: { id: d.id, decision: "rejected", note: "Please upload a clearer copy." } }))}>Reject</button>
        </li>
      ))}</ul>

      {booking.photos.length ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {booking.photos.map((p, i) => (
            <button
              key={p.id}
              type="button"
              className={ghostBtn}
              onClick={() => {
                void readInspectionPhoto({ data: { id: p.id } })
                  .then((file) => setViewer({ title: `${p.phase} photo #${i + 1}`, mime: file.mime, base64: file.base64 }))
                  .catch((err: unknown) => setNote(err instanceof Error ? err.message : "Could not open photo"));
              }}
            >
              {p.phase} #{i + 1}
            </button>
          ))}
        </div>
      ) : null}

      {booking.payments.filter((p) => ["initiated", "reference_submitted"].includes(p.status) && ["settlement", "adjustment", "challan"].includes(p.kind)).map((p) => (
        <div key={p.id} className="mt-3 flex flex-wrap items-center gap-2 border border-white/15 p-2">
          <span>Open {p.kind}: {inr(p.amount_paise)} ({p.status}{p.reference ? ` · ${p.reference}` : ""})</span>
          <button type="button" className={primaryBtn} onClick={() => run(() => confirmSettlementPayment({ data: { id: p.id, reference: p.reference ?? "" } }))}>
            Mark {p.kind} paid
          </button>
        </div>
      ))}

      {["preparing", "handover"].includes(booking.status) ? (
        <DeskSheetForm
          phase="delivery"
          initial={booking.deliverySheet}
          defaultAddress={booking.deliveryAddress}
          onSubmit={(payload) => run(() => recordHandover({ data: { id: booking.id, ...payload } }))}
        />
      ) : null}

      {["active", "returned"].includes(booking.status) ? (
        <DeskSheetForm
          phase="return"
          initial={booking.returnSheet}
          onSubmit={(payload) => run(() => recordReturn({ data: { id: booking.id, ...payload } }))}
        />
      ) : null}

      {booking.status === "inspection" ? (
        <form className="mt-4 grid gap-2 border border-white/15 p-4 md:grid-cols-3" onSubmit={(e) => {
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
            officeSignedBy: String(fd.get("signedBy") || ""),
          } }));
        }}>
          <h3 className="text-lg font-bold tracking-tight text-paper md:col-span-3">Final inspection & settlement</h3>
          <label className="text-xs text-silver">Actual return time (optional)<input name="actualReturn" type="datetime-local" defaultValue={isoToIstLocal(booking.returnAt)} className="mt-1 h-11 w-full border border-white/20 bg-transparent px-2 text-sm text-platinum" /></label>
          <Num name="fuelRefill" label="Fuel refill paise (+₹500 fee auto)" def={0} />
          <Num name="fastag" label="FASTag usage paise" def={0} />
          <Num name="os126" label="Overspeed 126-135 count (₹1,000 ea)" def={0} />
          <Num name="os136" label="Overspeed >135 count (₹2,500 ea)" def={0} />
          <label className="flex items-center gap-2 text-xs text-silver pt-5"><input name="dirty" type="checkbox" /> Returned dirty (smoking/alcohol/pets/soil)</label>
          <Num name="cleaning" label="Cleaning override paise (0 = default)" def={0} />
          <Num name="damage" label="New damage paise" def={0} />
          <Num name="downtimeDays" label="Damage downtime days" def={0} />
          <Num name="challan" label="Traffic challan paise" def={0} />
          <Num name="other" label="Other charges paise" def={0} />
          <label className="text-xs text-silver">Desk signature<input name="signedBy" defaultValue={booking.returnSheet?.officeSignedBy ?? ""} placeholder="Operator name" className="mt-1 h-11 w-full border border-white/20 bg-transparent px-2 text-sm text-platinum" /></label>
          <input name="remarks" placeholder="Inspection / damage remarks" className="h-11 border border-white/20 bg-transparent px-3 md:col-span-2" />
          <button className={primaryBtn} type="submit">Finalise settlement</button>
        </form>
      ) : null}

      {["active", "returned", "inspection", "settlement", "deposit_refund", "completed"].includes(booking.status) ? (
        <form className="mt-4 grid gap-2 border border-white/15 p-3 md:grid-cols-4" onSubmit={(e) => {
          e.preventDefault();
          const fd = new FormData(e.currentTarget);
          run(() => recordChallan({ data: {
            id: booking.id,
            amountPaise: Number(fd.get("amount") || 0),
            reference: String(fd.get("reference") || ""),
            note: String(fd.get("note") || ""),
          } }));
        }}>
          <p className="text-xs text-silver md:col-span-4">Post-return or active traffic challan</p>
          <input name="amount" type="number" placeholder="Challan paise" className="h-11 border border-white/20 bg-transparent px-3" required />
          <input name="reference" placeholder="E-challan number" className="h-11 border border-white/20 bg-transparent px-3" />
          <input name="note" placeholder="Violation details & date" className="h-11 border border-white/20 bg-transparent px-3" required />
          <button className={ghostBtn} type="submit">Add challan</button>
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

      <div className="mt-6 text-ink">
        <HandoverSheetDocument booking={booking} />
      </div>

      {viewer ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="max-h-[90vh] max-w-3xl overflow-auto border border-white/20 bg-obsidian p-4 text-platinum">
            <div className="mb-3 flex items-center justify-between gap-4">
              <p className="text-sm">{viewer.title}</p>
              <button type="button" className={ghostBtn} onClick={() => setViewer(null)}>Close</button>
            </div>
            {viewer.mime === "application/pdf" ? (
              <iframe title={viewer.title} src={`data:application/pdf;base64,${viewer.base64}`} className="h-[75vh] w-[75vw] max-w-2xl bg-paper" />
            ) : (
              <img src={`data:${viewer.mime};base64,${viewer.base64}`} alt={viewer.title} className="max-h-[75vh] w-auto object-contain" />
            )}
          </div>
        </div>
      ) : null}
    </section>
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
      <h1 className="text-4xl font-extrabold tracking-tight text-paper">Pricing</h1>
      <form className="grid gap-2 md:grid-cols-3" onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        const n = (k: string) => Number(fd.get(k));
        void savePolicies({ data: {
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
          support_email: String(fd.get("email")),
        } }).then(() => setMsg("Policies saved"));
      }}>
        <Num name="deliveryRate" label="Delivery paise / km" def={p.delivery_rate_per_km_paise} />
        <Num name="deposit" label="Default deposit paise" def={p.default_deposit_paise} />
        <Num name="fuelFee" label="Fuel service fee paise" def={p.fuel_service_fee_paise} />
        <Num name="speedLimit" label="Speed limit km/h" def={p.speed_limit_kmh} />
        <Num name="speedTier1Max" label="Tier 1 max km/h" def={p.speed_tier1_max_kmh} />
        <Num name="speedTier1Fee" label="Overspeed tier 1 paise" def={p.speed_tier1_fee_paise} />
        <Num name="speedTier2Fee" label="Overspeed tier 2 paise" def={p.speed_tier2_fee_paise} />
        <Num name="cleaning" label="Cleaning fee paise" def={p.cleaning_fee_paise} />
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
        <h2 className="text-xl font-bold tracking-tight text-paper md:col-span-4">Coupons</h2>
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
        <h2 className="text-xl font-bold tracking-tight text-paper md:col-span-4">Seasons</h2>
        <ul className="text-sm md:col-span-4">{data.seasons.map((s) => <li key={String(s.id)}>{String(s.name)} · {String(s.surcharge_pct)}%</li>)}</ul>
        <input name="name" placeholder="Name" className="h-11 border border-white/20 bg-transparent px-3" required />
        <input name="starts" type="date" className="h-11 border border-white/20 bg-transparent px-3" required />
        <input name="ends" type="date" className="h-11 border border-white/20 bg-transparent px-3" required />
        <input name="pct" type="number" placeholder="%" className="h-11 border border-white/20 bg-transparent px-3" required />
        <button className={primaryBtn} type="submit">Save season</button>
      </form>
      <form className="space-y-2 border-t border-white/10 pt-4" onSubmit={(e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const fd = new FormData(form);
        void setInvite({ data: { code: String(fd.get("code") || "") } })
          .then(() => { form.reset(); setMsg("Invite code updated (stored hashed)"); return opsCatalog(); })
          .then(setData)
          .catch((err: unknown) => setMsg(err instanceof Error ? err.message : "Could not update invite code"));
      }}>
        <p className="text-sm text-silver">
          Admin invite code: {data.inviteConfigured ? "configured (hashed on server)" : "not set"}
        </p>
        <div className="flex flex-wrap gap-2">
          <input name="code" type="password" minLength={10} placeholder="New invite code (10+ chars)" className="h-11 border border-white/20 bg-transparent px-3" required />
          <button className={ghostBtn} type="submit">Set invite code</button>
        </div>
      </form>
      <RazorpaySettingsCard initial={data.razorpay} onSaved={(next) => setData({ ...data, razorpay: next })} onMessage={setMsg} />
    </div>
  );
}

function RazorpaySettingsCard({
  initial,
  onSaved,
  onMessage,
}: {
  initial: Awaited<ReturnType<typeof opsCatalog>>["razorpay"];
  onSaved: (cfg: Awaited<ReturnType<typeof opsCatalog>>["razorpay"]) => void;
  onMessage: (m: string) => void;
}) {
  const [enabled, setEnabled] = useState(initial.enabled);
  const [keyId, setKeyId] = useState(initial.keyId);
  const [webhookSecret, setWebhookSecret] = useState("");
  const [busy, setBusy] = useState(false);

  return (
    <section className="space-y-3 border border-white/10 bg-panel p-5">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-paper">Online Payments (Optional Razorpay)</h2>
        <p className="mt-1 text-xs text-silver">
          Status: <strong className="text-paper">{initial.configured ? "Enabled" : "Manual desk confirmation active"}</strong>.
          No environment variables required — enable only when live Razorpay credentials are ready. Secrets are stored in PostgreSQL and never echoed back.
        </p>
      </div>
      <form
        className="grid gap-3 md:grid-cols-3"
        onSubmit={(e) => {
          e.preventDefault();
          setBusy(true);
          void saveRazorpayConfig({
            data: { enabled, keyId: keyId.trim(), webhookSecret: webhookSecret.trim() },
          })
            .then((next) => {
              setWebhookSecret("");
              setEnabled(next.enabled);
              setKeyId(next.keyId);
              onSaved(next);
              onMessage(next.configured ? "Razorpay enabled." : "Saved. Manual payment recording remains active.");
            })
            .catch((err: unknown) => onMessage(err instanceof Error ? err.message : "Could not save Razorpay settings"))
            .finally(() => setBusy(false));
        }}
      >
        <label className="flex items-center gap-2 text-sm text-platinum md:col-span-3">
          <input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} />
          Enable Razorpay webhook verification
        </label>
        <label className="text-xs text-silver">
          Razorpay Key ID
          <input
            value={keyId}
            onChange={(e) => setKeyId(e.target.value)}
            placeholder="rzp_live_..."
            className="mt-1 h-11 w-full border border-white/20 bg-obsidian px-3 text-sm text-platinum"
          />
        </label>
        <label className="text-xs text-silver">
          Webhook Secret ({initial.hasWebhookSecret ? "stored — leave blank to keep" : "not set"})
          <input
            type="password"
            value={webhookSecret}
            onChange={(e) => setWebhookSecret(e.target.value)}
            placeholder={initial.hasWebhookSecret ? "••••••••" : "Enter webhook secret"}
            className="mt-1 h-11 w-full border border-white/20 bg-obsidian px-3 text-sm text-platinum"
          />
        </label>
        <div className="flex items-end gap-2">
          <button className={primaryBtn} disabled={busy} type="submit">{busy ? "Saving…" : "Save payment settings"}</button>
        </div>
      </form>
    </section>
  );
}

async function optimizeVehicleImage(file: File): Promise<{ mime: "image/webp" | "image/jpeg"; base64: string }> {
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
  const preferredMime: "image/webp" | "image/jpeg" = "image/webp";
  let dataUrl = canvas.toDataURL(preferredMime, 0.82);
  let mime: "image/webp" | "image/jpeg" = preferredMime;
  if (!dataUrl.startsWith("data:image/webp")) {
    dataUrl = canvas.toDataURL("image/jpeg", 0.84);
    mime = "image/jpeg";
  }
  const base64 = dataUrl.includes(",") ? dataUrl.split(",")[1] : dataUrl;
  return { mime, base64 };
}

function Places() {
  const [data, setData] = useState<Awaited<ReturnType<typeof opsCatalog>> | null>(null);
  useEffect(() => { void opsCatalog().then(setData); }, []);
  if (!data) return <p>…</p>;
  return (
    <div className="space-y-6">
      <h1 className="text-4xl font-extrabold tracking-tight text-paper">Places</h1>
      <p className="text-xs text-silver">Only the Coimbatore RS Puram hub is active by default. Enable Chennai, Bengaluru, or add cities below. Outstation round-trip rate: <span className="font-semibold text-paper tabular-nums">{inr(data.policy.delivery_rate_per_km_paise)}/km</span> each way.</p>
      <div className="space-y-4">
        {data.locations.map((l) => (
          <form key={l.id} className="grid gap-2 border border-white/10 bg-panel p-4 md:grid-cols-4" onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            void saveLocation({ data: {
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
              active: fd.get("active") === "on",
            } }).then(() => opsCatalog()).then(setData);
          }}>
            <div className="flex flex-wrap items-center justify-between gap-2 md:col-span-4">
              <span className="text-sm font-bold text-paper">{l.city} — {l.name}</span>
              <span className="text-xs font-semibold uppercase tracking-[0.08em] text-silver tabular-nums">
                {l.is_hub ? "Physical hub (free pickup)" : `${l.active ? "Active" : "Inactive"} · ${inr(l.distance_km * data.policy.delivery_rate_per_km_paise)} each way (${inr(l.distance_km * data.policy.delivery_rate_per_km_paise * 2)} round trip)`}
              </span>
            </div>
            <input name="city" defaultValue={l.city} className="h-10 border border-white/20 bg-obsidian px-2 text-sm" required />
            <input name="name" defaultValue={l.name} className="h-10 border border-white/20 bg-obsidian px-2 text-sm" required />
            <input name="address" defaultValue={l.address} className="h-10 border border-white/20 bg-obsidian px-2 text-sm md:col-span-2" required />
            <Num name="distance" label="One-way km" def={l.distance_km} />
            <Num name="transit" label="Transit hours" def={l.transit_hours} />
            <Num name="fee" label="One-way fee paise" def={l.delivery_fee_paise} />
            <div className="flex items-end gap-3 text-xs">
              <label className="flex items-center gap-1"><input name="isHub" type="checkbox" defaultChecked={l.is_hub} /> Hub</label>
              <label className="flex items-center gap-1"><input name="active" type="checkbox" defaultChecked={l.active} /> Active</label>
            </div>
            <input name="open" defaultValue={l.operating_open} className="h-10 border border-white/20 bg-obsidian px-2 text-sm" />
            <input name="close" defaultValue={l.operating_close} className="h-10 border border-white/20 bg-obsidian px-2 text-sm" />
            <button className={ghostBtn} type="submit">Update city</button>
          </form>
        ))}
      </div>
      <form className="grid gap-2 border-t border-white/10 pt-4 md:grid-cols-3" onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        void saveLocation({ data: {
          id: "", city: String(fd.get("city")), name: String(fd.get("name")), address: String(fd.get("address")),
          lat: Number(fd.get("lat")), lng: Number(fd.get("lng")),
          isHub: false,
          distanceKm: Number(fd.get("distance") || 0),
          transitHours: Number(fd.get("transit") || 0),
          deliveryFeePaise: Number(fd.get("fee") || 0),
          open: String(fd.get("open")), close: String(fd.get("close")), active: true,
        } }).then(() => opsCatalog()).then(setData);
      }}>
        <h2 className="text-xl font-bold tracking-tight text-paper md:col-span-3">Add delivery city</h2>
        <input name="city" placeholder="City" className="h-11 border border-white/20 bg-transparent px-3" required />
        <input name="name" placeholder="Delivery label" className="h-11 border border-white/20 bg-transparent px-3" required />
        <input name="address" placeholder="Dispatch note / base address" className="h-11 border border-white/20 bg-transparent px-3" required />
        <input name="lat" placeholder="Lat" className="h-11 border border-white/20 bg-transparent px-3" required />
        <input name="lng" placeholder="Lng" className="h-11 border border-white/20 bg-transparent px-3" required />
        <input name="distance" type="number" placeholder="One-way km from hub" className="h-11 border border-white/20 bg-transparent px-3" required />
        <input name="transit" type="number" placeholder="Road transit hours each way" className="h-11 border border-white/20 bg-transparent px-3" required />
        <input name="fee" type="number" placeholder="Fallback fee paise (optional)" defaultValue={0} className="h-11 border border-white/20 bg-transparent px-3" />
        <input name="open" defaultValue="06:00" className="h-11 border border-white/20 bg-transparent px-3" />
        <input name="close" defaultValue="22:00" className="h-11 border border-white/20 bg-transparent px-3" />
        <button className={primaryBtn} type="submit">Add city</button>
      </form>
    </div>
  );
}

function People() {
  const [data, setData] = useState<Awaited<ReturnType<typeof opsCustomers>> | null>(null);
  const [msg, setMsg] = useState("");
  useEffect(() => { void opsCustomers().then(setData); }, []);
  if (!data) return <p>…</p>;
  return (
    <div>
      <h1 className="text-4xl font-extrabold tracking-tight text-paper">People</h1>
      {msg ? <p className="mt-2 text-sm text-silver">{msg}</p> : null}
      <h2 className="mt-6 text-xl font-bold tracking-tight text-paper">Documents waiting</h2>
      <ul className="text-sm">{data.queue.map((d) => <li key={d.id}><Link to="/ops" search={{ section: "bookings", id: d.booking_id }}>{d.public_code} · {d.kind}</Link></li>)}</ul>
      <h2 className="mt-6 text-xl font-bold tracking-tight text-paper">Accounts</h2>
      <ul className="mt-2 divide-y divide-white/10 text-sm">
        {data.people.map((p) => (
          <li key={p.user_id} className="flex flex-wrap items-center justify-between gap-2 py-2">
            <span>{p.display_name} · {p.email} · {p.phone} · {p.trips} trips · <strong className="font-medium capitalize">{p.role}</strong></span>
            <button
              type="button"
              className={ghostBtn}
              onClick={() => {
                const nextRole = p.role === "admin" ? "customer" : "admin";
                setMsg("");
                void setUserRole({ data: { userId: p.user_id, role: nextRole } })
                  .then(() => opsCustomers())
                  .then(setData)
                  .catch((err: unknown) => setMsg(err instanceof Error ? err.message : "Could not update role"));
              }}
            >
              {p.role === "admin" ? "Remove admin" : "Make admin"}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function SupportDesk() {
  const [rows, setRows] = useState<Awaited<ReturnType<typeof opsSupport>>>([]);
  useEffect(() => { void opsSupport().then(setRows); }, []);
  return (
    <div>
      <h1 className="text-4xl font-extrabold tracking-tight text-paper">Support</h1>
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
