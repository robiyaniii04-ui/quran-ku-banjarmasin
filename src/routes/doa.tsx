import { createFileRoute } from "@tanstack/react-router";
import { Copy, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { PageTitle } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DOA_HARIAN, DOA_KATEGORI } from "@/data/doa";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/doa")({
  head: () => ({
    meta: [
      { title: "Kumpulan Doa Harian Arab, Latin & Arti — QuranKu Banjarmasin" },
      { name: "description", content: "Doa sebelum tidur, bangun tidur, masuk masjid, sesudah sholat, makan, dan doa harian lainnya lengkap dengan artinya." },
      { property: "og:title", content: "Kumpulan Doa Harian" },
      { property: "og:description", content: "Doa harian lengkap: teks Arab, latin, dan terjemahan Indonesia." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DoaPage,
});

function DoaPage() {
  const [q, setQ] = useState("");
  const [kat, setKat] = useState("Semua");

  const list = useMemo(() => {
    const nq = q.trim().toLowerCase();
    return DOA_HARIAN.filter(
      (d) => (kat === "Semua" || d.kategori === kat) && (!nq || d.judul.toLowerCase().includes(nq) || d.arti.toLowerCase().includes(nq)),
    );
  }, [q, kat]);

  return (
    <div className="mx-auto max-w-3xl">
      <PageTitle title="Doa Harian" subtitle={`${DOA_HARIAN.length} doa pilihan dari Al-Qur'an dan hadits shahih.`} />

      <div className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Cari doa… (mis. tidur, makan, masjid)"
          className="h-12 rounded-2xl bg-card pl-11 text-base shadow-soft"
          aria-label="Cari doa"
        />
      </div>
      <div className="scrollbar-none -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {DOA_KATEGORI.map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setKat(k)}
            className={cn(
              "shrink-0 rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors",
              kat === k ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground hover:text-foreground",
            )}
          >
            {k}
          </button>
        ))}
      </div>

      <div className="mt-6 space-y-4">
        {list.map((d) => (
          <article key={d.id} className="rounded-3xl border border-border bg-card p-5 shadow-soft sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold">{d.kategori}</p>
                <h2 className="mt-1 text-xl font-semibold text-foreground">{d.judul}</h2>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="rounded-full text-muted-foreground"
                aria-label="Salin doa"
                onClick={() => {
                  void navigator.clipboard
                    .writeText(`${d.judul}\n\n${d.arab}\n\n${d.latin}\n\nArtinya: "${d.arti}"\n(${d.sumber})`)
                    .then(() => toast.success("Doa disalin"));
                }}
              >
                <Copy />
              </Button>
            </div>
            <p className="text-arab mt-3 text-right text-3xl text-foreground sm:text-4xl">{d.arab}</p>
            <p className="mt-3 italic leading-relaxed text-primary">{d.latin}</p>
            <p className="mt-2 leading-relaxed text-foreground/85">
              <span className="font-semibold">Artinya: </span>“{d.arti}”
            </p>
            <p className="mt-3 text-xs text-muted-foreground">{d.sumber}</p>
          </article>
        ))}
        {list.length === 0 && <p className="py-10 text-center text-muted-foreground">Doa tidak ditemukan.</p>}
      </div>
    </div>
  );
}
