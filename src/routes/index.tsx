import { Link, createFileRoute } from "@tanstack/react-router";
import { BookOpen, BookOpenCheck, Clock, HandHeart, BellRing, Sparkles, CircleDot, Sunrise, Sunset, ChevronRight } from "lucide-react";

import heroImg from "@/assets/masjid-senja.jpg";
import { useCity } from "@/components/CitySelect";
import { PrayerBoard } from "@/components/PrayerBoard";
import { Button } from "@/components/ui/button";
import extras from "@/data/quran-extras.json";
import { useNow } from "@/hooks/use-now";
import { CITIES, fmtGregorian, fmtHijri, getTodayTimes } from "@/lib/prayer";
import { KEYS, type LastRead, usePersisted } from "@/lib/storage";
import { useLocalSession } from "@/lib/auth";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Anisa hayun — Beranda Islami" },
      {
        name: "description",
        content: "Jadwal sholat Banjarmasin hari ini dengan hitung mundur, ayat hari ini, dan lanjutkan ngaji terakhir.",
      },
      { property: "og:title", content: "Anisa hayun — Beranda Islami" },
      {
        property: "og:description",
        content: "Jadwal sholat Banjarmasin, ayat hari ini, dan Al-Qur'an digital lengkap.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const QUICK = [
  { to: "/quran", label: "Al-Qur'an", desc: "114 surah", icon: BookOpen },
  { to: "/sholat", label: "Jadwal Sholat", desc: "Sebulan penuh", icon: Clock },
  { to: "/doa", label: "Doa Harian", desc: "Arab · Latin · Arti", icon: HandHeart },
  { to: "/pengingat", label: "Pengingat", desc: "Adzan & 10 menit", icon: BellRing },
] as const;

type AyatHarian = { surah: number; namaLatin: string; ayat: number; arab: string; latin: string; arti: string };
const AYAT_HARIAN = extras.ayatHarian as AyatHarian[];

function dayIndex(now: Date) {
  const start = Date.UTC(2024, 0, 1);
  return Math.floor((now.getTime() + 8 * 3600_000 - start) / 86_400_000);
}

function Index() {
  const session = useLocalSession();
  const now = useNow(30_000);
  const [city] = useCity();
  const [lastRead] = usePersisted<LastRead | null>(KEYS.lastRead, null);
  const ayat = now ? AYAT_HARIAN[dayIndex(now) % AYAT_HARIAN.length] : null;
  const isPagi = now ? now < getTodayTimes(city, now).ashar : true;

  return (
    <div className="space-y-6 md:space-y-8">
      {/* Greeting */}
      <section className="relative overflow-hidden rounded-3xl bg-deep shadow-soft">
        <img
          src={heroImg}
          alt="Masjid di tepi sungai Banjarmasin saat senja"
          width={1600}
          height={800}
          className="absolute inset-0 h-full w-full object-cover object-right opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-deep via-emerald-deep/80 to-emerald-deep/10" aria-hidden />
        <div className="relative px-5 py-8 sm:px-8 sm:py-12">
          <p className="text-sm font-medium text-on-deep-muted">{CITIES[city].name}, Kalimantan Selatan</p>
          <h1 className="mt-2 break-words text-[2rem] font-semibold leading-tight text-on-deep sm:text-5xl [overflow-wrap:anywhere]">
            Assalamualaikum{session?.kind === "user" ? `, ${session.user.name}` : ""} <span aria-hidden>👋</span>
          </h1>
          <div className="mt-4 space-y-0.5">
            <p className="font-display text-lg text-gold sm:text-xl">{now ? fmtHijri(now) : "\u00a0"}</p>
            <p className="text-sm text-on-deep-muted">{now ? fmtGregorian(now) : "\u00a0"}</p>
          </div>
        </div>
      </section>

      <PrayerBoard showLink />

      {/* Quick menu */}
      <section className="grid grid-cols-4 gap-3 sm:gap-4">
        {QUICK.map(({ to, label, desc, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            className="group flex flex-col items-center gap-2 rounded-2xl border border-border bg-card p-3 text-center shadow-soft transition-transform hover:-translate-y-0.5 sm:flex-row sm:p-4 sm:text-left"
          >
            <span className="medallion grid size-12 shrink-0 place-items-center bg-secondary text-primary transition-colors group-hover:bg-gold-gradient">
              <Icon className="size-5" />
            </span>
            <span>
              <span className={`block text-xs font-semibold leading-tight text-foreground sm:text-sm ${label.includes(" ") ? "" : "whitespace-nowrap"}`}>
                {label}
              </span>
              <span className="hidden text-xs text-muted-foreground sm:block">{desc}</span>
            </span>
          </Link>
        ))}
      </section>

      <section className="grid grid-cols-1 gap-4 md:grid-cols-5">
        {/* Continue reading */}
        <div className="flex flex-col justify-between rounded-3xl border border-border bg-card p-5 shadow-soft md:col-span-2">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-primary">
              <BookOpenCheck className="size-4" /> Lanjutkan Ngaji Terakhir
            </div>
            {lastRead ? (
              <>
                <p className="mt-3 font-display text-2xl font-semibold text-foreground">{lastRead.namaLatin}</p>
                <p className="text-sm text-muted-foreground">
                  Surah ke-{lastRead.nomor} · Ayat {lastRead.ayat}
                </p>
              </>
            ) : (
              <>
                <p className="mt-3 font-display text-2xl font-semibold text-foreground">Al-Fatihah</p>
                <p className="text-sm text-muted-foreground">Belum ada bacaan tersimpan. Yuk mulai dari Ummul Kitab.</p>
              </>
            )}
          </div>
          <Button asChild variant="gold" size="pill" className="mt-5 self-start">
            <Link
              to="/quran/$nomor"
              params={{ nomor: String(lastRead?.nomor ?? 1) }}
              search={lastRead ? { ayat: lastRead.ayat } : {}}
            >
              {lastRead ? "Lanjutkan membaca" : "Mulai membaca"} <ChevronRight />
            </Link>
          </Button>
        </div>

        {/* Ayat of the day */}
        <div className="relative overflow-hidden rounded-3xl border border-border bg-card p-5 shadow-soft md:col-span-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-primary">
            <Sparkles className="size-4 text-gold" /> Ayat Hari Ini
          </div>
          {ayat ? (
            <>
              <p className="text-quran mt-3 text-3xl text-foreground sm:text-4xl">{ayat.arab}</p>
              <p className="mt-2 font-display text-lg italic leading-relaxed text-foreground/90">“{ayat.arti}”</p>
              <Link
                to="/quran/$nomor"
                params={{ nomor: String(ayat.surah) }}
                search={{ ayat: ayat.ayat }}
                className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary"
              >
                QS. {ayat.namaLatin}: {ayat.ayat} <ChevronRight className="size-4" />
              </Link>
            </>
          ) : (
            <div className="mt-4 space-y-3">
              <div className="h-12 animate-pulse rounded-xl bg-muted" />
              <div className="h-5 w-3/4 animate-pulse rounded bg-muted" />
            </div>
          )}
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Link
          to="/dzikir"
          search={{ waktu: isPagi ? "pagi" : "petang" }}
          className="flex items-center gap-4 rounded-3xl border border-border bg-accent p-5 shadow-soft"
        >
          <span className="grid size-12 place-items-center rounded-2xl bg-gold-gradient">
            {isPagi ? <Sunrise className="size-6" /> : <Sunset className="size-6" />}
          </span>
          <span className="flex-1">
            <span className="block font-display text-lg font-semibold text-accent-foreground">
              Dzikir {isPagi ? "Pagi" : "Petang"}
            </span>
            <span className="text-sm text-muted-foreground">Ayat Kursi, Al-Mu'awwidzat, dan dzikir ma'tsur</span>
          </span>
          <ChevronRight className="size-5 text-accent-foreground" />
        </Link>
        <Link to="/tasbih" className="flex items-center gap-4 rounded-3xl border border-border bg-secondary p-5 shadow-soft">
          <span className="grid size-12 place-items-center rounded-2xl bg-primary text-primary-foreground">
            <CircleDot className="size-6" />
          </span>
          <span className="flex-1">
            <span className="block font-display text-lg font-semibold text-secondary-foreground">Tasbih Digital</span>
            <span className="text-sm text-muted-foreground">Hitung dzikir dengan satu ketukan</span>
          </span>
          <ChevronRight className="size-5 text-secondary-foreground" />
        </Link>
      </section>
    </div>
  );
}
