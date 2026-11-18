import list from "@/data/surah-list.json";

export type SurahMeta = {
  nomor: number;
  nama: string;
  namaLatin: string;
  jumlahAyat: number;
  tempatTurun: string;
  arti: string;
  audioFull: string;
};

export type Ayat = {
  nomorAyat: number;
  teksArab: string;
  teksLatin: string;
  teksIndonesia: string;
  audio: string;
};

export type SurahDetail = SurahMeta & { deskripsi: string; ayat: Ayat[] };

export const SURAH_LIST = list as SurahMeta[];

export function tempatLabel(t: string) {
  return t === "Madinah" ? "Madaniyah" : "Makkiyah";
}

const local = import.meta.glob<{ default: SurahDetail }>("../data/surah/*.json");

type ApiAyat = {
  nomorAyat: number;
  teksArab: string;
  teksLatin: string;
  teksIndonesia: string;
  audio: Record<string, string>;
};

/** Load a surah: bundled copy for favourites (offline-ready), otherwise equran.id (Kemenag RI text). */
export async function getSurah(nomor: number): Promise<SurahDetail> {
  const loader = local[`../data/surah/${nomor}.json`];
  if (loader) return (await loader()).default;
  const res = await fetch(`https://equran.id/api/v2/surat/${nomor}`);
  if (!res.ok) throw new Error("Gagal memuat surah. Periksa koneksi internet.");
  const { data } = (await res.json()) as {
    data: Omit<SurahDetail, "ayat" | "audioFull"> & {
      audioFull: Record<string, string>;
      ayat: ApiAyat[];
    };
  };
  return {
    nomor: data.nomor,
    nama: data.nama,
    namaLatin: data.namaLatin,
    jumlahAyat: data.jumlahAyat,
    tempatTurun: data.tempatTurun,
    arti: data.arti,
    deskripsi: data.deskripsi,
    audioFull: data.audioFull["05"] ?? "",
    ayat: data.ayat.map((a) => ({
      nomorAyat: a.nomorAyat,
      teksArab: a.teksArab,
      teksLatin: a.teksLatin,
      teksIndonesia: a.teksIndonesia,
      audio: a.audio["05"] ?? "",
    })),
  };
}

export function toArabicDigits(n: number) {
  return String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[Number(d)] ?? d);
}

export function stripHtml(s: string) {
  return s.replace(/<[^>]+>/g, "");
}
