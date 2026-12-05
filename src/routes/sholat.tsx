import { Link, createFileRoute } from "@tanstack/react-router";
import { BellRing, ChevronLeft, ChevronRight, MoonStar } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { PageTitle } from "@/components/AppShell";
import { CitySelect, useCity } from "@/components/CitySelect";
import { PrayerBoard } from "@/components/PrayerBoard";
import { Button } from "@/components/ui/button";
import { CITIES, LABEL, fmtTime, getMonthSchedule, witaDate, type TimeKey } from "@/lib/prayer";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/sholat")({
  head: () => ({
    meta: [
      { title: "Jadwal Sholat Banjarmasin, Banjarbaru & Martapura — Anisa hayun" },
      {
        name: "description",
        content: "Jadwal sholat hari ini dan sebulan penuh untuk Banjarmasin, Banjarbaru, dan Martapura (WITA).",
      },
      { property: "og:title", content: "Jadwal Sholat Banjarmasin" },
      { property: "og:description", content: "Imsak, Subuh, Dzuhur, Ashar, Maghrib, Isya — sebulan penuh dalam tabel." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SholatPage,
});

const COLS: TimeKey[] = ["imsak", "subuh", "terbit", "dzuhur", "ashar", "maghrib", "isya"];
const MONTHS = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];

function SholatPage() {
  const [city] = useCity();
  const [ym, setYm] = useState<{ y: number; m: number } | null>(null);
  const [today, setToday] = useState<{ y: number; m: number; d: number } | null>(null);

  useEffect(() => {
    const t = witaDate(new Date());
    setToday(t);
    setYm({ y: t.y, m: t.m });
  }, []);

  const rows = useMemo(() => (ym ? getMonthSchedule(city, ym.y, ym.m) : []), [city, ym]);
  const shift = (delta: number) =>
    setYm((p) => {
      if (!p) return p;
      const d = new Date(p.y, p.m - 1 + delta, 1);
      return { y: d.getFullYear(), m: d.getMonth() + 1 };
    });

  return (
    <div className="space-y-6">
      <PageTitle title="Jadwal Sholat" subtitle="Waktu sholat WITA dihitung dengan kriteria Kemenag RI (Subuh 20°, Isya 18°).">
        <CitySelect />
      </PageTitle>

      <PrayerBoard extended />

      <div className="grid gap-3 sm:grid-cols-2">
        <Link to="/pengingat" className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 shadow-soft">
          <BellRing className="size-5 text-primary" />
          <span className="flex-1 text-sm font-semibold text-foreground">Atur Adzan & pengingat 10 menit</span>
          <ChevronRight className="size-4 text-muted-foreground" />
        </Link>
        <Link to="/imsakiyah" className="flex items-center gap-3 rounded-2xl border border-border bg-accent p-4 shadow-soft">
          <MoonStar className="size-5 text-accent-foreground" />
          <span className="flex-1 text-sm font-semibold text-accent-foreground">Jadwal Imsakiyah Ramadhan</span>
          <ChevronRight className="size-4 text-accent-foreground" />
        </Link>
      </div>

      <section className="rounded-3xl border border-border bg-card shadow-soft">
        <div className="flex items-center justify-between gap-2 border-b border-border p-4">
          <Button variant="ghost" size="icon" className="rounded-full" onClick={() => shift(-1)} aria-label="Bulan sebelumnya">
            <ChevronLeft />
          </Button>
          <div className="text-center">
            <h2 className="text-xl font-semibold text-foreground">{ym ? `${MONTHS[ym.m - 1]} ${ym.y}` : "…"}</h2>
            <p className="text-xs text-muted-foreground">{CITIES[city].name} · WITA</p>
          </div>
          <Button variant="ghost" size="icon" className="rounded-full" onClick={() => shift(1)} aria-label="Bulan berikutnya">
            <ChevronRight />
          </Button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm tabular-nums">
            <thead>
              <tr className="text-xs uppercase tracking-wide text-muted-foreground">
                <th className="sticky left-0 bg-card px-3 py-3 text-left font-semibold">Tgl</th>
                {COLS.map((c) => (
                  <th key={c} className={cn("px-2 py-3 text-center font-semibold", (c === "imsak" || c === "terbit") && "text-muted-foreground/70")}>
                    {LABEL[c]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const isToday = today && r.y === today.y && r.m === today.m && r.d === today.d;
                const weekday = new Date(r.y, r.m - 1, r.d).toLocaleDateString("id-ID", { weekday: "short" });
                return (
                  <tr key={r.d} className={cn("border-t border-border/60", isToday ? "bg-accent font-semibold text-accent-foreground" : "text-foreground")}>
                    <td className={cn("sticky left-0 px-3 py-2.5", isToday ? "bg-accent" : "bg-card")}>
                      <span className="font-semibold">{r.d}</span> <span className="text-xs text-muted-foreground">{weekday}</span>
                    </td>
                    {COLS.map((c) => (
                      <td key={c} className={cn("px-2 py-2.5 text-center", (c === "imsak" || c === "terbit") && !isToday && "text-muted-foreground")}>
                        {fmtTime(r.times[c])}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
      <p className="text-xs text-muted-foreground">
        Waktu sudah termasuk ihtiyat (pengaman) 2–3 menit. Selisih ±1–2 menit dengan jadwal masjid setempat adalah wajar.
      </p>
    </div>
  );
}
