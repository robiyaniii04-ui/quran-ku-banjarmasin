/** Starting [surah, ayat] of each juz (Mushaf standar). Index 0 = Juz 1. */
export const JUZ_START: ReadonlyArray<readonly [number, number]> = [
  [1, 1], [2, 142], [2, 253], [3, 93], [4, 24], [4, 148], [5, 83], [6, 111], [7, 88], [8, 41],
  [9, 93], [11, 6], [12, 53], [15, 1], [17, 1], [18, 75], [21, 1], [23, 1], [25, 21], [27, 56],
  [29, 46], [33, 31], [36, 28], [39, 32], [41, 47], [46, 1], [51, 31], [58, 1], [67, 1], [78, 1],
];

/** Surah numbers that have at least one ayat inside the given juz (1-30). */
export function surahsInJuz(juz: number): number[] {
  const [startSurah] = JUZ_START[juz - 1] ?? [1, 1];
  let endSurah = 114;
  if (juz < 30) {
    const [ns, na] = JUZ_START[juz] ?? [114, 1];
    endSurah = na === 1 ? ns - 1 : ns;
  }
  const out: number[] = [];
  for (let s = startSurah; s <= endSurah; s++) out.push(s);
  return out;
}

/** First juz in which a surah begins. */
export function juzOfSurah(surah: number): number {
  let juz = 1;
  for (let i = 0; i < JUZ_START.length; i++) {
    const [s, a] = JUZ_START[i] ?? [999, 1];
    if (s < surah || (s === surah && a === 1)) juz = i + 1;
  }
  return juz;
}
