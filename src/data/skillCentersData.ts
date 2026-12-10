export interface ListeningExercise {
  id: string;
  level: 'N5' | 'N4' | 'N3';
  title: string;
  speakerText: string;
  romaji: string;
  dictationTarget: string;
  indonesian: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface SpeakingPrompt {
  id: string;
  level: 'N5' | 'N4' | 'N3';
  scenario: string;
  japanese: string;
  romaji: string;
  indonesian: string;
  tip: string;
}

export interface ReadingPassage {
  id: string;
  level: 'N5' | 'N4' | 'N3';
  title: string;
  japanese: string;
  furiganaReading: string;
  indonesian: string;
  vocabNotes: { word: string; reading: string; meaning: string }[];
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface WritingPromptItem {
  id: string;
  level: 'N5' | 'N4' | 'N3';
  title: string;
  instruction: string;
  suggestedPattern: string;
  sampleAnswer: string;
  sampleIndonesian: string;
}

export const LISTENING_EXERCISES: ListeningExercise[] = [
  {
    id: 'lst-n5-1',
    level: 'N5',
    title: 'Jadwal Kereta Pagi',
    speakerText: '毎朝、七時に電車で会社へ行きます。',
    romaji: 'Maiasa, shichiji ni densha de kaisha e ikimasu.',
    dictationTarget: 'でんしゃ',
    indonesian: 'Setiap pagi pukul 7 saya pergi ke kantor naik kereta.',
    question: 'Dengan transportasi apa pembicara pergi ke kantor?',
    options: ['Bus', 'Kereta', 'Sepeda', 'Mobil'],
    correctIndex: 1,
    explanation: 'Kata 「電車 (densha)」 berarti kereta listrik, ditandai partikel 「で」 sebagai alat transportasi.',
  },
  {
    id: 'lst-n4-1',
    level: 'N4',
    title: 'Rencana Akhir Pekan',
    speakerText: '雨が降ったら、家で映画を見るつもりです。',
    romaji: 'Ame ga futtara, ie de eiga o miru tsumori desu.',
    dictationTarget: 'えいが',
    indonesian: 'Jika hujan turun, saya berencana menonton film di rumah.',
    question: 'Apa yang akan dilakukan pembicara jika hujan turun?',
    options: ['Pergi ke taman', 'Menonton film di rumah', 'Belanja ke mal', 'Tidur seharian'],
    correctIndex: 1,
    explanation: '「家で映画を見るつもりです」 berarti berencana menonton film di rumah.',
  },
  {
    id: 'lst-n3-1',
    level: 'N3',
    title: 'Pemberitahuan Rapat',
    speakerText: '会議の時間が変更になったので、資料をもう一度確認してください。',
    romaji: 'Kaigi no jikan ga henkou ni natta node, shiryou o mou ichido kakunin shite kudasai.',
    dictationTarget: 'かくにん',
    indonesian: 'Karena waktu rapat berubah, silakan periksa kembali dokumennya.',
    question: 'Apa yang diminta oleh pembicara?',
    options: ['Membatalkan rapat', 'Memeriksa kembali dokumen', 'Mencetak ulang jadwal', 'Menghubungi klien'],
    correctIndex: 1,
    explanation: '「資料をもう一度確認してください」 berarti silakan periksa kembali dokumen/materinya.',
  },
];

export const SPEAKING_PROMPTS: SpeakingPrompt[] = [
  {
    id: 'spk-n5-1',
    level: 'N5',
    scenario: 'Perkenalan Diri di Kelas / Tempat Kerja',
    japanese: 'はじめまして。インドネシアから来ました。よろしくお願いします。',
    romaji: 'Hajimemashite. Indonesia kara kimashita. Yoroshiku onegaishimasu.',
    indonesian: 'Salam kenal. Saya datang dari Indonesia. Mohon bantuannya.',
    tip: 'Ucapkan 「よろしくおねがいします」 dengan intonasi menurun lembut di akhir.',
  },
  {
    id: 'spk-n4-1',
    level: 'N4',
    scenario: 'Meminta Izin di Tempat Kerja',
    japanese: 'すみません、少し休んでもいいですか。',
    romaji: 'Sumimasen, sukoshi yasunde mo ii desu ka.',
    indonesian: 'Permisi, bolehkah saya beristirahat sebentar?',
    tip: 'Gunakan pola ～てもいいですか untuk meminta izin dengan sopan.',
  },
  {
    id: 'spk-n3-1',
    level: 'N3',
    scenario: 'Konfirmasi Tugas (Hou-Ren-Sou)',
    japanese: '先ほどの件について、ご報告させていただきます。',
    romaji: 'Sakihodo no ken ni tsuite, gohoukoku sasete itadakimasu.',
    indonesian: 'Mengenai hal tadi, izinkan saya melaporkannya.',
    tip: 'Bentuk 「～させていただく」 adalah ungkapan sopan (keigo) yang umum di lingkungan kerja Jepang.',
  },
];

export const READING_PASSAGES: ReadingPassage[] = [
  {
    id: 'rdg-n5-1',
    level: 'N5',
    title: 'Kehidupan Sehari-hari Tanaka',
    japanese: '田中さんは毎日六時に起きます。朝ごはんを食べてから、バスで大学へ行きます。大学の図書館で二時間ぐらい日本語を勉強します。',
    furiganaReading: 'たなかさんは まいにち ろくじに おきます。あさごはんを たべてから、バスで だいがくへ いきます。だいがくの としょかんで にじかんぐらい にほんごを べんきょうします。',
    indonesian: 'Tanaka bangun setiap hari pukul 6. Setelah makan sarapan, ia pergi ke universitas naik bus. Di perpustakaan universitas ia belajar bahasa Jepang sekitar 2 jam.',
    vocabNotes: [
      { word: '起きます', reading: 'おきます', meaning: 'bangun' },
      { word: '図書館', reading: 'としょかん', meaning: 'perpustakaan' },
      { word: '大学', reading: 'だいがく', meaning: 'universitas' },
    ],
    question: 'Di mana Tanaka belajar bahasa Jepang?',
    options: ['Di rumah', 'Di dalam bus', 'Di perpustakaan universitas', 'Di kafe'],
    correctIndex: 2,
    explanation: 'Pada kalimat terakhir disebutkan 「大学の図書館で...勉強します」 (belajar di perpustakaan universitas).',
  },
  {
    id: 'rdg-n4-1',
    level: 'N4',
    title: 'Aturan Membuang Sampah',
    japanese: '日本では、ごみの捨て方が細かく決められています。燃えるごみと燃えないごみを分けて、決められた曜日の朝に出さなければなりません。',
    furiganaReading: 'にほんでは、ごみの すてかたが こまかく きめられています。もえるごみと もえないごみを わけて、きめられた ようびの あさに ださなければなりません。',
    indonesian: 'Di Jepang, cara membuang sampah diatur secara rinci. Sampah mudah terbakar dan tidak mudah terbakar harus dipisahkan dan dikeluarkan pada pagi hari di hari yang telah ditentukan.',
    vocabNotes: [
      { word: '捨て方', reading: 'すてかた', meaning: 'cara membuang' },
      { word: '燃えるごみ', reading: 'もえるごみ', meaning: 'sampah mudah terbakar' },
      { word: '分ける', reading: 'わける', meaning: 'memisahkan' },
    ],
    question: 'Kapan sampah harus dikeluarkan menurut bacaan?',
    options: ['Malam hari sebelumnya', 'Pagi hari sesuai hari yang ditentukan', 'Kapan saja asal terpisah', 'Akhir pekan saja'],
    correctIndex: 1,
    explanation: 'Teks menyatakan 「決められた曜日の朝に出さなければなりません」 (harus dikeluarkan pada pagi hari di hari yang ditentukan).',
  },
];

export const WRITING_PROMPTS: WritingPromptItem[] = [
  {
    id: 'wrt-n5-1',
    level: 'N5',
    title: 'Buku Harian Kegiatan Hari Ini',
    instruction: 'Tulis 2–3 kalimat tentang kegiatan Anda hari ini menggunakan bentuk ～ます / ～ました.',
    suggestedPattern: 'きょう [場所] へ いきました。それから [名詞] を [動詞] ました。',
    sampleAnswer: 'きょう、としょかんへ いきました。にほんごの ほんを よみました。',
    sampleIndonesian: 'Hari ini saya pergi ke perpustakaan. Saya membaca buku bahasa Jepang.',
  },
  {
    id: 'wrt-n4-1',
    level: 'N4',
    title: 'Menyampaikan Rencana & Alasan',
    instruction: 'Tulis alasan mengapa Anda belajar bahasa Jepang menggunakan ～ために atau ～からです.',
    suggestedPattern: 'にほんごを べんきょうしている りゆうは [Tujuan] ためです。',
    sampleAnswer: '日本で働くために、毎日日本語を勉強しています。',
    sampleIndonesian: 'Demi bekerja di Jepang, saya belajar bahasa Jepang setiap hari.',
  },
];
