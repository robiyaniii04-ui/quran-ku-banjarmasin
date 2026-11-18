import { createFileRoute } from "@tanstack/react-router";
import { RotateCcw } from "lucide-react";
import { toast } from "sonner";

import { PageTitle } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { TASBIH_PILIHAN } from "@/data/dzikir";
import { KEYS, usePersisted } from "@/lib/storage";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/tasbih")({
  head: () => ({
    meta: [
      { title: "Tasbih Digital — QuranKu Banjarmasin" },
      { name: "description", content: "Tasbih digital untuk menghitung dzikir: Subhanallah, Alhamdulillah, Allahu Akbar, dengan target 33, 99, atau 100." },
      { property: "og:title", content: "Tasbih Digital" },
      { property: "og:description", content: "Hitung dzikir dengan satu ketukan, angka besar, dan bisa di-reset." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: TasbihPage,
});

type TasbihState = { count: number; target: number; phrase: number; total: number };
const TARGETS = [33, 99, 100, 0];

function TasbihPage() {
  const [s, setS] = usePersisted<TasbihState>(KEYS.tasbih, { count: 0, target: 33, phrase: 0, total: 0 });
  const phrase = TASBIH_PILIHAN[s.phrase] ?? TASBIH_PILIHAN[0]!;
  const progress = s.target ? Math.min(1, s.count / s.target) : 0;

  const tap = () => {
    const next = s.count + 1;
    setS({ ...s, count: next, total: s.total + 1 });
    if (s.target && next % s.target === 0) {
      navigator.vibrate?.([60, 60, 120]);
      toast.success(`Masya Allah, ${s.target}× ${phrase.latin} selesai`);
    } else {
      navigator.vibrate?.(12);
    }
  };

  const R = 46;
  const C = 2 * Math.PI * R;

  return (
    <div className="mx-auto max-w-xl">
      <PageTitle title="Tasbih Digital" subtitle="Ketuk lingkaran besar untuk menghitung dzikir." />

      <div className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {TASBIH_PILIHAN.map((p, i) => (
          <button
            key={p.latin}
            type="button"
            onClick={() => setS({ ...s, phrase: i, count: 0 })}
            className={cn(
              "shrink-0 rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors",
              s.phrase === i ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground",
            )}
          >
            {p.latin}
          </button>
        ))}
      </div>

      <div className="mt-6 text-center">
        <p className="text-arab text-4xl text-primary sm:text-5xl">{phrase.arab}</p>
        <p className="mt-1 text-sm text-muted-foreground">{phrase.arti}</p>
      </div>

      <div className="mt-6 flex justify-center">
        <button
          type="button"
          onClick={tap}
          aria-label="Tambah hitungan"
          className="relative grid size-72 select-none place-items-center rounded-full bg-deep shadow-soft transition-transform active:scale-[0.97] sm:size-80"
        >
          <span className="pattern-stars absolute inset-0 rounded-full opacity-70" aria-hidden />
          <svg viewBox="0 0 100 100" className="absolute inset-3 -rotate-90" aria-hidden>
            <circle cx="50" cy="50" r={R} fill="none" stroke="currentColor" strokeWidth="2.5" className="text-on-deep/10" />
            <circle
              cx="50"
              cy="50"
              r={R}
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray={C}
              strokeDashoffset={C * (1 - progress)}
              className="text-gold transition-[stroke-dashoffset] duration-300"
            />
          </svg>
          <span className="relative">
            <span className="block font-display text-8xl font-semibold tabular-nums text-on-deep">{s.count}</span>
            <span className="block text-sm text-on-deep-muted">{s.target ? `target ${s.target}` : "tanpa target"}</span>
          </span>
        </button>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
        {TARGETS.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setS({ ...s, target: t })}
            className={cn(
              "rounded-full border px-4 py-1.5 text-sm font-semibold",
              s.target === t ? "border-gold bg-accent text-accent-foreground" : "border-border bg-card text-muted-foreground",
            )}
          >
            {t ? `${t}×` : "∞"}
          </button>
        ))}
      </div>

      <div className="mt-6 flex items-center justify-between rounded-2xl border border-border bg-card p-4 shadow-soft">
        <div>
          <p className="text-xs text-muted-foreground">Total dzikir tersimpan</p>
          <p className="font-display text-2xl font-semibold tabular-nums text-foreground">{s.total.toLocaleString("id-ID")}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="soft" size="pill" onClick={() => setS({ ...s, count: 0 })}>
            <RotateCcw /> Reset
          </Button>
          <Button
            variant="ghost"
            size="pill"
            onClick={() => {
              if (window.confirm("Hapus semua hitungan termasuk total?")) setS({ ...s, count: 0, total: 0 });
            }}
          >
            Hapus total
          </Button>
        </div>
      </div>
    </div>
  );
}
