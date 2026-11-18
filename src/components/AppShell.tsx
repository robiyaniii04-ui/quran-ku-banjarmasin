import { Link } from "@tanstack/react-router";
import { BookOpen, Clock, HandHeart, Home, CircleDot } from "lucide-react";
import type { ReactNode } from "react";

import { ThemeToggle } from "@/components/ThemeToggle";

const MOBILE_NAV = [
  { to: "/", label: "Beranda", icon: Home },
  { to: "/quran", label: "Al-Qur'an", icon: BookOpen },
  { to: "/sholat", label: "Sholat", icon: Clock },
  { to: "/doa", label: "Doa", icon: HandHeart },
  { to: "/tasbih", label: "Tasbih", icon: CircleDot },
] as const;

const DESKTOP_NAV = [
  { to: "/", label: "Beranda" },
  { to: "/quran", label: "Al-Qur'an" },
  { to: "/sholat", label: "Jadwal Sholat" },
  { to: "/imsakiyah", label: "Imsakiyah" },
  { to: "/doa", label: "Doa Harian" },
  { to: "/dzikir", label: "Dzikir" },
  { to: "/tasbih", label: "Tasbih" },
  { to: "/pengingat", label: "Pengingat" },
] as const;

export function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5">
      <span className="medallion grid size-9 place-items-center bg-gold-gradient font-display text-lg font-bold">
        ق
      </span>
      <span className="leading-tight">
        <span className="block font-display text-lg font-semibold text-foreground">QuranKu</span>
        <span className="block text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
          Banjarmasin
        </span>
      </span>
    </Link>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
          <Logo />
          <nav className="hidden items-center gap-1 lg:flex">
            {DESKTOP_NAV.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                activeOptions={{ exact: n.to === "/" }}
                className="rounded-full px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-secondary-foreground"
                activeProps={{ className: "bg-secondary text-secondary-foreground" }}
              >
                {n.label}
              </Link>
            ))}
          </nav>
          <ThemeToggle />
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-28 pt-4 lg:pb-16 lg:pt-8">{children}</main>

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border/70 bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden">
        <div className="mx-auto grid max-w-md grid-cols-5">
          {MOBILE_NAV.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              activeOptions={{ exact: to === "/" }}
              className="group flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium text-muted-foreground"
              activeProps={{ className: "text-primary" }}
            >
              <Icon className="size-5 transition-transform group-active:scale-90" />
              {label}
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}

export function PageTitle({ title, subtitle, children }: { title: string; subtitle?: string; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <div className="mb-2 h-1 w-10 rounded-full bg-gold-gradient" />
        <h1 className="text-3xl font-semibold text-foreground md:text-4xl">{title}</h1>
        {subtitle && <p className="mt-1.5 max-w-xl text-sm text-muted-foreground md:text-base">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}
