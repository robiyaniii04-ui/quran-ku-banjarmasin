import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Check, RotateCcw, Sunrise, Sunset } from "lucide-react";
import { useEffect, useState } from "react";

import { PageTitle } from "@/components/AppShell";
import { useCity } from "@/components/CitySelect";
import { Button } from "@/components/ui/button";
import { DZIKIR_PAGI, DZIKIR_PETANG, type Dzikir } from "@/data/dzikir";
import { getTodayTimes } from "@/lib/prayer";
import { cn } from "@/lib/utils";

type Waktu = "pagi" | "petang";

export const Route = createFileRoute("/dzikir")({
  validateSearch: (s: Record<string, unknown>): { waktu?: Waktu } =>
    s["waktu"] === "pagi" || s["waktu"] === "petang" ? { waktu: s["waktu"] } : {},
  head: () => ({
    meta: [
      { title: "Dzikir Pagi & Petang Lengkap — QuranKu Banjarmasin" },
      { name: "description", content: "Bacaan dzikir pagi dan petang lengkap: Ayat Kursi, Al-Ikhlas, Al-Falaq, An-Nas, Sayyidul Istighfar, dengan penghitung." },
      { property: "og:title", content: "Dzikir Pagi & Petang" },
      { property: "og:description", content: "Dzikir ma'tsur pagi dan petang dengan teks Arab, latin, arti, dan penghitung." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DzikirPage,
});

function DzikirPage() {
  const { waktu: fromUrl } = Route.useSearch();
  const navigate = useNavigate({ from: "/dzikir" });
  const [city] = useCity();
  const [auto, setAuto] = useState<Waktu>("pagi");
  useEffect(() => {
    const now = new Date();
    setAuto(now < getTodayTimes(city, now).ashar ? "pagi" : "petang");
  }, [city]);
  const waktu = fromUrl ?? auto;
  const list = waktu === "pagi" ? DZIKIR_PAGI : DZIKIR_PETANG;
  const [counts, setCounts] = useState<Record<string, number>>({});
  useEffect(() => setCounts({}), [waktu]);

  const done = list.filter((d) => (counts[d.id] ?? 0) >= d.jumlah).length;

  return (
    <div className="mx-auto max-w-3xl">
      <PageTitle title="Dzikir Pagi & Petang" subtitle="Pagi: setelah Subuh hingga terbit matahari. Petang: setelah Ashar hingga Maghrib." />

      <div className="grid grid-cols-2 gap-2 rounded-2xl border border-border bg-card p-1.5 shadow-soft">
        {(["pagi", "petang"] as const).map((w) => (
          <button
            key={w}
            type="button"
            onClick={() => void navigate({ search: { waktu: w }, replace: true })}
            className={cn(
              "flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition-colors",
              waktu === w ? "bg-primary text-primary-foreground" : "text-muted-foreground",
            )}
          >
            {w === "pagi" ? <Sunrise className="size-4" /> : <Sunset className="size-4" />}
            Dzikir {w === "pagi" ? "Pagi" : "Petang"}
          </button>
        ))}
      </div>

      <div className="mt-4 flex items-center gap-3">
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
          <div className="h-full rounded-full bg-gold-gradient transition-all" style={{ width: `${(done / list.length) * 100}%` }} />
        </div>
        <span className="text-sm font-semibold tabular-nums text-muted-foreground">
          {done}/{list.length}
        </span>
        <Button variant="ghost" size="sm" onClick={() => setCounts({})}>
          <RotateCcw /> Ulang
        </Button>
      </div>

      <div className="mt-5 space-y-4">
        {list.map((d, i) => (
          <DzikirCard
            key={d.id}
            index={i + 1}
            d={d}
            count={counts[d.id] ?? 0}
            onTap={() => setCounts((c) => ({ ...c, [d.id]: Math.min(d.jumlah, (c[d.id] ?? 0) + 1) }))}
          />
        ))}
      </div>
    </div>
  );
}

function DzikirCard({ d, count, onTap, index }: { d: Dzikir; count: number; onTap: () => void; index: number }) {
  const complete = count >= d.jumlah;
  return (
    <article className={cn("rounded-3xl border bg-card p-5 shadow-soft transition-colors sm:p-6", complete ? "border-primary/40" : "border-border")}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold">
            {index}. Dibaca {d.jumlah}×
          </p>
          <h2 className="mt-1 text-xl font-semibold text-foreground">{d.judul}</h2>
        </div>
        <button
          type="button"
          onClick={() => {
            onTap();
            navigator.vibrate?.(15);
          }}
          disabled={complete}
          className={cn(
            "grid size-14 shrink-0 place-items-center rounded-full text-sm font-bold tabular-nums transition-transform active:scale-95",
            complete ? "bg-primary text-primary-foreground" : "bg-gold-gradient shadow-gold",
          )}
          aria-label={`Hitung ${d.judul}`}
        >
          {complete ? <Check className="size-6" /> : `${count}/${d.jumlah}`}
        </button>
      </div>
      <p className="text-arab mt-3 text-right text-[28px] text-foreground sm:text-[32px]">{d.arab}</p>
      <p className="mt-3 text-[15px] italic leading-relaxed text-primary">{d.latin}</p>
      <p className="mt-2 text-[15px] leading-relaxed text-foreground/85">
        <span className="font-semibold">Artinya: </span>
        {d.arti}
      </p>
      <p className="mt-3 text-xs text-muted-foreground">{d.sumber}</p>
    </article>
  );
}
