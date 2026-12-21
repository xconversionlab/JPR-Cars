import { Link } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { Menu, X } from "lucide-react";
import { SignedIn, SignedOut, UserButton } from "@/lib/auth/gates";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { useI18n } from "@/lib/jpr/i18n";

const DEFAULT_FLEET_SEARCH = {
  location: "",
  pickup: "",
  returnAt: "",
  category: "",
  transmission: "",
  fuel: "",
  seats: "",
  kmPlan: "fixed" as const,
  fuelPlan: "exclusive" as const,
  fulfillment: "self" as const,
};

export function BrandLogo({ className = "h-10" }: { className?: string }) {
  return (
    <span className="inline-flex items-center bg-black px-1.5 py-0.5">
      <img
        src="/images/jpr-logo.jpg"
        alt="JPR Cars"
        referrerPolicy="no-referrer"
        className={`${className} w-auto object-contain select-none`}
      />
    </span>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const { t, locale, setLocale } = useI18n();
  const { isPending } = useCurrentUserState();
  const [open, setOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-platinum text-ink">
      <header className="no-print sticky top-0 z-30 border-b border-white/10 bg-obsidian/95 text-platinum backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link to="/" className="flex shrink-0 items-center gap-2.5" onClick={() => setOpen(false)}>
            <BrandLogo className="h-9 sm:h-10" />
            <span className="hidden text-xs font-semibold tracking-[0.2em] text-silver uppercase lg:inline">
              Self-Drive
            </span>
          </Link>

          <nav className="hidden items-center gap-7 text-sm font-medium text-silver md:flex">
            <Link
              to="/fleet"
              search={DEFAULT_FLEET_SEARCH}
              className="transition-colors hover:text-paper"
              activeProps={{ className: "text-paper font-semibold" }}
            >
              {t("Fleet")}
            </Link>
            <Link
              to="/policies"
              className="transition-colors hover:text-paper"
              activeProps={{ className: "text-paper font-semibold" }}
            >
              {t("Policies")}
            </Link>
            <Link
              to="/support"
              className="transition-colors hover:text-paper"
              activeProps={{ className: "text-paper font-semibold" }}
            >
              {t("Support")}
            </Link>
            <Link
              to="/ops"
              search={{ section: "desk", id: "" }}
              className="transition-colors hover:text-paper"
              activeProps={{ className: "text-paper font-semibold" }}
            >
              {t("Operations")}
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <button
              type="button"
              className="px-2 py-1 text-xs font-semibold tracking-[0.12em] text-silver uppercase transition-colors hover:text-paper"
              onClick={() => setLocale(locale === "en" ? "ta" : "en")}
            >
              {locale === "en" ? "தமிழ்" : "EN"}
            </button>
            {isPending ? <span className="h-8 w-8 rounded-full bg-panel" /> : null}
            <SignedOut>
              <Link
                to="/login"
                className="inline-flex h-9 items-center border border-white/25 bg-panel px-3.5 text-xs font-semibold tracking-[0.04em] text-platinum transition-colors hover:border-silver hover:bg-graphite"
              >
                {t("Sign in")}
              </Link>
            </SignedOut>
            <SignedIn>
              <UserButton />
            </SignedIn>
            <button
              type="button"
              className="inline-flex h-9 w-9 items-center justify-center border border-white/15 text-platinum md:hidden"
              aria-label="Menu"
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X className="size-4" /> : <Menu className="size-4" />}
            </button>
          </div>
        </div>

        {open ? (
          <nav className="border-t border-white/10 bg-panel px-4 py-3 md:hidden">
            <Link
              to="/fleet"
              search={DEFAULT_FLEET_SEARCH}
              className="block border-b border-white/5 py-2.5 text-sm font-medium text-silver hover:text-paper"
              onClick={() => setOpen(false)}
            >
              {t("Fleet")}
            </Link>
            <Link
              to="/policies"
              className="block border-b border-white/5 py-2.5 text-sm font-medium text-silver hover:text-paper"
              onClick={() => setOpen(false)}
            >
              {t("Policies")}
            </Link>
            <Link
              to="/support"
              className="block border-b border-white/5 py-2.5 text-sm font-medium text-silver hover:text-paper"
              onClick={() => setOpen(false)}
            >
              {t("Support")}
            </Link>
            <Link
              to="/account"
              className="block border-b border-white/5 py-2.5 text-sm font-medium text-silver hover:text-paper"
              onClick={() => setOpen(false)}
            >
              {t("Account")}
            </Link>
            <Link
              to="/ops"
              search={{ section: "desk", id: "" }}
              className="block py-2.5 text-sm font-medium text-silver hover:text-paper"
              onClick={() => setOpen(false)}
            >
              {t("Operations")}
            </Link>
          </nav>
        ) : null}
      </header>

      <div className="flex-1">{children}</div>

      <footer className="no-print border-t border-white/10 bg-obsidian text-silver">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-4">
              <BrandLogo className="h-9" />
              <div className="text-xs text-silver/80">
                <p className="font-semibold text-platinum">JPR Cars</p>
                <p className="mt-0.5">Self-drive hire · RS Puram Hub</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-6 text-sm font-medium">
              <Link to="/fleet" search={DEFAULT_FLEET_SEARCH} className="hover:text-paper">{t("Fleet")}</Link>
              <Link to="/policies" className="hover:text-paper">{t("Policies")}</Link>
              <Link to="/support" className="hover:text-paper">{t("Support")}</Link>
              <Link to="/account" className="hover:text-paper">{t("Account")}</Link>
            </div>
          </div>
          <div className="mt-8 flex flex-col gap-2 border-t border-white/10 pt-5 text-xs text-silver/70 sm:flex-row sm:items-center sm:justify-between">
            <p>© {new Date().getFullYear()} JPR Cars. {t("All rights reserved.")}</p>
            <p>
              Powered by —{" "}
              <a
                href="https://xconversionlab.com"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-platinum underline decoration-silver/40 underline-offset-4 transition-colors hover:text-paper hover:decoration-paper"
              >
                XConversionLab
              </a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export function Field(props: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  const { label, className = "", ...rest } = props;
  return (
    <label className="block text-sm">
      <span className="mb-1.5 block text-xs font-semibold tracking-[0.04em] text-mist uppercase">{label}</span>
      <input
        {...rest}
        className={`h-11 w-full border border-line bg-paper px-3 text-sm text-ink outline-none transition-colors placeholder:text-mist/60 focus:border-obsidian ${className}`}
      />
    </label>
  );
}

export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement> & { label: string }) {
  const { label, children, className = "", ...rest } = props;
  return (
    <label className="block text-sm">
      <span className="mb-1.5 block text-xs font-semibold tracking-[0.04em] text-mist uppercase">{label}</span>
      <select
        {...rest}
        className={`h-11 w-full border border-line bg-paper px-3 text-sm text-ink outline-none transition-colors focus:border-obsidian ${className}`}
      >
        {children}
      </select>
    </label>
  );
}

export function CarImage({
  src,
  alt,
  className = "",
}: {
  src?: string | null;
  alt: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-obsidian via-panel to-graphite text-silver ${className}`}
        role="img"
        aria-label={alt}
      >
        <img
          src="/images/jpr-logo.jpg"
          alt="JPR Cars"
          className="h-9 w-auto opacity-75"
        />
        <span className="mt-2 text-[11px] font-medium tracking-[0.14em] uppercase opacity-70">
          Photo pending
        </span>
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export const primaryBtn =
  "inline-flex h-11 items-center justify-center bg-obsidian px-5 text-sm font-semibold tracking-[0.01em] text-platinum transition-colors hover:bg-graphite disabled:opacity-40";
export const ghostBtn =
  "inline-flex h-11 items-center justify-center border border-line bg-paper px-4 text-sm font-semibold tracking-[0.01em] text-ink transition-colors hover:border-obsidian disabled:opacity-40";
export const lightBtn =
  "inline-flex h-11 items-center justify-center bg-platinum px-5 text-sm font-semibold tracking-[0.01em] text-obsidian transition-colors hover:bg-paper disabled:opacity-40";
