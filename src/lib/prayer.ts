import { CalculationMethod, Coordinates, Madhab, PrayerTimes } from "adhan";

export const TZ = "Asia/Makassar"; // WITA

export const CITIES = {
  banjarmasin: { name: "Banjarmasin", lat: -3.3186, lng: 114.5944 },
  banjarbaru: { name: "Banjarbaru", lat: -3.4425, lng: 114.8325 },
  martapura: { name: "Martapura", lat: -3.413, lng: 114.8476 },
} as const;
export type CityId = keyof typeof CITIES;
export const CITY_IDS = Object.keys(CITIES) as CityId[];

export const PRAYERS = ["subuh", "dzuhur", "ashar", "maghrib", "isya"] as const;
export type PrayerKey = (typeof PRAYERS)[number];
export type TimeKey = PrayerKey | "imsak" | "terbit";

export const LABEL: Record<TimeKey, string> = {
  imsak: "Imsak",
  subuh: "Subuh",
  terbit: "Terbit",
  dzuhur: "Dzuhur",
  ashar: "Ashar",
  maghrib: "Maghrib",
  isya: "Isya",
};

export const REMINDER_OFFSET_MIN = 10;
export const IMSAK_OFFSET_MIN = 10;

export type DayTimes = Record<TimeKey, Date>;

function params() {
  // Kriteria Kemenag RI: Subuh 20°, Isya 18°, Ashar madzhab Syafi'i, plus ihtiyat (pengaman) menit.
  const p = CalculationMethod.Other();
  p.fajrAngle = 20;
  p.ishaAngle = 18;
  p.madhab = Madhab.Shafi;
  p.adjustments = { fajr: 2, sunrise: -2, dhuhr: 3, asr: 2, maghrib: 2, isha: 2 };
  return p;
}

/** Calendar date (y, m 1-12, d) of an instant in WITA. */
export function witaDate(date: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).formatToParts(date);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  return { y: get("year"), m: get("month"), d: get("day") };
}

export function getDayTimes(city: CityId, y: number, m: number, d: number): DayTimes {
  const c = CITIES[city];
  const pt = new PrayerTimes(new Coordinates(c.lat, c.lng), new Date(y, m - 1, d), params());
  return {
    imsak: new Date(pt.fajr.getTime() - IMSAK_OFFSET_MIN * 60_000),
    subuh: pt.fajr,
    terbit: pt.sunrise,
    dzuhur: pt.dhuhr,
    ashar: pt.asr,
    maghrib: pt.maghrib,
    isya: pt.isha,
  };
}

export function getTodayTimes(city: CityId, now: Date) {
  const { y, m, d } = witaDate(now);
  return getDayTimes(city, y, m, d);
}

/** Next of the five daily prayers after `now` (rolls to tomorrow's Subuh after Isya). */
export function getNextPrayer(city: CityId, now: Date): { key: PrayerKey; time: Date } {
  const today = getTodayTimes(city, now);
  for (const k of PRAYERS) if (today[k] > now) return { key: k, time: today[k] };
  const tomorrow = getTodayTimes(city, new Date(now.getTime() + 24 * 3600_000));
  return { key: "subuh", time: tomorrow.subuh };
}

/** Prayer whose time has started and the next hasn't (null before Subuh). */
export function getCurrentPrayer(city: CityId, now: Date): PrayerKey | null {
  const today = getTodayTimes(city, now);
  let cur: PrayerKey | null = null;
  for (const k of PRAYERS) if (today[k] <= now) cur = k;
  return cur;
}

export function getMonthSchedule(city: CityId, y: number, m: number) {
  const days = new Date(y, m, 0).getDate();
  return Array.from({ length: days }, (_, i) => ({
    y,
    m,
    d: i + 1,
    times: getDayTimes(city, y, m, i + 1),
  }));
}

export type ReminderEvent = { key: string; at: Date; title: string; body: string };

/** Reminder moments for one day given the user's toggles. */
export function getReminderEvents(
  times: DayTimes,
  settings: { adzan: boolean; before10: boolean },
  dateKey: string,
): ReminderEvent[] {
  const out: ReminderEvent[] = [];
  for (const k of PRAYERS) {
    if (settings.before10) {
      out.push({
        key: `${dateKey}-${k}-pre`,
        at: new Date(times[k].getTime() - REMINDER_OFFSET_MIN * 60_000),
        title: `${REMINDER_OFFSET_MIN} menit lagi waktu ${LABEL[k]}`,
        body: `Bersiap untuk sholat ${LABEL[k]} pukul ${fmtTime(times[k])} WITA.`,
      });
    }
    if (settings.adzan) {
      out.push({
        key: `${dateKey}-${k}-adzan`,
        at: times[k],
        title: `Waktunya sholat ${LABEL[k]}`,
        body: `Telah masuk waktu ${LABEL[k]} (${fmtTime(times[k])} WITA). Hayya 'alash-shalah.`,
      });
    }
  }
  return out;
}

export function fmtTime(d: Date) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: TZ,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(d);
}

export function fmtGregorian(d: Date, opts: Intl.DateTimeFormatOptions = {}) {
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: TZ,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    ...opts,
  }).format(d);
}

export function fmtHijri(d: Date) {
  return new Intl.DateTimeFormat("id-ID-u-ca-islamic-umalqura", {
    timeZone: TZ,
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(d);
}

function hijriParts(d: Date) {
  const parts = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", {
    timeZone: TZ,
    day: "numeric",
    month: "numeric",
    year: "numeric",
  }).formatToParts(d);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  return { day: get("day"), month: get("month"), year: get("year") };
}

export function fmtCountdown(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return [h, m, sec].map((n) => String(n).padStart(2, "0")).join(":");
}

/** The current or next Ramadhan (Umm al-Qura calendar) as a list of WITA dates. */
export function getRamadhan(now: Date) {
  const days: { y: number; m: number; d: number; hijriDay: number; noon: Date }[] = [];
  let hijriYear = 0;
  const { y, m, d } = witaDate(now);
  const start = Date.UTC(y, m - 1, d, 4); // 12:00 WITA
  for (let i = -31; i < 420; i++) {
    const noon = new Date(start + i * 86_400_000);
    const h = hijriParts(noon);
    if (h.month === 9) {
      if (days.length === 0) hijriYear = h.year;
      days.push({ ...witaDate(noon), hijriDay: h.day, noon });
    } else if (days.length > 0) {
      const last = days[days.length - 1]!.noon;
      if (last.getTime() < now.getTime() - 86_400_000) {
        days.length = 0; // that Ramadhan already passed, look for the next
        continue;
      }
      break;
    }
  }
  return { hijriYear, days };
}
