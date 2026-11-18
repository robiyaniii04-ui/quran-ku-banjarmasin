import { Link, createFileRoute } from "@tanstack/react-router";
import { Bookmark as BookmarkIcon, Search, X } from "lucide-react";
import { useMemo, useState } from "react";

import { PageTitle } from "@/components/AppShell";
import { Input } from "@/components/ui/input";
import { JUZ_START, juzOfSurah, surahsInJuz } from "@/lib/juz";
import { SURAH_LIST, tempatLabel } from "@/lib/quran";
import { KEYS, type Bookmark, usePersisted } from "@/lib/storage";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/quran/")({
  head: () => ({
    meta: [
      { title: "Al-Qur'an Digital 114 Surah — QuranKu Banjarmasin" },
      {
        name: "description",
        content: "Daftar 114 surah Al-Qur'an lengkap dengan nama Arab, arti, jumlah ayat, Makkiyah/Madaniyah, dan filter juz 1–30.",
      },
      { property: "og:title", content: "Al-Qur'an Digital 114 Surah" },
      { property: "og:description", content: "Baca Al-Qur'an lengkap dengan terjemahan Indonesia dan murottal." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: QuranList,
});

function normalize(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function QuranList() {
  const [q, setQ] = useState("");
  const [juz, setJuz] = useState<number | null>(null);
  const [bookmarks, setBookmarks] = usePersisted<Bookmark[]>(KEYS.bookmarks, []);

  const filtered = useMemo(() => {
    const allowed = juz ? new Set(surahsInJuz(juz)) : null;
    const nq = normalize(q);
    return SURAH_LIST.filter((s) => {
      if (allowed && !allowed.has(s.nomor)) return false;
      if (!nq) return true;
      return (
        normalize(s.namaLatin).includes(nq) || normalize(s.arti).includes(nq) || String(s.nomor) === q.trim()
      );
    });
  }, [q, juz]);

  const juzStart = juz ? JUZ_START[juz - 1] : null;
  const juzStartName = juzStart ? SURAH_LIST[juzStart[0] - 1]?.namaLatin : null;

  return (
    <div>
      <PageTitle title="Al-Qur'an" subtitle="114 surah dengan teks Arab, latin, terjemahan Kemenag, dan murottal Syaikh Misyari Rasyid." />

      <div className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Cari surah… (mis. Yasin, Al-Kahf, Kerajaan)"
          className="h-12 rounded-2xl bg-card pl-11 text-base shadow-soft"
          aria-label="Cari surah"
        />
        {q && (
          <button
            type="button"
            onClick={() => setQ("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted-foreground"
            aria-label="Hapus pencarian"
          >
            <X className="size-4" />
          </button>
        )}
      </div>

      <div className="scrollbar-none -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1">
        <JuzChip active={juz === null} onClick={() => setJuz(null)}>
          Semua
        </JuzChip>
        {Array.from({ length: 30 }, (_, i) => i + 1).map((j) => (
          <JuzChip key={j} active={juz === j} onClick={() => setJuz(j)}>
            Juz {j}
          </JuzChip>
        ))}
      </div>
      {juz && juzStart && (
        <p className="mt-2 text-sm text-muted-foreground">
          Juz {juz} dimulai dari <span className="font-semibold text-foreground">{juzStartName}</span> ayat {juzStart[1]}.
        </p>
      )}

      {bookmarks.length > 0 && !q && !juz && (
        <section className="mt-6">
          <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold text-foreground">
            <BookmarkIcon className="size-4 text-gold" /> Bookmark Saya
          </h2>
          <div className="scrollbar-none -mx-4 flex gap-3 overflow-x-auto px-4 pb-1">
            {bookmarks.map((b) => (
              <div key={`${b.nomor}-${b.ayat}`} className="flex shrink-0 items-center gap-2 rounded-2xl border border-border bg-accent py-2 pl-4 pr-2">
                <Link to="/quran/$nomor" params={{ nomor: String(b.nomor) }} search={{ ayat: b.ayat }} className="text-sm">
                  <span className="font-semibold text-accent-foreground">{b.namaLatin}</span>
                  <span className="text-muted-foreground"> : {b.ayat}</span>
                </Link>
                <button
                  type="button"
                  aria-label="Hapus bookmark"
                  className="rounded-full p-1 text-muted-foreground hover:text-foreground"
                  onClick={() => setBookmarks((prev) => prev.filter((x) => !(x.nomor === b.nomor && x.ayat === b.ayat)))}
                >
                  <X className="size-3.5" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((s) => (
          <Link
            key={s.nomor}
            to="/quran/$nomor"
            params={{ nomor: String(s.nomor) }}
            className="group flex min-w-0 items-center gap-4 rounded-2xl border border-border bg-card p-4 shadow-soft transition-all hover:-translate-y-0.5 hover:border-primary/40"
          >
            <span className="medallion grid size-11 shrink-0 place-items-center bg-secondary text-sm font-bold text-primary transition-colors group-hover:bg-gold-gradient">
              {s.nomor}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-semibold text-foreground">{s.namaLatin}</span>
              <span className="block truncate text-xs text-muted-foreground">
                {s.arti} · {s.jumlahAyat} ayat
              </span>
              <span className="mt-1 flex gap-1.5 text-[10px] font-semibold uppercase tracking-wide">
                <span className={cn("rounded-full px-2 py-0.5", s.tempatTurun === "Madinah" ? "bg-accent text-accent-foreground" : "bg-secondary text-secondary-foreground")}>
                  {tempatLabel(s.tempatTurun)}
                </span>
                <span className="rounded-full bg-muted px-2 py-0.5 text-muted-foreground">Juz {juzOfSurah(s.nomor)}</span>
              </span>
            </span>
            <span className="text-arab shrink-0 text-2xl text-primary">{s.nama}</span>
          </Link>
        ))}
      </div>
      {filtered.length === 0 && (
        <p className="mt-10 text-center text-muted-foreground">Surah tidak ditemukan. Coba kata kunci lain.</p>
      )}
    </div>
  );
}

function JuzChip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "shrink-0 rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors",
        active ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}
