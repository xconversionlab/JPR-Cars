import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  BadgeIndianRupee,
  CalendarCheck2,
  Car,
  ExternalLink,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  MapPin,
  Menu,
  Plug,
  Search,
  Users,
  X,
} from "lucide-react";
import {
  addMaintenance,
  addModelImageUrl,
  addVehicle,
  approveOutstationBooking,
  bootstrapAdmin,
  capturePayment,
  claimDesk,
  confirmSettlementPayment,
  createDeskBooking,
  deleteModelImage,
  decideExtension,
  deskHandover,
  exportLedger,
  failPayment,
  finishMaintenance,
  getAdminAuthStatus,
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
  saveNotificationConfig,
  savePolicies,
  savePrices,
  saveRazorpayConfig,
  saveSeason,
  saveSmsConfig,
  setInvite,
  setUserRole,
  setVehicleStatus,
  settleBooking,
  uploadModelImage,
} from "@/lib/jpr/api";
import { authClient, signOut } from "@/lib/auth/client";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { inr, isoToIstLocal, istLocalToIso, statusLabel, when } from "@/lib/jpr/format";
import { DeskSheetForm, HandoverSheetDocument } from "@/components/jpr/handover-sheet";
import { BrandLogo, CarImage, lightBtn } from "@/components/jpr/shell";

const primaryBtn = `${lightBtn} whitespace-nowrap shrink-0`;
const ghostBtn =
  "inline-flex h-11 shrink-0 whitespace-nowrap items-center justify-center border border-white/15 bg-transparent px-4 text-sm font-semibold tracking-[0.01em] text-platinum transition-colors hover:border-silver hover:bg-white/5 disabled:opacity-40";
const inputCls =
  "h-11 w-full border border-white/15 bg-obsidian px-3 text-sm text-platinum outline-none transition-colors placeholder:text-silver/45 focus:border-paper";

type Section = "desk" | "fleet" | "bookings" | "pricing" | "places" | "people" | "support" | "integrations";

const NAV_ITEMS: { key: Section; label: string; icon: typeof LayoutDashboard }[] = [
  { key: "desk", label: "Desk", icon: LayoutDashboard },
  { key: "fleet", label: "Fleet", icon: Car },
  { key: "bookings", label: "Bookings", icon: CalendarCheck2 },
  { key: "pricing", label: "Pricing", icon: BadgeIndianRupee },
  { key: "places", label: "Places", icon: MapPin },
  { key: "people", label: "People", icon: Users },
  { key: "support", label: "Support", icon: LifeBuoy },
  { key: "integrations", label: "Integrations", icon: Plug },
];

const SECTIONS = NAV_ITEMS.map((n) => n.key);

function readSearch(search: Record<string, unknown>): { section: Section; id: string; status?: string } {
  const section = search.section;
  return {
    section: SECTIONS.includes(section as Section) ? (section as Section) : "desk",
    id: typeof search.id === "string" ? search.id : "",
    status: typeof search.status === "string" ? search.status : undefined,
  };
}

function errMsg(err: unknown, fallback: string) {
  return err instanceof Error ? err.message : fallback;
}

function locTitle(city: string, name: string) {
  return name && name !== city ? `${city} — ${name}` : city;
}

function Notice({ message, tone = "ok" }: { message: string; tone?: "ok" | "error" }) {
  if (!message) return null;
  return (
    <div
      className={`border px-4 py-2.5 text-sm ${
        tone === "error"
          ? "border-rose-500/40 bg-rose-950/30 text-rose-200"
          : "border-emerald-500/35 bg-emerald-950/25 text-emerald-200"
      }`}
    >
      {message}
    </div>
  );
}

export const Route = createFileRoute("/admin")({
  validateSearch: readSearch,
  head: () => ({
    meta: [
      { title: "Admin — JPR Cars" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  const { user, isPending } = useCurrentUserState();
  const userId = user?.id ?? "";
  const search = Route.useSearch();
  const [access, setAccess] = useState<Awaited<ReturnType<typeof getOpsAccess>> | null>(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    if (!userId) {
      setAccess(null);
      return;
    }
    void getOpsAccess()
      .then(setAccess)
      .catch((err: unknown) => setError(errMsg(err, "Could not load administrator access.")));
  }, [userId]);

  if (isPending) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-obsidian px-4 text-sm text-silver">
        Checking administrator session…
      </main>
    );
  }

  if (!user) {
    return <AdminSignInScreen />;
  }

  const activeNav = NAV_ITEMS.find((n) => n.key === search.section) ?? NAV_ITEMS[0];

  return (
    <div className="flex min-h-screen bg-obsidian text-platinum">
      {/* Desktop Sidebar */}
      <aside className="hidden w-60 shrink-0 flex-col border-r border-white/10 bg-panel lg:flex">
        <div className="flex h-16 items-center border-b border-white/10 px-5">
          <Link to="/" className="shrink-0 transition-opacity hover:opacity-90">
            <BrandLogo className="h-9" />
          </Link>
        </div>

        <nav className="flex-1 space-y-0.5 px-3 py-4">
          {NAV_ITEMS.map(({ key, label, icon: Icon }) => {
            const active = search.section === key;
            return (
              <Link
                key={key}
                to="/admin"
                search={{ section: key, id: "" }}
                className={`flex items-center gap-3 px-3 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-white/10 font-semibold text-paper"
                    : "text-silver/80 hover:bg-white/5 hover:text-paper"
                }`}
              >
                <Icon className="size-4 shrink-0" strokeWidth={1.75} />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="space-y-2 border-t border-white/10 p-4 text-xs">
          <div className="truncate px-2 text-silver/75">{user.primaryEmail || user.displayName || "Administrator"}</div>
          <Link
            to="/"
            className="flex items-center gap-2 px-2 py-2 font-medium text-silver transition-colors hover:text-paper"
          >
            <ExternalLink className="size-3.5" />
            View storefront
          </Link>
          <button
            type="button"
            className="flex w-full items-center gap-2 px-2 py-2 font-medium text-silver transition-colors hover:text-paper"
            onClick={() => void signOut("/admin")}
          >
            <LogOut className="size-3.5" />
            Sign out
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/70" onClick={() => setDrawerOpen(false)} />
          <aside className="relative z-10 flex w-64 flex-col border-r border-white/10 bg-panel">
            <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
              <BrandLogo className="h-8" />
              <button
                type="button"
                className="inline-flex h-9 w-9 items-center justify-center border border-white/15 text-platinum"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close navigation"
              >
                <X className="size-4" />
              </button>
            </div>
            <nav className="flex-1 space-y-0.5 px-3 py-4">
              {NAV_ITEMS.map(({ key, label, icon: Icon }) => {
                const active = search.section === key;
                return (
                  <Link
                    key={key}
                    to="/admin"
                    search={{ section: key, id: "" }}
                    onClick={() => setDrawerOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2.5 text-sm font-medium ${
                      active ? "bg-white/10 font-semibold text-paper" : "text-silver hover:bg-white/5 hover:text-paper"
                    }`}
                  >
                    <Icon className="size-4 shrink-0" strokeWidth={1.75} />
                    <span>{label}</span>
                  </Link>
                );
              })}
            </nav>
            <div className="border-t border-white/10 p-4 text-xs">
              <Link to="/" className="flex items-center gap-2 py-2 text-silver hover:text-paper">
                <ExternalLink className="size-3.5" /> View storefront
              </Link>
              <button
                type="button"
                className="flex w-full items-center gap-2 py-2 text-silver hover:text-paper"
                onClick={() => void signOut("/admin")}
              >
                <LogOut className="size-3.5" /> Sign out
              </button>
            </div>
          </aside>
        </div>
      ) : null}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-white/10 bg-obsidian/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center border border-white/15 text-platinum lg:hidden"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation"
            >
              <Menu className="size-4" />
            </button>
            <div className="flex min-w-0 items-center gap-2 text-sm">
              <span className="text-silver/60">Admin</span>
              <span className="text-silver/40">/</span>
              <span className="truncate font-semibold text-paper">{activeNav.label}</span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <Link
              to="/"
              className="hidden h-9 items-center gap-1.5 whitespace-nowrap border border-white/15 px-3 text-xs font-semibold text-silver transition-colors hover:border-paper hover:text-paper sm:inline-flex"
            >
              <ExternalLink className="size-3.5" />
              Storefront
            </Link>
            <button
              type="button"
              className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap border border-white/15 px-3 text-xs font-semibold text-silver transition-colors hover:border-paper hover:text-paper"
              onClick={() => void signOut("/admin")}
            >
              <LogOut className="size-3.5" />
              Sign out
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
          {error ? (
            <div className="mb-6">
              <Notice message={error} tone="error" />
            </div>
          ) : null}
          {!access && !error ? <p className="text-sm text-silver">Loading desk…</p> : null}
          {access && access.role !== "admin" ? (
            <div className="max-w-md space-y-4 border border-white/10 bg-panel p-6">
              <h1 className="text-3xl font-extrabold tracking-tight">Administrator Access</h1>
              {access.emailAuthorized ? (
                <form
                  className="space-y-3"
                  onSubmit={(e) => {
                    e.preventDefault();
                    setError("");
                    void claimDesk({ data: { code: "" } })
                      .then(() => getOpsAccess())
                      .then(setAccess)
                      .catch((err: unknown) => setError(errMsg(err, "Could not activate")));
                  }}
                >
                  <p className="text-sm text-silver">Your email is authorised for administrator access.</p>
                  <button className={primaryBtn} type="submit">Activate admin access</button>
                </form>
              ) : access.setupConfigured ? (
                <form
                  className="space-y-3"
                  onSubmit={(e) => {
                    e.preventDefault();
                    setError("");
                    void claimDesk({ data: { code } })
                      .then(() => getOpsAccess())
                      .then(setAccess)
                      .catch((err: unknown) => setError(errMsg(err, "Could not verify code")));
                  }}
                >
                  <p className="text-sm text-silver">Enter the administrator setup or invite code.</p>
                  <input
                    type="password"
                    className={inputCls}
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="Setup or invite code"
                    required
                  />
                  <button className={primaryBtn} type="submit">Verify and join</button>
                </form>
              ) : (
                <p className="text-sm text-silver">
                  This account does not have administrator privileges. Sign in with an administrator account or ask an existing admin to promote you.
                </p>
              )}
            </div>
          ) : null}

          {access?.role === "admin" && search.section === "desk" ? <Desk /> : null}
          {access?.role === "admin" && search.section === "fleet" ? <Fleet /> : null}
          {access?.role === "admin" && search.section === "bookings" ? (
            <Bookings id={search.id} initialStatus={search.status ?? ""} />
          ) : null}
          {access?.role === "admin" && search.section === "pricing" ? <Pricing /> : null}
          {access?.role === "admin" && search.section === "places" ? <Places /> : null}
          {access?.role === "admin" && search.section === "people" ? <People /> : null}
          {access?.role === "admin" && search.section === "support" ? <SupportDesk /> : null}
          {access?.role === "admin" && search.section === "integrations" ? <Integrations /> : null}
        </main>
      </div>
    </div>
  );
}

function AdminSignInScreen() {
  const [status, setStatus] = useState<Awaited<ReturnType<typeof getAdminAuthStatus>> | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [setupCode, setSetupCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    void getAdminAuthStatus()
      .then(setStatus)
      .catch(() => setStatus({ hasAdmin: true, envEmailConfigured: false, setupCodeConfigured: false }));
  }, []);

  const showBootstrap = status !== null && !status.hasAdmin;

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await authClient.signIn.email({ email: email.trim().toLowerCase(), password });
      if (res.error) {
        setError(res.error.message || "Invalid email or password.");
      } else {
        window.location.href = "/admin";
      }
    } catch (err) {
      setError(errMsg(err, "Could not sign in."));
    } finally {
      setBusy(false);
    }
  };

  const handleBootstrap = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await bootstrapAdmin({
        data: {
          name: name.trim(),
          email: email.trim().toLowerCase(),
          password,
          setupCode: setupCode.trim(),
        },
      });
      const res = await authClient.signIn.email({ email: email.trim().toLowerCase(), password });
      if (res.error) {
        setError(res.error.message || "Admin created. Please sign in.");
      } else {
        window.location.href = "/admin";
      }
    } catch (err) {
      setError(errMsg(err, "Could not complete initial setup."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-obsidian px-4 py-12 text-platinum">
      <div className="w-full max-w-md border border-white/10 bg-panel p-8">
        <Link to="/" className="inline-block">
          <BrandLogo className="h-10" />
        </Link>
        <p className="mt-6 text-xs font-bold tracking-[0.2em] text-silver uppercase">Operations Console</p>
        <h1 className="mt-1.5 text-3xl font-extrabold tracking-tight text-paper">
          {showBootstrap ? "Initial Admin Setup" : "Administrator Sign In"}
        </h1>
        <p className="mt-2 text-xs text-silver">
          {showBootstrap
            ? "Create the primary administrator account. Public customer sign-up is disabled."
            : "Restricted console for JPR Cars operations staff. Customers book directly without an account."}
        </p>

        {showBootstrap ? (
          <form className="mt-6 space-y-4" onSubmit={handleBootstrap}>
            <label className="block text-xs text-silver">
              Full name
              <input className={`mt-1.5 ${inputCls}`} value={name} onChange={(e) => setName(e.target.value)} required />
            </label>
            <label className="block text-xs text-silver">
              Admin email
              <input type="email" className={`mt-1.5 ${inputCls}`} value={email} onChange={(e) => setEmail(e.target.value)} required />
            </label>
            <label className="block text-xs text-silver">
              Password (8+ characters)
              <input type="password" minLength={8} className={`mt-1.5 ${inputCls}`} value={password} onChange={(e) => setPassword(e.target.value)} required />
            </label>
            {status?.setupCodeConfigured ? (
              <label className="block text-xs text-silver">
                Setup code
                <input type="password" className={`mt-1.5 ${inputCls}`} value={setupCode} onChange={(e) => setSetupCode(e.target.value)} required />
              </label>
            ) : null}
            {error ? <Notice message={error} tone="error" /> : null}
            <button type="submit" className={`${primaryBtn} w-full`} disabled={busy}>
              {busy ? "Creating…" : "Create administrator & enter"}
            </button>
          </form>
        ) : (
          <form className="mt-6 space-y-4" onSubmit={handleSignIn}>
            <label className="block text-xs text-silver">
              Email
              <input type="email" className={`mt-1.5 ${inputCls}`} value={email} onChange={(e) => setEmail(e.target.value)} required />
            </label>
            <label className="block text-xs text-silver">
              Password
              <input type="password" className={`mt-1.5 ${inputCls}`} value={password} onChange={(e) => setPassword(e.target.value)} required />
            </label>
            {error ? <Notice message={error} tone="error" /> : null}
            <button type="submit" className={`${primaryBtn} w-full`} disabled={busy}>
              {busy ? "Signing in…" : "Sign in"}
            </button>
          </form>
        )}

        <div className="mt-6 border-t border-white/10 pt-4 text-xs text-silver">
          <Link to="/" className="underline hover:text-paper">
            ← Return to storefront
          </Link>
        </div>
      </div>
    </div>
  );
}

function Desk() {
  const [data, setData] = useState<Awaited<ReturnType<typeof opsOverview>> | null>(null);
  const [loadErr, setLoadErr] = useState("");
  const [from, setFrom] = useState("2026-12-01");
  const [to, setTo] = useState("2027-01-01");
  const [exporting, setExporting] = useState(false);
  const [notice, setNotice] = useState<{ msg: string; tone: "ok" | "error" }>({ msg: "", tone: "ok" });

  useEffect(() => {
    void opsOverview()
      .then(setData)
      .catch((err: unknown) => setLoadErr(errMsg(err, "Could not load overview.")));
  }, []);

  if (loadErr) return <Notice message={loadErr} tone="error" />;
  if (!data) return <p className="text-sm text-silver">Loading overview…</p>;

  const util = data.fleet ? Math.round((data.onRent / data.fleet) * 100) : 0;
  const cards: { label: string; value: string; toSection: Section; status?: string }[] = [
    { label: "Awaiting approval", value: String(data.awaitingApproval), toSection: "bookings", status: "awaiting_approval" },
    { label: "Payments captured", value: inr(data.capturedPaise), toSection: "bookings", status: "confirmed" },
    { label: "Deposits held", value: inr(data.depositsHeldPaise), toSection: "bookings", status: "active" },
    { label: "On the road", value: String(data.active), toSection: "bookings", status: "active" },
    { label: "Upcoming", value: String(data.upcoming), toSection: "bookings", status: "confirmed" },
    { label: "Fleet on rent now", value: `${util}%`, toSection: "fleet" },
    { label: "Unconfirmed payments", value: inr(data.outstandingPaise), toSection: "bookings", status: "payment_due" },
    { label: "Refunds waiting", value: inr(data.refundsPaise), toSection: "bookings", status: "deposit_refund" },
  ];

  return (
    <div>
      <p className="text-xs font-bold tracking-[0.2em] text-silver uppercase">Overview</p>
      <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-paper sm:text-4xl">Desk</h1>

      <div className="mt-6 grid gap-px border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <Link
            key={c.label}
            to="/admin"
            search={{ section: c.toSection, id: "", status: c.status }}
            className="bg-panel p-5 transition-colors hover:bg-white/[0.04]"
          >
            <p className="text-xs font-semibold tracking-[0.06em] text-silver/85 uppercase">{c.label}</p>
            <p className="mt-2 text-2xl font-extrabold tracking-tight text-paper tabular-nums">{c.value}</p>
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <div className="border border-white/10 bg-panel p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-bold tracking-tight text-paper">Popular cars</h2>
            <Link to="/admin" search={{ section: "fleet", id: "" }} className="text-xs text-silver underline hover:text-paper">
              Manage fleet
            </Link>
          </div>
          {data.popular.length === 0 ? (
            <p className="mt-3 text-sm text-silver">No bookings recorded yet.</p>
          ) : (
            <ul className="mt-3 divide-y divide-white/10 text-sm">
              {data.popular.map((p) => (
                <li key={p.model_slug} className="flex justify-between py-2">
                  <span>{p.model_name}</span>
                  <span className="font-semibold text-silver tabular-nums">{p.n}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="border border-white/10 bg-panel p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-bold tracking-tight text-paper">Documents expiring</h2>
            <Link to="/admin" search={{ section: "fleet", id: "" }} className="text-xs text-silver underline hover:text-paper">
              View vehicles
            </Link>
          </div>
          {data.expiring.length === 0 ? (
            <p className="mt-3 text-sm text-silver">No expiring vehicle documents.</p>
          ) : (
            <ul className="mt-3 divide-y divide-white/10 text-sm tabular-nums">
              {data.expiring.map((v) => (
                <li key={v.id} className="py-2">
                  <span className="font-semibold text-paper">{v.registration}</span>
                  <span className="ml-2 text-xs text-silver">Insurance {v.insurance_expires} · PUC {v.puc_expires}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <section className="mt-8 border border-white/10 bg-panel p-5">
        <h2 className="text-lg font-bold tracking-tight text-paper">Excel & CSV Ledger Export</h2>
        <p className="mt-1 text-xs text-silver">
          Generates a 4-sheet .xlsx workbook (Summary, Bookings, Payments & Refunds, Fleet Utilisation) plus a formula-safe CSV.
        </p>
        <form
          className="mt-4 flex flex-wrap items-end gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            setExporting(true);
            setNotice({ msg: "", tone: "ok" });
            void exportLedger({ data: { from: new Date(from).toISOString(), to: new Date(to).toISOString() } })
              .then((file) => {
                downloadBase64("jpr-report.xlsx", file.xlsxBase64, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
                download("jpr-bookings.csv", file.csv, "text/csv;charset=utf-8");
                setNotice({ msg: "Downloaded jpr-report.xlsx and jpr-bookings.csv.", tone: "ok" });
              })
              .catch((err: unknown) => setNotice({ msg: errMsg(err, "Export failed"), tone: "error" }))
              .finally(() => setExporting(false));
          }}
        >
          <label className="text-xs text-silver">
            From
            <input type="date" className={`mt-1 block w-auto ${inputCls}`} value={from} onChange={(e) => setFrom(e.target.value)} />
          </label>
          <label className="text-xs text-silver">
            To
            <input type="date" className={`mt-1 block w-auto ${inputCls}`} value={to} onChange={(e) => setTo(e.target.value)} />
          </label>
          <button className={primaryBtn} disabled={exporting} type="submit">
            {exporting ? "Generating…" : "Download XLSX & CSV"}
          </button>
        </form>
        <div className="mt-3">
          <Notice message={notice.msg} tone={notice.tone} />
        </div>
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

type FleetModel = Awaited<ReturnType<typeof opsFleet>>["models"][number];

function Fleet() {
  const [data, setData] = useState<Awaited<ReturnType<typeof opsFleet>> | null>(null);
  const [notice, setNotice] = useState<{ msg: string; tone: "ok" | "error" }>({ msg: "", tone: "ok" });
  const [editingModel, setEditingModel] = useState<FleetModel | null>(null);

  const reload = useCallback(
    () =>
      opsFleet()
        .then(setData)
        .catch((err: unknown) => setNotice({ msg: errMsg(err, "Could not load fleet."), tone: "error" })),
    [],
  );

  useEffect(() => {
    void reload();
  }, [reload]);

  if (!data) return notice.msg ? <Notice message={notice.msg} tone={notice.tone} /> : <p className="text-sm text-silver">Loading fleet…</p>;

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-bold tracking-[0.2em] text-silver uppercase">Inventory & Media</p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-paper sm:text-4xl">Fleet</h1>
        <p className="mt-2 text-xs text-silver">
          Vehicle images are compressed and stored directly in PostgreSQL. External HTTPS image URLs are also supported.
        </p>
      </div>

      <Notice message={notice.msg} tone={notice.tone} />

      <section id="model-form" className="border border-white/10 bg-panel p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold tracking-tight text-paper">
            {editingModel ? `Edit model: ${editingModel.name}` : "Add car model"}
          </h2>
          {editingModel ? (
            <button type="button" className={`${ghostBtn} h-9 px-3 text-xs`} onClick={() => setEditingModel(null)}>
              Cancel edit
            </button>
          ) : null}
        </div>
        <form
          key={editingModel?.slug ?? "new-model"}
          className="mt-4 grid gap-3 md:grid-cols-4"
          onSubmit={(e) => {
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
                depositPaise: rupeesToPaise(n("depositPaise")),
                dailyPaise: rupeesToPaise(n("dailyPaise")),
                hourlyPaise: rupeesToPaise(n("hourlyPaise")),
                weeklyPaise: rupeesToPaise(n("weeklyPaise")),
                monthlyPaise: rupeesToPaise(n("monthlyPaise")),
                includedKm: n("includedKm"),
                extraKmPaise: rupeesToPaise(n("extraKmPaise")),
                active: fd.get("active") === "on",
              },
            })
              .then((res) => {
                if (!editingModel) form.reset();
                setEditingModel(null);
                setNotice({ msg: `Model ${res.slug} saved.`, tone: "ok" });
                return reload();
              })
              .catch((err: unknown) => setNotice({ msg: errMsg(err, "Could not save model"), tone: "error" }));
          }}
        >
          <input name="name" defaultValue={editingModel?.name ?? ""} placeholder="Model name (e.g. Innova Crysta)" className={inputCls} required />
          <input name="slug" defaultValue={editingModel?.slug ?? ""} placeholder="Slug (e.g. innova-crysta)" className={inputCls} required />
          <select name="category" defaultValue={editingModel?.category ?? "hatchback"} className={inputCls}>
            <option value="hatchback">Hatchback</option>
            <option value="sedan">Sedan</option>
            <option value="suv">SUV</option>
            <option value="muv">MUV</option>
            <option value="premium">Premium</option>
          </select>
          <select name="transmission" defaultValue={editingModel?.transmission ?? "manual"} className={inputCls}>
            <option value="manual">Manual</option>
            <option value="automatic">Automatic</option>
          </select>
          <select name="fuel" defaultValue={editingModel?.fuel ?? "petrol"} className={inputCls}>
            <option value="petrol">Petrol</option>
            <option value="diesel">Diesel</option>
            <option value="electric">Electric</option>
          </select>
          <Num name="seats" label="Seats" def={editingModel?.seats ?? 5} />
          <Money name="dailyPaise" label="Daily ₹" def={editingModel?.daily_paise ?? 250000} />
          <Money name="depositPaise" label="Deposit ₹" def={editingModel?.deposit_paise ?? 400000} />
          <Money name="hourlyPaise" label="Hourly ₹" def={editingModel?.hourly_paise ?? 18000} />
          <Money name="weeklyPaise" label="Weekly ₹" def={editingModel?.weekly_paise ?? 1500000} />
          <Money name="monthlyPaise" label="Monthly ₹" def={editingModel?.monthly_paise ?? 5200000} />
          <Num name="includedKm" label="Included km/24h" def={editingModel?.included_km_per_day ?? 300} />
          <Money name="extraKmPaise" label="Extra km ₹ (other seat counts)" def={editingModel?.extra_km_paise ?? 700} />
          <p className="text-xs text-silver md:col-span-2">5-seater: ₹7/km. 7-seater: ₹12/km. These rates are applied automatically based on seating capacity.</p>
          <input name="heroImage" defaultValue={editingModel?.hero_image ?? ""} placeholder="Hero image URL (optional)" className={`${inputCls} md:col-span-2`} />
          <input name="features" defaultValue={(editingModel?.features ?? []).join(", ")} placeholder="Features (comma separated)" className={inputCls} />
          <input name="blurb" defaultValue={editingModel?.blurb ?? ""} placeholder="Short description" className={`${inputCls} md:col-span-2`} />
          <label className="flex items-center gap-2 text-xs text-silver">
            <input name="active" type="checkbox" defaultChecked={editingModel ? editingModel.active : true} /> Published
          </label>
          <button className={primaryBtn} type="submit">{editingModel ? "Update model" : "Save model"}</button>
        </form>
      </section>

      <section className="border border-white/10 bg-panel p-5">
        <h2 className="text-lg font-bold tracking-tight text-paper">Vehicles ({data.vehicles.length})</h2>
        {data.vehicles.length === 0 ? (
          <p className="mt-2 text-sm text-silver">No registrations added yet.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase text-silver/80">
                <tr>
                  <th className="py-2 pr-3 font-semibold">Registration</th>
                  <th className="py-2 pr-3 font-semibold">Model</th>
                  <th className="py-2 pr-3 font-semibold">Hub</th>
                  <th className="py-2 pr-3 font-semibold">Odometer</th>
                  <th className="py-2 pr-3 font-semibold">Insurance</th>
                  <th className="py-2 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {data.vehicles.map((v) => (
                  <tr key={v.id} className="border-t border-white/10 tabular-nums">
                    <td className="py-2.5 pr-3 font-semibold text-paper">{v.registration}</td>
                    <td className="py-2.5 pr-3">{v.model_name}</td>
                    <td className="py-2.5 pr-3 text-silver">{v.location_name}</td>
                    <td className="py-2.5 pr-3 text-silver">{v.odometer_km} km</td>
                    <td className="py-2.5 pr-3 text-silver">{v.insurance_expires || "—"}</td>
                    <td className="py-2.5">
                      <select
                        value={v.status}
                        aria-label={`Status for ${v.registration}`}
                        className="h-9 border border-white/15 bg-obsidian px-2 text-xs font-semibold text-platinum outline-none focus:border-paper"
                        onChange={(e) => {
                          const next = e.target.value;
                          void setVehicleStatus({ data: { id: v.id, status: next } })
                            .then(() => {
                              setNotice({ msg: `${v.registration} set to ${next}.`, tone: "ok" });
                              return reload();
                            })
                            .catch((err: unknown) => setNotice({ msg: errMsg(err, "Could not update status"), tone: "error" }));
                        }}
                      >
                        <option value="active">active</option>
                        <option value="maintenance">maintenance</option>
                        <option value="inactive">inactive</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {data.models.length > 0 ? (
          <form
            className="mt-5 grid gap-2 border-t border-white/10 pt-5 md:grid-cols-3"
            onSubmit={(e) => {
              e.preventDefault();
              const form = e.currentTarget;
              const fd = new FormData(form);
              void addVehicle({
                data: {
                  model: String(fd.get("model")),
                  location: String(fd.get("location")),
                  registration: String(fd.get("registration")),
                  color: String(fd.get("color")),
                  year: Number(fd.get("year")),
                  odometer: Number(fd.get("odometer")),
                  insurance: String(fd.get("insurance") || ""),
                  puc: String(fd.get("puc") || ""),
                },
              })
                .then(() => {
                  form.reset();
                  setNotice({ msg: "Vehicle registration added.", tone: "ok" });
                  return reload();
                })
                .catch((err: unknown) => setNotice({ msg: errMsg(err, "Could not add vehicle"), tone: "error" }));
            }}
          >
            <select name="model" className={inputCls}>{data.models.map((m) => <option key={m.slug} value={m.slug}>{m.name}</option>)}</select>
            <select name="location" className={inputCls}>{data.locations.map((l) => <option key={l.id} value={l.id}>{locTitle(l.city, l.name)}</option>)}</select>
            <input name="registration" placeholder="Registration (e.g. TN38AB1234)" className={inputCls} required />
            <input name="color" placeholder="Colour" className={inputCls} required />
            <input name="year" type="number" placeholder="Year" className={inputCls} required />
            <input name="odometer" type="number" placeholder="Odometer km" className={inputCls} required />
            <input name="insurance" type="date" aria-label="Insurance expiry" className={inputCls} />
            <input name="puc" type="date" aria-label="PUC expiry" className={inputCls} />
            <button className={primaryBtn} type="submit">Add vehicle</button>
          </form>
        ) : null}
      </section>

      {data.models.length > 0 ? (
        <section className="space-y-6">
          <h2 className="text-2xl font-extrabold tracking-tight text-paper">Photos & Tariffs</h2>
          {data.models.map((m) => {
            const imgs = data.images.filter((i) => i.model_slug === m.slug);
            return (
              <div key={m.slug} className="space-y-4 border border-white/10 bg-panel p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-bold tracking-tight text-paper">{m.name}</h3>
                    <p className="text-xs uppercase tracking-[0.06em] text-silver">
                      {m.category} · {m.transmission} · {m.fuel} · {m.seats} seats · {m.active ? "Published" : "Hidden"}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      className={`${ghostBtn} h-9 px-3 text-xs`}
                      onClick={() => {
                        setEditingModel(m);
                        document.getElementById("model-form")?.scrollIntoView({ behavior: "smooth" });
                      }}
                    >
                      Edit model
                    </button>
                    <button
                      type="button"
                      className={`${ghostBtn} h-9 px-3 text-xs`}
                      onClick={() => {
                        void saveModel({
                          data: {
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
                            active: !m.active,
                          },
                        })
                          .then(() => {
                            setNotice({ msg: `${m.name} ${m.active ? "hidden" : "published"}.`, tone: "ok" });
                            return reload();
                          })
                          .catch((err: unknown) => setNotice({ msg: errMsg(err, "Could not update visibility"), tone: "error" }));
                      }}
                    >
                      {m.active ? "Hide" : "Publish"}
                    </button>
                  </div>
                </div>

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
                            onClick={() =>
                              void deleteModelImage({ data: { id: img.id } })
                                .then(() => {
                                  setNotice({ msg: `Removed image from ${m.name}.`, tone: "ok" });
                                  return reload();
                                })
                                .catch((err: unknown) => setNotice({ msg: errMsg(err, "Could not remove"), tone: "error" }))
                            }
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : null}
                  <div className="flex flex-wrap items-center gap-3">
                    <label className={`${ghostBtn} cursor-pointer`}>
                      <span>Upload photo</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          e.target.value = "";
                          setNotice({ msg: `Optimizing photo for ${m.name}…`, tone: "ok" });
                          void optimizeVehicleImage(file)
                            .then(({ mime, base64 }) =>
                              uploadModelImage({
                                data: { modelSlug: m.slug, mime, base64, makeHero: imgs.length === 0 },
                              }),
                            )
                            .then(() => {
                              setNotice({ msg: `Saved optimized photo for ${m.name}.`, tone: "ok" });
                              return reload();
                            })
                            .catch((err: unknown) => setNotice({ msg: errMsg(err, "Upload failed"), tone: "error" }));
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
                          .then(() => {
                            form.reset();
                            setNotice({ msg: `Added image URL for ${m.name}.`, tone: "ok" });
                            return reload();
                          })
                          .catch((err: unknown) => setNotice({ msg: errMsg(err, "Could not add URL"), tone: "error" }));
                      }}
                    >
                      <input name="url" placeholder="https://... image URL" className={`${inputCls} min-w-56 flex-1`} required />
                      <button className={ghostBtn} type="submit">Add URL</button>
                    </form>
                  </div>
                </div>

                <form
                  className="grid gap-2 border-t border-white/10 pt-4 md:grid-cols-4"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const fd = new FormData(e.currentTarget);
                    const n = (k: string) => Number(fd.get(k));
                    void savePrices({
                      data: {
                        slug: m.slug,
                        hourlyPaise: rupeesToPaise(n("hourly")),
                        dailyPaise: rupeesToPaise(n("daily")),
                        weeklyPaise: rupeesToPaise(n("weekly")),
                        monthlyPaise: rupeesToPaise(n("monthly")),
                        includedKm: n("km"),
                        extraKmPaise: rupeesToPaise(n("extra")),
                        unlimitedPaise: 0,
                        fuelPaise: 0,
                        weekendPct: n("weekend"),
                        minHours: n("min"),
                        depositPaise: rupeesToPaise(n("deposit")),
                      },
                    })
                      .then(() => {
                        setNotice({ msg: `${m.name} tariff saved.`, tone: "ok" });
                        return reload();
                      })
                      .catch((err: unknown) => setNotice({ msg: errMsg(err, "Could not save tariff"), tone: "error" }));
                  }}
                >
                  <Money name="hourly" label="Hourly ₹" def={m.hourly_paise} />
                  <Money name="daily" label="Daily ₹" def={m.daily_paise} />
                  <Money name="weekly" label="Weekly ₹" def={m.weekly_paise} />
                  <Money name="monthly" label="Monthly ₹" def={m.monthly_paise} />
                  <Num name="km" label="Km / day" def={m.included_km_per_day} />
                  {m.seats === 5 || m.seats === 7 ? <div className="text-sm text-silver"><input type="hidden" name="extra" value={m.seats === 5 ? 7 : 12} />Extra km: {m.seats === 5 ? "₹7/km" : "₹12/km"}</div> : <Money name="extra" label="Extra km ₹" def={m.extra_km_paise} />}
                  <Num name="weekend" label="Weekend %" def={m.weekend_surcharge_pct} />
                  <Num name="min" label="Min hours" def={m.min_hours} />
                  <Money name="deposit" label="Deposit ₹" def={m.deposit_paise} />
                  <div className="flex items-end">
                    <button className={`${ghostBtn} w-full`} type="submit">Save tariff</button>
                  </div>
                </form>
              </div>
            );
          })}
        </section>
      ) : null}

      <section className="border border-white/10 bg-panel p-5">
        <h2 className="text-lg font-bold tracking-tight text-paper">Service schedule</h2>
        {data.jobs.length === 0 ? (
          <p className="mt-2 text-sm text-silver">No maintenance windows scheduled.</p>
        ) : (
          <ul className="mt-3 divide-y divide-white/10 text-sm">
            {data.jobs.map((j) => (
              <li key={j.id} className="flex flex-wrap items-center gap-3 py-2.5">
                <span className="font-semibold text-paper">{j.kind}</span>
                <span className="text-xs uppercase tracking-[0.06em] text-silver">{j.status}</span>
                <span className="text-xs text-silver tabular-nums">{j.startsAt ? when(j.startsAt) : ""}</span>
                {j.status !== "done" ? (
                  <button
                    type="button"
                    className="ml-auto text-xs font-semibold underline hover:text-paper"
                    onClick={() =>
                      void finishMaintenance({ data: { id: j.id } })
                        .then(() => {
                          setNotice({ msg: `Maintenance "${j.kind}" closed.`, tone: "ok" });
                          return reload();
                        })
                        .catch((err: unknown) => setNotice({ msg: errMsg(err, "Could not close maintenance"), tone: "error" }))
                    }
                  >
                    Mark done
                  </button>
                ) : null}
              </li>
            ))}
          </ul>
        )}
        {data.vehicles.length > 0 ? (
          <form
            className="mt-4 grid gap-2 border-t border-white/10 pt-4 md:grid-cols-4"
            onSubmit={(e) => {
              e.preventDefault();
              const form = e.currentTarget;
              const fd = new FormData(form);
              void addMaintenance({
                data: {
                  vehicleId: String(fd.get("vehicle")),
                  kind: String(fd.get("kind")),
                  notes: String(fd.get("notes") || ""),
                  startsAt: new Date(String(fd.get("starts"))).toISOString(),
                  endsAt: new Date(String(fd.get("ends"))).toISOString(),
                },
              })
                .then(() => {
                  form.reset();
                  setNotice({ msg: "Maintenance window scheduled.", tone: "ok" });
                  return reload();
                })
                .catch((err: unknown) => setNotice({ msg: errMsg(err, "Could not schedule"), tone: "error" }));
            }}
          >
            <select name="vehicle" className={inputCls}>{data.vehicles.map((v) => <option key={v.id} value={v.id}>{v.registration}</option>)}</select>
            <input name="kind" placeholder="Service type" className={inputCls} required />
            <input name="starts" type="datetime-local" className={inputCls} required />
            <input name="ends" type="datetime-local" className={inputCls} required />
            <input name="notes" placeholder="Notes" className={`${inputCls} md:col-span-3`} />
            <button className={primaryBtn} type="submit">Schedule</button>
          </form>
        ) : null}
      </section>
    </div>
  );
}

function rupeesToPaise(value: number): number {
  return Math.round(value * 100);
}

function Money({ name, label, def }: { name: string; label: string; def: number }) {
  return (
    <label className="text-xs text-silver">
      {label}
      <input name={name} type="number" min="0" step="0.01" defaultValue={def / 100} className={`mt-1 ${inputCls}`} />
    </label>
  );
}

function Num({ name, label, def }: { name: string; label: string; def: number }) {
  return (
    <label className="text-xs text-silver">
      {label}
      <input name={name} type="number" defaultValue={def} className={`mt-1 ${inputCls}`} />
    </label>
  );
}

function Bookings({ id, initialStatus }: { id: string; initialStatus: string }) {
  const navigate = useNavigate();
  const [rows, setRows] = useState<Awaited<ReturnType<typeof opsBookings>>>([]);
  const [status, setStatus] = useState(initialStatus);
  const [query, setQuery] = useState("");
  const [one, setOne] = useState<Awaited<ReturnType<typeof opsBooking>> | null>(null);
  const [notice, setNotice] = useState<{ msg: string; tone: "ok" | "error" }>({ msg: "", tone: "ok" });

  useEffect(() => {
    setStatus(initialStatus);
  }, [initialStatus]);

  const reload = useCallback(
    () =>
      opsBookings({ data: { status } })
        .then(setRows)
        .catch((err: unknown) => setNotice({ msg: errMsg(err, "Could not load bookings."), tone: "error" })),
    [status],
  );

  useEffect(() => {
    void reload();
  }, [reload]);

  useEffect(() => {
    if (!id) {
      setOne(null);
      return;
    }
    void opsBooking({ data: { id } })
      .then(setOne)
      .catch((err: unknown) => setNotice({ msg: errMsg(err, "Could not load booking details."), tone: "error" }));
  }, [id]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) =>
      [r.code, r.model, r.city, r.guest, r.status].some((v) => String(v || "").toLowerCase().includes(q)),
    );
  }, [rows, query]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold tracking-[0.2em] text-silver uppercase">Operations</p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-paper sm:text-4xl">Bookings</h1>
      </div>

      <Notice message={notice.msg} tone={notice.tone} />

      <div className="flex flex-wrap gap-3">
        <div className="relative min-w-56 flex-1">
          <Search className="pointer-events-none absolute top-3.5 left-3 size-4 text-silver/60" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by booking ID, guest, car or city"
            className={`${inputCls} pl-9`}
          />
        </div>
        <select
          className={`${inputCls} w-auto min-w-48`}
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            void navigate({ to: "/admin", search: { section: "bookings", id: "", status: e.target.value || undefined } });
          }}
        >
          <option value="">All statuses</option>
          {[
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
            "expired",
          ].map((s) => (
            <option key={s} value={s}>{statusLabel(s)}</option>
          ))}
        </select>
      </div>

      <div className="overflow-x-auto border border-white/10 bg-panel">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-white/10 text-xs uppercase text-silver/80">
            <tr>
              <th className="px-4 py-3 font-semibold">Booking ID</th>
              <th className="px-4 py-3 font-semibold">Car</th>
              <th className="px-4 py-3 font-semibold">Guest</th>
              <th className="px-4 py-3 font-semibold">City</th>
              <th className="px-4 py-3 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-sm text-silver">
                  No bookings match this filter.
                </td>
              </tr>
            ) : (
              filtered.map((r) => (
                <tr key={r.id} className={`transition-colors hover:bg-white/[0.04] ${id === r.id ? "bg-white/[0.06]" : ""}`}>
                  <td className="px-4 py-3">
                    <Link
                      to="/admin"
                      search={{ section: "bookings", id: r.id, status: status || undefined }}
                      className="font-bold text-paper underline decoration-white/25 underline-offset-4 hover:decoration-paper tabular-nums"
                    >
                      {r.code}
                    </Link>
                  </td>
                  <td className="px-4 py-3">{r.model}</td>
                  <td className="px-4 py-3 text-silver">{r.guest || "Guest"}</td>
                  <td className="px-4 py-3 text-silver">{r.city}</td>
                  <td className="px-4 py-3 text-xs font-semibold uppercase tracking-[0.06em] text-silver">{statusLabel(r.status)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {one ? (
        <BookingEditor
          booking={one}
          onClose={() => void navigate({ to: "/admin", search: { section: "bookings", id: "", status: status || undefined } })}
          onChange={() => {
            void opsBooking({ data: { id: one.id } })
              .then(setOne)
              .catch((err: unknown) => setNotice({ msg: errMsg(err, "Could not refresh booking."), tone: "error" }));
            void reload();
          }}
        />
      ) : null}

      <DeskBooking
        onDone={(res) => {
          if (res.ok) {
            setNotice({ msg: `Created ${res.code}`, tone: "ok" });
            void reload();
            void navigate({ to: "/admin", search: { section: "bookings", id: res.id, status: status || undefined } });
          } else {
            setNotice({ msg: res.message, tone: "error" });
          }
        }}
      />
    </div>
  );
}

function DeskBooking({
  onDone,
}: {
  onDone: (res: { ok: true; id: string; code: string } | { ok: false; message: string }) => void;
}) {
  const [catalog, setCatalog] = useState<Awaited<ReturnType<typeof opsCatalog>> | null>(null);
  useEffect(() => {
    void opsCatalog().then(setCatalog).catch(() => setCatalog(null));
  }, []);
  if (!catalog || catalog.models.length === 0) return null;
  return (
    <form
      className="grid gap-3 border border-white/10 bg-panel p-5 md:grid-cols-3"
      onSubmit={(e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const fd = new FormData(form);
        const locId = String(fd.get("location"));
        const loc = catalog.locations.find((l) => l.id === locId);
        void createDeskBooking({
          data: {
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
          },
        })
          .then((res) => {
            form.reset();
            onDone({ ok: true, id: res.id, code: res.public_code });
          })
          .catch((err: unknown) => onDone({ ok: false, message: errMsg(err, "Could not create booking") }));
      }}
    >
      <h2 className="text-xl font-bold tracking-tight text-paper md:col-span-3">Telephone / desk booking</h2>
      <select name="slug" className={inputCls}>{catalog.models.map((m) => <option key={m.slug} value={m.slug}>{m.name}</option>)}</select>
      <select name="location" className={inputCls}>{catalog.locations.map((l) => <option key={l.id} value={l.id}>{locTitle(l.city, l.name)}</option>)}</select>
      <input name="name" placeholder="Guest name" className={inputCls} required />
      <input name="phone" placeholder="Mobile number" className={inputCls} required />
      <input name="address" placeholder="Delivery address (if outstation)" className={`${inputCls} md:col-span-2`} />
      <input name="pickup" type="datetime-local" className={inputCls} required />
      <input name="return" type="datetime-local" className={inputCls} required />
      <input name="reference" placeholder="Payment ref, if already paid" className={inputCls} />
      <button className={primaryBtn} type="submit">Create booking</button>
    </form>
  );
}

function BookingEditor({
  booking,
  onClose,
  onChange,
}: {
  booking: Awaited<ReturnType<typeof opsBooking>>;
  onClose: () => void;
  onChange: () => void;
}) {
  const [notice, setNotice] = useState<{ msg: string; tone: "ok" | "error" }>({ msg: "", tone: "ok" });
  const [manualRef, setManualRef] = useState("");
  const [viewer, setViewer] = useState<{ title: string; mime: string; base64: string } | null>(null);

  const run = (fn: () => Promise<unknown>, successText: string) =>
    void fn()
      .then(() => {
        setNotice({ msg: successText, tone: "ok" });
        onChange();
      })
      .catch((err: unknown) => setNotice({ msg: errMsg(err, "Action failed"), tone: "error" }));

  const currentDelivery = booking.quote.lines.find((l) => l.code === "delivery")?.paise ?? 0;
  const currentCollection = booking.quote.lines.find((l) => l.code === "collection")?.paise ?? 0;

  return (
    <section className="space-y-4 border border-white/15 bg-panel p-5 text-sm">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-4">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-paper tabular-nums">{booking.publicCode}</h2>
          <p className="mt-1 text-silver">
            <strong className="text-paper">{statusLabel(booking.status)}</strong> · {booking.registration ?? "Unassigned"} ·{" "}
            <span className="tabular-nums">{inr(booking.quote.payableNowPaise)}</span> · {booking.customerName} ({booking.customerPhone || "no phone"} · {booking.customerEmail || "no email"})
          </p>
          <p className="mt-0.5 text-xs text-silver">
            {booking.city} → {booking.returnCity}
            {booking.deliveryAddress && booking.deliveryAddress !== booking.city ? ` (${booking.deliveryAddress})` : ""} ·{" "}
            {when(booking.pickupAt)} → {when(booking.returnAt)}
            {booking.transitHours > 0 ? ` · Blocked ${when(booking.blockStartAt)} → ${when(booking.blockEndAt)}` : ""}
          </p>
          {booking.phoneVerifiedAt ? <p className="mt-1 text-xs text-emerald-300">Mobile OTP verified at {when(booking.phoneVerifiedAt)}</p> : null}
          {booking.termsAcceptedAt ? <p className="text-xs text-silver">Terms accepted ({booking.termsVersion}) at {when(booking.termsAcceptedAt)}</p> : null}
        </div>
        <button type="button" className={`${ghostBtn} h-9 px-3 text-xs`} onClick={onClose}>
          Close
        </button>
      </div>

      <Notice message={notice.msg} tone={notice.tone} />

      {booking.status === "awaiting_approval" ? (
        <form
          className="grid gap-3 border border-white/20 bg-obsidian p-4 md:grid-cols-4"
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            run(
              () =>
                approveOutstationBooking({
                  data: {
                    id: booking.id,
                    deliveryPaise: rupeesToPaise(Number(fd.get("deliveryPaise") || 0)),
                    collectionPaise: rupeesToPaise(Number(fd.get("collectionPaise") || 0)),
                    transitHours: Number(fd.get("transitHours") || 0),
                    note: String(fd.get("note") || ""),
                  },
                }),
              "Outstation delivery approved and payment opened.",
            );
          }}
        >
          <p className="text-xs font-bold uppercase tracking-[0.1em] text-paper md:col-span-4">
            Approve outstation delivery charges & lead time
          </p>
          <Money name="deliveryPaise" label="Outbound delivery ₹" def={currentDelivery} />
          <Money name="collectionPaise" label="Return collection ₹" def={currentCollection} />
          <Num name="transitHours" label="Transit hours each way" def={booking.transitHours} />
          <label className="text-xs text-silver">
            Note to customer
            <input name="note" placeholder="Approved for dispatch" className={`mt-1 ${inputCls}`} />
          </label>
          <button className={`${primaryBtn} md:col-span-4`} type="submit">
            Approve & open online payment
          </button>
        </form>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        {booking.status === "payment_due" ? (
          <>
            <input
              value={manualRef}
              onChange={(e) => setManualRef(e.target.value)}
              placeholder="UPI / cash / bank ref (optional)"
              className={`${inputCls} w-auto min-w-56`}
            />
            <button
              className={primaryBtn}
              type="button"
              onClick={() => run(() => capturePayment({ data: { id: booking.id, reference: manualRef.trim() } }), "Payment confirmed.")}
            >
              Confirm payment
            </button>
            <button
              className={ghostBtn}
              type="button"
              onClick={() => run(() => failPayment({ data: { id: booking.id } }), "Payment marked failed.")}
            >
              Payment failed
            </button>
          </>
        ) : null}
        {booking.status === "payment_failed" ? (
          <button className={primaryBtn} type="button" onClick={() => run(() => reopenPayment({ data: { id: booking.id } }), "Payment reopened.")}>
            Reopen payment
          </button>
        ) : null}
        {booking.status === "confirmed" ? (
          <button className={primaryBtn} type="button" onClick={() => run(() => markPreparing({ data: { id: booking.id } }), "Moved to preparing.")}>
            Prepare car
          </button>
        ) : null}
        {booking.status === "handover" ? (
          <button
            className={primaryBtn}
            type="button"
            onClick={() => run(() => deskHandover({ data: { id: booking.id, signerName: booking.customerName } }), "Car released.")}
          >
            Release car
          </button>
        ) : null}
        {["awaiting_approval", "reserved", "verification", "verification_rejected", "payment_due", "payment_failed", "confirmed", "preparing", "handover"].includes(booking.status) ? (
          <button className={ghostBtn} type="button" onClick={() => run(() => opsCancel({ data: { id: booking.id } }), "Booking cancelled.")}>
            Cancel booking
          </button>
        ) : null}
      </div>

      {booking.documents.length > 0 ? (
        <ul className="divide-y divide-white/10 border border-white/10 bg-obsidian px-4">
          {booking.documents.map((d) => (
            <li key={d.id} className="flex flex-wrap items-center gap-3 py-2.5 text-xs">
              <span className="font-semibold text-paper">{d.kind}</span>
              <span className="uppercase tracking-[0.06em] text-silver">{d.status}</span>
              <button
                type="button"
                className="underline hover:text-paper"
                onClick={() => {
                  void readDocument({ data: { id: d.id } })
                    .then((file) => setViewer({ title: `${d.kind} — ${file.filename}`, mime: file.mime, base64: file.base64 }))
                    .catch((err: unknown) => setNotice({ msg: errMsg(err, "Could not open document"), tone: "error" }));
                }}
              >
                Open
              </button>
              <button type="button" className="text-emerald-300 underline" onClick={() => run(() => reviewDocument({ data: { id: d.id, decision: "approved", note: "" } }), `${d.kind} approved.`)}>
                Approve
              </button>
              <button type="button" className="text-rose-300 underline" onClick={() => run(() => reviewDocument({ data: { id: d.id, decision: "rejected", note: "Please upload a clearer copy." } }), `${d.kind} rejected.`)}>
                Reject
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      {booking.photos.length ? (
        <div className="flex flex-wrap gap-2">
          {booking.photos.map((p, i) => (
            <button
              key={p.id}
              type="button"
              className={`${ghostBtn} h-9 px-3 text-xs`}
              onClick={() => {
                void readInspectionPhoto({ data: { id: p.id } })
                  .then((file) => setViewer({ title: `${p.phase} photo #${i + 1}`, mime: file.mime, base64: file.base64 }))
                  .catch((err: unknown) => setNotice({ msg: errMsg(err, "Could not open photo"), tone: "error" }));
              }}
            >
              {p.phase} #{i + 1}
            </button>
          ))}
        </div>
      ) : null}

      {booking.payments
        .filter((p) => ["initiated", "reference_submitted"].includes(p.status) && ["settlement", "adjustment", "challan"].includes(p.kind))
        .map((p) => (
          <div key={p.id} className="flex flex-wrap items-center justify-between gap-2 border border-white/15 bg-obsidian p-3">
            <span>
              Open {p.kind}: <strong className="tabular-nums">{inr(p.amount_paise)}</strong> ({p.status}{p.reference ? ` · ${p.reference}` : ""})
            </span>
            <button
              type="button"
              className={primaryBtn}
              onClick={() => run(() => confirmSettlementPayment({ data: { id: p.id, reference: p.reference ?? "" } }), `${p.kind} marked paid.`)}
            >
              Mark {p.kind} paid
            </button>
          </div>
        ))}

      {["preparing", "handover"].includes(booking.status) ? (
        <DeskSheetForm
          phase="delivery"
          initial={booking.deliverySheet}
          defaultAddress={booking.deliveryAddress}
          onSubmit={(payload) => run(() => recordHandover({ data: { id: booking.id, ...payload } }), "Delivery handover sheet saved.")}
        />
      ) : null}

      {["active", "returned"].includes(booking.status) ? (
        <DeskSheetForm
          phase="return"
          initial={booking.returnSheet}
          onSubmit={(payload) => run(() => recordReturn({ data: { id: booking.id, ...payload } }), "Return inspection sheet saved.")}
        />
      ) : null}

      {booking.status === "inspection" ? (
        <form
          className="grid gap-3 border border-white/15 bg-obsidian p-4 md:grid-cols-3"
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            const actualRaw = String(fd.get("actualReturn") || "");
            run(
              () =>
                settleBooking({
                  data: {
                    id: booking.id,
                    actualReturn: actualRaw ? istLocalToIso(actualRaw) : "",
                    fuelRefillPaise: rupeesToPaise(Number(fd.get("fuelRefill") || 0)),
                    fastagPaise: rupeesToPaise(Number(fd.get("fastag") || 0)),
                    overspeed126Count: Number(fd.get("os126") || 0),
                    overspeed136Count: Number(fd.get("os136") || 0),
                    dirtyReturned: fd.get("dirty") === "on",
                    cleaningPaise: rupeesToPaise(Number(fd.get("cleaning") || 0)),
                    damagePaise: rupeesToPaise(Number(fd.get("damage") || 0)),
                    downtimeDays: Number(fd.get("downtimeDays") || 0),
                    challanPaise: rupeesToPaise(Number(fd.get("challan") || 0)),
                    otherPaise: rupeesToPaise(Number(fd.get("other") || 0)),
                    remarks: String(fd.get("remarks") || ""),
                    officeSignedBy: String(fd.get("signedBy") || ""),
                  },
                }),
              "Settlement finalised.",
            );
          }}
        >
          <h3 className="text-lg font-bold tracking-tight text-paper md:col-span-3">Final inspection & settlement</h3>
          <label className="text-xs text-silver">
            Actual return time
            <input name="actualReturn" type="datetime-local" defaultValue={isoToIstLocal(booking.returnAt)} className={`mt-1 ${inputCls}`} />
          </label>
          <Money name="fuelRefill" label="Fuel refill ₹ (+₹500 auto)" def={0} />
          <Money name="fastag" label="FASTag usage ₹" def={0} />
          <Num name="os126" label="Overspeed 126-135 count" def={0} />
          <Num name="os136" label="Overspeed >135 count" def={0} />
          <label className="flex items-center gap-2 pt-5 text-xs text-silver">
            <input name="dirty" type="checkbox" /> Returned dirty
          </label>
          <Money name="cleaning" label="Cleaning override ₹" def={0} />
          <Money name="damage" label="New damage ₹" def={0} />
          <Num name="downtimeDays" label="Damage downtime days" def={0} />
          <Money name="challan" label="Traffic challan ₹" def={0} />
          <Money name="other" label="Other charges ₹" def={0} />
          <label className="text-xs text-silver">
            Desk signature
            <input name="signedBy" defaultValue={booking.returnSheet?.officeSignedBy ?? ""} className={`mt-1 ${inputCls}`} />
          </label>
          <input name="remarks" placeholder="Inspection remarks" className={`${inputCls} md:col-span-2`} />
          <button className={primaryBtn} type="submit">Finalise settlement</button>
        </form>
      ) : null}

      {["active", "returned", "inspection", "settlement", "deposit_refund", "completed"].includes(booking.status) ? (
        <form
          className="grid gap-2 border border-white/15 bg-obsidian p-3 md:grid-cols-4"
          onSubmit={(e) => {
            e.preventDefault();
            const form = e.currentTarget;
            const fd = new FormData(form);
            run(
              () =>
                recordChallan({
                  data: {
                    id: booking.id,
                    amountPaise: rupeesToPaise(Number(fd.get("amount") || 0)),
                    reference: String(fd.get("reference") || ""),
                    note: String(fd.get("note") || ""),
                  },
                }).then(() => form.reset()),
              "Traffic challan recorded.",
            );
          }}
        >
          <p className="text-xs font-semibold uppercase tracking-[0.06em] text-silver md:col-span-4">Traffic challan</p>
          <input name="amount" type="number" placeholder="Challan amount (₹)" step="0.01" className={inputCls} required />
          <input name="reference" placeholder="E-challan number" className={inputCls} />
          <input name="note" placeholder="Violation details" className={inputCls} required />
          <button className={ghostBtn} type="submit">Add challan</button>
        </form>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        {booking.refunds.map((r) =>
          r.status === "pending" ? (
            <button key={r.id} className={ghostBtn} type="button" onClick={() => run(() => markRefund({ data: { id: r.id, decision: "refunded" } }), "Refund marked complete.")}>
              Mark refund {inr(r.amount_paise)}
            </button>
          ) : null,
        )}
        {booking.adjustments
          .filter((a) => a.kind === "extension" && a.status === "proposed")
          .map((a) => (
            <div key={a.id} className="flex gap-2">
              <button className={primaryBtn} type="button" onClick={() => run(() => decideExtension({ data: { id: a.id, accept: true } }), "Extension approved.")}>Approve extension</button>
              <button className={ghostBtn} type="button" onClick={() => run(() => decideExtension({ data: { id: a.id, accept: false } }), "Extension declined.")}>Decline</button>
            </div>
          ))}
      </div>

      {booking.units.length > 0 ? (
        <form
          className="flex flex-wrap gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            run(() => reassignVehicle({ data: { id: booking.id, vehicleId: String(fd.get("vehicle")) } }), "Vehicle reassigned.");
          }}
        >
          <select name="vehicle" className={`${inputCls} w-auto min-w-48`}>
            {booking.units.map((u) => <option key={u.id} value={u.id}>{u.registration}</option>)}
          </select>
          <button className={ghostBtn} type="submit">Reassign vehicle</button>
        </form>
      ) : null}

      {booking.notificationLog.length > 0 ? (
        <div className="border-t border-white/10 pt-4">
          <p className="text-xs font-bold uppercase tracking-[0.08em] text-silver">Notification delivery log</p>
          <ul className="mt-2 space-y-1 text-xs text-silver">
            {booking.notificationLog.map((n) => (
              <li key={n.id} className="tabular-nums">
                {n.at ? when(n.at) : ""} · {n.channel} · {n.event_type} · <strong className="text-paper">{n.status}</strong> → {n.recipient}
                {n.error ? ` (${n.error})` : ""}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="pt-2 text-ink">
        <HandoverSheetDocument booking={booking} />
      </div>

      {viewer ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="max-h-[90vh] max-w-3xl overflow-auto border border-white/20 bg-obsidian p-4 text-platinum">
            <div className="mb-3 flex items-center justify-between gap-4">
              <p className="text-sm font-semibold">{viewer.title}</p>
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
  const [notice, setNotice] = useState<{ msg: string; tone: "ok" | "error" }>({ msg: "", tone: "ok" });

  const reload = useCallback(
    () =>
      opsCatalog()
        .then(setData)
        .catch((err: unknown) => setNotice({ msg: errMsg(err, "Could not load pricing config."), tone: "error" })),
    [],
  );

  useEffect(() => {
    void reload();
  }, [reload]);

  if (!data) return notice.msg ? <Notice message={notice.msg} tone={notice.tone} /> : <p className="text-sm text-silver">Loading policies…</p>;
  const p = data.policy;

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-bold tracking-[0.2em] text-silver uppercase">Rules & Tariffs</p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-paper sm:text-4xl">Business Info & Pricing</h1>
      </div>

      <Notice message={notice.msg} tone={notice.tone} />

      <form
        className="grid gap-3 border border-white/10 bg-panel p-5 md:grid-cols-3"
        onSubmit={(e) => {
          e.preventDefault();
          const fd = new FormData(e.currentTarget);
          const n = (k: string) => Number(fd.get(k));
          void savePolicies({
            data: {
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
              late_per_hour_paise: rupeesToPaise(n("late")),
              fuel_short_per_10pct_paise: rupeesToPaise(n("fuel")),
              fuel_service_fee_paise: rupeesToPaise(n("fuelFee")),
              delivery_rate_per_km_paise: rupeesToPaise(n("deliveryRate")),
              default_deposit_paise: rupeesToPaise(n("deposit")),
              speed_limit_kmh: n("speedLimit"),
              speed_tier1_max_kmh: n("speedTier1Max"),
              speed_tier1_fee_paise: rupeesToPaise(n("speedTier1Fee")),
              speed_tier2_fee_paise: rupeesToPaise(n("speedTier2Fee")),
              cleaning_fee_paise: rupeesToPaise(n("cleaning")),
              reservation_hold_minutes: n("hold"),
              payment_hold_hours: n("pay"),
              max_days: n("max"),
            },
          })
            .then(() => {
              setNotice({ msg: "Business info and rental policies saved.", tone: "ok" });
              return reload();
            })
            .catch((err: unknown) => setNotice({ msg: errMsg(err, "Could not save policies"), tone: "error" }));
        }}
      >
        <label className="text-xs text-silver">Brand / Legal Name<input name="legalName" defaultValue={p.legal_name} className={`mt-1 ${inputCls}`} /></label>
        <label className="text-xs text-silver">Operator<input name="operator" defaultValue={p.operator} className={`mt-1 ${inputCls}`} /></label>
        <label className="text-xs text-silver">Terms Version<input name="termsVersion" defaultValue={p.terms_version} className={`mt-1 ${inputCls}`} /></label>
        <label className="text-xs text-silver md:col-span-3">Hub Label / Location<input name="hubAddress" defaultValue={p.hub_address} className={`mt-1 ${inputCls}`} /></label>
        <label className="text-xs text-silver">Support Phone<input name="phone" defaultValue={p.support_phone} className={`mt-1 ${inputCls}`} /></label>
        <label className="text-xs text-silver">Support Email<input name="email" defaultValue={p.support_email} className={`mt-1 ${inputCls}`} /></label>
        <Money name="deliveryRate" label="Delivery ₹ / km" def={p.delivery_rate_per_km_paise} />
        <Money name="deposit" label="Default deposit ₹" def={p.default_deposit_paise} />
        <Money name="fuelFee" label="Fuel service fee ₹" def={p.fuel_service_fee_paise} />
        <Num name="speedLimit" label="Speed limit km/h" def={p.speed_limit_kmh} />
        <Num name="speedTier1Max" label="Tier 1 max km/h" def={p.speed_tier1_max_kmh} />
        <Money name="speedTier1Fee" label="Overspeed tier 1 ₹" def={p.speed_tier1_fee_paise} />
        <Money name="speedTier2Fee" label="Overspeed tier 2 ₹" def={p.speed_tier2_fee_paise} />
        <Money name="cleaning" label="Cleaning fee ₹" def={p.cleaning_fee_paise} />
        <Num name="gst" label="GST %" def={p.gst_pct} />
        <Num name="free" label="Free cancel hours" def={p.free_cancel_hours} />
        <Num name="fee" label="Cancel fee %" def={p.cancel_fee_pct} />
        <Num name="after" label="After start %" def={p.cancel_fee_pct_after_start} />
        <Money name="late" label="Late ₹ / hour" def={p.late_per_hour_paise} />
        <Money name="fuel" label="Fuel short / 10% (₹)" def={p.fuel_short_per_10pct_paise} />
        <Num name="hold" label="Reserve minutes" def={p.reservation_hold_minutes} />
        <Num name="pay" label="Payment hours" def={p.payment_hold_hours} />
        <Num name="max" label="Max days" def={p.max_days} />
        <button className={`${primaryBtn} md:col-span-3`} type="submit">Save business info & policies</button>
      </form>

      <section className="space-y-4 border border-white/10 bg-panel p-5">
        <h2 className="text-xl font-bold tracking-tight text-paper">Coupons</h2>
        {data.coupons.length > 0 ? (
          <ul className="divide-y divide-white/10 text-sm">
            {data.coupons.map((c) => (
              <li key={c.code} className="flex flex-wrap items-center justify-between gap-2 py-2.5 tabular-nums">
                <span>
                  <strong className="text-paper">{c.code}</strong> · {c.kind === "flat" ? inr(c.amount) : `${c.amount}%`} · min {c.min_days}d · used {c.used_count} ·{" "}
                  <span className="text-xs uppercase text-silver">{c.active ? "active" : "paused"}</span>
                </span>
                <button
                  type="button"
                  className="text-xs font-semibold underline hover:text-paper"
                  onClick={() =>
                    void saveCoupon({
                      data: { code: c.code, label: c.label, kind: c.kind, amount: c.amount, minDays: c.min_days, maxUses: c.max_uses, active: !c.active },
                    })
                      .then(() => {
                        setNotice({ msg: `Coupon ${c.code} ${c.active ? "paused" : "activated"}.`, tone: "ok" });
                        return reload();
                      })
                      .catch((err: unknown) => setNotice({ msg: errMsg(err, "Could not update coupon"), tone: "error" }))
                  }
                >
                  {c.active ? "Pause" : "Activate"}
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-silver">No coupons created yet.</p>
        )}
        <form
          className="grid gap-2 border-t border-white/10 pt-4 md:grid-cols-4"
          onSubmit={(e) => {
            e.preventDefault();
            const form = e.currentTarget;
            const fd = new FormData(form);
            void saveCoupon({
              data: { code: String(fd.get("code")), label: String(fd.get("label")), kind: String(fd.get("kind")), amount: Number(fd.get("amount")), minDays: Number(fd.get("min")), maxUses: fd.get("max") ? Number(fd.get("max")) : null, active: true },
            })
              .then(() => {
                form.reset();
                setNotice({ msg: "Coupon saved.", tone: "ok" });
                return reload();
              })
              .catch((err: unknown) => setNotice({ msg: errMsg(err, "Could not save coupon"), tone: "error" }));
          }}
        >
          <input name="code" placeholder="CODE" className={inputCls} required />
          <input name="label" placeholder="Label" className={inputCls} required />
          <select name="kind" className={inputCls}><option value="percent">percent</option><option value="flat">flat paise</option></select>
          <input name="amount" type="number" placeholder="Amount" className={inputCls} required />
          <input name="min" type="number" placeholder="Min days" defaultValue={1} className={inputCls} />
          <input name="max" type="number" placeholder="Max uses (optional)" className={inputCls} />
          <button className={primaryBtn} type="submit">Save coupon</button>
        </form>
      </section>

      <section className="space-y-4 border border-white/10 bg-panel p-5">
        <h2 className="text-xl font-bold tracking-tight text-paper">Seasons</h2>
        {data.seasons.length > 0 ? (
          <ul className="divide-y divide-white/10 text-sm">
            {data.seasons.map((s) => (
              <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 tabular-nums">
                <span>
                  <strong className="text-paper">{s.name}</strong> · {s.starts_on} – {s.ends_on} · {s.surcharge_pct}% ·{" "}
                  <span className="text-xs uppercase text-silver">{s.active ? "active" : "paused"}</span>
                </span>
                <button
                  type="button"
                  className="text-xs font-semibold underline hover:text-paper"
                  onClick={() =>
                    void saveSeason({
                      data: { id: s.id, name: s.name, starts: s.starts_on, ends: s.ends_on, surchargePct: s.surcharge_pct, active: !s.active },
                    })
                      .then(() => {
                        setNotice({ msg: `Season "${s.name}" ${s.active ? "paused" : "activated"}.`, tone: "ok" });
                        return reload();
                      })
                      .catch((err: unknown) => setNotice({ msg: errMsg(err, "Could not update season"), tone: "error" }))
                  }
                >
                  {s.active ? "Pause" : "Activate"}
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-silver">No peak seasons configured.</p>
        )}
        <form
          className="grid gap-2 border-t border-white/10 pt-4 md:grid-cols-5"
          onSubmit={(e) => {
            e.preventDefault();
            const form = e.currentTarget;
            const fd = new FormData(form);
            void saveSeason({
              data: { id: "", name: String(fd.get("name")), starts: String(fd.get("starts")), ends: String(fd.get("ends")), surchargePct: Number(fd.get("pct")), active: true },
            })
              .then(() => {
                form.reset();
                setNotice({ msg: "Season saved.", tone: "ok" });
                return reload();
              })
              .catch((err: unknown) => setNotice({ msg: errMsg(err, "Could not save season"), tone: "error" }));
          }}
        >
          <input name="name" placeholder="Name" className={inputCls} required />
          <input name="starts" type="date" className={inputCls} required />
          <input name="ends" type="date" className={inputCls} required />
          <input name="pct" type="number" placeholder="Surcharge %" className={inputCls} required />
          <button className={primaryBtn} type="submit">Save season</button>
        </form>
      </section>

      <form
        className="space-y-3 border border-white/10 bg-panel p-5"
        onSubmit={(e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const fd = new FormData(form);
          void setInvite({ data: { code: String(fd.get("code") || "") } })
            .then(() => {
              form.reset();
              setNotice({ msg: "Admin invite code updated.", tone: "ok" });
              return reload();
            })
            .catch((err: unknown) => setNotice({ msg: errMsg(err, "Could not update invite code"), tone: "error" }));
        }}
      >
        <p className="text-sm text-silver">Admin invite code: <strong className="text-paper">{data.inviteConfigured ? "configured (hashed)" : "not set"}</strong></p>
        <div className="flex flex-wrap gap-2">
          <input name="code" type="password" minLength={10} placeholder="New invite code (10+ chars)" className={`${inputCls} w-auto min-w-64`} required />
          <button className={ghostBtn} type="submit">Set invite code</button>
        </div>
      </form>
    </div>
  );
}

function Integrations() {
  const [data, setData] = useState<Awaited<ReturnType<typeof opsCatalog>> | null>(null);
  const [notice, setNotice] = useState<{ msg: string; tone: "ok" | "error" }>({ msg: "", tone: "ok" });

  useEffect(() => {
    void opsCatalog()
      .then(setData)
      .catch((err: unknown) => setNotice({ msg: errMsg(err, "Could not load integration settings."), tone: "error" }));
  }, []);

  if (!data) return notice.msg ? <Notice message={notice.msg} tone={notice.tone} /> : <p className="text-sm text-silver">Loading integrations…</p>;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold tracking-[0.2em] text-silver uppercase">Live Credentials</p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-paper sm:text-4xl">Integrations</h1>
        <p className="mt-2 text-xs text-silver">
          All integration secrets are stored inside PostgreSQL and never echoed back to the browser. Unconfigured services fail honestly instead of simulating responses.
        </p>
      </div>
      <Notice message={notice.msg} tone={notice.tone} />
      <RazorpaySettingsCard initial={data.razorpay} onSaved={(next) => setData({ ...data, razorpay: next })} onNotice={setNotice} />
      <SmsSettingsCard initial={data.sms} onSaved={(next) => setData({ ...data, sms: next })} onNotice={setNotice} />
      <NotificationSettingsCard initial={data.notifications} onSaved={(next) => setData({ ...data, notifications: next })} onNotice={setNotice} />
    </div>
  );
}

function RazorpaySettingsCard({
  initial,
  onSaved,
  onNotice,
}: {
  initial: Awaited<ReturnType<typeof opsCatalog>>["razorpay"];
  onSaved: (cfg: Awaited<ReturnType<typeof opsCatalog>>["razorpay"]) => void;
  onNotice: (n: { msg: string; tone: "ok" | "error" }) => void;
}) {
  const [enabled, setEnabled] = useState(initial.enabled);
  const [keyId, setKeyId] = useState(initial.keyId);
  const [keySecret, setKeySecret] = useState("");
  const [webhookSecret, setWebhookSecret] = useState("");
  const [busy, setBusy] = useState(false);

  return (
    <section className="space-y-3 border border-white/10 bg-panel p-5">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-paper">Razorpay Online Payments</h2>
        <p className="mt-1 text-xs text-silver">
          Status: <strong className={initial.configured ? "text-emerald-300" : "text-paper"}>{initial.configured ? "Active" : "Not configured"}</strong>
        </p>
      </div>
      <form
        className="grid gap-3 md:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault();
          setBusy(true);
          void saveRazorpayConfig({
            data: { enabled, keyId: keyId.trim(), keySecret: keySecret.trim(), webhookSecret: webhookSecret.trim() },
          })
            .then((next) => {
              setKeySecret("");
              setWebhookSecret("");
              setEnabled(next.enabled);
              setKeyId(next.keyId);
              onSaved(next);
              onNotice({ msg: next.configured ? "Razorpay enabled for live checkout." : "Razorpay settings saved.", tone: "ok" });
            })
            .catch((err: unknown) => onNotice({ msg: errMsg(err, "Could not save Razorpay settings"), tone: "error" }))
            .finally(() => setBusy(false));
        }}
      >
        <label className="flex items-center gap-2 text-sm text-platinum md:col-span-2">
          <input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} />
          Enable live Razorpay checkout & server verification
        </label>
        <label className="text-xs text-silver">
          Key ID
          <input value={keyId} onChange={(e) => setKeyId(e.target.value)} placeholder="rzp_live_..." className={`mt-1 ${inputCls}`} />
        </label>
        <label className="text-xs text-silver">
          Key Secret ({initial.hasKeySecret ? "stored — blank to keep" : "not set"})
          <input type="password" value={keySecret} onChange={(e) => setKeySecret(e.target.value)} placeholder={initial.hasKeySecret ? "••••••••" : "Enter Key Secret"} className={`mt-1 ${inputCls}`} />
        </label>
        <label className="text-xs text-silver">
          Webhook Secret ({initial.hasWebhookSecret ? "stored — blank to keep" : "not set"})
          <input type="password" value={webhookSecret} onChange={(e) => setWebhookSecret(e.target.value)} placeholder={initial.hasWebhookSecret ? "••••••••" : "Enter Webhook Secret"} className={`mt-1 ${inputCls}`} />
        </label>
        <div className="flex items-end">
          <button className={primaryBtn} disabled={busy} type="submit">{busy ? "Saving…" : "Save Razorpay settings"}</button>
        </div>
      </form>
    </section>
  );
}

function SmsSettingsCard({
  initial,
  onSaved,
  onNotice,
}: {
  initial: Awaited<ReturnType<typeof opsCatalog>>["sms"];
  onSaved: (cfg: Awaited<ReturnType<typeof opsCatalog>>["sms"]) => void;
  onNotice: (n: { msg: string; tone: "ok" | "error" }) => void;
}) {
  const [provider, setProvider] = useState<"disabled" | "msg91" | "twilio">(initial.provider);
  const [msg91AuthKey, setMsg91AuthKey] = useState("");
  const [msg91TemplateId, setMsg91TemplateId] = useState(initial.msg91TemplateId);
  const [twilioAccountSid, setTwilioAccountSid] = useState(initial.twilioAccountSid);
  const [twilioAuthToken, setTwilioAuthToken] = useState("");
  const [twilioFromNumber, setTwilioFromNumber] = useState(initial.twilioFromNumber);
  const [busy, setBusy] = useState(false);

  return (
    <section className="space-y-3 border border-white/10 bg-panel p-5">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-paper">SMS OTP Provider</h2>
        <p className="mt-1 text-xs text-silver">
          Status: <strong className={initial.configured ? "text-emerald-300" : "text-paper"}>{initial.configured ? `Active (${initial.provider.toUpperCase()})` : "Not configured"}</strong>
        </p>
      </div>
      <form
        className="grid gap-3 md:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault();
          setBusy(true);
          void saveSmsConfig({
            data: {
              provider,
              msg91AuthKey: msg91AuthKey.trim(),
              msg91TemplateId: msg91TemplateId.trim(),
              twilioAccountSid: twilioAccountSid.trim(),
              twilioAuthToken: twilioAuthToken.trim(),
              twilioFromNumber: twilioFromNumber.trim(),
            },
          })
            .then((next) => {
              setMsg91AuthKey("");
              setTwilioAuthToken("");
              onSaved(next);
              onNotice({ msg: next.configured ? `SMS OTP enabled (${next.provider.toUpperCase()}).` : "SMS OTP disabled.", tone: "ok" });
            })
            .catch((err: unknown) => onNotice({ msg: errMsg(err, "Could not save SMS settings"), tone: "error" }))
            .finally(() => setBusy(false));
        }}
      >
        <label className="text-xs text-silver md:col-span-2">
          Provider
          <select value={provider} onChange={(e) => setProvider(e.target.value as "disabled" | "msg91" | "twilio")} className={`mt-1 block max-w-xs ${inputCls}`}>
            <option value="disabled">Disabled</option>
            <option value="msg91">MSG91 (India DLT)</option>
            <option value="twilio">Twilio SMS</option>
          </select>
        </label>

        {provider === "msg91" ? (
          <>
            <label className="text-xs text-silver">
              MSG91 Auth Key ({initial.hasMsg91AuthKey ? "stored — blank to keep" : "not set"})
              <input type="password" value={msg91AuthKey} onChange={(e) => setMsg91AuthKey(e.target.value)} className={`mt-1 ${inputCls}`} />
            </label>
            <label className="text-xs text-silver">
              MSG91 DLT Template ID
              <input value={msg91TemplateId} onChange={(e) => setMsg91TemplateId(e.target.value)} className={`mt-1 ${inputCls}`} />
            </label>
          </>
        ) : null}

        {provider === "twilio" ? (
          <>
            <label className="text-xs text-silver">
              Twilio Account SID
              <input value={twilioAccountSid} onChange={(e) => setTwilioAccountSid(e.target.value)} className={`mt-1 ${inputCls}`} />
            </label>
            <label className="text-xs text-silver">
              Twilio Auth Token ({initial.hasTwilioAuthToken ? "stored — blank to keep" : "not set"})
              <input type="password" value={twilioAuthToken} onChange={(e) => setTwilioAuthToken(e.target.value)} className={`mt-1 ${inputCls}`} />
            </label>
            <label className="text-xs text-silver">
              Twilio From Number
              <input value={twilioFromNumber} onChange={(e) => setTwilioFromNumber(e.target.value)} placeholder="+1..." className={`mt-1 ${inputCls}`} />
            </label>
          </>
        ) : null}

        <div className="flex items-end md:col-span-2">
          <button className={primaryBtn} disabled={busy} type="submit">{busy ? "Saving…" : "Save SMS OTP settings"}</button>
        </div>
      </form>
    </section>
  );
}

function NotificationSettingsCard({
  initial,
  onSaved,
  onNotice,
}: {
  initial: Awaited<ReturnType<typeof opsCatalog>>["notifications"];
  onSaved: (cfg: Awaited<ReturnType<typeof opsCatalog>>["notifications"]) => void;
  onNotice: (n: { msg: string; tone: "ok" | "error" }) => void;
}) {
  const [provider, setProvider] = useState<"disabled" | "resend">(initial.provider);
  const [resendApiKey, setResendApiKey] = useState("");
  const [fromEmail, setFromEmail] = useState(initial.fromEmail);
  const [adminEmail, setAdminEmail] = useState(initial.adminEmail);
  const [adminPhone, setAdminPhone] = useState(initial.adminPhone);
  const [busy, setBusy] = useState(false);

  return (
    <section className="space-y-3 border border-white/10 bg-panel p-5">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-paper">Email & Admin Notifications (Resend)</h2>
        <p className="mt-1 text-xs text-silver">
          Status: <strong className={initial.configured ? "text-emerald-300" : "text-paper"}>{initial.configured ? "Active (Resend)" : "Not configured"}</strong>
        </p>
      </div>
      <form
        className="grid gap-3 md:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault();
          setBusy(true);
          void saveNotificationConfig({
            data: {
              provider,
              resendApiKey: resendApiKey.trim(),
              fromEmail: fromEmail.trim(),
              adminEmail: adminEmail.trim(),
              adminPhone: adminPhone.trim(),
            },
          })
            .then((next) => {
              setResendApiKey("");
              onSaved(next);
              onNotice({ msg: next.configured ? "Email notifications enabled." : "Email notifications disabled.", tone: "ok" });
            })
            .catch((err: unknown) => onNotice({ msg: errMsg(err, "Could not save notification settings"), tone: "error" }))
            .finally(() => setBusy(false));
        }}
      >
        <label className="text-xs text-silver md:col-span-2">
          Email Provider
          <select value={provider} onChange={(e) => setProvider(e.target.value as "disabled" | "resend")} className={`mt-1 block max-w-xs ${inputCls}`}>
            <option value="disabled">Disabled</option>
            <option value="resend">Resend API</option>
          </select>
        </label>
        <label className="text-xs text-silver">
          Resend API Key ({initial.hasResendApiKey ? "stored — blank to keep" : "not set"})
          <input type="password" value={resendApiKey} onChange={(e) => setResendApiKey(e.target.value)} className={`mt-1 ${inputCls}`} />
        </label>
        <label className="text-xs text-silver">
          Verified From Email
          <input type="email" value={fromEmail} onChange={(e) => setFromEmail(e.target.value)} placeholder="bookings@jprcars.in" className={`mt-1 ${inputCls}`} />
        </label>
        <label className="text-xs text-silver">
          Admin Alert Email
          <input type="email" value={adminEmail} onChange={(e) => setAdminEmail(e.target.value)} placeholder="ops@jprcars.in" className={`mt-1 ${inputCls}`} />
        </label>
        <label className="text-xs text-silver">
          Admin Alert Mobile (uses SMS OTP provider)
          <input type="tel" value={adminPhone} onChange={(e) => setAdminPhone(e.target.value)} placeholder="+91..." className={`mt-1 ${inputCls}`} />
        </label>
        <div className="flex items-end md:col-span-2">
          <button className={primaryBtn} disabled={busy} type="submit">{busy ? "Saving…" : "Save notification settings"}</button>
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
  const [notice, setNotice] = useState<{ msg: string; tone: "ok" | "error" }>({ msg: "", tone: "ok" });

  const reload = useCallback(
    () =>
      opsCatalog()
        .then(setData)
        .catch((err: unknown) => setNotice({ msg: errMsg(err, "Could not load locations."), tone: "error" })),
    [],
  );

  useEffect(() => {
    void reload();
  }, [reload]);

  if (!data) return notice.msg ? <Notice message={notice.msg} tone={notice.tone} /> : <p className="text-sm text-silver">Loading places…</p>;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold tracking-[0.2em] text-silver uppercase">Hub & Delivery</p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-paper sm:text-4xl">Places</h1>
        <p className="mt-2 text-xs text-silver">
          Outstation rate: <span className="font-semibold text-paper tabular-nums">{inr(data.policy.delivery_rate_per_km_paise)}/km</span> each way.
        </p>
      </div>

      <Notice message={notice.msg} tone={notice.tone} />

      <div className="space-y-4">
        {data.locations.map((l) => (
          <form
            key={l.id}
            className="grid gap-3 border border-white/10 bg-panel p-5 md:grid-cols-4"
            onSubmit={(e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              void saveLocation({
                data: {
                  id: l.id,
                  city: String(fd.get("city")),
                  name: String(fd.get("name")),
                  address: String(fd.get("address")),
                  lat: l.lat,
                  lng: l.lng,
                  isHub: fd.get("isHub") === "on",
                  distanceKm: Number(fd.get("distance") || 0),
                  transitHours: Number(fd.get("transit") || 0),
                  deliveryFeePaise: rupeesToPaise(Number(fd.get("fee") || 0)),
                  open: String(fd.get("open")),
                  close: String(fd.get("close")),
                  active: fd.get("active") === "on",
                },
              })
                .then(() => {
                  setNotice({ msg: `Updated ${String(fd.get("city"))}.`, tone: "ok" });
                  return reload();
                })
                .catch((err: unknown) => setNotice({ msg: errMsg(err, "Could not update city"), tone: "error" }));
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 md:col-span-4">
              <span className="text-sm font-bold text-paper">{locTitle(l.city, l.name)}</span>
              <span className="text-xs font-semibold uppercase tracking-[0.08em] text-silver tabular-nums">
                {l.is_hub ? "Primary hub (free)" : `${l.active ? "Active" : "Inactive"} · ${inr(l.distance_km * data.policy.delivery_rate_per_km_paise)} each way`}
              </span>
            </div>
            <input name="city" defaultValue={l.city} className={inputCls} required />
            <input name="name" defaultValue={l.name} className={inputCls} required />
            <input name="address" defaultValue={l.address} className={`${inputCls} md:col-span-2`} required />
            <Num name="distance" label="One-way km" def={l.distance_km} />
            <Num name="transit" label="Transit hours" def={l.transit_hours} />
            <Money name="fee" label="Fallback fee ₹" def={l.delivery_fee_paise} />
            <div className="flex items-end gap-4 pb-2 text-xs">
              <label className="flex items-center gap-1.5"><input name="isHub" type="checkbox" defaultChecked={l.is_hub} /> Hub</label>
              <label className="flex items-center gap-1.5"><input name="active" type="checkbox" defaultChecked={l.active} /> Active</label>
            </div>
            <input name="open" defaultValue={l.operating_open} className={inputCls} />
            <input name="close" defaultValue={l.operating_close} className={inputCls} />
            <button className={`${ghostBtn} md:col-span-2`} type="submit">Update city</button>
          </form>
        ))}
      </div>

      <form
        className="grid gap-3 border border-white/10 bg-panel p-5 md:grid-cols-3"
        onSubmit={(e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const fd = new FormData(form);
          void saveLocation({
            data: {
              id: "",
              city: String(fd.get("city")),
              name: String(fd.get("name")),
              address: String(fd.get("address")),
              lat: Number(fd.get("lat")),
              lng: Number(fd.get("lng")),
              isHub: false,
              distanceKm: Number(fd.get("distance") || 0),
              transitHours: Number(fd.get("transit") || 0),
              deliveryFeePaise: rupeesToPaise(Number(fd.get("fee") || 0)),
              open: String(fd.get("open")),
              close: String(fd.get("close")),
              active: true,
            },
          })
            .then(() => {
              form.reset();
              setNotice({ msg: "Delivery city added.", tone: "ok" });
              return reload();
            })
            .catch((err: unknown) => setNotice({ msg: errMsg(err, "Could not add city"), tone: "error" }));
        }}
      >
        <h2 className="text-xl font-bold tracking-tight text-paper md:col-span-3">Add delivery city</h2>
        <input name="city" placeholder="City" className={inputCls} required />
        <input name="name" placeholder="Label" className={inputCls} required />
        <input name="address" placeholder="Dispatch note" className={inputCls} required />
        <input name="lat" placeholder="Lat" className={inputCls} required />
        <input name="lng" placeholder="Lng" className={inputCls} required />
        <input name="distance" type="number" placeholder="One-way km" className={inputCls} required />
        <input name="transit" type="number" placeholder="Transit hours" className={inputCls} required />
        <input name="fee" type="number" placeholder="Fallback fee (₹)" step="0.01" defaultValue={0} className={inputCls} />
        <input name="open" defaultValue="06:00" className={inputCls} />
        <input name="close" defaultValue="22:00" className={inputCls} />
        <button className={primaryBtn} type="submit">Add city</button>
      </form>
    </div>
  );
}

function People() {
  const [data, setData] = useState<Awaited<ReturnType<typeof opsCustomers>> | null>(null);
  const [notice, setNotice] = useState<{ msg: string; tone: "ok" | "error" }>({ msg: "", tone: "ok" });

  const reload = useCallback(
    () =>
      opsCustomers()
        .then(setData)
        .catch((err: unknown) => setNotice({ msg: errMsg(err, "Could not load people."), tone: "error" })),
    [],
  );

  useEffect(() => {
    void reload();
  }, [reload]);

  if (!data) return notice.msg ? <Notice message={notice.msg} tone={notice.tone} /> : <p className="text-sm text-silver">Loading people…</p>;

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-bold tracking-[0.2em] text-silver uppercase">Directory & Roles</p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-paper sm:text-4xl">Customers & Admins</h1>
      </div>

      <Notice message={notice.msg} tone={notice.tone} />

      <section className="border border-white/10 bg-panel p-5">
        <h2 className="text-lg font-bold tracking-tight text-paper">Documents waiting ({data.queue.length})</h2>
        {data.queue.length === 0 ? (
          <p className="mt-2 text-sm text-silver">No pending documents.</p>
        ) : (
          <ul className="mt-3 divide-y divide-white/10 text-sm">
            {data.queue.map((d) => (
              <li key={d.id} className="py-2">
                <Link to="/admin" search={{ section: "bookings", id: d.booking_id }} className="font-semibold text-paper underline hover:text-silver">
                  {d.public_code} · {d.kind}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="border border-white/10 bg-panel p-5">
        <h2 className="text-lg font-bold tracking-tight text-paper">Booking customers ({data.customers.length})</h2>
        {data.customers.length === 0 ? (
          <p className="mt-2 text-sm text-silver">No customer bookings yet.</p>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase text-silver/80">
                <tr>
                  <th className="py-2 pr-3 font-semibold">Name</th>
                  <th className="py-2 pr-3 font-semibold">Phone</th>
                  <th className="py-2 pr-3 font-semibold">Email</th>
                  <th className="py-2 pr-3 font-semibold">Trips</th>
                  <th className="py-2 font-semibold">Last pickup</th>
                </tr>
              </thead>
              <tbody>
                {data.customers.map((c) => (
                  <tr key={c.guest_phone} className="border-t border-white/10 tabular-nums">
                    <td className="py-2.5 pr-3 font-semibold text-paper">{c.guest_name}</td>
                    <td className="py-2.5 pr-3">{c.guest_phone}</td>
                    <td className="py-2.5 pr-3 text-silver">{c.guest_email || "—"}</td>
                    <td className="py-2.5 pr-3">{c.trips}</td>
                    <td className="py-2.5 text-silver">{c.lastPickup ? when(c.lastPickup) : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="border border-white/10 bg-panel p-5">
        <h2 className="text-lg font-bold tracking-tight text-paper">Administrator accounts ({data.admins.length})</h2>
        <ul className="mt-2 divide-y divide-white/10 text-sm">
          {data.admins.map((p) => (
            <li key={p.user_id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
              <span>
                <strong className="text-paper">{p.display_name}</strong> · {p.email} · <span className="capitalize text-silver">{p.role}</span>
              </span>
              <button
                type="button"
                className={`${ghostBtn} h-9 px-3 text-xs`}
                onClick={() => {
                  const nextRole = p.role === "admin" ? "customer" : "admin";
                  void setUserRole({ data: { userId: p.user_id, role: nextRole } })
                    .then(() => {
                      setNotice({ msg: `${p.email} updated to ${nextRole}.`, tone: "ok" });
                      return reload();
                    })
                    .catch((err: unknown) => setNotice({ msg: errMsg(err, "Could not update role"), tone: "error" }));
                }}
              >
                {p.role === "admin" ? "Revoke admin" : "Grant admin"}
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function SupportDesk() {
  const [rows, setRows] = useState<Awaited<ReturnType<typeof opsSupport>>>([]);
  const [filter, setFilter] = useState("all");
  const [notice, setNotice] = useState<{ msg: string; tone: "ok" | "error" }>({ msg: "", tone: "ok" });

  const reload = useCallback(
    () =>
      opsSupport()
        .then(setRows)
        .catch((err: unknown) => setNotice({ msg: errMsg(err, "Could not load support tickets."), tone: "error" })),
    [],
  );

  useEffect(() => {
    void reload();
  }, [reload]);

  const visible = filter === "all" ? rows : rows.filter((r) => r.status === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-[0.2em] text-silver uppercase">Desk & Roadside</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-paper sm:text-4xl">Support</h1>
        </div>
        <select value={filter} onChange={(e) => setFilter(e.target.value)} className={`${inputCls} w-auto min-w-44`}>
          <option value="all">All requests</option>
          <option value="open">Open</option>
          <option value="in_progress">In progress</option>
          <option value="resolved">Resolved</option>
        </select>
      </div>

      <Notice message={notice.msg} tone={notice.tone} />

      <div className="space-y-4">
        {visible.length === 0 ? (
          <div className="border border-white/10 bg-panel p-6 text-sm text-silver">
            No support requests in this view.
          </div>
        ) : null}
        {visible.map((r) => (
          <form
            key={r.id}
            className="border border-white/10 bg-panel p-5 text-sm"
            onSubmit={(e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              void replySupport({
                data: { id: r.id, reply: String(fd.get("reply")), status: String(fd.get("status")) },
              })
                .then(() => {
                  setNotice({ msg: `Saved reply for ${r.contact_name || "guest"}.`, tone: "ok" });
                  return reload();
                })
                .catch((err: unknown) => setNotice({ msg: errMsg(err, "Could not save reply"), tone: "error" }));
            }}
          >
            <p className="text-xs uppercase tracking-[0.06em] text-silver">
              {r.category} · {r.status.replace("_", " ")} {r.booking_code ? `· ${r.booking_code}` : ""}
            </p>
            <p className="mt-1 font-semibold text-paper">
              {r.contact_name || "Guest"} {r.contact_phone ? `· ${r.contact_phone}` : ""} {r.contact_email ? `· ${r.contact_email}` : ""}
            </p>
            <p className="mt-2 text-platinum/90">{r.message}</p>
            <textarea
              name="reply"
              defaultValue={r.reply ?? ""}
              placeholder="Write desk response or action taken…"
              className="mt-3 min-h-20 w-full border border-white/15 bg-obsidian px-3 py-2 text-sm text-platinum outline-none focus:border-paper"
            />
            <div className="mt-3 flex flex-wrap gap-2">
              <select name="status" defaultValue={r.status} className={`${inputCls} w-auto min-w-36`}>
                <option value="open">open</option>
                <option value="in_progress">in progress</option>
                <option value="resolved">resolved</option>
              </select>
              <button className={primaryBtn} type="submit">Save reply</button>
            </div>
          </form>
        ))}
      </div>
    </div>
  );
}
