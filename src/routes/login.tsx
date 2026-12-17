import { Navigate, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { GROK_PROVIDERS, authClient, signIn } from "@/lib/auth/client";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { useI18n } from "@/lib/jpr/i18n";
import { Shell, primaryBtn } from "@/components/jpr/shell";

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
  if (isPending) return <Shell><p className="px-4 py-16 text-sm text-mist">…</p></Shell>;
  if (user) return <Navigate to="/account" />;
  return (
    <Shell>
      <main className="mx-auto max-w-md px-4 py-16">
        <h1 className="font-serif text-4xl">{t("Sign in")}</h1>
        <p className="mt-2 text-sm text-mist">{t("Sign in to reserve a car, upload a licence, and follow a booking.")}</p>
        <div className="mt-6 flex gap-2">
          {GROK_PROVIDERS.map((p) => (
            <button key={p.providerId} type="button" className={primaryBtn} onClick={() => void signIn(p.providerId, { callbackURL: "/account" })}>
              {t("Continue with")} {p.label}
            </button>
          ))}
        </div>
        <form
          className="mt-8 space-y-3"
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
          {mode === "up" ? <label className="block text-sm"><span className="mb-1 block text-mist">{t("Name")}</span><input className="h-11 w-full border border-line px-3" value={name} onChange={(e) => setName(e.target.value)} required /></label> : null}
          <label className="block text-sm"><span className="mb-1 block text-mist">{t("Email")}</span><input type="email" className="h-11 w-full border border-line px-3" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
          <label className="block text-sm"><span className="mb-1 block text-mist">{t("Password")}</span><input type="password" minLength={8} className="h-11 w-full border border-line px-3" value={password} onChange={(e) => setPassword(e.target.value)} required /></label>
          {error ? <p className="text-sm text-danger">{error}</p> : null}
          <button className={`${primaryBtn} w-full`} disabled={busy} type="submit">{mode === "up" ? t("Create an account") : t("Sign in")}</button>
        </form>
        <button type="button" className="mt-4 text-sm text-mist underline" onClick={() => setMode(mode === "in" ? "up" : "in")}>
          {mode === "in" ? t("New driver") : t("Already registered")}
        </button>
      </main>
    </Shell>
  );
}
