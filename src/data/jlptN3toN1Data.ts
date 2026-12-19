export type JlptCurriculumLevel = 'N5' | 'N4' | 'N3' | 'N2' | 'N1';

export interface JlptLevelMeta {
  level: JlptCurriculumLevel;
  title: string;
  subtitle: string;
  description: string;
  scopeNote: string;
  focusAreas: string[];
}

export interface JlptAdvancedKanji {
  id: string;
  kanji: string;
  level: 'N3' | 'N2' | 'N1';
  theme: string;
  onyomi: string;
  kunyomi: string;
  meaningId: string;
  contextWord: string;
  contextReading: string;
  contextMeaningId: string;
  exampleJp: string;
  exampleId: string;
  usageNote: string;
}

export interface JlptAdvancedVocab {
  id: string;
  word: string;
  kanji?: string;
  hiragana: string;
  romaji: string;
  level: 'N3' | 'N2' | 'N1';
  partOfSpeech: string;
  theme: string;
  register: 'Sehari-hari' | 'Formal' | 'Akademik' | 'Profesional / Bisnis';
  meaningId: string;
  exampleJp: string;
  exampleId: string;
  usageNote: string;
}

export const JLPT_LEVEL_META: JlptLevelMeta[] = [
  {
    level: 'N5',
    title: 'JLPT N5 — Beginner',
    subtitle: 'Fondasi Bahasa Jepang Sehari-hari',
    description:
      'Menguasai Hiragana, Katakana, Kanji dasar, kosakata sehari-hari, partikel dasar, dan pola kalimat sopan (~ます / ~です).',
    scopeNote: 'Estimasi kurikulum pemula (setara Minna no Nihongo Bab 1–25).',
    focusAreas: ['Hiragana & Katakana', 'Kanji Dasar', 'Kosakata Harian', 'Pola ~ます & Partikel'],
  },
  {
    level: 'N4',
    title: 'JLPT N4 — Elementary',
    subtitle: 'Komunikasi Dasar & Situasi Kerja Awal',
    description:
      'Memahami konjugasi kata kerja (Bentuk Biasa, Potensial, Pasif, Kondisional), ungkapan izin, pengalaman, dan percakapan sehari-hari.',
    scopeNote: 'Estimasi kurikulum dasar lanjutan (setara Minna no Nihongo Bab 26–50).',
    focusAreas: ['Konjugasi Lengkap', 'Bentuk Potensial & Pasif', 'Pengalaman & Keinginan', 'Paragraf Sederhana'],
  },
  {
    level: 'N3',
    title: 'JLPT N3 — Intermediate',
    subtitle: 'Jembatan Menuju Bahasa Jepang Alami',
    description:
      'Memahami artikel berita ringan, sebab-akibat, dugaan, perbandingan, serta perbedaan bahasa formal dan kasual dalam konteks sosial.',
    scopeNote: 'Estimasi kurikulum menengah (klasifikasi referensi pembelajaran ZENORA).',
    focusAreas: ['Kanji Menengah', 'Ekspresi Sebab-Akibat', 'Artikel Sederhana', 'Konteks Formal & Kasual'],
  },
  {
    level: 'N2',
    title: 'JLPT N2 — Upper Intermediate',
    subtitle: 'Bahasa Jepang Profesional & Akademik',
    description:
      'Membaca artikel opini, dokumen bisnis, pengumuman cepat, serta memahami nuansa makna dan pola kalimat formal.',
    scopeNote: 'Estimasi kurikulum menengah atas (klasifikasi referensi pembelajaran ZENORA).',
    focusAreas: ['Kosakata Bisnis & Akademik', 'Pola Kalimat Formal', 'Artikel Opini', 'Pemahaman Tersirat'],
  },
  {
    level: 'N1',
    title: 'JLPT N1 — Advanced',
    subtitle: 'Penguasaan Tingkat Mahir & Teks Kompleks',
    description:
      'Menganalisis editorial, teks abstrak, ungkapan sastra dan formal tinggi, serta memahami sudut pandang pembicara secara mendalam.',
    scopeNote: 'Estimasi kurikulum mahir (klasifikasi referensi pembelajaran ZENORA).',
    focusAreas: ['Kanji & Kosakata Kompleks', 'Nuansa Makna Halus', 'Editorial & Akademik', 'Analisis Sikap Pembicara'],
  },
];

export const JLPT_ADVANCED_KANJI: JlptAdvancedKanji[] = [
  // N3
  {
    id: 'k-n3-1',
    kanji: '経',
    level: 'N3',
    theme: 'Pekerjaan & Masyarakat',
    onyomi: 'ケイ・キョウ',
    kunyomi: 'へ-る・た-つ',
    meaningId: 'Melewati, pengalaman, ekonomi',
    contextWord: '経験',
    contextReading: 'けいけん',
    contextMeaningId: 'Pengalaman',
    exampleJp: '日本での仕事の経験があります。',
    exampleId: 'Saya memiliki pengalaman bekerja di Jepang.',
    usageNote: 'Sering muncul pada kata majemuk seperti 経験 (pengalaman) dan 経済 (ekonomi).',
  },
  {
    id: 'k-n3-2',
    kanji: '関',
    level: 'N3',
    theme: 'Hubungan & Bisnis',
    onyomi: 'カン',
    kunyomi: 'せき・かか-わる',
    meaningId: 'Hubungan, berkaitan, gerbang',
    contextWord: '関係',
    contextReading: 'かんけい',
    contextMeaningId: 'Hubungan / Kaitan',
    exampleJp: '仕事に関係がある資料を読みます。',
    exampleId: 'Saya membaca dokumen yang berkaitan dengan pekerjaan.',
    usageNote: 'Digunakan dalam 関係 (hubungan), 関心 (minat), dan に関する (mengenai).',
  },
  {
    id: 'k-n3-3',
    kanji: '確',
    level: 'N3',
    theme: 'Pekerjaan & Verifikasi',
    onyomi: 'カク',
    kunyomi: 'たし-か・たし-かめる',
    meaningId: 'Pasti, memastikan',
    contextWord: '確認',
    contextReading: 'かくにん',
    contextMeaningId: 'Konfirmasi / Memastikan',
    exampleJp: '提出する前に、もう一度確認してください。',
    exampleId: 'Sebelum menyerahkan, silakan periksa kembali.',
    usageNote: 'Kanji kunci di tempat kerja Jepang untuk kata 確認 (kakunin) dan 確か (tashika).',
  },
  {
    id: 'k-n3-4',
    kanji: '連',
    level: 'N3',
    theme: 'Komunikasi Kerja',
    onyomi: 'レン',
    kunyomi: 'つら-なる・つ-れる',
    meaningId: 'Menghubungkan, membawa serta',
    contextWord: '連絡',
    contextReading: 'れんらく',
    contextMeaningId: 'Menghubungi / Informasi',
    exampleJp: '遅れるときは、必ず連絡してください。',
    exampleId: 'Jika terlambat, pastikan untuk menghubungi.',
    usageNote: 'Bagian dari prinsip kerja 報連相 (報告・連絡・相談).',
  },
  // N2
  {
    id: 'k-n2-1',
    kanji: '責',
    level: 'N2',
    theme: 'Bisnis & Tanggung Jawab',
    onyomi: 'セキ',
    kunyomi: 'せ-める',
    meaningId: 'Tanggung jawab, menyalahkan',
    contextWord: '責任',
    contextReading: 'せきにん',
    contextMeaningId: 'Tanggung jawab',
    exampleJp: '責任を持って業務を遂行します。',
    exampleId: 'Saya menjalankan tugas dengan penuh tanggung jawab.',
    usageNote: 'Bacaan セキ muncul pada 責任 (sekinin) dan 責任者 (penanggung jawab).',
  },
  {
    id: 'k-n2-2',
    kanji: '改',
    level: 'N2',
    theme: 'Perbaikan & Sistem',
    onyomi: 'カイ',
    kunyomi: 'あらた-める・あらた-まる',
    meaningId: 'Memperbaiki, mengubah, memperbarui',
    contextWord: '改善',
    contextReading: 'かいぜん',
    contextMeaningId: 'Perbaikan berkelanjutan (Kaizen)',
    exampleJp: '作業効率を改善するための提案を出した。',
    exampleId: 'Saya mengajukan usulan untuk memperbaiki efisiensi kerja.',
    usageNote: 'Digunakan dalam 改善 (kaizen), 改正 (revisi aturan), dan 改めて (sekali lagi).',
  },
  {
    id: 'k-n2-3',
    kanji: '環',
    level: 'N2',
    theme: 'Lingkungan & Masyarakat',
    onyomi: 'カン',
    kunyomi: 'わ',
    meaningId: 'Lingkungan, cincin, lingkup',
    contextWord: '環境',
    contextReading: 'かんきょう',
    contextMeaningId: 'Lingkungan',
    exampleJp: '地球環境を守る取り組みが広がっている。',
    exampleId: 'Upaya melindungi lingkungan bumi semakin meluas.',
    usageNote: 'Muncul dalam 環境問題 (masalah lingkungan) dan 職場環境 (lingkungan kerja).',
  },
  {
    id: 'k-n2-4',
    kanji: '効',
    level: 'N2',
    theme: 'Ekonomi & Produktivitas',
    onyomi: 'コウ',
    kunyomi: 'き-く',
    meaningId: 'Efektif, hasil guna, manjur',
    contextWord: '効果',
    contextReading: 'こうか',
    contextMeaningId: 'Efek / Dampak',
    exampleJp: '新しい学習方法は非常に効果的だった。',
    exampleId: 'Metode belajar yang baru sangat efektif.',
    usageNote: 'Penting untuk 効果 (efek), 効率 (efisiensi), dan 薬が効く (obat manjur).',
  },
  // N1
  {
    id: 'k-n1-1',
    kanji: '曖',
    level: 'N1',
    theme: 'Ekspresi Abstrak',
    onyomi: 'アイ',
    kunyomi: 'くら-い',
    meaningId: 'Samar, tidak jelas, ambigu',
    contextWord: '曖昧',
    contextReading: 'あいまい',
    contextMeaningId: 'Ambigu / Tidak jelas',
    exampleJp: '曖昧な表現を避け、具体的に説明してください。',
    exampleId: 'Hindari ungkapan yang ambigu dan jelaskan secara konkret.',
    usageNote: 'Umum digunakan dalam artikel opini dan diskusi bisnis tingkat lanjut.',
  },
  {
    id: 'k-n1-2',
    kanji: '顕',
    level: 'N1',
    theme: 'Akademik & Analisis',
    onyomi: 'ケン',
    kunyomi: 'あきら-か',
    meaningId: 'Nyata, menonjol, tampak jelas',
    contextWord: '顕著',
    contextReading: 'けんちょ',
    contextMeaningId: 'Mencolok / Signifikan',
    exampleJp: '近年、都市部への人口集中が顕著である。',
    exampleId: 'Belakangan ini, konsentrasi penduduk ke wilayah kota sangat mencolok.',
    usageNote: 'Sering dipakai dalam teks akademik dan statistik (顕著な傾向 = tren signifikan).',
  },
  {
    id: 'k-n1-3',
    kanji: '妥',
    level: 'N1',
    theme: 'Negosiasi & Sosial',
    onyomi: 'ダ',
    kunyomi: '-',
    meaningId: 'Kompromi, layak, tepat',
    contextWord: '妥協',
    contextReading: 'だきょう',
    contextMeaningId: 'Kompromi',
    exampleJp: '双方の意見を取り入れ、妥当な結論に達した。',
    exampleId: 'Dengan menampung pendapat kedua pihak, tercapai kesimpulan yang layak.',
    usageNote: 'Muncul dalam 妥協 (kompromi) dan 妥当 (wajar / tepat).',
  },
  {
    id: 'k-n1-4',
    kanji: '概',
    level: 'N1',
    theme: 'Akademik & Konsep',
    onyomi: 'ガイ',
    kunyomi: 'おおむ-ね',
    meaningId: 'Garis besar, konsep umum',
    contextWord: '概念',
    contextReading: 'がいねん',
    contextMeaningId: 'Konsep',
    exampleJp: 'まず研究の基本的な概念を整理しましょう。',
    exampleId: 'Pertama, mari kita susun konsep dasar penelitian ini.',
    usageNote: 'Sering ditemui dalam 概要 (ikhtisar), 概念 (konsep), dan 概ね (pada umumnya).',
  },
];

export const JLPT_ADVANCED_VOCAB: JlptAdvancedVocab[] = [
  // N3
  {
    id: 'v-n3-1',
    word: '習慣',
    kanji: '習慣',
    hiragana: 'しゅうかん',
    romaji: 'shuukan',
    level: 'N3',
    partOfSpeech: 'Kata Benda',
    theme: 'Kehidupan sehari-hari',
    register: 'Sehari-hari',
    meaningId: 'Kebiasaan / adat',
    exampleJp: '毎朝日本語を読む習慣をつけました。',
    exampleId: 'Saya membiasakan diri membaca bahasa Jepang setiap pagi.',
    usageNote: 'Berbeda dengan 週間 (durasi minggu), meski cara bacanya sama (しゅうかん).',
  },
  {
    id: 'v-n3-2',
    word: '通勤',
    kanji: '通勤',
    hiragana: 'つうきん',
    romaji: 'tsuukin',
    level: 'N3',
    partOfSpeech: 'Kata Benda / Suru',
    theme: 'Transportasi & Pekerjaan',
    register: 'Formal',
    meaningId: 'Perjalanan pulang-pergi kerja',
    exampleJp: '自宅から会社まで電車で通勤しています。',
    exampleId: 'Saya pulang-pergi kerja dari rumah ke kantor naik kereta.',
    usageNote: 'Untuk perjalanan ke sekolah gunakan 通学 (つうがく).',
  },
  {
    id: 'v-n3-3',
    word: '健康管理',
    kanji: '健康管理',
    hiragana: 'けんこうかんり',
    romaji: 'kenkou kanri',
    level: 'N3',
    partOfSpeech: 'Kata Benda',
    theme: 'Kesehatan',
    register: 'Formal',
    meaningId: 'Pengelolaan / menjaga kesehatan',
    exampleJp: '忙しい時期こそ、健康管理が大切です。',
    exampleId: 'Justru di masa sibuk, menjaga kesehatan itu penting.',
    usageNote: 'Istilah yang sering muncul dalam pengumuman perusahaan dan sekolah.',
  },
  // N2
  {
    id: 'v-n2-1',
    word: '効率的',
    kanji: '効率的',
    hiragana: 'こうりつてき',
    romaji: 'kouritsuteki',
    level: 'N2',
    partOfSpeech: 'Kata Sifat-Na',
    theme: 'Bisnis & Teknologi',
    register: 'Profesional / Bisnis',
    meaningId: 'Efisien',
    exampleJp: '新しいシステムを導入し、効率的に作業を進める。',
    exampleId: 'Memperkenalkan sistem baru dan menjalankan pekerjaan secara efisien.',
    usageNote: 'Akhiran ～的 membentuk kata sifat-na yang bermakna "bersifat ...".',
  },
  {
    id: 'v-n2-2',
    word: '持続可能',
    kanji: '持続可能',
    hiragana: 'じぞくかのう',
    romaji: 'jizoku kanou',
    level: 'N2',
    partOfSpeech: 'Kata Sifat-Na / Benda',
    theme: 'Lingkungan & Ekonomi',
    register: 'Akademik',
    meaningId: 'Berkelanjutan (sustainable)',
    exampleJp: '持続可能な社会を目指す取り組みが進んでいる。',
    exampleId: 'Upaya menuju masyarakat yang berkelanjutan terus berjalan.',
    usageNote: 'Sering dipakai dalam topik SDGs, ekonomi, dan lingkungan.',
  },
  {
    id: 'v-n2-3',
    word: '把握する',
    kanji: '把握する',
    hiragana: 'はあくする',
    romaji: 'haaku suru',
    level: 'N2',
    partOfSpeech: 'Kata Kerja Suru',
    theme: 'Pekerjaan & Bisnis',
    register: 'Profesional / Bisnis',
    meaningId: 'Memahami secara menyeluruh / menguasai situasi',
    exampleJp: '現場の状況を正確に把握することが求められる。',
    exampleId: 'Dituntut untuk memahami situasi lapangan secara akurat.',
    usageNote: 'Lebih formal dan menyeluruh daripada わかる atau 理解する.',
  },
  // N1
  {
    id: 'v-n1-1',
    word: '培う',
    kanji: '培う',
    hiragana: 'つちかう',
    romaji: 'tsuchikau',
    level: 'N1',
    partOfSpeech: 'Kata Kerja',
    theme: 'Pendidikan & Karier',
    register: 'Formal',
    meaningId: 'Memupuk, membina (kemampuan/pengalaman)',
    exampleJp: '長年の経験を通じて培った専門知識を活かす。',
    exampleId: 'Memanfaatkan pengetahuan khusus yang dipupuk melalui pengalaman bertahun-tahun.',
    usageNote: 'Sering dipakai dalam esai, wawancara profesional, dan pidato formal.',
  },
  {
    id: 'v-n1-2',
    word: '網羅する',
    kanji: '網羅する',
    hiragana: 'もうらする',
    romaji: 'moura suru',
    level: 'N1',
    partOfSpeech: 'Kata Kerja Suru',
    theme: 'Akademik & Teknologi',
    register: 'Akademik',
    meaningId: 'Mencakup secara menyeluruh / komprehensif',
    exampleJp: 'この報告書は最新のデータを網羅している。',
    exampleId: 'Laporan ini mencakup seluruh data terbaru secara komprehensif.',
    usageNote: 'Khas tulisan akademik, laporan riset, dan ulasan buku.',
  },
  {
    id: 'v-n1-3',
    word: '懸念',
    kanji: '懸念',
    hiragana: 'けねん',
    romaji: 'kenen',
    level: 'N1',
    partOfSpeech: 'Kata Benda / Suru',
    theme: 'Politik dan isu sosial',
    register: 'Formal',
    meaningId: 'Kekhawatiran / kecemasan (terhadap dampak)',
    exampleJp: '少子高齢化による労働力不足が懸念されている。',
    exampleId: 'Kekurangan tenaga kerja akibat penurunan angka kelahiran dan penuaan penduduk dikhawatirkan.',
    usageNote: 'Lebih formal daripada 心配 dan sering muncul dalam berita atau editorial.',
  },
];
