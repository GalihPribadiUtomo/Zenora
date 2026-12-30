import type { SswLessonChapter, SswQuizQuestion, SswSectorData, SswSectorId } from '../../types/ssw';

interface SectorEnrichmentPack {
  extraChapters: SswLessonChapter[];
  extraSimQuestions: SswQuizQuestion[];
}

function makeDialogueChapter(params: {
  id: string;
  sectorId: SswSectorId;
  chapterNumber: number;
  title: string;
  japaneseTitle: string;
  explanation: string;
  terms: SswLessonChapter['keyTerms'];
  grammarPattern: { pattern: string; meaning: string; exampleJp: string; exampleId: string };
  commonMistakes: string[];
  dialogueTitle: string;
  scenario: string;
  dialogue: NonNullable<SswLessonChapter['workplaceCaseStudy']>['dialogue'];
  takeaway: string;
  question: SswQuizQuestion;
  agency: string;
}): SswLessonChapter {
  return {
    id: params.id,
    sectorId: params.sectorId,
    category: 'komunikasi',
    curriculumLevel: 'level_2_basic',
    chapterNumber: params.chapterNumber,
    title: params.title,
    japaneseTitle: params.japaneseTitle,
    estimatedMinutes: 15,
    objectives: [
      'Memahami instruksi kerja dan konfirmasi dengan bahasa sopan',
      'Menguasai istilah peralatan dan pola kalimat kerja lapangan',
    ],
    contentExplanation: params.explanation,
    keyTerms: params.terms,
    grammarNotes: [params.grammarPattern],
    commonMistakes: params.commonMistakes,
    workplaceCaseStudy: {
      title: params.dialogueTitle,
      scenario: params.scenario,
      dialogue: params.dialogue,
      takeaway: params.takeaway,
    },
    importantPoints: params.commonMistakes,
    summary: params.takeaway,
    practiceQuestions: [params.question],
    officialReference: {
      source: 'Kurikulum Bahasa Jepang Kerja ZENORA',
      agency: params.agency,
      documentTitle: params.title,
    },
  };
}

function makeExamPrepChapter(params: {
  id: string;
  sectorId: SswSectorId;
  chapterNumber: number;
  title: string;
  japaneseTitle: string;
  explanation: string;
  terms: SswLessonChapter['keyTerms'];
  commonMistakes: string[];
  question: SswQuizQuestion;
  agency: string;
}): SswLessonChapter {
  return {
    id: params.id,
    sectorId: params.sectorId,
    category: 'persiapan_ujian',
    curriculumLevel: 'level_4_exam',
    chapterNumber: params.chapterNumber,
    title: params.title,
    japaneseTitle: params.japaneseTitle,
    estimatedMinutes: 15,
    objectives: [
      'Mengevaluasi standar kualitas dan pencegahan kesalahan kerja',
      'Mempersiapkan pemahaman soal evaluasi kompetensi bidang',
    ],
    contentExplanation: params.explanation,
    keyTerms: params.terms,
    commonMistakes: params.commonMistakes,
    importantPoints: params.commonMistakes,
    summary: 'Review standar mutu, terminologi inti, dan kesiapan evaluasi bidang.',
    practiceQuestions: [params.question],
    officialReference: {
      source: 'Referensi Evaluasi Kompetensi Bidang',
      agency: params.agency,
      documentTitle: params.title,
    },
  };
}

const ENRICHMENT_BY_SECTOR: Partial<Record<SswSectorId, SectorEnrichmentPack>> = {
  linen_supply: {
    extraChapters: [
      makeDialogueChapter({
        id: 'linen_ch3',
        sectorId: 'linen_supply',
        chapterNumber: 3,
        title: 'Komunikasi Pemilahan & Pelaporan Noda Linen',
        japaneseTitle: '仕分け作業としみ抜きの連絡',
        explanation: 'Saat menerima linen kotor dari hotel atau rumah sakit, operator harus memisahkan kain bernoda berat (**染み**) dan melaporkan kerusakan kain (**破れ**) kepada pengawas menggunakan pola **「〜てあります」** untuk menyatakan kondisi sudah disiapkan.',
        terms: [
          { japanese: '染み抜き', kana: 'しみぬき', romaji: 'shiminuki', indonesian: 'Penghilangan noda membandel' },
          { japanese: '破れ', kana: 'やぶれ', romaji: 'yabure', indonesian: 'Robekan pada kain linen' },
          { japanese: '仕分け', kana: 'しわけ', romaji: 'shiwake', indonesian: 'Pemilahan berdasarkan jenis & warna' },
          { japanese: '検品', kana: 'けんぴん', romaji: 'kenpin', indonesian: 'Pemeriksaan kualitas barang' },
        ],
        grammarPattern: {
          pattern: '〜てあります',
          meaning: 'Menyatakan suatu kondisi sudah disiapkan sebelumnya',
          exampleJp: '汚れがひどいシーツは 別のカゴに 分けてあります。',
          exampleId: 'Seprei yang sangat kotor sudah dipisahkan di keranjang tersendiri.',
        },
        commonMistakes: ['Mencampur linen rumah sakit dan linen hotel dalam satu bak cuci yang sama.'],
        dialogueTitle: 'Melaporkan Linen Bernoda Berat ke Pengawas',
        scenario: 'Operator menemukan beberapa handuk dengan noda oli di lini pemilahan.',
        dialogue: [
          { speaker: '作業員', role: 'Operator', japanese: 'リーダー、このタオルは油汚れがついています。', kana: 'りーだー、このたおるはあぶらよごれがついています。', romaji: 'Rīdā, kono taoru wa abura yogore ga tsuite imasu.', indonesian: 'Ketua tim, handuk ini terkena noda minyak.' },
          { speaker: 'リーダー', role: 'Ketua Tim', japanese: 'わかりました。染み抜き用のカゴに入れておいてください。', kana: 'わかりました。しみぬきようのかごにいれておいてください。', romaji: 'Wakarimashita. Shiminuki-yō no kago ni irete oite kudasai.', indonesian: 'Baik, tolong masukkan ke keranjang khusus penghilang noda.' },
        ],
        takeaway: 'Laporkan noda berat dan robekan sejak tahap pemilahan agar proses pencucian efisien.',
        question: {
          id: 'linen_q3',
          questionNumber: 1,
          questionText: 'Apa tindakan yang tepat ketika menemukan linen dengan noda minyak membandel saat pemilahan?',
          options: ['Langsung dilipat', 'Memisahkan ke keranjang khusus 染み抜き dan melapor ke ketua tim', 'Mencampurnya dengan seprei putih bersih', 'Membuangnya tanpa laporan'],
          correctAnswerIndex: 1,
          explanation: 'Noda berat harus dipisahkan untuk perlakuan pra-cuci (染み抜き) agar tidak mengotori batch lain.',
        },
        agency: 'MHLW',
      }),
      makeExamPrepChapter({
        id: 'linen_ch4',
        sectorId: 'linen_supply',
        chapterNumber: 4,
        title: 'Kontrol Kualitas Akhir & Evaluasi Linen Supply',
        japaneseTitle: '最終品質管理と評価対策',
        explanation: 'Sebelum dikemas ke troli pengiriman (**配送カート**), setiap linen diperiksa jumlah bundel (**枚数確認**), keharuman bebas bahan kimia berlebih, dan kerapian lipatan standar hotel/rumah sakit.',
        terms: [
          { japanese: '枚数確認', kana: 'まいすうかくにん', romaji: 'maisū kakunin', indonesian: 'Pengecekan jumlah lembar linen' },
          { japanese: '配送カート', kana: 'はいそうかーと', romaji: 'haisō kāto', indonesian: 'Troli pengiriman linen bersih' },
          { japanese: '異物混入', kana: 'いぶつこんにゅう', romaji: 'ibutsu konnyū', indonesian: 'Kontaminasi benda asing' },
          { japanese: '納品', kana: 'のうひん', romaji: 'nōhin', indonesian: 'Pengiriman barang ke klien' },
        ],
        commonMistakes: ['Mengemas linen yang masih lembap sehingga memicu bau apek dan jamur saat pengiriman.'],
        question: {
          id: 'linen_q4',
          questionNumber: 1,
          questionText: 'Mengapa linen yang masih agak lembap tidak boleh langsung dibungkus plastik untuk dikirim (納品)?',
          options: ['Agar lebih berat', 'Karena memicu pertumbuhan jamur dan bau tidak sedap', 'Supaya warna lebih cerah', 'Agar mudah dilipat'],
          correctAnswerIndex: 1,
          explanation: 'Kelembapan sisa dalam kemasan tertutup mempercepat pertumbuhan jamur dan bakteri.',
        },
        agency: 'MHLW',
      }),
    ],
    extraSimQuestions: [],
  },
  industrial_manufacturing: {
    extraChapters: [
      makeDialogueChapter({
        id: 'indmfg_ch3',
        sectorId: 'industrial_manufacturing',
        chapterNumber: 3,
        title: 'Komunikasi Lini Produksi & Pelaporan Anomali (Ho-Ren-So)',
        japaneseTitle: '製造ラインの報連相と異常報告',
        explanation: 'Di pabrik manufaktur, pelaporan cepat saat mesin berbunyi aneh atau ukuran komponen bergeser mencegah cacat massal. Gunakan **「〜かもしれません」** untuk menyampaikan kemungkinan gangguan secara tepat.',
        terms: [
          { japanese: '異常音', kana: 'いじょうおん', romaji: 'ijōon', indonesian: 'Suara tidak normal dari mesin' },
          { japanese: '寸法', kana: 'すんぽう', romaji: 'sunpō', indonesian: 'Dimensi / ukuran komponen' },
          { japanese: '非常停止', kana: 'ひじょうていし', romaji: 'hijō teishi', indonesian: 'Penghentian darurat mesin' },
          { japanese: '班長', kana: 'はんちょう', romaji: 'hanchō', indonesian: 'Kepala regu / line leader' },
        ],
        grammarPattern: {
          pattern: '〜かもしれません',
          meaning: 'Kemungkinan / dugaan situasi teknis',
          exampleJp: '機械の 調子が 悪いかもしれません。',
          exampleId: 'Sepertinya kondisi mesin kurang baik.',
        },
        commonMistakes: ['Memaksakan mesin tetap berjalan meski terdengar suara abnormal tanpa melapor ke 班長.'],
        dialogueTitle: 'Melaporkan Penyimpangan Dimensi ke Kepala Regu',
        scenario: 'Operator menemukan hasil pengukuran jangka sorong sedikit melewati batas toleransi.',
        dialogue: [
          { speaker: '作業員', role: 'Operator', japanese: '班長、部品の寸法が少しずれているかもしれません。', kana: 'はんちょう、ぶひんのすんぽうがすこしずれているかもしれません。', romaji: 'Hanchō, buhin no sunpō ga sukoshi zurete iru kamoshiremasen.', indonesian: 'Kepala regu, ukuran komponen sepertinya sedikit bergeser.' },
          { speaker: '班長', role: 'Kepala Regu', japanese: 'すぐラインを止めて確認しましょう。', kana: 'すぐらいんをとめてかくにんしましょう。', romaji: 'Sugu rain o tomete kakunin shimashō.', indonesian: 'Segera hentikan lini dan mari kita periksa bersama.' },
        ],
        takeaway: 'Hentikan lini dan lapor ke 班長 segera saat menemukan indikasi penyimpangan dimensi atau mesin.',
        question: {
          id: 'indmfg_q3',
          questionNumber: 1,
          questionText: 'Apa yang harus dilakukan operator saat mendengar suara mesin tidak normal (異常音)?',
          options: ['Mengabaikannya hingga jam istirahat', 'Menghentikan mesin sesuai prosedur dan segera melapor ke 班長', 'Mempercepat putaran mesin', 'Membiarkan operator shift berikutnya'],
          correctAnswerIndex: 1,
          explanation: 'Prinsip keselamatan dan mutu manufaktur mewajibkan penghentian aman dan pelaporan segera.',
        },
        agency: 'METI',
      }),
      makeExamPrepChapter({
        id: 'indmfg_ch4',
        sectorId: 'industrial_manufacturing',
        chapterNumber: 4,
        title: 'Kontrol Kualitas & Evaluasi Toleransi Dimensi',
        japaneseTitle: '品質検査と公差評価',
        explanation: 'Dalam manufaktur presisi, setiap komponen memiliki batas toleransi (**公差 / Kōsa**) pada gambar teknik. Produk di luar rentang toleransi wajib dipisahkan ke kotak **NG / 不良品**.',
        terms: [
          { japanese: '公差', kana: 'こうさ', romaji: 'kōsa', indonesian: 'Batas toleransi ukuran' },
          { japanese: '外観検査', kana: 'がいかんけんさ', romaji: 'gaikan kensa', indonesian: 'Inspeksi visual permukaan' },
          { japanese: '抜き取り検査', kana: 'ぬきとりけんさ', romaji: 'nukitori kensa', indonesian: 'Inspeksi sampling acak' },
          { japanese: '作業標準書', kana: 'さぎょうひょうじゅんしょ', romaji: 'sagyou hyōjunsho', indonesian: 'Lembar SOP standar kerja' },
        ],
        commonMistakes: ['Mengabaikan goresan halus saat 外観検査 atau membaca skala jangka sorong miring (parallax error).'],
        question: {
          id: 'indmfg_q4',
          questionNumber: 1,
          questionText: 'Apa yang dimaksud dengan 「作業標準書」 di lini produksi manufaktur?',
          options: ['Kartu absensi', 'Dokumen SOP urutan dan standar kerja resmi', 'Daftar menu kantin', 'Jadwal libur'],
          correctAnswerIndex: 1,
          explanation: '作業標準書 (sagyou hyōjunsho) memuat langkah kerja baku, alat ukur, dan poin keselamatan.',
        },
        agency: 'METI',
      }),
    ],
    extraSimQuestions: [],
  },
  construction: {
    extraChapters: [
      makeDialogueChapter({
        id: 'const_ch3',
        sectorId: 'construction',
        chapterNumber: 3,
        title: 'Komunikasi Instruksi Lapangan & Gambar Kerja',
        japaneseTitle: '現場指示と図面確認の会話',
        explanation: 'Komunikasi jelas dengan pengawas (**現場監督**) mencegah kesalahan pemasangan bekisting atau tulangan. Gunakan pola **「〜ておきます」** untuk menyatakan persiapan sudah diselesaikan.',
        terms: [
          { japanese: '現場監督', kana: 'げんばかんとく', romaji: 'genba kantoku', indonesian: 'Pengawas lapangan proyek' },
          { japanese: '水平器', kana: 'すいへいき', romaji: 'suiheiki', indonesian: 'Waterpass / pengukur kerataan' },
          { japanese: '養生', kana: 'ようじょう', romaji: 'yōjō', indonesian: 'Perlindungan permukaan/beton baru' },
          { japanese: '片付け', kana: 'かたづけ', romaji: 'katadzuke', indonesian: 'Pemberesan alat setelah kerja' },
        ],
        grammarPattern: {
          pattern: '〜ておきます',
          meaning: 'Melakukan persiapan lebih dulu untuk kebutuhan berikutnya',
          exampleJp: '材料を ここに 並べておきます。',
          exampleId: 'Saya tata materialnya di sini terlebih dahulu.',
        },
        commonMistakes: ['Tidak mengonfirmasi ulang ukuran dari gambar kerja sebelum memotong material.'],
        dialogueTitle: 'Konfirmasi Pemasangan Tulangan di Proyek',
        scenario: 'Pekerja mengonfirmasi instruksi pengawas sebelum memasang besi.',
        dialogue: [
          { speaker: '監督', role: 'Pengawas', japanese: '鉄筋の間隔を図面で確認してください。', kana: 'てっきんのかんかくをずめんでかくにんしてください。', romaji: 'Tekkin no kankaku o zumen de kakunin shite kudasai.', indonesian: 'Tolong cek jarak besi tulangan pada gambar kerja.' },
          { speaker: '作業員', role: 'Pekerja', japanese: 'わかりました。確認してから作業します。', kana: 'わかりました。かくにんしてからさぎょうします。', romaji: 'Wakarimashita. Kakunin shite kara sagyō shimasu.', indonesian: 'Baik, saya cek dulu baru mulai mengerjakan.' },
        ],
        takeaway: 'Selalu konfirmasi ukuran gambar sebelum mulai bekerja.',
        question: {
          id: 'const_q3',
          questionNumber: 1,
          questionText: 'Siapa yang disebut 「現場監督 (げんばかんとく)」 di proyek konstruksi?',
          options: ['Sopir truk pasir', 'Pengawas / pemimpin lapangan proyek', 'Petugas kantin', 'Penjaga toko bangunan'],
          correctAnswerIndex: 1,
          explanation: '現場監督 adalah penanggung jawab operasional dan keselamatan di lokasi proyek.',
        },
        agency: 'JAC / MLIT',
      }),
      makeExamPrepChapter({
        id: 'const_ch4',
        sectorId: 'construction',
        chapterNumber: 4,
        title: 'Evaluasi K3 Perancah & Persiapan Ujian Konstruksi',
        japaneseTitle: '足場安全と試験対策',
        explanation: 'Ujian konstruksi menekankan pemeriksaan papan pijak perancah, tali pengaman, dan tata cara mengangkat material berat bersama tim.',
        terms: [
          { japanese: '手すり', kana: 'てすり', romaji: 'tesuri', indonesian: 'Pegangan pengaman perancah (Guardrail)' },
          { japanese: '合図', kana: 'あいず', romaji: 'aizu', indonesian: 'Sinyal / aba-aba kerja tim' },
        ],
        commonMistakes: ['Melepas 手すり (pagar pengaman) tanpa izin pengawas.'],
        question: {
          id: 'const_q4',
          questionNumber: 1,
          questionText: 'Apa fungsi 「手すり (てすり)」 pada struktur perancah (足場)?',
          options: ['Hiasan warna', 'Pagar pengaman pencegah pekerja terjatuh', 'Tempat menggantung tas', 'Tangga darurat'],
          correctAnswerIndex: 1,
          explanation: '手すり berfungsi sebagai pagar pengaman di tepi perancah.',
        },
        agency: 'JAC / MLIT',
      }),
    ],
    extraSimQuestions: [
      {
        id: 'const_sim_3',
        questionNumber: 3,
        questionText: 'Apa arti istilah 「養生 (ようじょう)」 dalam pekerjaan pengecoran atau finishing bangunan?',
        options: ['Menghancurkan dinding', 'Melindungi bagian yang baru dikerjakan/dicor agar tidak rusak', 'Membeli semen baru', 'Mengukur tinggi atap'],
        correctAnswerIndex: 1,
        explanation: '養生 (yōjō) berarti menjaga kelembapan beton baru atau menutup permukaan agar tidak tergores.',
      },
    ],
  },
  shipbuilding: {
    extraChapters: [
      makeDialogueChapter({
        id: 'ship_ch3',
        sectorId: 'shipbuilding',
        chapterNumber: 3,
        title: 'Komunikasi Tim Las & Inspeksi Sambungan Kapal',
        japaneseTitle: '溶接作業の連携と検査会話',
        explanation: 'Pada pekerjaan galangan kapal, pemeriksaan hasil las (**ビード検査**) dan pembersihan terak las (**スラグ除去**) dilakukan sebelum tahap pengecatan.',
        terms: [
          { japanese: 'スラグ', kana: 'すらぐ', romaji: 'suragu', indonesian: 'Terak / kerak sisa pengelasan' },
          { japanese: '火気厳禁', kana: 'かきげんきん', romaji: 'kaki genkin', indonesian: 'Dilarang keras api/percikan' },
          { japanese: '防錆', kana: 'ぼうせい', romaji: 'bōsei', indonesian: 'Anti-karat' },
          { japanese: 'グラインダー', kana: 'ぐらいんだー', romaji: 'guraindā', indonesian: 'Mesin gerinda' },
        ],
        grammarPattern: {
          pattern: '〜てはいけません',
          meaning: 'Larangan keras di area kerja',
          exampleJp: '塗装エリアで 火を使ってはいけません。',
          exampleId: 'Dilarang menggunakan api di area pengecatan.',
        },
        commonMistakes: ['Mengecat di atas permukaan yang masih memiliki sisa slag atau karat.'],
        dialogueTitle: 'Konfirmasi Pembersihan Area Las',
        scenario: 'Leader meminta staf memeriksa area sekitar sebelum menyalakan mesin las.',
        dialogue: [
          { speaker: '班長', role: 'Leader', japanese: '周囲に燃えやすい物はありませんか。', kana: 'しゅういにもえやすいものはありませんか。', romaji: 'Shūi ni moeyasui mono wa arimasen ka.', indonesian: 'Apakah tidak ada benda mudah terbakar di sekitar sini?' },
          { speaker: '作業員', role: 'Pekerja', japanese: '確認しました。消火器も準備できています。', kana: 'かくにんしました。しょうかきもじゅんびできています。', romaji: 'Kakunin shimashita. Shōkaki mo junbi dekite imasu.', indonesian: 'Sudah dicek. Alat pemadam api juga sudah siap.' },
        ],
        takeaway: 'Cek benda mudah terbakar dan siapkan APAR sebelum mengelas.',
        question: {
          id: 'ship_q3',
          questionNumber: 1,
          questionText: 'Mengapa terak las (スラグ) harus dibersihkan sebelum pengecatan?',
          options: ['Agar kapal lebih berat', 'Agar cat menempel kuat dan tidak mudah mengelupas/berkarat', 'Untuk mengubah warna baja', 'Supaya cepat kering'],
          correctAnswerIndex: 1,
          explanation: 'Sisa terak menghalangi daya rekat cat anti-karat pada pelat baja.',
        },
        agency: 'MLIT',
      }),
      makeExamPrepChapter({
        id: 'ship_ch4',
        sectorId: 'shipbuilding',
        chapterNumber: 4,
        title: 'Evaluasi Keterampilan & Keselamatan Galangan',
        japaneseTitle: '造船技能評価と安全確認',
        explanation: 'Review menyeluruh tentang pelindung mata las (**遮光面**), ventilasi tangki tertutup, dan persiapan komponen blok kapal.',
        terms: [
          { japanese: '遮光面', kana: 'しゃこうめん', romaji: 'shakōmen', indonesian: 'Topeng pelindung cahaya las' },
          { japanese: '消火器', kana: 'しょうかき', romaji: 'shōkaki', indonesian: 'Alat pemadam api ringan (APAR)' },
        ],
        commonMistakes: ['Melihat busur las tanpa 遮光面 sehingga merusak kornea mata.'],
        question: {
          id: 'ship_q4',
          questionNumber: 1,
          questionText: 'Alat pelindung apa yang wajib dipakai untuk melindungi mata dan wajah dari sinar UV pengelasan?',
          options: ['遮光面 (Topeng las pelindung cahaya)', 'Kacamata baca biasa', 'Topi kain', 'Masker kertas'],
          correctAnswerIndex: 0,
          explanation: '遮光面 (shakōmen) menyaring sinar ultraviolet dan percikan api las.',
        },
        agency: 'MLIT',
      }),
    ],
    extraSimQuestions: [
      {
        id: 'ship_sim_2',
        questionNumber: 2,
        questionText: 'Tanda 「火気厳禁」 di ruang pengecatan kapal berarti apa?',
        options: ['Wajib menyalakan api', 'Dilarang keras membawa api atau pemicu percikan', 'Area merokok', 'Gudang air bersih'],
        correctAnswerIndex: 1,
        explanation: '火気厳禁 (kaki genkin) melarang segala sumber api karena uap cat mudah terbakar.',
      },
    ],
  },
  auto_maintenance: {
    extraChapters: [
      makeDialogueChapter({
        id: 'auto_ch3',
        sectorId: 'auto_maintenance',
        chapterNumber: 3,
        title: 'Komunikasi Bengkel & Serah Terima Pemeriksaan',
        japaneseTitle: '整備工場の指示確認と報告会話',
        explanation: 'Mekanik melaporkan ketebalan kampas rem (**ブレーキパッドの残量**) dan tekanan ban (**空気圧**) kepada kepala bengkel dengan jelas.',
        terms: [
          { japanese: '空気圧', kana: 'くうきあつ', romaji: 'kūkiatsu', indonesian: 'Tekanan angin ban' },
          { japanese: 'エンジンオイル', kana: 'えんじんおいる', romaji: 'enjin oiru', indonesian: 'Oli mesin' },
          { japanese: 'バッテリー', kana: 'ばってりー', romaji: 'batterī', indonesian: 'Aki / Baterai kendaraan' },
          { japanese: '交換', kana: 'こうかん', romaji: 'kōkan', indonesian: 'Penggantian komponen' },
        ],
        grammarPattern: {
          pattern: '〜が 減っています',
          meaning: 'Menyatakan komponen sudah aus atau berkurang',
          exampleJp: 'ブレーキパッドが かなり 減っています。',
          exampleId: 'Kampas remnya sudah cukup menipis.',
        },
        commonMistakes: ['Lupa melakukan double-check kekencangan baut roda setelah mengganti ban.'],
        dialogueTitle: 'Laporan Hasil Pengecekan Kampas Rem',
        scenario: 'Mekanik melaporkan kondisi rem kepada kepala mekanik.',
        dialogue: [
          { speaker: '整備士', role: 'Mekanik', japanese: 'フロントのブレーキパッドが2ミリまで減っています。', kana: 'ふろんとのぶれーきぱっどがにみりまでへっています。', romaji: 'Furonto no burēki paddo ga 2-miri made hette imasu.', indonesian: 'Kampas rem depan sudah menipis hingga 2 mm.' },
          { speaker: '工場長', role: 'Kepala Bengkel', japanese: 'お客様に連絡して交換の許可を取りましょう。', kana: 'おきゃくさまにれんらくしてこうかんのきょかをとりましょう。', romaji: 'Okyakusama ni renraku shite kōkan no kyoka o torimashō.', indonesian: 'Mari hubungi pelanggan untuk meminta persetujuan penggantian.' },
        ],
        takeaway: 'Laporkan ukuran aus komponen secara spesifik sebelum melakukan penggantian.',
        question: {
          id: 'auto_q3',
          questionNumber: 1,
          questionText: 'Apa arti 「空気圧 (くうきあつ)」 dalam pemeriksaan ban mobil?',
          options: ['Ketebalan alur ban', 'Tekanan angin ban', 'Warna velg', 'Berat kendaraan'],
          correctAnswerIndex: 1,
          explanation: '空気圧 (kūkiatsu) adalah tekanan udara di dalam ban.',
        },
        agency: 'JASPA / MLIT',
      }),
      makeExamPrepChapter({
        id: 'auto_ch4',
        sectorId: 'auto_maintenance',
        chapterNumber: 4,
        title: 'Evaluasi Keterampilan & Persiapan Ujian JASPA',
        japaneseTitle: '自動車整備評価試験対策',
        explanation: 'Ringkasan prosedur ganti oli, pengecekan cairan rem (**ブレーキフルード**), dan keselamatan kerja di bawah lift.',
        terms: [
          { japanese: 'ブレーキフルード', kana: 'ぶれーきふるーど', romaji: 'burēki furūdo', indonesian: 'Minyak rem' },
          { japanese: '排水・廃油', kana: 'はいすい・はいゆ', romaji: 'haisui / haiyu', indonesian: 'Limbah cair / oli bekas' },
        ],
        commonMistakes: ['Membuang oli bekas ke saluran air biasa (wajib ditampung di tangki limbah khusus).'],
        question: {
          id: 'auto_q4',
          questionNumber: 1,
          questionText: 'Bagaimana penanganan oli bekas (廃油) yang benar di bengkel Jepang?',
          options: ['Dibuang ke selokan', 'Ditampung di wadah/tangki limbah oli khusus untuk didaur ulang', 'Disiramkan ke lantai', 'Dicampur ke air radiator'],
          correctAnswerIndex: 1,
          explanation: 'Oli bekas adalah limbah berbahaya yang wajib ditampung khusus sesuai aturan lingkungan.',
        },
        agency: 'JASPA / MLIT',
      }),
    ],
    extraSimQuestions: [
      {
        id: 'auto_sim_2',
        questionNumber: 2,
        questionText: 'Apa tindakan wajib sebelum bekerja di bawah kendaraan yang diangkat dengan lift bengkel?',
        options: ['Memastikan pengunci pengaman (safety lock) lift terkunci penuh', 'Menyalakan klakson', 'Membuka semua pintu mobil', 'Melepas sepatu kerja'],
        correctAnswerIndex: 0,
        explanation: 'Safety lock mencegah lift turun mendadak saat mekanik berada di bawah kendaraan.',
      },
    ],
  },
  aviation: {
    extraChapters: [
      makeDialogueChapter({
        id: 'avia_ch3',
        sectorId: 'aviation',
        chapterNumber: 3,
        title: 'Komunikasi Tim Ramp & Penanganan Bagasi',
        japaneseTitle: 'ランプチーム連携と手荷物対応',
        explanation: 'Koordinasi cepat di apron memastikan bagasi prioritas dan kargo dimuat sesuai rencana muat (**ロードプラン**) sebelum jadwal keberangkatan.',
        terms: [
          { japanese: '定時出発', kana: 'ていじしゅっぱつ', romaji: 'teiji shuppatsu', indonesian: 'Keberangkatan tepat waktu (OTP)' },
          { japanese: '搭載', kana: 'とうさい', romaji: 'tōsai', indonesian: 'Pemuatan ke dalam pesawat' },
          { japanese: '壊れ物', kana: 'こわれもの', romaji: 'kowaremono', indonesian: 'Barang pecah belah / rapuh' },
          { japanese: '優先手荷物', kana: 'ゆうせんてにもつ', romaji: 'yūsen tenimotsu', indonesian: 'Bagasi prioritas' },
        ],
        grammarPattern: {
          pattern: '〜に 気をつけてください',
          meaning: 'Meminta kehati-hatian terhadap objek tertentu',
          exampleJp: '壊れ物の取り扱いに 気をつけてください。',
          exampleId: 'Harap berhati-hati dalam menangani barang pecah belah.',
        },
        commonMistakes: ['Melempar atau menumpuk barang bertanda Fragile (壊れ物) di bagian bawah container.'],
        dialogueTitle: 'Pemuatan Bagasi Prioritas di Belt Loader',
        scenario: 'Koordinator ramp memberi arahan pemuatan bagasi prioritas.',
        dialogue: [
          { speaker: '責任者', role: 'Supervisor', japanese: '優先タグの付いた荷物を手前に積んでください。', kana: 'ゆうせんたぐのついたにもつをてまえにつんでください。', romaji: 'Yūsen tagu no tsuita nimotsu o temae ni tsunde kudasai.', indonesian: 'Tolong muat bagasi bertag prioritas di bagian depan/mudah dijangkau.' },
          { speaker: 'スタッフ', role: 'Staf Ramp', japanese: '承知しました。壊れ物も別に分けます。', kana: 'しょうちしました。こわれものもべつにわけます。', romaji: 'Shōchi shimashita. Kowaremono mo betsu ni wakemasu.', indonesian: 'Siap, barang pecah belah juga akan kami pisahkan.' },
        ],
        takeaway: 'Tag prioritas dan barang rapuh selalu diperlakukan terpisah.',
        question: {
          id: 'avia_q3',
          questionNumber: 1,
          questionText: 'Apa arti label 「壊れ物 (こわれもの)」 pada bagasi atau kargo udara?',
          options: ['Barang berbahaya mudah meledak', 'Barang pecah belah / mudah rusak', 'Barang beku', 'Dokumen rahasia'],
          correctAnswerIndex: 1,
          explanation: '壊れ物 (kowaremono) menandakan isi bagasi mudah pecah sehingga harus ditangani hati-hati.',
        },
        agency: 'MLIT Aviation',
      }),
      makeExamPrepChapter({
        id: 'avia_ch4',
        sectorId: 'aviation',
        chapterNumber: 4,
        title: 'Evaluasi Standar Keselamatan Apron & OTP',
        japaneseTitle: 'エプロン安全評価と定時性',
        explanation: 'Review aturan batas kecepatan kendaraan GSE di apron, jarak aman baling-baling/intake mesin, dan pelaporan kerusakan bagasi.',
        terms: [
          { japanese: '制限速度', kana: 'せいげんそくど', romaji: 'seigen sokudo', indonesian: 'Batas kecepatan kendaraan apron' },
          { japanese: '誘導員', kana: 'ゆうどういん', romaji: 'yūdōin', indonesian: 'Petugas pemandu (Marshaller / Guide)' },
        ],
        commonMistakes: ['Memundurkan kendaraan GSE di dekat badan pesawat tanpa pemandu (誘導員).'],
        question: {
          id: 'avia_q4',
          questionNumber: 1,
          questionText: 'Apa syarat wajib saat memundurkan kendaraan/belt loader mendekati badan pesawat?',
          options: ['Melaju secepat mungkin', 'Wajib dipandu oleh petugas pemandu (誘導員) di posisi terlihat', 'Mematikan lampu kendaraan', 'Tidak perlu rem'],
          correctAnswerIndex: 1,
          explanation: 'Pemandu (誘導員) mencegah kendaraan menabrak badan pesawat.',
        },
        agency: 'MLIT Aviation',
      }),
    ],
    extraSimQuestions: [
      {
        id: 'avia_sim_2',
        questionNumber: 2,
        questionText: 'Apa arti 「定時出発 (ていじしゅっぱつ)」 dalam operasional bandara?',
        options: ['Pembatalan penerbangan', 'Keberangkatan pesawat tepat waktu', 'Pendaratan darurat', 'Penimbangan koper'],
        correctAnswerIndex: 1,
        explanation: '定時出発 berarti pesawat berangkat sesuai jadwal (On-Time Departure).',
      },
    ],
  },
  auto_transport: {
    extraChapters: [
      makeDialogueChapter({
        id: 'autotr_ch3',
        sectorId: 'auto_transport',
        chapterNumber: 3,
        title: 'Komunikasi Pelanggan & Laporan Pengiriman',
        japaneseTitle: '配送連絡とお客様対応会話',
        explanation: 'Pengemudi wajib menghubungi pengelola operasional jika terjadi kemacetan parah yang menunda waktu tiba (**到着遅延**), serta menyapa penerima paket dengan sopan.',
        terms: [
          { japanese: '到着遅延', kana: 'とうちゃくちえん', romaji: 'tōchaku chien', indonesian: 'Keterlambatan waktu tiba' },
          { japanese: '受領印', kana: 'じゅりょういん', romaji: 'juryōin', indonesian: 'Cap / tanda terima barang' },
          { japanese: '渋滞', kana: 'じゅうたい', romaji: 'jūtai', indonesian: 'Kemacetan lalu lintas' },
          { japanese: '駐車ブレーキ', kana: 'ちゅうしゃぶれーき', romaji: 'chūsha burēki', indonesian: 'Rem parkir / rem tangan' },
        ],
        grammarPattern: {
          pattern: '〜恐れがあります',
          meaning: 'Ada kemungkinan/risiko terjadi sesuatu',
          exampleJp: '渋滞のため、15分ほど 遅れる恐れがあります。',
          exampleId: 'Karena macet, ada kemungkinan terlambat sekitar 15 menit.',
        },
        commonMistakes: ['Lupa menarik rem parkir dan memasang ganjal roda saat berhenti di jalan miring.'],
        dialogueTitle: 'Melaporkan Kemacetan ke Kantor Operasional',
        scenario: 'Pengemudi melaporkan potensi keterlambatan akibat kemacetan di jalan tol.',
        dialogue: [
          { speaker: '運転手', role: 'Pengemudi', japanese: '事故渋滞で到着が20分ほど遅れそうです。', kana: 'じこじゅうたいでとうちゃくが20ぷんほどおくれそうです。', romaji: 'Jiko jūtai de tōchaku ga 20-pun hodo okuresō desu.', indonesian: 'Karena macet kecelakaan, kedatangan sepertinya terlambat sekitar 20 menit.' },
          { speaker: '運行管理者', role: 'Dispatcher', japanese: '連絡ありがとう。納品先に伝えておきます。安全運転でお願いします。', kana: 'れんらくありがとう。のうひんさきにつたえておきます。あんぜんうんてんでおねがいします。', romaji: 'Renraku arigatō. Nōhinsaki ni tsutaete okimasu. Anzen unten de onegaishimasu.', indonesian: 'Terima kasih laporannya. Akan saya kabari pihak penerima. Tetap berkendara dengan aman.' },
        ],
        takeaway: 'Laporkan keterlambatan lebih awal sambil tetap mengutamakan keselamatan.',
        question: {
          id: 'autotr_q3',
          questionNumber: 1,
          questionText: 'Apa yang harus dilakukan pengemudi saat memarkir truk di jalan menurun untuk bongkar muat?',
          options: ['Membiarkan mesin menyala tanpa rem', 'Menarik rem parkir penuh dan memasang ganjal roda (輪止め)', 'Membuka pintu belakang sambil jalan', 'Mematikan lampu hazard'],
          correctAnswerIndex: 1,
          explanation: 'Rem parkir dan ganjal roda mencegah kendaraan menggelinding saat ditinggal.',
        },
        agency: 'MLIT',
      }),
      makeExamPrepChapter({
        id: 'autotr_ch4',
        sectorId: 'auto_transport',
        chapterNumber: 4,
        title: 'Evaluasi Aturan Mengemudi & Istirahat Wajib',
        japaneseTitle: '運行ルールと休憩基準',
        explanation: 'Mengenal pentingnya waktu istirahat berkala dan larangan keras mengemudi saat mengantuk (**居眠り運転防止**).',
        terms: [
          { japanese: '居眠り運転', kana: 'いねむりうんてん', romaji: 'inemuri unten', indonesian: 'Mengemudi sambil mengantuk' },
          { japanese: '車間距離', kana: 'しゃかんきょり', romaji: 'shakan kyori', indonesian: 'Jarak aman antarkendaraan' },
        ],
        commonMistakes: ['Memaksakan mengemudi saat kelelahan berat.'],
        question: {
          id: 'autotr_q4',
          questionNumber: 1,
          questionText: 'Apa arti 「車間距離 (しゃかんきょり)」 yang harus selalu dijaga pengemudi?',
          options: ['Jarak antara dua kota', 'Jarak aman dengan kendaraan di depan', 'Lebar tempat parkir', 'Tinggi muatan'],
          correctAnswerIndex: 1,
          explanation: '車間距離 adalah jarak aman antara kendaraan kita dengan kendaraan di depan untuk pengereman mendadak.',
        },
        agency: 'MLIT',
      }),
    ],
    extraSimQuestions: [
      {
        id: 'autotr_sim_2',
        questionNumber: 2,
        questionText: 'Jika muncul rasa kantuk saat mengemudi truk, apa tindakan yang paling tepat?',
        options: ['Menambah kecepatan agar cepat sampai', 'Menepi di tempat istirahat (SA/PA) yang aman untuk beristirahat', 'Mematikan AC', 'Melihat ponsel'],
        correctAnswerIndex: 1,
        explanation: 'Segera berhenti di Service Area / Parking Area yang aman untuk beristirahat.',
      },
    ],
  },
  railway: {
    extraChapters: [
      makeDialogueChapter({
        id: 'rail_ch3',
        sectorId: 'railway',
        chapterNumber: 3,
        title: 'Komunikasi Stasiun & Bantuan Penumpang',
        japaneseTitle: '駅業務と旅客案内の会話',
        explanation: 'Staf stasiun menggunakan bahasa hormat (**敬語 / Keigo**) saat memandu penumpang atau membantu pengguna kursi roda naik ke gerbong (**車いす介助**).',
        terms: [
          { japanese: '乗り換え', kana: 'のりかえ', romaji: 'norikae', indonesian: 'Transit / Pindah jalur kereta' },
          { japanese: '終電', kana: 'しゅうでん', romaji: 'shūden', indonesian: 'Kereta terakhir' },
          { japanese: '車いす', kana: 'くるまいす', romaji: 'kurumaisu', indonesian: 'Kursi roda' },
          { japanese: '改札口', kana: 'かいさつぐち', romaji: 'kaisatsuguchi', indonesian: 'Pintu gerbang tiket (Ticket gate)' },
        ],
        grammarPattern: {
          pattern: 'こちらへ どうぞ',
          meaning: 'Ungkapan sopan mengarahkan penumpang',
          exampleJp: '乗り換えは こちらの 階段を ご利用ください。',
          exampleId: 'Untuk transit, silakan gunakan tangga sebelah sini.',
        },
        commonMistakes: ['Memberikan informasi jalur kereta tanpa memverifikasi jadwal terbaru.'],
        dialogueTitle: 'Membantu Penumpang Transit di Stasiun',
        scenario: 'Penumpang bertanya arah pindah jalur kereta.',
        dialogue: [
          { speaker: '乗客', role: 'Penumpang', japanese: 'すみません、新宿行きのホームはどこですか。', kana: 'すみません、しんじゅくゆきのほーむはどこですか。', romaji: 'Sumimasen, Shinjuku-yuki no hōmu wa doko desu ka.', indonesian: 'Permisi, di mana peron kereta tujuan Shinjuku?' },
          { speaker: '駅員', role: 'Petugas Stasiun', japanese: '2番線です。あちらの階段をお上がりください。', kana: 'にばんせんです。あちらのかいだんをおあがりください。', romaji: 'Niban-sen desu. Achira no kaidan o oagari kudasai.', indonesian: 'Di jalur nomor 2. Silakan naik tangga di sebelah sana.' },
        ],
        takeaway: 'Sebutkan nomor peron dan arah secara ringkas dan sopan.',
        question: {
          id: 'rail_q3',
          questionNumber: 1,
          questionText: 'Apa arti 「改札口 (かいさつぐち)」 di stasiun kereta Jepang?',
          options: ['Ruang masinis', 'Pintu gerbang tiket masuk/keluar', 'Loket bagasi', 'Toilet stasiun'],
          correctAnswerIndex: 1,
          explanation: '改札口 (kaisatsuguchi) adalah gerbang tap kartu IC / tiket masuk stasiun.',
        },
        agency: 'MLIT',
      }),
      makeExamPrepChapter({
        id: 'rail_ch4',
        sectorId: 'railway',
        chapterNumber: 4,
        title: 'Evaluasi Keamanan Jalur & Perawatan Sarana',
        japaneseTitle: '鉄道保線と安全評価',
        explanation: 'Review pemeriksaan baut rel, isolasi listrik, dan penguncian alat agar tidak tertinggal di jalur kereta (**忘れ物・置忘れ防止**).',
        terms: [
          { japanese: '工具確認', kana: 'こうぐかくにん', romaji: 'kōgu kakunin', indonesian: 'Pengecekan kelengkapan alat setelah kerja' },
          { japanese: '保線', kana: 'ほせん', romaji: 'hosen', indonesian: 'Perawatan jalur rel kereta' },
        ],
        commonMistakes: ['Meninggalkan peralatan kerja di sekitar rel setelah perawatan selesai.'],
        question: {
          id: 'rail_q4',
          questionNumber: 1,
          questionText: 'Mengapa jumlah perkakas (工具) harus dihitung sebelum dan sesudah perawatan rel?',
          options: ['Untuk dijual kembali', 'Memastikan tidak ada alat yang tertinggal di rel dan membahayakan kereta', 'Agar tas terlihat rapi', 'Untuk menghemat waktu'],
          correctAnswerIndex: 1,
          explanation: 'Alat yang tertinggal di rel dapat menyebabkan kereta anjlok atau korsleting.',
        },
        agency: 'MLIT',
      }),
    ],
    extraSimQuestions: [
      {
        id: 'rail_sim_2',
        questionNumber: 2,
        questionText: 'Apa arti 「乗り換え (のりかえ)」 saat memandu penumpang di stasiun?',
        options: ['Membeli makanan', 'Pindah jalur / transit ke kereta lain', 'Keluar stasiun', 'Menunggu taksi'],
        correctAnswerIndex: 1,
        explanation: '乗り換え berarti transit atau berpindah jalur kereta.',
      },
    ],
  },
  logistics_warehousing: {
    extraChapters: [
      makeDialogueChapter({
        id: 'log_ch3',
        sectorId: 'logistics_warehousing',
        chapterNumber: 3,
        title: 'Komunikasi Picking, Selisih Stok & Packing',
        japaneseTitle: 'ピッキングと在庫報告の会話',
        explanation: 'Jika jumlah fisik di rak tidak cocok dengan data di **ハンディターミナル (Handheld Scanner)**, pekerja segera melaporkan selisih stok (**在庫差異**).',
        terms: [
          { japanese: 'ハンディターミナル', kana: 'はんでぃたーみなる', romaji: 'handi tāminaru', indonesian: 'Scanner barcode genggam' },
          { japanese: '棚卸し', kana: 'たなおろし', romaji: 'tanaoroshi', indonesian: 'Stock opname / hitung stok fisik' },
          { japanese: '破損', kana: 'はそん', romaji: 'hason', indonesian: 'Kerusakan kemasan/barang' },
          { japanese: '伝票', kana: 'でんぴょう', romaji: 'denpyō', indonesian: 'Slip / dokumen pesanan' },
        ],
        grammarPattern: {
          pattern: '〜が 足りません',
          meaning: 'Menyatakan jumlah stok kurang',
          exampleJp: 'A棚の 商品が 2つ 足りません。',
          exampleId: 'Barang di rak A kurang 2 buah.',
        },
        commonMistakes: ['Mengambil barang dari rak lain tanpa scan ulang lokasi pada scanner.'],
        dialogueTitle: 'Melaporkan Kemasan Rusak Saat Picking',
        scenario: 'Staf menemukan satu dus penyok/rusak saat mengambil pesanan.',
        dialogue: [
          { speaker: '作業員', role: 'Staf Gudang', japanese: 'すみません、この商品の箱が破損しています。', kana: 'すみません、このしょうひんのはこがはそんしています。', romaji: 'Sumimasen, kono shōhin no hako ga hason shite imasu.', indonesian: 'Permisi, kotak barang ini mengalami kerusakan.' },
          { speaker: 'リーダー', role: 'Leader', japanese: '別の良品と交換して、破損品は確認棚へ置いてください。', kana: 'べつのりょうひんとこうかんして、はそんひんはかくにんだなへおいてください。', romaji: 'Betsu no ryōhin to kōkan shite, hasonhin wa kakunin-dana e oite kudasai.', indonesian: 'Ganti dengan barang baik lainnya, dan taruh yang rusak di rak pengecekan.' },
        ],
        takeaway: 'Barang kemasan rusak tidak boleh langsung dikirim tanpa inspeksi.',
        question: {
          id: 'log_q3',
          questionNumber: 1,
          questionText: 'Apa arti kegiatan 「棚卸し (たなおろし)」 di gudang logistik?',
          options: ['Membersihkan atap gudang', 'Stock opname / menghitung stok fisik vs sistem', 'Mengecat forklift', 'Mengantar paket ke rumah'],
          correctAnswerIndex: 1,
          explanation: '棚卸し (tanaoroshi) adalah penghitungan fisik stok barang secara berkala.',
        },
        agency: 'MLIT',
      }),
      makeExamPrepChapter({
        id: 'log_ch4',
        sectorId: 'logistics_warehousing',
        chapterNumber: 4,
        title: 'Evaluasi Akurasi Pengiriman & Keselamatan Gudang',
        japaneseTitle: '誤出荷防止と倉庫安全評価',
        explanation: 'Fokus pencegahan salah kirim (**誤出荷防止**) melalui pencocokan barcode label, serta aturan tumpukan palet aman.',
        terms: [
          { japanese: '誤出荷', kana: 'ごしゅっか', romaji: 'goshukka', indonesian: 'Kesalahan pengiriman barang' },
          { japanese: 'パレット', kana: 'ぱれっと', romaji: 'paretto', indonesian: 'Palet alas muatan barang' },
        ],
        commonMistakes: ['Menumpuk barang berat di atas kardus berlabel 取扱注意 (hati-hati rapuh).'],
        question: {
          id: 'log_q4',
          questionNumber: 1,
          questionText: 'Bagaimana cara paling efektif mencegah 「誤出荷 (Salah kirim barang)」 di gudang?',
          options: ['Menebak alamat tujuan', 'Memindai barcode barang dan label pengiriman menggunakan scanner (照合)', 'Mempercepat penumpukan tanpa cek', 'Mengirim tanpa slip'],
          correctAnswerIndex: 1,
          explanation: 'Verifikasi barcode (照合) memastikan barang yang dikemas sesuai 100% dengan slip pesanan.',
        },
        agency: 'MLIT',
      }),
    ],
    extraSimQuestions: [
      {
        id: 'log_sim_2',
        questionNumber: 2,
        questionText: 'Apa arti 「破損 (はそん)」 pada pemeriksaan barang masuk?',
        options: ['Barang terjual habis', 'Kerusakan pada barang atau kemasan', 'Diskon harga', 'Barang baru'],
        correctAnswerIndex: 1,
        explanation: '破損 (hason) berarti barang atau kemasannya rusak/cacat.',
      },
    ],
  },
  fishery: {
    extraChapters: [
      makeDialogueChapter({
        id: 'fish_ch3',
        sectorId: 'fishery',
        chapterNumber: 3,
        title: 'Komunikasi Kerja Kapal & Penanganan Hasil Tangkapan',
        japaneseTitle: '船上連携と水揚げ作業の会話',
        explanation: 'Instruksi di atas kapal atau tambak budidaya harus direspons cepat dengan pengulangan konfirmasi (**復唱 / Fukushō**) agar tidak salah dengar di tengah suara mesin atau angin.',
        terms: [
          { japanese: '選別', kana: 'せんべつ', romaji: 'senbetsu', indonesian: 'Penyortiran ukuran/jenis ikan' },
          { japanese: '氷水', kana: 'こおりみず', romaji: 'kōrimizu', indonesian: 'Air es pendingin ikan' },
          { japanese: '船倉', kana: 'せんそう', romaji: 'sensō', indonesian: 'Palka penyimpanan ikan di kapal' },
          { japanese: '綱', kana: 'つな', romaji: 'tsuna', indonesian: 'Tali tambang kapal' },
        ],
        grammarPattern: {
          pattern: '〜ごとに 分けてください',
          meaning: 'Memisahkan berdasarkan kategori tertentu',
          exampleJp: '魚の大きさごとに 箱に 分けてください。',
          exampleId: 'Tolong pisahkan ke dalam kotak berdasarkan ukuran ikan.',
        },
        commonMistakes: ['Mengangkat keranjang ikan basah dengan punggung membungkuk di dek licin.'],
        dialogueTitle: 'Menyortir Ikan Hasil Tangkapan',
        scenario: 'Kepala dek meminta kru menyortir ikan dan segera mendinginkannya.',
        dialogue: [
          { speaker: '甲板長', role: 'Bosun / Kepala Dek', japanese: '大きい魚と小さい魚を分けて、すぐ氷水に入れてください。', kana: 'おおきいさかなとちいさいさかなをわけて、すぐこおりみずにいれてください。', romaji: 'Ōkii sakana to chiisai sakana o wakete, sugu kōrimizu ni irete kudasai.', indonesian: 'Pisahkan ikan besar dan kecil, lalu segera masukkan ke air es.' },
          { speaker: '乗組員', role: 'Kru Kapal', japanese: 'はい、サイズごとに分けて冷やします！', kana: 'はい、さいずごとにわけてひやします！', romaji: 'Hai, saizu-goto ni wakete hiyashimasu!', indonesian: 'Baik, akan saya pisahkan per ukuran dan dinginkan!' },
        ],
        takeaway: 'Ulangi instruksi singkat dengan suara jelas dan jaga rantai dingin.',
        question: {
          id: 'fish_q3',
          questionNumber: 1,
          questionText: 'Mengapa instruksi lisan di atas kapal perlu diulang (復唱)?',
          options: ['Untuk membuang waktu', 'Menghindari salah dengar akibat suara mesin kapal dan angin laut', 'Agar ikan tidak berenang', 'Untuk latihan bernyanyi'],
          correctAnswerIndex: 1,
          explanation: 'Suara ombak dan mesin kapal cukup bising sehingga konfirmasi lisan mencegah kesalahan tindakan.',
        },
        agency: 'Fisheries Agency / MAFF',
      }),
      makeExamPrepChapter({
        id: 'fish_ch4',
        sectorId: 'fishery',
        chapterNumber: 4,
        title: 'Evaluasi Kualitas Ikan & Persiapan Ujian Perikanan',
        japaneseTitle: '水産品質管理と試験対策',
        explanation: 'Mengenal tanda kesegaran ikan (mata jernih, insang merah cerah) dan perawatan jaring setelah melaut.',
        terms: [
          { japanese: 'エラ', kana: 'えら', romaji: 'era', indonesian: 'Insang ikan' },
          { japanese: '漁港', kana: 'ぎょこう', romaji: 'gyokō', indonesian: 'Pelabuhan perikanan' },
        ],
        commonMistakes: ['Menumpuk es terlalu sedikit atau mencampur ikan rusak dengan ikan segar.'],
        question: {
          id: 'fish_q4',
          questionNumber: 1,
          questionText: 'Bagaimana ciri fisik ikan yang masih sangat segar?',
          options: ['Mata keruh dan daging lembek', 'Mata jernih, insang merah cerah, dan daging kenyal', 'Bau asam menyengat', 'Sisik rontok seluruhnya'],
          correctAnswerIndex: 1,
          explanation: 'Ikan segar memiliki mata jernih cembung, insang merah segar, dan tekstur daging elastis.',
        },
        agency: 'Fisheries Agency / MAFF',
      }),
    ],
    extraSimQuestions: [
      {
        id: 'fish_sim_2',
        questionNumber: 2,
        questionText: 'Apa arti 「水揚げ (みずあげ)」 di pelabuhan perikanan?',
        options: ['Membuang air laut', 'Pembongkaran hasil tangkapan ikan dari kapal ke darat', 'Mengisi bahan bakar', 'Memperbaiki jaring'],
        correctAnswerIndex: 1,
        explanation: '水揚げ (mizuage) adalah proses membongkar hasil tangkapan ke pelabuhan/tempat lelang.',
      },
    ],
  },
  forestry: {
    extraChapters: [
      makeDialogueChapter({
        id: 'for_ch3',
        sectorId: 'forestry',
        chapterNumber: 3,
        title: 'Komunikasi Tim Hutan & Aba-aba Penebangan',
        japaneseTitle: '林業現場の合図と連絡会話',
        explanation: 'Sebelum menebang pohon, operator wajib memastikan tidak ada pekerja di zona bahaya dan meneriakkan aba-aba arah jatuh pohon.',
        terms: [
          { japanese: '伐倒方向', kana: 'ばっとうほうこう', romaji: 'battō hōkō', indonesian: 'Arah robohnya pohon' },
          { japanese: '退避', kana: 'たいひ', romaji: 'taihi', indonesian: 'Menjauh / evakuasi ke zona aman' },
          { japanese: '下刈り', kana: 'したがり', romaji: 'shitagari', indonesian: 'Pembersihan semak/gulma sekitar bibit' },
          { japanese: '傾斜地', kana: 'けいしゃち', romaji: 'keishachi', indonesian: 'Lahan miring / lereng gunung' },
        ],
        grammarPattern: {
          pattern: '〜を確認してから',
          meaning: 'Setelah memastikan suatu kondisi, baru bertindak',
          exampleJp: '退避を確認してから 伐倒します。',
          exampleId: 'Setelah memastikan semua menyingkir ke area aman, baru menebang.',
        },
        commonMistakes: ['Bekerja di lereng tepat di bawah rekan lain (risiko tertimpa batu/kayu menggelinding).'],
        dialogueTitle: 'Konfirmasi Zona Aman Sebelum Penebangan',
        scenario: 'Operator chainsaw memeriksa apakah anggota tim sudah berada di tempat aman.',
        dialogue: [
          { speaker: '作業員A', role: 'Operator', japanese: 'これから伐倒します。全員退避しましたか。', kana: 'これからばっとうします。ぜんいんたいひしましたか。', romaji: 'Kore kara battō shimasu. Zen’in taihi shimashita ka.', indonesian: 'Sebentar lagi pohon ditebang. Apakah semua sudah menjauh?' },
          { speaker: '作業員B', role: 'Pengawas', japanese: '安全確認よし！始めてください。', kana: 'あんぜんかくにんよし！はじめてください。', romaji: 'Anzen kakunin yoshi! Hajimete kudasai.', indonesian: 'Konfirmasi aman oke! Silakan mulai.' },
        ],
        takeaway: 'Jangan mulai memotong sebelum mendapat konfirmasi zona aman.',
        question: {
          id: 'for_q3',
          questionNumber: 1,
          questionText: 'Apa arti 「退避 (たいひ)」 dalam prosedur penebangan hutan?',
          options: ['Menanam pohon baru', 'Menjauh/evakuasi ke tempat aman sebelum pohon roboh', 'Mengasah gergaji', 'Mengukur tinggi pohon'],
          correctAnswerIndex: 1,
          explanation: '退避 (taihi) berarti menyingkir ke posisi aman yang telah ditentukan.',
        },
        agency: 'Forestry Agency / MAFF',
      }),
      makeExamPrepChapter({
        id: 'for_ch4',
        sectorId: 'forestry',
        chapterNumber: 4,
        title: 'Evaluasi Pemeliharaan Hutan & Pencegahan Sengatan Lebah',
        japaneseTitle: '森林作業と危険生物対策',
        explanation: 'Di hutan Jepang terdapat risiko tawon raksasa (**スズメバチ**) dan kutu (**マダニ**). Pekerja memakai pakaian tertutup dan tidak memakai parfum menyengat.',
        terms: [
          { japanese: 'スズメバチ', kana: 'すずめばち', romaji: 'suzumebachi', indonesian: 'Tawon/lebah hutan besar' },
          { japanese: '防振手袋', kana: 'ぼうしんてぶくろ', romaji: 'bōshin tebukuro', indonesian: 'Sarung tangan peredam getaran mesin' },
        ],
        commonMistakes: ['Mengibaskan tangan atau berlari panik saat melihat スズメバチ mendekat.'],
        question: {
          id: 'for_q4',
          questionNumber: 1,
          questionText: 'Sarung tangan apa yang dipakai saat mengoperasikan chainsaw untuk mengurangi gangguan getaran pada saraf tangan?',
          options: ['防振手袋 (Sarung tangan anti-getar)', 'Sarung tangan plastik', 'Kain tipis', 'Tanpa sarung tangan'],
          correctAnswerIndex: 0,
          explanation: '防振手袋 (bōshin tebukuro) meredam getaran frekuensi tinggi mesin.',
        },
        agency: 'Forestry Agency / MAFF',
      }),
    ],
    extraSimQuestions: [
      {
        id: 'for_sim_2',
        questionNumber: 2,
        questionText: 'Apa arti 「下刈り (したがり)」 dalam tahap awal pemeliharaan hutan?',
        options: ['Menebang pohon besar', 'Memotong semak/rumput liar agar bibit pohon mendapat cahaya', 'Membakar ranting', 'Mengangkut balok kayu'],
        correctAnswerIndex: 1,
        explanation: '下刈り adalah pembersihan gulma di sekitar bibit pohon muda.',
      },
    ],
  },
  timber_industry: {
    extraChapters: [
      makeDialogueChapter({
        id: 'timb_ch3',
        sectorId: 'timber_industry',
        chapterNumber: 3,
        title: 'Komunikasi Pemilahan Kayu & Laporan Cacat',
        japaneseTitle: '木材選別と品質報告の会話',
        explanation: 'Operator pabrik kayu memeriksa retakan ujung (**木口割れ**) dan kadar air sebelum mengelompokkan papan berdasarkan kelas mutu.',
        terms: [
          { japanese: '木口割れ', kana: 'こぐちわれ', romaji: 'koguchi ware', indonesian: 'Retak pada ujung penampang kayu' },
          { japanese: '寸法', kana: 'すんぽう', romaji: 'sunpō', indonesian: 'Ukuran / dimensi potongan kayu' },
          { japanese: '合板', kana: 'ごうはん', romaji: 'gōhan', indonesian: 'Kayu lapis (Plywood)' },
          { japanese: '集じん機', kana: 'しゅうじんき', romaji: 'shūjinki', indonesian: 'Mesin penyedot debu/serbuk kayu' },
        ],
        grammarPattern: {
          pattern: '〜によって 分類します',
          meaning: 'Mengklasifikasikan berdasarkan kriteria tertentu',
          exampleJp: '品質によって 製品の等級を 分類します。',
          exampleId: 'Mengklasifikasikan kelas mutu produk berdasarkan kualitasnya.',
        },
        commonMistakes: ['Memasukkan kayu dengan kadar air di atas standar ke ruang pengepakan akhir.'],
        dialogueTitle: 'Pengecekan Dimensi & Retakan Kayu',
        scenario: 'Staf memeriksa dimensi balok hasil pemotongan bersama leader.',
        dialogue: [
          { speaker: '作業員', role: 'Staf', japanese: 'この角材の寸法と含水率を確認しました。', kana: 'このかくざいのすんぽうとがんすいりつをかくにんしました。', romaji: 'Kono kakuzai no sunpō to gansuiritsu o kakunin shimashita.', indonesian: 'Saya sudah mengecek ukuran dan kadar air balok kayu ini.' },
          { speaker: '班長', role: 'Leader', japanese: '節や割れがないか、もう一度よく見てください。', kana: 'ふしやわれがないか、もういちどよくみてください。', romaji: 'Fushi ya ware ga nai ka, mō ichido yoku mite kudasai.', indonesian: 'Tolong periksa sekali lagi apakah ada mata kayu atau retakan.' },
        ],
        takeaway: 'Periksa dimensi, kadar air, mata kayu, dan retakan secara berurutan.',
        question: {
          id: 'timb_q3',
          questionNumber: 1,
          questionText: 'Apa fungsi 「集じん機 (しゅうじんき)」 di pabrik pengolahan kayu?',
          options: ['Menghisap debu dan serbuk gergaji agar udara bersih dan mencegah kebakaran debu', 'Menyiram kayu dengan air', 'Mengecat papan', 'Mengukur berat kayu'],
          correctAnswerIndex: 0,
          explanation: '集じん機 menyedot serbuk kayu halus yang berbahaya bagi pernapasan dan mudah terbakar.',
        },
        agency: 'Forestry Agency / MAFF',
      }),
      makeExamPrepChapter({
        id: 'timb_ch4',
        sectorId: 'timber_industry',
        chapterNumber: 4,
        title: 'Evaluasi Pengolahan Kayu & Pencegahan Kebakaran Debu',
        japaneseTitle: '木材加工評価と粉じん火災予防',
        explanation: 'Serbuk kayu kering yang menumpuk di sekitar motor listrik berpotensi memicu kebakaran. Pembersihan rutin (清掃) wajib dilakukan.',
        terms: [
          { japanese: '粉じん爆発', kana: 'ふんじんばくはつ', romaji: 'funjin bakuhatsu', indonesian: 'Ledakan/kebakaran akibat debu halus' },
          { japanese: '耳栓', kana: 'みみせん', romaji: 'mimisen', indonesian: 'Penyumbat telinga anti-bising' },
        ],
        commonMistakes: ['Membiarkan serbuk kayu menumpuk di atas panel listrik mesin gergaji.'],
        question: {
          id: 'timb_q4',
          questionNumber: 1,
          questionText: 'APD apa yang digunakan untuk melindungi pendengaran dari suara mesin gergaji pabrik kayu?',
          options: ['耳栓 / イヤーマフ (Penyumbat/penutup telinga)', 'Sepatu bot', 'Kacamata hitam', 'Celemek kain'],
          correctAnswerIndex: 0,
          explanation: '耳栓 (earplug) atau earmuff melindungi telinga dari kebisingan tinggi mesin pemotong.',
        },
        agency: 'Forestry Agency / MAFF',
      }),
    ],
    extraSimQuestions: [
      {
        id: 'timb_sim_2',
        questionNumber: 2,
        questionText: 'Apa arti 「合板 (ごうはん)」 dalam produk industri perkayuan?',
        options: ['Kayu bakar', 'Kayu lapis (Plywood)', 'Serbuk gergaji', 'Kulit pohon'],
        correctAnswerIndex: 1,
        explanation: '合板 (gōhan) adalah kayu lapis yang tersusun dari lembaran veneer kayu.',
      },
    ],
  },
  resource_circulation: {
    extraChapters: [
      makeDialogueChapter({
        id: 'res_ch3',
        sectorId: 'resource_circulation',
        chapterNumber: 3,
        title: 'Komunikasi Pemilahan & Penanganan Benda Berbahaya',
        japaneseTitle: '選別作業と危険物発見時の報告',
        explanation: 'Jika pekerja menemukan tabung bertekanan atau baterai di ban berjalan, segera beri sinyal berhenti dan amankan ke wadah tahan api.',
        terms: [
          { japanese: '可燃物', kana: 'かねんぶつ', romaji: 'kanenbutsu', indonesian: 'Material mudah terbakar' },
          { japanese: '不燃物', kana: 'ふねんぶつ', romaji: 'funenbutsu', indonesian: 'Material tidak mudah terbakar' },
          { japanese: '資源ごみ', kana: 'しげんごみ', romaji: 'shigen gomi', indonesian: 'Sampah bernilai daur ulang' },
          { japanese: '圧縮', kana: 'あっしゅく', romaji: 'asshuku', indonesian: 'Pemadatan / pengepresan material' },
        ],
        grammarPattern: {
          pattern: '〜を 見つけたら',
          meaning: 'Jika menemukan objek tertentu, segera lakukan tindakan',
          exampleJp: '電池を見つけたら、すぐコンベアを止めてください。',
          exampleId: 'Jika menemukan baterai, segera hentikan konveyor.',
        },
        commonMistakes: ['Membiarkan kaleng gas atau baterai melewati konveyor ke mesin pres/cacah.'],
        dialogueTitle: 'Menemukan Baterai di Jalur Sortir',
        scenario: 'Pekerja melihat baterai lithium tercampur dalam tumpukan plastik.',
        dialogue: [
          { speaker: '作業員', role: 'Staf Sortir', japanese: 'すみません、ラインにリチウム電池が混ざっています！', kana: 'すみません、らいんにりちうむでんちがまざっています！', romaji: 'Sumimasen, rain ni richiumu denchi ga mazatte imasu!', indonesian: 'Permisi, ada baterai lithium tercampur di jalur sortir!' },
          { speaker: '班長', role: 'Leader', japanese: 'よく気づいたね。すぐ取り出して専用ケースに入れてください。', kana: 'よくきづいたね。すぐとりだしてせんようけーすにいれてください。', romaji: 'Yoku kidzuita ne. Sugu toridashite sen’yō kēsu ni irete kudasai.', indonesian: 'Bagus cepat menyadari. Segera ambil dan masukkan ke kotak khusus.' },
        ],
        takeaway: 'Kepekaan melihat benda tercampur mencegah kebakaran fasilitas daur ulang.',
        question: {
          id: 'res_q3',
          questionNumber: 1,
          questionText: 'Apa arti 「圧縮 (あっしゅく)」 pada proses daur ulang botol PET atau kardus?',
          options: ['Membakar material', 'Mengepres/memadatkan material menjadi bal agar hemat ruang angkut', 'Mencampur dengan air', 'Menghancurkan kaca'],
          correctAnswerIndex: 1,
          explanation: '圧縮 (asshuku) memadatkan volume plastik/kardus menjadi bal yang rapi.',
        },
        agency: 'Ministry of the Environment',
      }),
      makeExamPrepChapter({
        id: 'res_ch4',
        sectorId: 'resource_circulation',
        chapterNumber: 4,
        title: 'Evaluasi Klasifikasi 3R & Keselamatan Fasilitas',
        japaneseTitle: '3R原則と施設安全評価',
        explanation: 'Mengulas prinsip **3R (Reduce, Reuse, Recycle)** serta pentingnya pemilahan logam besi (**鉄**) dan non-besi (**非鉄金属**).',
        terms: [
          { japanese: '非鉄金属', kana: 'ひてつきんぞく', romaji: 'hitetsu kinzoku', indonesian: 'Logam non-besi (aluminium, tembaga)' },
          { japanese: '再生資源', kana: 'さいせいしげん', romaji: 'saisei shigen', indonesian: 'Sumber daya hasil daur ulang' },
        ],
        commonMistakes: ['Mencampur limbah B3/berbahaya ke dalam wadah plastik biasa.'],
        question: {
          id: 'res_q4',
          questionNumber: 1,
          questionText: 'Aluminium dan tembaga dalam pemilahan material daur ulang termasuk kategori apa?',
          options: ['非鉄金属 (Logam non-besi)', 'Limbah kertas', 'Kaca bening', 'Sampah organik'],
          correctAnswerIndex: 0,
          explanation: 'Aluminium dan tembaga adalah 非鉄金属 (non-ferrous metals) yang bernilai daur ulang tinggi.',
        },
        agency: 'Ministry of the Environment',
      }),
    ],
    extraSimQuestions: [
      {
        id: 'res_sim_2',
        questionNumber: 2,
        questionText: 'Apa tujuan utama pemilahan antara 「可燃物」 dan 「不燃物」?',
        options: ['Membedakan material mudah terbakar dan tidak mudah terbakar demi keamanan proses', 'Mengubah warna limbah', 'Menambah berat kontainer', 'Mempercepat pembusukan'],
        correctAnswerIndex: 0,
        explanation: 'Pemilahan mencegah bahaya kebakaran dan memastikan jalur pengolahan sesuai sifat material.',
      },
    ],
  },
};

export function applySswCurriculumEnrichment(sector: SswSectorData): SswSectorData {
  const pack = ENRICHMENT_BY_SECTOR[sector.id];
  if (!pack) return sector;
  return {
    ...sector,
    chapters: [...sector.chapters, ...pack.extraChapters],
    examSimulation: {
      ...sector.examSimulation,
      questions: [...sector.examSimulation.questions, ...pack.extraSimQuestions],
    },
  };
}
