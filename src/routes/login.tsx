import { Navigate, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { authClient } from "@/lib/auth/client";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { useI18n } from "@/lib/jpr/i18n";
import { BrandLogo, Shell, primaryBtn } from "@/components/jpr/shell";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Sign in — JPR Cars" }] }),
  component: LoginPage,
});

function LoginPage() {
  const { user, isPending } = useCurrentUserState();
  const { t } = useI18n();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (isPending) return <Shell><p className="px-4 py-16 text-center text-sm text-mist">Loading…</p></Shell>;
  if (user) return <Navigate to="/account" />;

  return (
    <Shell>
      <main className="mx-auto max-w-md px-4 py-14 sm:px-6">
        <div className="border border-line bg-paper p-7 sm:p-8">
          <div className="mb-6 flex items-center justify-between border-b border-line pb-5">
            <BrandLogo className="h-9" />
            <span className="text-xs font-bold tracking-[0.16em] text-mist uppercase">
              {mode === "up" ? "Register" : "Account"}
            </span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-ink">
            {mode === "up" ? t("Create an account") : t("Sign in")}
          </h1>
          <p className="mt-2 text-sm text-mist">
            {t("Sign in to reserve a car, upload a licence, and follow a booking.")}
          </p>
          <form
            className="mt-6 space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              setBusy(true);
              setError("");
              const run = mode === "up"
                ? authClient.signUp.email({ email, password, name, callbackURL: "/account" })
                : authClient.signIn.email({ email, password, callbackURL: "/account" });
              void run
                .then((res) => {
                  if (res.error) throw new Error(res.error.message || "Could not sign in");
                  return navigate({ to: "/account" });
                })
                .catch((err: unknown) => setError(err instanceof Error ? err.message : "Could not sign in"))
                .finally(() => setBusy(false));
            }}
          >
            {mode === "up" ? (
              <label className="block text-sm">
                <span className="mb-1.5 block text-xs font-semibold tracking-[0.04em] text-mist uppercase">{t("Name")}</span>
                <input
                  className="h-11 w-full border border-line bg-platinum px-3 text-sm outline-none focus:border-obsidian"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </label>
            ) : null}
            <label className="block text-sm">
              <span className="mb-1.5 block text-xs font-semibold tracking-[0.04em] text-mist uppercase">{t("Email")}</span>
              <input
                type="email"
                autoComplete="email"
                className="h-11 w-full border border-line bg-platinum px-3 text-sm outline-none focus:border-obsidian"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </label>
            <label className="block text-sm">
              <span className="mb-1.5 block text-xs font-semibold tracking-[0.04em] text-mist uppercase">{t("Password")}</span>
              <input
                type="password"
                minLength={8}
                autoComplete={mode === "up" ? "new-password" : "current-password"}
                className="h-11 w-full border border-line bg-platinum px-3 text-sm outline-none focus:border-obsidian"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </label>
            {error ? <p className="text-sm font-medium text-danger">{error}</p> : null}
            <button className={`${primaryBtn} w-full`} disabled={busy} type="submit">
              {busy ? "Please wait…" : mode === "up" ? t("Create an account") : t("Sign in")}
            </button>
          </form>
          <button
            type="button"
            className="mt-5 text-sm font-semibold text-mist underline decoration-line underline-offset-4 hover:text-ink hover:decoration-ink"
            onClick={() => {
              setError("");
              setMode(mode === "in" ? "up" : "in");
            }}
          >
            {mode === "in" ? t("New driver") : t("Already registered")}
          </button>
        </div>
      </main>
    </Shell>
  );
}
