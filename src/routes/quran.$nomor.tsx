import { Link, createFileRoute, notFound, type ErrorComponentProps } from "@tanstack/react-router";
import {
  Bookmark as BookmarkIcon,
  BookmarkCheck,
  BookOpenCheck,
  ChevronLeft,
  ChevronRight,
  Copy,
  Pause,
  Play,
  Settings2,
  Square,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { SURAH_LIST, getSurah, stripHtml, tempatLabel, toArabicDigits, type Ayat } from "@/lib/quran";
import { KEYS, type Bookmark, type LastRead, usePersisted } from "@/lib/storage";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/quran/$nomor")({
  validateSearch: (s: Record<string, unknown>): { ayat?: number } => {
    const n = Number(s["ayat"]);
    return Number.isInteger(n) && n > 0 ? { ayat: n } : {};
  },
  loader: async ({ params }) => {
    const n = Number(params.nomor);
    if (!Number.isInteger(n) || n < 1 || n > 114) throw notFound();
    return getSurah(n);
  },
  head: ({ loaderData }) => {
    const title = loaderData
      ? `Surah ${loaderData.namaLatin} (${loaderData.arti}) — QuranKu Banjarmasin`
      : "Surah — QuranKu Banjarmasin";
    const desc = loaderData
      ? `Baca Surah ${loaderData.namaLatin} ${loaderData.jumlahAyat} ayat lengkap: teks Arab, latin, terjemahan Indonesia, dan murottal.`
      : "Baca surah Al-Qur'an dengan terjemahan Indonesia.";
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  pendingComponent: SurahSkeleton,
  errorComponent: SurahError,
  notFoundComponent: () => (
    <div className="py-20 text-center">
      <p className="font-display text-2xl text-foreground">Surah tidak ditemukan</p>
      <Link to="/quran" className="mt-4 inline-block font-semibold text-primary">
        Kembali ke daftar surah
      </Link>
    </div>
  ),
  component: SurahPage,
});

const BISMILLAH = "بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ";

type PlayState = { n: number; continuous: boolean; paused: boolean } | null;

function SurahPage() {
  const surah = Route.useLoaderData();
  const { ayat: targetAyat } = Route.useSearch();
  const [size, setSize] = usePersisted<number>(KEYS.arabicSize, 32);
  const [showLatin, setShowLatin] = usePersisted<boolean>(KEYS.showLatin, true);
  const [showTr, setShowTr] = usePersisted<boolean>(KEYS.showTranslation, true);
  const [bookmarks, setBookmarks] = usePersisted<Bookmark[]>(KEYS.bookmarks, []);
  const [lastRead, setLastRead] = usePersisted<LastRead | null>(KEYS.lastRead, null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [play, setPlay] = useState<PlayState>(null);
  const playRef = useRef<PlayState>(null);
  playRef.current = play;

  const startAyat = useCallback(
    (n: number, continuous: boolean) => {
      const a = surah.ayat[n - 1];
      const el = audioRef.current;
      if (!a || !el) return;
      el.src = a.audio;
      void el.play().catch(() => toast.error("Audio tidak dapat diputar. Periksa koneksi internet."));
      setPlay({ n, continuous, paused: false });
      if (continuous) document.getElementById(`ayat-${n}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
    },
    [surah],
  );

  const stop = useCallback(() => {
    audioRef.current?.pause();
    setPlay(null);
  }, []);

  const togglePause = () => {
    const el = audioRef.current;
    if (!el || !play) return;
    if (el.paused) {
      void el.play();
      setPlay({ ...play, paused: false });
    } else {
      el.pause();
      setPlay({ ...play, paused: true });
    }
  };

  const onEnded = () => {
    const p = playRef.current;
    if (p?.continuous && p.n < surah.ayat.length) startAyat(p.n + 1, true);
    else setPlay(null);
  };

  // stop audio when leaving/switching surah
  useEffect(() => stop, [surah.nomor, stop]);

  useEffect(() => {
    if (!targetAyat) {
      window.scrollTo({ top: 0 });
      return;
    }
    const t = window.setTimeout(
      () => document.getElementById(`ayat-${targetAyat}`)?.scrollIntoView({ behavior: "smooth", block: "center" }),
      150,
    );
    return () => window.clearTimeout(t);
  }, [surah.nomor, targetAyat]);

  const isBookmarked = (n: number) => bookmarks.some((b) => b.nomor === surah.nomor && b.ayat === n);
  const toggleBookmark = (n: number) => {
    if (isBookmarked(n)) {
      setBookmarks((prev) => prev.filter((b) => !(b.nomor === surah.nomor && b.ayat === n)));
      toast("Bookmark dihapus");
    } else {
      setBookmarks((prev) => [{ nomor: surah.nomor, namaLatin: surah.namaLatin, ayat: n, at: Date.now() }, ...prev]);
      toast.success(`Bookmark ${surah.namaLatin}: ${n} disimpan`);
    }
  };
  const markLastRead = (n: number) => {
    setLastRead({ nomor: surah.nomor, namaLatin: surah.namaLatin, ayat: n, at: Date.now() });
    toast.success(`Ditandai terakhir dibaca: ${surah.namaLatin} ayat ${n}`);
  };
  const copyAyat = async (a: Ayat) => {
    const text = `${a.teksArab}\n\n${a.teksLatin}\n\n"${a.teksIndonesia}"\n(QS. ${surah.namaLatin}: ${a.nomorAyat})`;
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Ayat disalin");
    } catch {
      toast.error("Gagal menyalin ayat");
    }
  };

  const prev = SURAH_LIST[surah.nomor - 2];
  const next = SURAH_LIST[surah.nomor];

  return (
    <div className="mx-auto max-w-3xl">
      <audio ref={audioRef} onEnded={onEnded} preload="none" />

      <Link to="/quran" className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-muted-foreground hover:text-foreground">
        <ChevronLeft className="size-4" /> Daftar Surah
      </Link>

      {/* Surah header */}
      <section className="relative overflow-hidden rounded-3xl bg-deep p-6 text-center shadow-soft sm:p-8">
        <div className="pattern-stars absolute inset-0 opacity-70" aria-hidden />
        <div className="relative">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">Surah ke-{surah.nomor}</p>
          <p className="text-quran mt-1 text-center text-5xl text-on-deep sm:text-6xl">{surah.nama}</p>
          <h1 className="text-3xl font-semibold text-on-deep">{surah.namaLatin}</h1>
          <p className="mt-1 text-sm text-on-deep-muted">
            {surah.arti} · {surah.jumlahAyat} ayat · {tempatLabel(surah.tempatTurun)}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {play?.continuous ? (
              <Button variant="gold" size="pill" onClick={stop}>
                <Square /> Hentikan Murottal
              </Button>
            ) : (
              <Button variant="gold" size="pill" onClick={() => startAyat(1, true)}>
                <Play /> Putar Satu Surah
              </Button>
            )}
            <ReaderSettings
              size={size}
              setSize={setSize}
              showLatin={showLatin}
              setShowLatin={setShowLatin}
              showTr={showTr}
              setShowTr={setShowTr}
            />
            <ThemeToggle className="h-10 w-10 rounded-full bg-on-deep/10 text-on-deep hover:bg-on-deep/20 hover:text-on-deep" />
          </div>
        </div>
      </section>

      {surah.deskripsi && (
        <details className="mt-4 rounded-2xl border border-border bg-card px-5 py-3 text-sm text-muted-foreground shadow-soft">
          <summary className="cursor-pointer font-semibold text-foreground">Tentang surah ini</summary>
          <p className="mt-2 leading-relaxed">{stripHtml(surah.deskripsi)}</p>
        </details>
      )}

      {surah.nomor !== 1 && surah.nomor !== 9 && (
        <p className="text-quran my-6 text-center text-4xl text-primary" style={{ textAlign: "center" }}>
          {BISMILLAH}
        </p>
      )}

      <ol className="mt-4 space-y-3">
        {surah.ayat.map((a) => {
          const active = play?.n === a.nomorAyat;
          const isLast = lastRead?.nomor === surah.nomor && lastRead.ayat === a.nomorAyat;
          return (
            <li
              key={a.nomorAyat}
              id={`ayat-${a.nomorAyat}`}
              className={cn(
                "scroll-mt-24 rounded-3xl border bg-card p-4 shadow-soft transition-colors sm:p-6",
                active ? "border-gold bg-accent" : targetAyat === a.nomorAyat ? "border-primary/50" : "border-border",
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="medallion grid size-10 place-items-center bg-secondary text-sm font-bold text-primary">
                  {a.nomorAyat}
                </span>
                <div className="flex items-center gap-0.5">
                  {isLast && (
                    <span className="mr-1 rounded-full bg-gold-gradient px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide">
                      Terakhir dibaca
                    </span>
                  )}
                  <IconBtn
                    label={active && !play?.paused ? "Jeda" : "Putar ayat"}
                    onClick={() => (active ? togglePause() : startAyat(a.nomorAyat, false))}
                  >
                    {active && !play?.paused ? <Pause /> : <Play />}
                  </IconBtn>
                  <IconBtn label={isBookmarked(a.nomorAyat) ? "Hapus bookmark" : "Bookmark"} onClick={() => toggleBookmark(a.nomorAyat)}>
                    {isBookmarked(a.nomorAyat) ? <BookmarkCheck className="text-gold" /> : <BookmarkIcon />}
                  </IconBtn>
                  <IconBtn label="Tandai terakhir dibaca" onClick={() => markLastRead(a.nomorAyat)}>
                    <BookOpenCheck className={isLast ? "text-gold" : ""} />
                  </IconBtn>
                  <IconBtn label="Salin ayat" onClick={() => void copyAyat(a)}>
                    <Copy />
                  </IconBtn>
                </div>
              </div>

              <p className="text-quran mt-3 text-foreground" style={{ fontSize: `${size}px` }}>
                {a.teksArab}
                <span className="mx-1 text-gold"> ﴿{toArabicDigits(a.nomorAyat)}﴾</span>
              </p>
              {showLatin && <p className="mt-3 text-[15px] italic leading-relaxed text-primary">{a.teksLatin}</p>}
              {showTr && (
                <p className="mt-2 text-[15px] leading-relaxed text-foreground/85">
                  <span className="font-semibold text-muted-foreground">{a.nomorAyat}. </span>
                  {a.teksIndonesia}
                </p>
              )}
            </li>
          );
        })}
      </ol>

      <nav className="mt-8 grid grid-cols-2 gap-3">
        {prev ? (
          <Link to="/quran/$nomor" params={{ nomor: String(prev.nomor) }} className="rounded-2xl border border-border bg-card p-4 shadow-soft">
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <ChevronLeft className="size-3.5" /> Sebelumnya
            </span>
            <span className="font-semibold text-foreground">{prev.namaLatin}</span>
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link to="/quran/$nomor" params={{ nomor: String(next.nomor) }} className="rounded-2xl border border-border bg-card p-4 text-right shadow-soft">
            <span className="flex items-center justify-end gap-1 text-xs text-muted-foreground">
              Selanjutnya <ChevronRight className="size-3.5" />
            </span>
            <span className="font-semibold text-foreground">{next.namaLatin}</span>
          </Link>
        )}
      </nav>

      {play && (
        <div className="fixed inset-x-3 bottom-20 z-50 mx-auto flex max-w-md items-center gap-3 rounded-full bg-deep py-2 pl-5 pr-2 shadow-soft lg:bottom-6">
          <span className="flex-1 truncate text-sm text-on-deep">
            {play.continuous ? "Murottal" : "Memutar"} · {surah.namaLatin} ayat {play.n}
          </span>
          <Button variant="onDeep" size="icon" className="rounded-full" onClick={togglePause} aria-label={play.paused ? "Lanjutkan" : "Jeda"}>
            {play.paused ? <Play /> : <Pause />}
          </Button>
          <Button variant="gold" size="icon" className="rounded-full" onClick={stop} aria-label="Hentikan">
            <Square />
          </Button>
        </div>
      )}
    </div>
  );
}

function IconBtn({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <Button variant="ghost" size="icon" className="rounded-full text-muted-foreground hover:text-primary" aria-label={label} title={label} onClick={onClick}>
      {children}
    </Button>
  );
}

function ReaderSettings(props: {
  size: number;
  setSize: (n: number) => void;
  showLatin: boolean;
  setShowLatin: (b: boolean) => void;
  showTr: boolean;
  setShowTr: (b: boolean) => void;
}) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="onDeep" size="pill">
          <Settings2 /> Tampilan
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-72 rounded-2xl">
        <p className="text-sm font-semibold text-foreground">Ukuran huruf Arab</p>
        <div className="mt-3 flex items-center gap-3">
          <span className="text-arab text-base text-muted-foreground">أ</span>
          <Slider value={[props.size]} min={22} max={56} step={2} onValueChange={(v) => props.setSize(v[0] ?? 32)} />
          <span className="text-arab text-2xl text-foreground">أ</span>
        </div>
        <p className="text-quran mt-2 text-center text-foreground" style={{ fontSize: `${props.size}px`, textAlign: "center" }}>
          اَلْحَمْدُ لِلّٰهِ
        </p>
        <label className="mt-3 flex items-center justify-between text-sm text-foreground">
          Tampilkan latin <Switch checked={props.showLatin} onCheckedChange={props.setShowLatin} />
        </label>
        <label className="mt-3 flex items-center justify-between text-sm text-foreground">
          Tampilkan terjemahan <Switch checked={props.showTr} onCheckedChange={props.setShowTr} />
        </label>
      </PopoverContent>
    </Popover>
  );
}

function SurahSkeleton() {
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="h-56 animate-pulse rounded-3xl bg-muted" />
      {[0, 1, 2].map((i) => (
        <div key={i} className="h-40 animate-pulse rounded-3xl bg-muted" />
      ))}
    </div>
  );
}

function SurahError({ error, reset }: ErrorComponentProps) {
  return (
    <div className="py-20 text-center">
      <p className="font-display text-2xl text-foreground">Surah belum bisa dimuat</p>
      <p className="mt-2 text-sm text-muted-foreground">{error instanceof Error ? error.message : "Periksa koneksi internet Anda."}</p>
      <Button className="mt-5" onClick={reset}>
        Coba lagi
      </Button>
    </div>
  );
}
