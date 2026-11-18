import extras from "./quran-extras.json";

export type Dzikir = {
  id: string;
  judul: string;
  arab: string;
  latin: string;
  arti: string;
  jumlah: number;
  sumber: string;
};

type Waktu = "pagi" | "petang";

const q = extras as unknown as Record<"ayatKursi" | "ikhlas" | "falaq" | "nas", { arab: string; latin: string; arti: string }>;

function build(w: Waktu): Dzikir[] {
  const pagi = w === "pagi";
  return [
    { id: "kursi", judul: "Ayat Kursi", ...q.ayatKursi, jumlah: 1, sumber: "QS. Al-Baqarah: 255 · HR. An-Nasa’i" },
    { id: "ikhlas", judul: "Surah Al-Ikhlas", ...q.ikhlas, jumlah: 3, sumber: "HR. Abu Dawud & Tirmidzi" },
    { id: "falaq", judul: "Surah Al-Falaq", ...q.falaq, jumlah: 3, sumber: "HR. Abu Dawud & Tirmidzi" },
    { id: "nas", judul: "Surah An-Nas", ...q.nas, jumlah: 3, sumber: "HR. Abu Dawud & Tirmidzi" },
    pagi
      ? {
          id: "ashbahna",
          judul: "Dzikir Memasuki Pagi",
          arab: "أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلّٰهِ، وَالْحَمْدُ لِلّٰهِ، لَا إِلٰهَ إِلَّا اللّٰهُ وَحْدَهُ لَا شَرِيْكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلٰى كُلِّ شَيْءٍ قَدِيْرٌ",
          latin: "Aṣbaḥnā wa aṣbaḥal-mulku lillāh, wal-ḥamdu lillāh, lā ilāha illallāhu waḥdahū lā syarīka lah, lahul-mulku wa lahul-ḥamdu wa huwa ‘alā kulli syai’in qadīr.",
          arti: "Kami telah memasuki waktu pagi dan kerajaan hanya milik Allah. Segala puji bagi Allah. Tiada Tuhan selain Allah semata, tiada sekutu bagi-Nya. Milik-Nya kerajaan dan pujian, dan Dia Maha Kuasa atas segala sesuatu.",
          jumlah: 1,
          sumber: "HR. Muslim",
        }
      : {
          id: "amsaina",
          judul: "Dzikir Memasuki Petang",
          arab: "أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلّٰهِ، وَالْحَمْدُ لِلّٰهِ، لَا إِلٰهَ إِلَّا اللّٰهُ وَحْدَهُ لَا شَرِيْكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلٰى كُلِّ شَيْءٍ قَدِيْرٌ",
          latin: "Amsainā wa amsal-mulku lillāh, wal-ḥamdu lillāh, lā ilāha illallāhu waḥdahū lā syarīka lah, lahul-mulku wa lahul-ḥamdu wa huwa ‘alā kulli syai’in qadīr.",
          arti: "Kami telah memasuki waktu petang dan kerajaan hanya milik Allah. Segala puji bagi Allah. Tiada Tuhan selain Allah semata, tiada sekutu bagi-Nya. Milik-Nya kerajaan dan pujian, dan Dia Maha Kuasa atas segala sesuatu.",
          jumlah: 1,
          sumber: "HR. Muslim",
        },
    pagi
      ? {
          id: "bika-pagi",
          judul: "Bersandar kepada Allah",
          arab: "اَللّٰهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوْتُ، وَإِلَيْكَ النُّشُوْرُ",
          latin: "Allāhumma bika aṣbaḥnā, wa bika amsainā, wa bika naḥyā, wa bika namūtu, wa ilaikan-nusyūr.",
          arti: "Ya Allah, dengan-Mu kami memasuki waktu pagi dan dengan-Mu kami memasuki waktu petang. Dengan-Mu kami hidup dan dengan-Mu kami mati, dan kepada-Mu kami dibangkitkan.",
          jumlah: 1,
          sumber: "HR. Tirmidzi",
        }
      : {
          id: "bika-petang",
          judul: "Bersandar kepada Allah",
          arab: "اَللّٰهُمَّ بِكَ أَمْسَيْنَا، وَبِكَ أَصْبَحْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوْتُ، وَإِلَيْكَ الْمَصِيْرُ",
          latin: "Allāhumma bika amsainā, wa bika aṣbaḥnā, wa bika naḥyā, wa bika namūtu, wa ilaikal-maṣīr.",
          arti: "Ya Allah, dengan-Mu kami memasuki waktu petang dan dengan-Mu kami memasuki waktu pagi. Dengan-Mu kami hidup dan dengan-Mu kami mati, dan kepada-Mu tempat kembali.",
          jumlah: 1,
          sumber: "HR. Tirmidzi",
        },
    {
      id: "sayyidul-istighfar",
      judul: "Sayyidul Istighfar",
      arab: "اَللّٰهُمَّ أَنْتَ رَبِّيْ لَا إِلٰهَ إِلَّا أَنْتَ، خَلَقْتَنِيْ وَأَنَا عَبْدُكَ، وَأَنَا عَلٰى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوْذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوْءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوْءُ بِذَنْبِيْ فَاغْفِرْ لِيْ فَإِنَّهُ لَا يَغْفِرُ الذُّنُوْبَ إِلَّا أَنْتَ",
      latin: "Allāhumma anta rabbī lā ilāha illā anta, khalaqtanī wa ana ‘abduka, wa ana ‘alā ‘ahdika wa wa‘dika mastaṭa‘tu, a‘ūdzu bika min syarri mā ṣana‘tu, abū’u laka bini‘matika ‘alayya, wa abū’u bidzanbī faghfir lī fa innahū lā yaghfirudz-dzunūba illā anta.",
      arti: "Ya Allah, Engkau adalah Tuhanku, tiada Tuhan selain Engkau. Engkau telah menciptakanku dan aku adalah hamba-Mu. Aku berada di atas perjanjian dan janji-Mu semampuku. Aku berlindung kepada-Mu dari keburukan yang aku perbuat. Aku mengakui nikmat-Mu kepadaku dan aku mengakui dosaku, maka ampunilah aku. Sesungguhnya tiada yang mengampuni dosa selain Engkau.",
      jumlah: 1,
      sumber: "HR. Bukhari",
    },
    {
      id: "bismillah-la-yadhurru",
      judul: "Perlindungan dari Segala Bahaya",
      arab: "بِسْمِ اللّٰهِ الَّذِيْ لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيْعُ الْعَلِيْمُ",
      latin: "Bismillāhil-ladzī lā yaḍurru ma‘asmihī syai’un fil-arḍi wa lā fis-samā’, wa huwas-samī‘ul-‘alīm.",
      arti: "Dengan nama Allah yang bersama nama-Nya tidak ada sesuatu pun di bumi maupun di langit yang dapat membahayakan, dan Dia Maha Mendengar lagi Maha Mengetahui.",
      jumlah: 3,
      sumber: "HR. Abu Dawud & Tirmidzi",
    },
    {
      id: "radhitu",
      judul: "Ridha kepada Allah, Islam, dan Rasul",
      arab: "رَضِيْتُ بِاللّٰهِ رَبًّا، وَبِالْإِسْلَامِ دِيْنًا، وَبِمُحَمَّدٍ صَلَّى اللّٰهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا",
      latin: "Raḍītu billāhi rabbā, wa bil-islāmi dīnā, wa bi muḥammadin ṣallallāhu ‘alaihi wa sallama nabiyyā.",
      arti: "Aku ridha Allah sebagai Tuhanku, Islam sebagai agamaku, dan Muhammad ﷺ sebagai Nabiku.",
      jumlah: 3,
      sumber: "HR. Abu Dawud & Tirmidzi",
    },
    {
      id: "ya-hayyu",
      judul: "Memohon Perbaikan Segala Urusan",
      arab: "يَا حَيُّ يَا قَيُّوْمُ بِرَحْمَتِكَ أَسْتَغِيْثُ، أَصْلِحْ لِيْ شَأْنِيْ كُلَّهُ، وَلَا تَكِلْنِيْ إِلٰى نَفْسِيْ طَرْفَةَ عَيْنٍ",
      latin: "Yā ḥayyu yā qayyūm, biraḥmatika astaghīts, aṣliḥ lī sya’nī kullah, wa lā takilnī ilā nafsī ṭarfata ‘ain.",
      arti: "Wahai Yang Maha Hidup, wahai Yang Maha Berdiri Sendiri, dengan rahmat-Mu aku memohon pertolongan. Perbaikilah seluruh urusanku dan jangan serahkan aku kepada diriku sendiri walau sekejap mata.",
      jumlah: 1,
      sumber: "HR. An-Nasa’i & Al-Hakim",
    },
    ...(pagi
      ? []
      : [
          {
            id: "kalimat-tammat",
            judul: "Berlindung dengan Kalimat Allah",
            arab: "أَعُوْذُ بِكَلِمَاتِ اللّٰهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ",
            latin: "A‘ūdzu bikalimātillāhit-tāmmāti min syarri mā khalaq.",
            arti: "Aku berlindung dengan kalimat-kalimat Allah yang sempurna dari kejahatan makhluk yang Dia ciptakan.",
            jumlah: 3,
            sumber: "HR. Muslim",
          },
        ]),
    {
      id: "tahlil",
      judul: "Tahlil",
      arab: "لَا إِلٰهَ إِلَّا اللّٰهُ وَحْدَهُ لَا شَرِيْكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلٰى كُلِّ شَيْءٍ قَدِيْرٌ",
      latin: "Lā ilāha illallāhu waḥdahū lā syarīka lah, lahul-mulku wa lahul-ḥamdu wa huwa ‘alā kulli syai’in qadīr.",
      arti: "Tiada Tuhan selain Allah semata, tiada sekutu bagi-Nya. Milik-Nya kerajaan dan pujian, dan Dia Maha Kuasa atas segala sesuatu.",
      jumlah: 10,
      sumber: "HR. Ahmad & An-Nasa’i",
    },
    {
      id: "tasbih",
      judul: "Tasbih & Tahmid",
      arab: "سُبْحَانَ اللّٰهِ وَبِحَمْدِهِ",
      latin: "Subḥānallāhi wa biḥamdih.",
      arti: "Maha Suci Allah dan segala puji bagi-Nya.",
      jumlah: 100,
      sumber: "HR. Muslim",
    },
    {
      id: "istighfar",
      judul: "Istighfar",
      arab: "أَسْتَغْفِرُ اللّٰهَ وَأَتُوْبُ إِلَيْهِ",
      latin: "Astaghfirullāha wa atūbu ilaih.",
      arti: "Aku memohon ampun kepada Allah dan bertaubat kepada-Nya.",
      jumlah: 100,
      sumber: "HR. Bukhari & Muslim",
    },
  ];
}

export const DZIKIR_PAGI = build("pagi");
export const DZIKIR_PETANG = build("petang");

export const TASBIH_PILIHAN = [
  { arab: "سُبْحَانَ اللّٰهِ", latin: "Subḥānallāh", arti: "Maha Suci Allah" },
  { arab: "اَلْحَمْدُ لِلّٰهِ", latin: "Alḥamdulillāh", arti: "Segala puji bagi Allah" },
  { arab: "اَللّٰهُ أَكْبَرُ", latin: "Allāhu Akbar", arti: "Allah Maha Besar" },
  { arab: "لَا إِلٰهَ إِلَّا اللّٰهُ", latin: "Lā ilāha illallāh", arti: "Tiada Tuhan selain Allah" },
  { arab: "أَسْتَغْفِرُ اللّٰهَ", latin: "Astaghfirullāh", arti: "Aku memohon ampun kepada Allah" },
  { arab: "اَللّٰهُمَّ صَلِّ عَلٰى مُحَمَّدٍ", latin: "Allāhumma ṣalli ‘alā Muḥammad", arti: "Ya Allah, limpahkan shalawat kepada Nabi Muhammad" },
];
