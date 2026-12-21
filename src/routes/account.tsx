import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { getAccount, markNotificationsRead, saveProfile } from "@/lib/jpr/api";
import { statusLabel, when } from "@/lib/jpr/format";
import { useI18n } from "@/lib/jpr/i18n";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { Shell, primaryBtn } from "@/components/jpr/shell";

export const Route = createFileRoute("/account")({
  head: () => ({ meta: [{ title: "Account — JPR Cars" }, { name: "robots", content: "noindex" }] }),
  component: AccountPage,
});

function AccountPage() {
  const { user, isPending } = useCurrentUserState();
  const { t } = useI18n();
  const [data, setData] = useState<Awaited<ReturnType<typeof getAccount>> | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!user) return;
    void getAccount().then(setData).catch((err: unknown) => setError(err instanceof Error ? err.message : "Could not load"));
  }, [user?.id]);
  if (isPending) return <Shell><p className="px-4 py-16 text-sm">…</p></Shell>;
  if (!user) return <Navigate to="/login" />;
  return (
    <Shell>
      <main className="mx-auto grid max-w-6xl gap-10 px-4 py-10 lg:grid-cols-2">
        <section>
          <h1 className="text-4xl font-extrabold tracking-tight">{t("Your trips")}</h1>
          {error ? <p className="mt-3 text-sm text-danger">{error}</p> : null}
          {!data ? <p className="mt-4 text-sm text-mist">…</p> : null}
          {data && data.bookings.length === 0 ? <p className="mt-4 text-sm text-mist">{t("No trips yet.")}</p> : null}
          <ul className="mt-4 divide-y divide-line">
            {data?.bookings.map((b) => (
              <li key={b.id} className="py-3">
                <Link to="/bookings/$id" params={{ id: b.id }} className="flex items-baseline justify-between gap-3">
                  <span>{b.model}<span className="ml-2 text-mist">{b.code}</span></span>
                  <span className="text-sm text-mist">{t(statusLabel(b.status))}</span>
                </Link>
                <p className="text-sm text-mist">{b.pickupAt ? when(b.pickupAt) : ""}</p>
              </li>
            ))}
          </ul>
        </section>
        <section className="space-y-8">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-extrabold tracking-tight">{t("Notifications")}</h2>
              <button type="button" className="text-sm underline" onClick={() => { void markNotificationsRead().then(() => getAccount()).then(setData); }}>{t("Save")}</button>
            </div>
            {data && data.notifications.length === 0 ? <p className="mt-3 text-sm text-mist">{t("No notifications.")}</p> : null}
            <ul className="mt-3 space-y-3">
              {data?.notifications.map((n) => (
                <li key={n.id} className={n.read ? "text-sm text-mist" : "text-sm"}>
                  <p>{n.title}</p>
                  <p>{n.body}</p>
                </li>
              ))}
            </ul>
          </div>
          {data ? (
            <form
              className="space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                const fd = new FormData(e.currentTarget);
                void saveProfile({
                  data: { name: String(fd.get("name") || ""), phone: String(fd.get("phone") || ""), licence: String(fd.get("licence") || "") },
                }).then(() => getAccount()).then(setData);
              }}
            >
              <h2 className="text-2xl font-extrabold tracking-tight">{t("Profile")}</h2>
              <label className="block text-sm"><span className="mb-1 block text-mist">{t("Display name")}</span><input name="name" defaultValue={data.profile.name} className="h-11 w-full border border-line px-3" /></label>
              <label className="block text-sm"><span className="mb-1 block text-mist">{t("Phone")}</span><input name="phone" defaultValue={data.profile.phone} className="h-11 w-full border border-line px-3" /></label>
              <label className="block text-sm"><span className="mb-1 block text-mist">{t("Licence number")}</span><input name="licence" defaultValue={data.profile.licence} className="h-11 w-full border border-line px-3" /></label>
              <button className={primaryBtn} type="submit">{t("Save")}</button>
            </form>
          ) : null}
        </section>
      </main>
    </Shell>
  );
}
