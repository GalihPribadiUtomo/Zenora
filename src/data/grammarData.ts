export type GrammarLevel = 'N5' | 'N4' | 'N3' | 'N2' | 'N1';

export interface GrammarPoint {
  id: string;
  pattern: string;
  reading: string;
  meaning: string;
  level: GrammarLevel;
  bab?: number;
  structure: string;
  register: 'Formal & Kasual' | 'Formal (です/ます)' | 'Kasual / Tulisan' | 'Formal / Bisnis';
  explanation: string;
  conjugationRule: string;
  commonMistake?: string;
  similarTo?: { pattern: string; difference: string };
  examples: {
    japanese: string;
    romaji: string;
    indonesian: string;
  }[];
}

export const GRAMMAR_DATA: GrammarPoint[] = [
  {
    id: 'n5-desu',
    pattern: 'N₁ は N₂ です',
    reading: 'wa ... desu',
    meaning: 'N₁ adalah N₂',
    level: 'N5',
    bab: 1,
    structure: 'Kata Benda 1 + は + Kata Benda 2 + です',
    register: 'Formal (です/ます)',
    explanation: 'Pola kalimat dasar untuk menyatakan identitas, nama, profesi, atau status. Partikel は (dibaca "wa") menandai topik kalimat.',
    conjugationRule: 'Positif: です | Negatif: じゃありません / ではありません | Lampau: でした',
    commonMistake: 'Menulis partikel topik dengan わ (wa) alih-alih は (ha).',
    similarTo: { pattern: 'N₁ が N₂ だ', difference: 'が menandai subjek penekanan, だ adalah bentuk kasual dari です.' },
    examples: [
      { japanese: 'わたしは ガリです。', romaji: 'Watashi wa Gari desu.', indonesian: 'Saya adalah Galih.' },
      { japanese: 'さくらさんは 学生(がくせい)です。', romaji: 'Sakura-san wa gakusei desu.', indonesian: 'Sakura adalah mahasiswa.' },
    ],
  },
  {
    id: 'n5-masu',
    pattern: 'V ます / ません / ました',
    reading: '-masu / -masen / -mashita',
    meaning: 'Bentuk kata kerja sopan (sekarang, negatif, lampau)',
    level: 'N5',
    bab: 4,
    structure: 'Kata Kerja bentuk ます',
    register: 'Formal (です/ます)',
    explanation: 'Digunakan untuk menyatakan kebiasaan, rencana masa depan, atau aktivitas yang sudah selesai dengan nada sopan.',
    conjugationRule: 'Positif: ～ます | Negatif: ～ません | Lampau: ～ました | Negatif Lampau: ～ませんでした',
    commonMistake: 'Menggunakan です setelah ～ます (mis. 行きますです — salah!).',
    similarTo: { pattern: 'Bentuk Kamus (V る)', difference: 'V る dipakai dalam percakapan kasual dengan teman dekat/keluarga.' },
    examples: [
      { japanese: '毎日(まいにち) 日本語(にほんご)を 勉強(べんきょう)します。', romaji: 'Mainichi nihongo o benkyou shimasu.', indonesian: 'Setiap hari saya belajar bahasa Jepang.' },
      { japanese: '昨日(きのう) 映画(えいが)を 見(み)ませんでした。', romaji: 'Kinou eiga o mimasen deshita.', indonesian: 'Kemarin saya tidak menonton film.' },
    ],
  },
  {
    id: 'n5-te-imasu',
    pattern: 'V ています',
    reading: '-te imasu',
    meaning: 'Sedang melakukan / keadaan berkelanjutan',
    level: 'N5',
    bab: 14,
    structure: 'Kata Kerja bentuk て + います',
    register: 'Formal (です/ます)',
    explanation: 'Menyatakan aksi yang sedang berlangsung saat ini atau kebiasaan/status pekerjaan yang terus berjalan.',
    conjugationRule: 'V て + います (Kasual: V てる)',
    commonMistake: 'Lupa mengubah kata kerja ke bentuk て sebelum menambahkan います.',
    similarTo: { pattern: 'V てあります', difference: 'V てあります menyatakan hasil tindakan yang disengaja pada suatu benda.' },
    examples: [
      { japanese: '今(いま)、雨(あめ)が 降(ふ)っています。', romaji: 'Ima, ame ga futte imasu.', indonesian: 'Sekarang sedang turun hujan.' },
      { japanese: '東京(とうきょう)に 住(す)んでいます。', romaji: 'Toukyou ni sunde imasu.', indonesian: 'Saya tinggal di Tokyo.' },
    ],
  },
  {
    id: 'n5-tai',
    pattern: 'V たいです',
    reading: '-tai desu',
    meaning: 'Ingin melakukan ...',
    level: 'N5',
    bab: 13,
    structure: 'Kata Kerja bentuk ます (tanpa ます) + たいです',
    register: 'Formal (です/ます)',
    explanation: 'Menyatakan keinginan pembicara sendiri (orang pertama). Untuk orang ketiga gunakan ～たがっています.',
    conjugationRule: 'Konjugasi seperti Kata Sifat-i: ～たい / ～たくない / ～たかった',
    commonMistake: 'Menggunakan ～たい untuk keinginan orang lain tanpa ～たがっています atau そうです.',
    similarTo: { pattern: 'N が ほしいです', difference: 'ほしい digunakan untuk menginginkan benda, sedangkan ～たい untuk tindakan.' },
    examples: [
      { japanese: '日本(にほん)へ 行(い)きたいです。', romaji: 'Nihon e ikitai desu.', indonesian: 'Saya ingin pergi ke Jepang.' },
    ],
  },
  {
    id: 'n4-tara',
    pattern: 'V た / A い / Na だったら + ら',
    reading: '-tara',
    meaning: 'Kalau / Jika / Setelah ...',
    level: 'N4',
    bab: 35,
    structure: 'Bentuk Lampau Biasa + ら',
    register: 'Formal & Kasual',
    explanation: 'Kondisional serbaguna untuk syarat nyata, pengandaian, maupun urutan waktu ("setelah sampai nanti...").',
    conjugationRule: 'V た + ら | い-adj かった + ら | な-adj/N だった + ら',
    commonMistake: 'Menambahkan ら pada bentuk kamus (するら — salah, seharusnya したら).',
    similarTo: { pattern: '～ば / ～と', difference: '～たら paling fleksibel dan bisa dipakai untuk kalimat ajakan atau permintaan.' },
    examples: [
      { japanese: '時間(じかん)が あったら、京都(きょうと)へ 行(い)きたいです。', romaji: 'Jikan ga attara, Kyouto e ikitai desu.', indonesian: 'Kalau ada waktu, saya ingin pergi ke Kyoto.' },
    ],
  },
  {
    id: 'n4-you-ni',
    pattern: 'V る / V ない + ように',
    reading: 'you ni',
    meaning: 'Agar / Supaya ...',
    level: 'N4',
    bab: 36,
    structure: 'Kata Kerja Potensial / V ない + ように',
    register: 'Formal & Kasual',
    explanation: 'Menyatakan tujuan yang bersifat kemampuan atau keadaan di luar kendali langsung (mis. agar bisa, agar tidak lupa).',
    conjugationRule: 'V (kamus/potensial/ない) + ように',
    commonMistake: 'Menggunakan ために dengan kata kerja potensial (bisa) — seharusnya pakai ように.',
    similarTo: { pattern: 'V る + ために', difference: 'ために dipakai untuk tujuan yang dikendalikan penuh oleh pelaku (aksi sadar).' },
    examples: [
      { japanese: '忘(わす)れないように、メモします。', romaji: 'Wasurenai you ni, memo shimasu.', indonesian: 'Supaya tidak lupa, saya mencatat.' },
    ],
  },
  {
    id: 'n3-to-iu-koto',
    pattern: '～ということだ',
    reading: 'to iu koto da',
    meaning: 'Artinya / Kabarnya bahwa ...',
    level: 'N3',
    structure: 'Kalimat Biasa + ということだ',
    register: 'Kasual / Tulisan',
    explanation: 'Digunakan untuk menjelaskan makna suatu pernyataan atau menyampaikan informasi yang didengar dari sumber lain.',
    conjugationRule: 'Bentuk Biasa + ということだ / ということです',
    commonMistake: 'Lupa mengubah kata benda/kata sifat-na ke bentuk biasa sebelum と.',
    examples: [
      { japanese: 'テストがないということは、今日(きょう)は 休(やす)みだということだ。', romaji: 'Tesuto ga nai to iu koto wa, kyou wa yasumi da to iu koto da.', indonesian: 'Tidak ada ujian berarti hari ini libur.' },
    ],
  },
  {
    id: 'n3-wake-dewa-nai',
    pattern: '～わけではない',
    reading: 'wake dewa nai',
    meaning: 'Bukan berarti bahwa ...',
    level: 'N3',
    structure: 'Bentuk Biasa (Na-adj な / N の) + わけではない',
    register: 'Formal & Kasual',
    explanation: 'Menyangkal kesimpulan mutlak atau kesalahpahaman lawan bicara secara halus ("tidak berarti semuanya begitu").',
    conjugationRule: 'V/い-adj biasa + わけではない | な-adj + なわけではない',
    commonMistake: 'Tertukar dengan わけがない (mustahil/tidak mungkin sama sekali).',
    similarTo: { pattern: '～わけがない', difference: 'わけがない menyatakan ketidakmungkinan mutlak, sedangkan わけではない hanya meluruskan sebagian.' },
    examples: [
      { japanese: '嫌(きら)いなわけではないが、今(いま)は 食べたくない。', romaji: 'Kirai na wake dewa nai ga, ima wa tabetakunai.', indonesian: 'Bukan berarti saya benci, hanya saja sekarang tidak ingin makan.' },
    ],
  },
  {
    id: 'n2-ni-tsuite',
    pattern: 'N にあたって / に際して',
    reading: 'ni atatte / ni saishite',
    meaning: 'Pada kesempatan / Menjelang ...',
    level: 'N2',
    structure: 'Kata Benda / V る + にあたって',
    register: 'Formal / Bisnis',
    explanation: 'Ungkapan formal saat memulai proyek, acara penting, atau langkah baru dalam pidato maupun dokumen bisnis.',
    conjugationRule: 'N + にあたって | V る + にあたって',
    commonMistake: 'Menggunakan pola ini untuk kegiatan rutin sehari-hari (terlalu kaku/formal).',
    examples: [
      { japanese: '新(あたら)しいプロジェクトを 始(はじ)めるにあたって、挨拶(あいさつ)します。', romaji: 'Atarashii purojekuto o hajimeru ni atatte, aisatsu shimasu.', indonesian: 'Dalam rangka memulai proyek baru, saya menyampaikan sambutan.' },
    ],
  },
  {
    id: 'n1-wo-yoginaku',
    pattern: 'N を余儀なくされる',
    reading: 'o yoginaku sareru',
    meaning: 'Terpaksa harus (karena situasi mendesak)',
    level: 'N1',
    structure: 'Kata Benda + を余儀なくされる',
    register: 'Formal / Bisnis',
    explanation: 'Menyatakan kondisi di mana seseorang atau organisasi terpaksa mengambil keputusan akibat keadaan eksternal yang tidak terhindarkan.',
    conjugationRule: 'N + を余儀なくされる / を余儀なくされた',
    commonMistake: 'Menggunakannya untuk paksaan ringan pribadi; pola ini khas berita dan laporan resmi.',
    examples: [
      { japanese: '台風(たいふう)のため、イベントの 中止(ちゅうし)を余儀(よぎ)なくされた。', romaji: 'Taifuu no tame, ibento no chuushi o yoginaku sareta.', indonesian: 'Karena topan, acara tersebut terpaksa dibatalkan.' },
    ],
  },
];
