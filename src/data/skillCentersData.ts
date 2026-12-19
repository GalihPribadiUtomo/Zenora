export interface ListeningExercise {
  id: string;
  level: 'N5' | 'N4' | 'N3' | 'N2' | 'N1';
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
  level: 'N5' | 'N4' | 'N3' | 'N2' | 'N1';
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
  {
    id: 'lst-n2-1',
    level: 'N2',
    title: 'Pengumuman Pembaruan Sistem Kantor',
    speakerText: '来週の月曜日から、社内の勤怠システムが新しくなりますので、各自マニュアルを確認しておいてください。',
    romaji: 'Raishuu no getsuyoubi kara, shanai no kintai shisutemu ga atarashiku narimasu node, kakuji manyuaru o kakunin shite oite kudasai.',
    dictationTarget: 'かくにん',
    indonesian: 'Mulai Senin minggu depan, sistem absensi internal akan diperbarui, jadi masing-masing harap memeriksa buku panduannya terlebih dahulu.',
    question: 'Apa yang diminta dalam pengumuman perusahaan tersebut?',
    options: ['Mengajukan cuti minggu depan', 'Memeriksa panduan sistem absensi baru', 'Mengganti jadwal lembur', 'Menghubungi bagian keuangan'],
    correctIndex: 1,
    explanation: 'Pembicara meminta 「各自マニュアルを確認しておいてください」 (masing-masing memeriksa manual sebelum sistem baru berlaku).',
  },
  {
    id: 'lst-n1-1',
    level: 'N1',
    title: 'Diskusi Kebijakan Kerja Jarak Jauh',
    speakerText: '在宅勤務の導入によって通勤時間が削減された反面、部署間の連携が取りにくくなったという指摘も少なくない。',
    romaji: 'Zaitaku kinmu no dounyuu ni yotte tsuukin jikan ga sakugen sareta hanmen, bushokan no renkei ga torinikuku natta to iu shiteki mo sukunakunai.',
    dictationTarget: 'れんけい',
    indonesian: 'Di satu sisi waktu perjalanan kerja berkurang berkat penerapan kerja dari rumah, di sisi lain tidak sedikit masukan bahwa koordinasi antarbagian menjadi lebih sulit.',
    question: 'Apa masalah yang disoroti pembicara terkait kerja dari rumah?',
    options: ['Biaya listrik kantor meningkat', 'Koordinasi antarbagian menjadi lebih sulit', 'Waktu perjalanan kerja bertambah lama', 'Karyawan menolak menggunakan komputer'],
    correctIndex: 1,
    explanation: 'Frasa 「部署間の連携が取りにくくなった」 menunjukkan kendala koordinasi antarbagian.',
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
  {
    id: 'rdg-n3-1',
    level: 'N3',
    title: 'Pengalaman Belajar Bahasa Jepang',
    japanese: '日本へ来る前は、漢字を覚えるのがとても大変だと思っていました。しかし、毎日少しずつノートに書いて復習するようにしてから、だんだん読めるようになりました。',
    furiganaReading: 'にほんへ くる まえは、かんじを おぼえるのが とても たいへんだと おもっていました。しかし、まいにち すこしずつ のーとに かいて ふくしゅうする ように してから、だんだん よめるように なりました。',
    indonesian: 'Sebelum datang ke Jepang, saya mengira menghafal Kanji sangat berat. Namun, sejak membiasakan menulis sedikit demi sedikit di buku catatan dan mengulanginya setiap hari, perlahan saya mulai bisa membacanya.',
    vocabNotes: [
      { word: '復習', reading: 'ふくしゅう', meaning: 'mengulang pelajaran' },
      { word: 'だんだん', reading: 'だんだん', meaning: 'lama-kelamaan / perlahan' },
    ],
    question: 'Mengapa penulis akhirnya bisa membaca Kanji?',
    options: ['Karena mengikuti kursus kilat seminggu', 'Karena menulis sedikit demi sedikit dan mengulang setiap hari', 'Karena hanya menghafal romaji', 'Karena tinggal di desa'],
    correctIndex: 1,
    explanation: 'Penulis menjelaskan 「毎日少しずつノートに書いて復習するようにしてから」 (menulis sedikit demi sedikit dan mengulang tiap hari).',
  },
  {
    id: 'rdg-n2-1',
    level: 'N2',
    title: 'Opini: Efisiensi Kerja dan Komunikasi',
    japanese: '業務のデジタル化が進むにつれて、情報共有のスピードは格段に上がった。一方で、文字だけのやり取りでは相手の意図や細かなニュアンスが伝わりにくい場合もある。効率を追求しつつ、対面や音声での確認を適切に組み合わせることが重要だ。',
    furiganaReading: 'ぎょうむの でじたるかが すすむにつれて、じょうほうきょうゆうの すぴーどは かくだんに あがった。いっぽうで、もじだけの やりとりでは あいての いとや こまかな にゅあんすが つたわりにくい ばあいも ある。',
    indonesian: 'Seiring kemajuan digitalisasi kerja, kecepatan berbagi informasi meningkat pesat. Di sisi lain, melalui pesan teks saja terkadang maksud dan nuansa halus lawan bicara sulit tersampaikan. Sambil mengejar efisiensi, penting untuk memadukan konfirmasi tatap muka atau suara secara tepat.',
    vocabNotes: [
      { word: '格段に', reading: 'かくだんに', meaning: 'secara signifikan / jauh lebih' },
      { word: '意図', reading: 'いと', meaning: 'maksud / intensi' },
      { word: '追求する', reading: 'ついきゅうする', meaning: 'mengejar / mengupayakan' },
    ],
    question: 'Apa saran utama penulis dalam bacaan tersebut?',
    options: ['Menghapus seluruh sistem digital di kantor', 'Memadukan efisiensi digital dengan konfirmasi tatap muka/suara', 'Hanya berkomunikasi lewat email', 'Mengurangi jumlah rapat sepenuhnya'],
    correctIndex: 1,
    explanation: 'Kalimat penutup menekankan pentingnya memadukan efisiensi dengan konfirmasi tatap muka/suara (対面や音声での確認を適切に組み合わせる).',
  },
  {
    id: 'rdg-n1-1',
    level: 'N1',
    title: 'Editorial: Keberlanjutan & Inovasi Sosial',
    japanese: '現代社会において、技術革新そのものが目的化してしまう懸念が指摘されている。本来、技術は人々の生活の質を高め、持続可能な社会を構築するための手段に過ぎない。目先の利便性にとらわれることなく、長期的な視点に立った議論が求められている。',
    furiganaReading: 'げんだいしゃかいにおいて、ぎじゅつかくしん そのものが もくてきか してしまう けねんが してきされている。ほんらい、ぎじゅつは ひとびとの せいかつの しつを たかめ、じぞくかのうな しゃかいを こうちくする ための しゅだんに すぎない。',
    indonesian: 'Dalam masyarakat modern, muncul kekhawatiran bahwa inovasi teknologi itu sendiri berubah menjadi tujuan akhir. Pada dasarnya, teknologi hanyalah sarana untuk meningkatkan kualitas hidup manusia dan membangun masyarakat berkelanjutan. Tanpa terpaku pada kenyamanan jangka pendek, diperlukan diskusi dengan sudut pandang jangka panjang.',
    vocabNotes: [
      { word: '技術革新', reading: 'ぎじゅつかくしん', meaning: 'inovasi teknologi' },
      { word: '目的化する', reading: 'もくてきかする', meaning: 'menjadikan sesuatu sebagai tujuan itu sendiri' },
      { word: '目先', reading: 'めさき', meaning: 'jangka pendek / di depan mata' },
    ],
    question: 'Menurut penulis, bagaimana seharusnya kita memandang teknologi?',
    options: ['Sebagai tujuan utama yang harus dikejar tanpa batas', 'Sebagai sarana untuk meningkatkan kualitas hidup dan keberlanjutan jangka panjang', 'Sebagai pengganti diskusi sosial', 'Sebagai hambatan kenyamanan jangka pendek'],
    correctIndex: 1,
    explanation: 'Penulis menegaskan 「技術は...持続可能な社会を構築するための手段に過ぎない」 (teknologi adalah sarana membangun masyarakat berkelanjutan).',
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
