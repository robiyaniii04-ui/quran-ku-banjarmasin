import { createFileRoute } from "@tanstack/react-router";
import { MoonStar } from "lucide-react";
import { useMemo } from "react";

import { PageTitle } from "@/components/AppShell";
import { CitySelect, useCity } from "@/components/CitySelect";
import { useNow } from "@/hooks/use-now";
import { CITIES, fmtTime, getDayTimes, getRamadhan, witaDate } from "@/lib/prayer";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/imsakiyah")({
  head: () => ({
    meta: [
      { title: "Jadwal Imsakiyah Ramadhan Banjarmasin — Anisa hayun" },
      { name: "description", content: "Jadwal imsak, subuh, dan berbuka puasa Ramadhan untuk Banjarmasin, Banjarbaru, dan Martapura." },
      { property: "og:title", content: "Jadwal Imsakiyah Ramadhan Banjarmasin" },
      { property: "og:description", content: "Imsak dan waktu berbuka 30 hari Ramadhan, waktu WITA." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ImsakiyahPage,
});

function ImsakiyahPage() {
  const [city] = useCity();
  const now = useNow(60_000);
  const nowDay = now ? `${witaDate(now).y}-${witaDate(now).m}-${witaDate(now).d}` : null;

  const ramadhan = useMemo(() => (nowDay ? getRamadhan(new Date()) : null), [nowDay]);
  const rows = useMemo(
    () => ramadhan?.days.map((d) => ({ ...d, times: getDayTimes(city, d.y, d.m, d.d) })) ?? [],
    [ramadhan, city],
  );

  const first = rows[0];
  const daysUntil = first && now ? Math.ceil((first.noon.getTime() - now.getTime()) / 86_400_000) : null;
  const todayRow = rows.find((r) => `${r.y}-${r.m}-${r.d}` === nowDay);

  return (
    <div className="space-y-6">
      <PageTitle title="Imsakiyah Ramadhan" subtitle="Imsak 10 menit sebelum Subuh. Waktu berbuka = Maghrib.">
        <CitySelect />
      </PageTitle>

      <section className="relative overflow-hidden rounded-3xl bg-deep p-6 shadow-soft sm:p-8">
        <div className="pattern-stars absolute inset-0 opacity-70" aria-hidden />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-gold">
              <MoonStar className="size-4" /> Ramadhan {ramadhan?.hijriYear || "…"} H
            </p>
            <h2 className="mt-2 text-3xl font-semibold text-on-deep">
              {todayRow
                ? `Hari ke-${todayRow.hijriDay} Ramadhan`
                : daysUntil !== null && daysUntil > 0
                  ? `${daysUntil} hari lagi menuju Ramadhan`
                  : "Marhaban yā Ramadhān"}
            </h2>
            <p className="mt-1 text-sm text-on-deep-muted">
              {first
                ? `Perkiraan 1 Ramadhan: ${first.noon.toLocaleDateString("id-ID", { timeZone: "Asia/Makassar", weekday: "long", day: "numeric", month: "long", year: "numeric" })} · ${CITIES[city].name}`
                : "Menghitung jadwal…"}
            </p>
          </div>
          {todayRow && (
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-2xl bg-on-deep/10 px-5 py-3 text-center">
                <p className="text-xs text-on-deep-muted">Imsak</p>
                <p className="text-2xl font-bold tabular-nums text-on-deep">{fmtTime(todayRow.times.imsak)}</p>
              </div>
              <div className="rounded-2xl bg-gold-gradient px-5 py-3 text-center shadow-gold">
                <p className="text-xs">Berbuka</p>
                <p className="text-2xl font-bold tabular-nums">{fmtTime(todayRow.times.maghrib)}</p>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="overflow-hidden rounded-3xl border border-border bg-card shadow-soft">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[620px] text-sm tabular-nums">
            <thead>
              <tr className="text-xs uppercase tracking-wide text-muted-foreground">
                <th className="px-3 py-3 text-left font-semibold">Ramadhan</th>
                <th className="px-3 py-3 text-left font-semibold">Tanggal</th>
                <th className="px-2 py-3 text-center font-semibold text-primary">Imsak</th>
                <th className="px-2 py-3 text-center font-semibold">Subuh</th>
                <th className="px-2 py-3 text-center font-semibold">Dzuhur</th>
                <th className="px-2 py-3 text-center font-semibold">Ashar</th>
                <th className="px-2 py-3 text-center font-semibold text-primary">Berbuka</th>
                <th className="px-2 py-3 text-center font-semibold">Isya</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const isToday = todayRow === r;
                return (
                  <tr key={r.hijriDay} className={cn("border-t border-border/60", isToday ? "bg-accent font-semibold text-accent-foreground" : "text-foreground")}>
                    <td className="px-3 py-2.5 font-semibold">{r.hijriDay}</td>
                    <td className="px-3 py-2.5 text-muted-foreground">
                      {new Date(r.y, r.m - 1, r.d).toLocaleDateString("id-ID", { weekday: "short", day: "numeric", month: "short" })}
                    </td>
                    <td className="px-2 py-2.5 text-center font-semibold text-primary">{fmtTime(r.times.imsak)}</td>
                    <td className="px-2 py-2.5 text-center">{fmtTime(r.times.subuh)}</td>
                    <td className="px-2 py-2.5 text-center">{fmtTime(r.times.dzuhur)}</td>
                    <td className="px-2 py-2.5 text-center">{fmtTime(r.times.ashar)}</td>
                    <td className="px-2 py-2.5 text-center font-semibold text-primary">{fmtTime(r.times.maghrib)}</td>
                    <td className="px-2 py-2.5 text-center">{fmtTime(r.times.isya)}</td>
                  </tr>
                );
              })}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-muted-foreground">
                    Menyiapkan jadwal…
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
      <p className="text-xs text-muted-foreground">
        Awal Ramadhan berdasarkan kalender Hijriah (perkiraan). Tanggal resmi mengikuti sidang isbat Kementerian Agama RI.
      </p>
    </div>
  );
}
