import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";

import { useCity } from "@/components/CitySelect";
import { useNow } from "@/hooks/use-now";
import {
  CITIES,
  LABEL,
  PRAYERS,
  fmtCountdown,
  fmtTime,
  getCurrentPrayer,
  getNextPrayer,
  getTodayTimes,
  type TimeKey,
} from "@/lib/prayer";
import { cn } from "@/lib/utils";

export function PrayerBoard({ extended = false, showLink = false }: { extended?: boolean; showLink?: boolean }) {
  const [city] = useCity();
  const now = useNow(1000);

  const keys: TimeKey[] = extended ? ["imsak", "subuh", "terbit", "dzuhur", "ashar", "maghrib", "isya"] : [...PRAYERS];
  const times = now ? getTodayTimes(city, now) : null;
  const next = now ? getNextPrayer(city, now) : null;
  const current = now ? getCurrentPrayer(city, now) : null;

  return (
    <section className="relative overflow-hidden rounded-3xl bg-deep shadow-soft">
      <div className="pattern-stars absolute inset-0 opacity-70" aria-hidden />
      <div className="relative p-5 sm:p-7">
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-on-deep-muted">
            Jadwal Sholat · {CITIES[city].name}
          </p>
          {showLink && (
            <Link to="/sholat" className="flex items-center gap-0.5 text-xs font-semibold text-gold">
              Sebulan <ChevronRight className="size-4" />
            </Link>
          )}
        </div>

        <div className="mt-4 text-center sm:mt-5">
          <p className="text-sm text-on-deep-muted">
            Menuju waktu <span className="font-semibold text-gold">{next ? LABEL[next.key] : "…"}</span>
            {next && <> · pukul {fmtTime(next.time)} WITA</>}
          </p>
          <p
            className="mt-1 font-display text-5xl font-semibold tabular-nums tracking-tight text-on-deep sm:text-7xl"
            aria-live="polite"
          >
            {now && next ? fmtCountdown(next.time.getTime() - now.getTime()) : "--:--:--"}
          </p>
          <p className="mt-1 text-xs text-on-deep-muted">jam : menit : detik</p>
        </div>

        <div
          className={cn(
            "mt-6 grid gap-2",
            extended ? "grid-cols-4 sm:grid-cols-7" : "grid-cols-5",
          )}
        >
          {keys.map((k) => {
            const isNext = next?.key === k;
            const isCurrent = current === k;
            return (
              <div
                key={k}
                className={cn(
                  "rounded-2xl px-1 py-3 text-center transition-colors",
                  isNext ? "bg-gold-gradient shadow-gold" : "bg-on-deep/10",
                )}
              >
                <p className={cn("text-[11px] font-semibold sm:text-xs", isNext ? "" : "text-on-deep-muted")}>
                  {LABEL[k]}
                </p>
                <p className={cn("mt-1 text-sm font-bold tabular-nums sm:text-lg", isNext ? "" : "text-on-deep")}>
                  {times ? fmtTime(times[k]) : "--:--"}
                </p>
                {isCurrent && !isNext && <p className="mt-0.5 text-[10px] text-gold">sekarang</p>}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
