import { Link } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { SignedIn, SignedOut, UserButton } from "@/lib/auth/gates";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { useI18n } from "@/lib/jpr/i18n";

const links = [
  ["/fleet", "Fleet"],
  ["/policies", "Policies"],
  ["/support", "Support"],
] as const;

export function Shell({ children }: { children: ReactNode }) {
  const { t, locale, setLocale } = useI18n();
  const { isPending } = useCurrentUserState();
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="no-print sticky top-0 z-20 border-b border-white/10 bg-obsidian text-platinum">
        <div className="mx-auto flex h-20 max-w-6xl items-center gap-4 px-4">
          <Link to="/" className="flex items-center" onClick={() => setOpen(false)}>
            <img src="/brand-mark.png" alt="JPR Cars" className="h-16 w-auto" />
          </Link>
          <nav className="ml-auto hidden items-center gap-6 text-sm text-silver md:flex">
            {links.map(([to, label]) => (
              <Link key={to} to={to} className="hover:text-platinum">{t(label)}</Link>
            ))}
            <Link to="/ops" search={{ section: "desk", id: "" }} className="hover:text-platinum">{t("Operations")}</Link>
          </nav>
          <div className="ml-auto flex items-center gap-3 md:ml-0">
            <button type="button" className="text-xs tracking-widest text-silver" onClick={() => setLocale(locale === "en" ? "ta" : "en")}>
              {locale === "en" ? "தமிழ்" : "EN"}
            </button>
            {isPending ? <span className="h-8 w-8 rounded-full bg-panel" /> : null}
            <SignedOut>
              <Link to="/login" className="text-sm text-platinum">{t("Sign in")}</Link>
            </SignedOut>
            <SignedIn>
              <UserButton />
            </SignedIn>
            <button type="button" className="md:hidden" aria-label="Menu" onClick={() => setOpen((v) => !v)}>
              <span className="block h-px w-5 bg-platinum" />
              <span className="mt-1.5 block h-px w-5 bg-platinum" />
            </button>
          </div>
        </div>
        {open ? (
          <div className="border-t border-white/10 px-4 py-3 md:hidden">
            {links.map(([to, label]) => (
              <Link key={to} to={to} className="block py-2 text-sm" onClick={() => setOpen(false)}>{t(label)}</Link>
            ))}
            <Link to="/account" className="block py-2 text-sm" onClick={() => setOpen(false)}>{t("Account")}</Link>
            <Link to="/ops" search={{ section: "desk", id: "" }} className="block py-2 text-sm" onClick={() => setOpen(false)}>{t("Operations")}</Link>
          </div>
        ) : null}
      </header>
      {children}
      <footer className="no-print border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 text-sm text-mist md:flex-row md:items-center md:justify-between">
          <p>{t("JPR Cars is operated by XConversionLab.")}</p>
          <div className="flex gap-4">
            <Link to="/policies">{t("Policies")}</Link>
            <Link to="/support">{t("Support")}</Link>
            <Link to="/account">{t("Account")}</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

export function Field(props: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  const { label, ...rest } = props;
  return (
    <label className="block text-sm">
      <span className="mb-1 block text-mist">{label}</span>
      <input {...rest} className="h-11 w-full border border-line bg-paper px-3 outline-none" />
    </label>
  );
}

export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement> & { label: string }) {
  const { label, children, ...rest } = props;
  return (
    <label className="block text-sm">
      <span className="mb-1 block text-mist">{label}</span>
      <select {...rest} className="h-11 w-full border border-line bg-paper px-3 outline-none">{children}</select>
    </label>
  );
}

export const primaryBtn = "inline-flex h-11 items-center justify-center bg-obsidian px-5 text-sm text-platinum disabled:opacity-40";
export const ghostBtn = "inline-flex h-11 items-center justify-center border border-line px-4 text-sm";
