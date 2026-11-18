import { describe, expect, it } from "vitest";

import { juzOfSurah, surahsInJuz } from "@/lib/juz";
import { CITIES, getDayTimes, getReminderEvents } from "@/lib/prayer";
import { SURAH_LIST } from "@/lib/quran";

describe("Al-Qur'an data", () => {
  it("has all 114 surah", () => {
    expect(SURAH_LIST).toHaveLength(114);
  });
  it("Juz 30 covers An-Naba' (78) to An-Nas (114)", () => {
    const j = surahsInJuz(30);
    expect(j[0]).toBe(78);
    expect(j.at(-1)).toBe(114);
  });
  it("Juz 1 contains Al-Fatihah and Al-Baqarah", () => {
    expect(surahsInJuz(1)).toEqual([1, 2]);
  });
  it("Al-Mulk starts Juz 29 and Yasin is in Juz 22", () => {
    expect(juzOfSurah(67)).toBe(29);
    expect(juzOfSurah(36)).toBe(22);
  });
});

describe("Jadwal sholat", () => {
  it("offers Banjarmasin, Banjarbaru, Martapura", () => {
    expect(Object.values(CITIES).map((c) => c.name)).toEqual(["Banjarmasin", "Banjarbaru", "Martapura"]);
  });
  it("puts imsak 10 minutes before subuh", () => {
    const t = getDayTimes("banjarmasin", 2026, 11, 18);
    expect(t.subuh.getTime() - t.imsak.getTime()).toBe(10 * 60_000);
  });
  it("reminds exactly 10 minutes before each prayer", () => {
    const t = getDayTimes("banjarmasin", 2026, 11, 18);
    const ev = getReminderEvents(t, { adzan: false, before10: true }, "x");
    const dzuhur = ev.find((e) => e.key === "x-dzuhur-pre")!;
    expect(t.dzuhur.getTime() - dzuhur.at.getTime()).toBe(10 * 60_000);
    expect(ev).toHaveLength(5);
  });
  it("adzan reminder fires at the prayer time itself", () => {
    const t = getDayTimes("banjarmasin", 2026, 11, 18);
    const ev = getReminderEvents(t, { adzan: true, before10: false }, "x");
    expect(ev.find((e) => e.key === "x-maghrib-adzan")!.at.getTime()).toBe(t.maghrib.getTime());
  });
});
