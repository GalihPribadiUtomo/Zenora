import type {
  SswSectorId,
  SswSourceReferenceMeta,
  SswVideoResource,
} from '../../types/ssw';

/**
 * Audit Inventaris Sumber Pembelajaran SSW ZENORA
 * Memisahkan secara tegas:
 * 1. Informasi resmi pemerintah Jepang (official_government)
 * 2. Referensi eksternal SSW Mandiri (ssw_mandiri_reference)
 * 3. Materi pendamping orisinal ZENORA (zenora_original)
 * 4. Latihan evaluasi orisinal ZENORA (zenora_practice)
 */
export const SSW_SOURCE_REGISTRY: SswSourceReferenceMeta[] = [
  {
    id: 'ssw_mandiri_intro',
    sourceName: 'SSW Mandiri',
    sourceUrl: 'https://sswmandiri.com/courses/ssw-mandiri-1-4/lesson/video-pengenalan-2-4/',
    originType: 'ssw_mandiri_reference',
    fieldScope: 'general_ssw',
    referenceTitle: 'Kursus SSW Mandiri (1-4) — Video Pengenalan',
    checkedDate: '2027-01-02',
    accessStatus: 'requires_login_or_permission',
    licenseStatus: 'external_link_only',
    verificationStatus: 'pending_access',
    zenoraVersion: '1.0.0',
    attribution: 'SSW Mandiri (sswmandiri.com)',
    accessNote:
      'Halaman publik menampilkan judul "VIDEO PENGENALAN - SSW MANDIRI" namun konten video berada di balik sistem keanggotaan/login SSW Mandiri. ZENORA hanya menautkan URL sumber asli tanpa menyalin atau meng-embed video berhak cipta.',
  },
  {
    id: 'isa_ssw_official',
    sourceName: 'Immigration Services Agency of Japan (ISA)',
    sourceUrl: 'https://www.ssw.go.jp/en/',
    originType: 'official_government',
    fieldScope: 'general_ssw',
    referenceTitle: 'Portal Resmi Specified Skilled Worker (Tokutei Ginou)',
    checkedDate: '2027-01-02',
    accessStatus: 'public_open',
    licenseStatus: 'official_public_reference',
    verificationStatus: 'verified',
    zenoraVersion: '1.0.0',
    attribution: 'Immigration Services Agency of Japan (出入国在留管理庁)',
    accessNote: 'Referensi resmi pemerintah Jepang mengenai cakupan 16+ bidang SSW (i) & (ii) dan ketentuan ujian.',
  },
  {
    id: 'mhlw_kaigo_official',
    sourceName: 'Ministry of Health, Labour and Welfare (MHLW)',
    sourceUrl: 'https://www.mhlw.go.jp/',
    originType: 'official_government',
    fieldScope: 'kaigo',
    referenceTitle: 'Kurikulum Dasar Care Worker & Kebersihan Fasilitas MHLW',
    checkedDate: '2027-01-02',
    accessStatus: 'public_open',
    licenseStatus: 'official_public_reference',
    verificationStatus: 'verified',
    zenoraVersion: '1.0.0',
    attribution: 'Ministry of Health, Labour and Welfare Japan (厚生労働省)',
    accessNote: 'Standar resmi kompetensi perawatan lansia (Kaigo) dan kebersihan fasilitas.',
  },
  {
    id: 'maff_otaff_official',
    sourceName: 'MAFF / OTAFF',
    sourceUrl: 'https://otaff.or.jp/',
    originType: 'official_government',
    fieldScope: 'food_service',
    referenceTitle: 'Materi Resmi Ujian Pengolahan Makanan & Layanan Restoran (OTAFF)',
    checkedDate: '2027-01-02',
    accessStatus: 'public_open',
    licenseStatus: 'official_public_reference',
    verificationStatus: 'verified',
    zenoraVersion: '1.0.0',
    attribution: 'Organization for Technical Skill Assessment of Foreign Workers in Food Industry (OTAFF)',
    accessNote: 'Referensi resmi sanitasi HACCP, keselamatan dapur, dan layanan pelanggan restoran.',
  },
  {
    id: 'zenora_ssw_companion',
    sourceName: 'Tim Kurikulum ZENORA',
    sourceUrl: 'https://zenora-jp.vercel.app',
    originType: 'zenora_original',
    fieldScope: 'general_ssw',
    referenceTitle: 'Modul Pendamping Belajar & Latihan Orisinal SSW ZENORA',
    checkedDate: '2027-01-02',
    accessStatus: 'public_open',
    licenseStatus: 'zenora_original_content',
    verificationStatus: 'verified',
    zenoraVersion: '1.0.0',
    attribution: 'Disusun orisinal oleh Tim Kurikulum ZENORA (bukan transkrip pihak ketiga).',
    accessNote: 'Materi ringkasan, kosakata, catatan teknis, dan soal latihan orisinal ZENORA.',
  },
];

export const SSW_VIDEO_RESOURCES: SswVideoResource[] = [
  {
    id: 'vid_ssw_orientation',
    title: 'Pengenalan Sistem Kerja SSW (Tokutei Ginou) & Persiapan Awal',
    description:
      'Referensi orientasi awal sistem Tokutei Ginou (SSW) yang menautkan modul pengenalan SSW Mandiri (untuk peserta terdaftar) beserta materi pendamping orisinal ZENORA.',
    sectorIds: [
      'kaigo',
      'building_cleaning',
      'linen_supply',
      'industrial_manufacturing',
      'construction',
      'shipbuilding',
      'auto_maintenance',
      'aviation',
      'hospitality',
      'auto_transport',
      'railway',
      'logistics_warehousing',
      'agriculture',
      'fishery',
      'manufacturing',
      'food_service',
      'forestry',
      'timber_industry',
      'resource_circulation',
    ],
    chapterIds: ['kaigo_ch1', 'food_ch1', 'mfg_ch1', 'hosp_ch1', 'agri_ch1', 'clean_ch1'],
    learningStage: 'level_1_foundation',
    sourceRefId: 'ssw_mandiri_intro',
    externalUrl: 'https://sswmandiri.com/courses/ssw-mandiri-1-4/lesson/video-pengenalan-2-4/',
    learningObjectives: [
      'Memahami syarat dasar visa SSW (i): ujian bahasa Jepang (JFT-Basic A2 / JLPT N4) dan ujian keterampilan bidang.',
      'Mengenal budaya kerja dasar Jepang (Ho-Ren-So, kedisiplinan waktu, dan keselamatan kerja).',
      'Menghubungkan tujuan belajar bidang dengan persiapan kosakata kerja.',
    ],
    companionStudy: {
      topicIntro:
        'Program Specified Skilled Worker (特定技能 / Tokutei Ginou) memungkinkan tenaga kerja terampil bekerja di Jepang pada sektor yang membutuhkan SDM. Sebelum mempelajari istilah teknis tiap bidang, pelajar perlu memahami alur ujian, etika kerja, dan komunikasi dasar.',
      keyConcepts: [
        'Dua syarat utama SSW (i): Kelulusan Bahasa Jepang (JFT-Basic A2 atau JLPT N4) + Kelulusan Ujian Keterampilan Bidang.',
        'Prinsip 報連相 (Ho-Ren-So): 報告 (lapor), 連絡 (hubungi), 相談 (konsultasi) saat menghadapi masalah di tempat kerja.',
        'Kepatuhan pada SOP (作業標準書) dan aturan K3 (安全衛生) di setiap shift kerja.',
      ],
      technicalKnowledge: [
        'Dokumen standar kerja (作業標準書) wajib dibaca sebelum mengoperasikan alat baru.',
        'Alat pelindung diri (保護具) disesuaikan dengan risiko sektor: sarung tangan, masker sanitasi, sepatu keselamatan, atau helm.',
        'Standar kualitas kerja di Jepang mengutamakan pencegahan kesalahan sejak awal (未然防止).',
      ],
      summary:
        'Orientasi SSW membekali pemahaman sistem visa, etika Ho-Ren-So, serta kesiapan menghadapi pembelajaran bahasa teknis dan simulasi ujian bidang.',
      commonMistakes: [
        'Mengira sertifikat bahasa saja sudah cukup tanpa lulus ujian keterampilan bidang SSW.',
        'Menunda melapor ke atasan (班長 / リーダー) ketika terjadi kesalahan kerja atau kerusakan alat.',
      ],
    },
    keyTerms: [
      { japanese: '特定技能', kana: 'とくていぎのう', romaji: 'tokutei ginō', indonesian: 'Pekerja Berketerampilan Khusus (SSW)' },
      { japanese: '報連相', kana: 'ほうれんそう', romaji: 'hōrensō', indonesian: 'Lapor, Hubungi, Konsultasi' },
      { japanese: '安全衛生', kana: 'あんぜんえいせい', romaji: 'anzen eisei', indonesian: 'Keselamatan dan Kesehatan Kerja (K3)' },
      { japanese: '技能試験', kana: 'ぎのうしけん', romaji: 'ginō shiken', indonesian: 'Ujian Keterampilan Bidang SSW' },
    ],
    postWatchQuestions: [
      {
        id: 'vid_orient_q1',
        questionNumber: 1,
        questionText: 'Apa saja dua komponen ujian utama yang umumnya wajib dipenuhi untuk jalur SSW (i)?',
        options: [
          'Hanya wawancara perusahaan tanpa tes',
          'Ujian kemampuan bahasa Jepang (JFT-Basic A2 / JLPT N4) dan ujian keterampilan bidang',
          'Hanya sertifikat JLPT N1',
          'Ujian mengemudi internasional',
        ],
        correctAnswerIndex: 1,
        explanation: 'Jalur SSW (i) mensyaratkan bukti kemampuan bahasa Jepang (JFT-Basic A2 atau JLPT N4) serta kelulusan ujian keterampilan sektor terkait.',
      },
      {
        id: 'vid_orient_q2',
        questionNumber: 2,
        questionText: 'Dalam budaya kerja Jepang, apa arti 「相談」 pada prinsip 報連相 (Ho-Ren-So)?',
        options: [
          'Beristirahat di luar jam kerja',
          'Berkonsultasi dengan atasan/senior saat ragu mengambil keputusan',
          'Menyimpan masalah sendiri hingga selesai shift',
          'Mengganti jadwal tanpa izin',
        ],
        correctAnswerIndex: 1,
        explanation: '相談 (sōdan) berarti berkonsultasi dengan atasan atau senior agar tidak terjadi kesalahan prosedur.',
      },
    ],
  },
  {
    id: 'vid_kaigo_hygiene',
    title: 'Pendamping Materi: Pencegahan Infeksi & Komunikasi Kaigo',
    description:
      'Materi pendamping orisinal ZENORA mengenai higienitas fasilitas lansia, cuci tangan standar, dan ungkapan sopan saat mendampingi pengguna fasilitas.',
    sectorIds: ['kaigo'],
    chapterIds: ['kaigo_ch2', 'kaigo_ch3'],
    learningStage: 'level_2_basic',
    sourceRefId: 'mhlw_kaigo_official',
    externalUrl: 'https://www.mhlw.go.jp/',
    learningObjectives: [
      'Memahami prinsip standar pencegahan infeksi di fasilitas perawatan lansia.',
      'Menggunakan ungkapan sopan saat membantu mobilitas atau kebersihan pengguna (利用者).',
    ],
    companionStudy: {
      topicIntro:
        'Dalam bidang Kaigo, menjaga kebersihan tangan dan menjelaskan tindakan sebelum menyentuh pengguna (利用者) merupakan bagian penting dari keselamatan dan martabat lansia.',
      keyConcepts: [
        'Cuci tangan (手洗い) dan disinfeksi alkohol (アルコール消毒) wajib sebelum dan sesudah kontak.',
        'Selalu beri tahu pengguna sebelum melakukan tindakan perawatan (声かけ).',
      ],
      technicalKnowledge: [
        'Penggunaan sarung tangan sekali pakai (使い捨て手袋) saat menangani cairan tubuh atau limbah.',
        'Pengecekan suhu air dan kestabilan kursi roda sebelum memindahkan pengguna.',
      ],
      summary:
        'Kombinasi kebersihan standar dan komunikasi ramah (声かけ) menjaga kenyamanan dan keselamatan lansia.',
      commonMistakes: [
        'Menggerakkan kursi roda secara tiba-tiba tanpa memberi tahu pengguna terlebih dahulu.',
      ],
    },
    keyTerms: [
      { japanese: '利用者', kana: 'りようしゃ', romaji: 'riyōsha', indonesian: 'Pengguna layanan / penghuni panti' },
      { japanese: '声かけ', kana: 'こえかけ', romaji: 'koekake', indonesian: 'Menyapa / memberi tahu sebelum bertindak' },
      { japanese: '消毒', kana: 'しょうどく', romaji: 'shōdoku', indonesian: 'Disinfeksi / sterilisasi' },
    ],
    postWatchQuestions: [
      {
        id: 'vid_kaigo_q1',
        questionNumber: 1,
        questionText: 'Mengapa 「声かけ」 (menyapa/memberi tahu) sangat penting sebelum membantu lansia berpindah posisi?',
        options: [
          'Agar pekerjaan selesai lebih cepat tanpa bicara',
          'Untuk mengurangi rasa cemas pengguna dan memastikan kesiapan tubuhnya',
          'Hanya sebagai formalitas saat pengawas datang',
          'Untuk menggantikan rem kursi roda',
        ],
        correctAnswerIndex: 1,
        explanation: 'Memberi tahu sebelum bertindak mencegah lansia terkejut dan meningkatkan kerja sama yang aman.',
      },
    ],
  },
  {
    id: 'vid_food_haccp',
    title: 'Pendamping Materi: Sanitasi Dapur & Kontrol Suhu (HACCP)',
    description:
      'Panduan terstruktur ZENORA mengenai manajemen suhu makanan, pencegahan kontaminasi silang, dan kebersihan staf di industri restoran & pengolahan makanan.',
    sectorIds: ['food_service', 'manufacturing'],
    chapterIds: ['food_ch2', 'mfg_ch2'],
    learningStage: 'level_3_technical',
    sourceRefId: 'maff_otaff_official',
    externalUrl: 'https://otaff.or.jp/',
    learningObjectives: [
      'Membedakan zona suhu aman penyimpanan bahan baku dingin dan makanan matang.',
      'Menerapkan pemisahan talenan dan pisau untuk mencegah kontaminasi silang.',
    ],
    companionStudy: {
      topicIntro:
        'Keamanan pangan di Jepang berpedoman pada prinsip HACCP untuk mencegah keracunan makanan (食中毒) melalui pengendalian suhu dan kebersihan alat.',
      keyConcepts: [
        'Simpan bahan dingin pada suhu di bawah 10°C (kulkas) atau -15°C (freezer), dan makanan panas di atas 65°C.',
        'Pisahkan alat pemotong daging mentah dan makanan siap saji (交差汚染防止).',
      ],
      technicalKnowledge: [
        'Pengecekan suhu inti makanan (中心温度) minimal 75°C selama 1 menit untuk daging/unggas.',
        'Pencatatan log suhu harian lemari pendingin pada awal dan akhir shift.',
      ],
      summary:
        'Pengendalian suhu dan pemisahan peralatan kerja adalah kunci utama mencegah keracunan makanan.',
      commonMistakes: [
        'Memakai talenan bekas daging mentah untuk memotong sayuran salad tanpa dicuci dan disanitasi.',
      ],
    },
    keyTerms: [
      { japanese: '食中毒', kana: 'しょくちゅうどく', romaji: 'shokuchūdoku', indonesian: 'Keracunan makanan' },
      { japanese: '中心温度', kana: 'ちゅうしんおんど', romaji: 'chūshin ondo', indonesian: 'Suhu inti makanan' },
      { japanese: '交差汚染', kana: 'こうさおせん', romaji: 'kōsa osen', indonesian: 'Kontaminasi silang' },
    ],
    postWatchQuestions: [
      {
        id: 'vid_food_q1',
        questionNumber: 1,
        questionText: 'Berapa standar umum suhu inti (中心温度) dan durasi pemanasan untuk membunuh bakteri pada daging?',
        options: [
          '40°C selama 10 detik',
          '75°C atau lebih selama minimal 1 menit',
          '25°C selama 5 menit',
          '10°C di dalam lemari pendingin',
        ],
        correctAnswerIndex: 1,
        explanation: 'Standar umum keamanan pangan Jepang mensyaratkan pemanasan suhu inti minimal 75°C selama 1 menit atau lebih.',
      },
    ],
  },
  {
    id: 'vid_cleaning_jbma',
    title: 'Referensi Resmi JBMA: Teknik Pembersihan Gedung & K3 Bahan Kimia',
    description:
      'Materi pendamping orisinal ZENORA yang mengacu pada panduan resmi Japan Building Maintenance Association (JBMA) untuk kebersihan gedung dan keselamatan kerja.',
    sectorIds: ['building_cleaning'],
    chapterIds: ['clean_ch2', 'clean_ch3'],
    learningStage: 'level_2_basic',
    sourceRefId: 'isa_ssw_official',
    externalUrl: 'https://www.j-bma.or.jp/',
    learningObjectives: [
      'Memahami pengenceran deterjen dan pencegahan pencampuran bahan kimia berbahaya.',
      'Menggunakan rambu lantai basah (清掃中) untuk mencegah kecelakaan terpeleset.',
    ],
    companionStudy: {
      topicIntro:
        'Pekerjaan Building Cleaning menuntut ketelitian dalam memilih alat dan bahan kimia sesuai jenis permukaan lantai atau kaca.',
      keyConcepts: [
        'Jangan pernah mencampur pemutih klorin dengan pembersih asam karena menghasilkan gas beracun.',
        'Pasang rambu peringatan sebelum mengepel area lalu lintas umum.',
      ],
      technicalKnowledge: [
        'Pemilahan kain lap berdasarkan kode warna untuk area toilet, wastafel, dan ruang kerja.',
        'Pemeriksaan kabel mesin polisher sebelum dicolokkan ke sumber listrik.',
      ],
      summary: 'Keselamatan bahan kimia dan pemasangan rambu kerja menjaga keamanan staf dan penghuni gedung.',
      commonMistakes: ['Menggunakan lap area toilet untuk membersihkan meja ruang tamu.'],
    },
    keyTerms: [
      { japanese: '清掃中', kana: 'せいそうちゅう', romaji: 'seisōchū', indonesian: 'Sedang dalam pembersihan' },
      { japanese: '洗剤', kana: 'せんざい', romaji: 'senzai', indonesian: 'Deterjen / cairan pembersih' },
    ],
    postWatchQuestions: [
      {
        id: 'vid_clean_q1',
        questionNumber: 1,
        questionText: 'Mengapa pembersih berbahan klorin tidak boleh dicampur dengan cairan pembersih bersifat asam?',
        options: [
          'Karena warnanya berubah',
          'Karena dapat menghasilkan gas beracun yang berbahaya bagi pernapasan',
          'Karena lantai menjadi terlalu licin',
          'Karena baunya hilang',
        ],
        correctAnswerIndex: 1,
        explanation: 'Reaksi klorin dengan asam melepaskan gas klorin beracun.',
      },
    ],
  },
  {
    id: 'vid_linen_mhlw',
    title: 'Referensi MHLW: Alur Pemilahan, Pencucian & Kontrol Mutu Linen',
    description:
      'Materi pendamping ZENORA untuk bidang Linen Supply mengenai pemisahan linen kotor/bersih, pencegahan infeksi, dan pemeriksaan akhir.',
    sectorIds: ['linen_supply'],
    chapterIds: ['linen_ch2', 'linen_ch3', 'linen_ch4'],
    learningStage: 'level_2_basic',
    sourceRefId: 'mhlw_kaigo_official',
    externalUrl: 'https://www.mhlw.go.jp/',
    learningObjectives: [
      'Membedakan zona kotor (汚染区域) dan zona bersih (清潔区域) di fasilitas laundry industri.',
    ],
    companionStudy: {
      topicIntro:
        'Linen Supply melayani hotel dan fasilitas medis sehingga pemisahan alur linen kotor dan bersih mutlak dijaga.',
      keyConcepts: [
        'Linen bernoda berat dipisahkan untuk pra-cuci (染み抜き) sebelum masuk mesin utama.',
        'Linen kering diperiksa jumlah lembar (枚数確認) dan bebas benda asing sebelum dikemas.',
      ],
      technicalKnowledge: [
        'Pengaturan suhu pengeringan dan penyetrikaan roll (ロールアイロン) sesuai jenis serat kain.',
      ],
      summary: 'Pemisahan zona bersih/kotor dan inspeksi akhir memastikan kualitas higienis linen.',
      commonMistakes: ['Memasukkan linen yang masih lembap ke troli pengiriman tertutup.'],
    },
    keyTerms: [
      { japanese: '仕分け', kana: 'しわけ', romaji: 'shiwake', indonesian: 'Pemilahan linen' },
      { japanese: '検品', kana: 'けんぴん', romaji: 'kenpin', indonesian: 'Inspeksi kualitas' },
    ],
    postWatchQuestions: [
      {
        id: 'vid_linen_q1',
        questionNumber: 1,
        questionText: 'Apa tujuan utama memisahkan zona kotor dan zona bersih pada pabrik Linen Supply?',
        options: [
          'Menghemat listrik mesin cuci',
          'Mencegah kontaminasi silang kembali ke linen yang sudah bersih',
          'Mempercepat pelipatan manual',
          'Mengurangi jumlah deterjen',
        ],
        correctAnswerIndex: 1,
        explanation: 'Pemisahan zona mencegah bakteri atau kotoran berpindah ke linen bersih.',
      },
    ],
  },
  {
    id: 'vid_indmfg_jaim',
    title: 'Referensi JAIM: Keselamatan Mesin & Toleransi Manufaktur Industri',
    description:
      'Materi pendamping ZENORA mengacu pada portal resmi JAIM untuk standar SOP (作業標準書), pengukuran jangka sorong, dan pencegahan kecelakaan mesin.',
    sectorIds: ['industrial_manufacturing'],
    chapterIds: ['indmfg_ch2', 'indmfg_ch3', 'indmfg_ch4'],
    learningStage: 'level_3_technical',
    sourceRefId: 'isa_ssw_official',
    externalUrl: 'https://www.jaim-skill.or.jp/exam/materials/?stt_lang=ja',
    learningObjectives: [
      'Memahami arti toleransi dimensi (公差) dan prosedur penghentian darurat mesin.',
    ],
    companionStudy: {
      topicIntro:
        'Industri manufaktur produk industri di Jepang mengandalkan kepatuhan pada 作業標準書 (SOP) dan inspeksi dimensi presisi.',
      keyConcepts: [
        'Produk di luar batas toleransi (公差) wajib dipisahkan ke kotak NG.',
        'Segera tekan 非常停止 dan lapor 班長 jika terdengar suara mesin abnormal.',
      ],
      technicalKnowledge: [
        'Pengecekan titik nol jangka sorong sebelum mengukur komponen.',
      ],
      summary: 'Kepatuhan SOP, inspeksi dimensi, dan pelaporan anomali menjaga mutu dan keselamatan.',
      commonMistakes: ['Membersihkan serpihan logam pada mesin yang masih berputar.'],
    },
    keyTerms: [
      { japanese: '作業標準書', kana: 'さぎょうひょうじゅんしょ', romaji: 'sagyou hyōjunsho', indonesian: 'Lembar SOP standar kerja' },
      { japanese: '公差', kana: 'こうさ', romaji: 'kōsa', indonesian: 'Toleransi ukuran' },
    ],
    postWatchQuestions: [
      {
        id: 'vid_indmfg_q1',
        questionNumber: 1,
        questionText: 'Apa yang harus dilakukan sebelum membersihkan serpihan logam (切粉) di sekitar mesin bubut/milling?',
        options: [
          'Membersihkan dengan tangan kosong saat mesin berputar lambat',
          'Menghentikan mesin sepenuhnya dan menggunakan kuas atau pengait khusus',
          'Meniupnya dengan mulut',
          'Menunggu akhir bulan',
        ],
        correctAnswerIndex: 1,
        explanation: 'Mesin wajib dimatikan penuh sebelum pembersihan dan serpihan tidak boleh disentuh tangan kosong.',
      },
    ],
  },
  {
    id: 'vid_const_jac',
    title: 'Referensi JAC Global: Keselamatan Kerja Proyek Konstruksi & Gambar Kerja',
    description:
      'Materi pendamping ZENORA mengacu pada portal resmi JAC untuk konstruksi (Civil, Building, Infrastructure) dan prosedur K3 ketinggian.',
    sectorIds: ['construction'],
    chapterIds: ['const_ch2', 'const_ch3', 'const_ch4'],
    learningStage: 'level_3_technical',
    sourceRefId: 'isa_ssw_official',
    externalUrl: 'https://global.jac-skill.or.jp/',
    learningObjectives: [
      'Memahami kewajiban sabuk pengaman full-body harness di ketinggian dan pembacaan gambar kerja.',
    ],
    companionStudy: {
      topicIntro:
        'JAC menyediakan panduan keselamatan kerja proyek konstruksi untuk mencegah kecelakaan jatuh dari perancah dan kesalahan struktur.',
      keyConcepts: [
        'Gunakan フルハーネス型墜落制止用器具 saat bekerja di ketinggian.',
        'Lakukan KYK (危険予知活動) sebelum memulai pekerjaan harian.',
      ],
      technicalKnowledge: [
        'Konfirmasi jarak besi tulangan pada gambar kerja (図面) sebelum pengikatan.',
      ],
      summary: 'K3 ketinggian dan verifikasi gambar kerja adalah prioritas utama di proyek konstruksi Jepang.',
      commonMistakes: ['Bekerja di perancah tanpa mengaitkan hook harness ke titik pengaman.'],
    },
    keyTerms: [
      { japanese: '安全帯', kana: 'あんぜんたい', romaji: 'anzentai', indonesian: 'Sabuk pengaman / harness' },
      { japanese: '図面', kana: 'ずめん', romaji: 'zumen', indonesian: 'Gambar kerja teknis' },
    ],
    postWatchQuestions: [
      {
        id: 'vid_const_q1',
        questionNumber: 1,
        questionText: 'Apa tujuan kegiatan KYK (危険予知活動) sebelum memulai pekerjaan konstruksi?',
        options: [
          'Membagi bonus lembur',
          'Mengidentifikasi potensi bahaya di lokasi dan menyepakati pencegahannya bersama tim',
          'Menghitung upah harian',
          'Memesan makanan siang',
        ],
        correctAnswerIndex: 1,
        explanation: 'KYK melatih pekerja mengenali risiko bahaya sebelum pekerjaan dimulai.',
      },
    ],
  },
  {
    id: 'vid_ship_classnk',
    title: 'Referensi ClassNK & MLIT: K3 Galangan Kapal & Pekerjaan Panas',
    description:
      'Materi pendamping ZENORA mengacu pada portal ClassNK untuk keselamatan pengelasan, ruang terbatas, dan perakitan komponen kapal.',
    sectorIds: ['shipbuilding'],
    chapterIds: ['ship_ch2', 'ship_ch3', 'ship_ch4'],
    learningStage: 'level_3_technical',
    sourceRefId: 'isa_ssw_official',
    externalUrl: 'https://www.classnk.or.jp/',
    learningObjectives: [
      'Memahami prosedur pencegahan kebakaran saat pengelasan dan ventilasi ruang tertutup.',
    ],
    companionStudy: {
      topicIntro:
        'Industri pembuatan kapal melibatkan pengelasan, pengecatan, dan pekerjaan di ruang sempit (閉鎖空間) yang menuntut kepatuhan K3 ketat.',
      keyConcepts: [
        'Pastikan izin pekerjaan panas (火気使用許可) dan alat pemadam siap sebelum mengelas.',
        'Ukur kadar oksigen dan gas berbahaya sebelum masuk tangki/ruang tertutup.',
      ],
      technicalKnowledge: ['Penggunaan helm las, sarung tangan kulit, dan ventilasi mekanis.'],
      summary: 'Kontrol api las dan ventilasi ruang tertutup mencegah kecelakaan fatal di galangan kapal.',
      commonMistakes: ['Masuk ke ruang tangki kapal tanpa pengecekan kadar oksigen.'],
    },
    keyTerms: [
      { japanese: '溶接', kana: 'ようせつ', romaji: 'yōsetsu', indonesian: 'Pengelasan' },
      { japanese: '換気', kana: 'かんき', romaji: 'kanki', indonesian: 'Ventilasi udara' },
    ],
    postWatchQuestions: [
      {
        id: 'vid_ship_q1',
        questionNumber: 1,
        questionText: 'Apa langkah wajib sebelum memasuki ruang tertutup (tangki kapal) di galangan?',
        options: [
          'Langsung masuk dengan senter',
          'Mengukur kadar oksigen/gas dan memastikan ventilasi berjalan',
          'Menyalakan las di pintu masuk',
          'Menutup semua lubang udara',
        ],
        correctAnswerIndex: 1,
        explanation: 'Pengukuran oksigen dan ventilasi mencegah risiko kekurangan oksigen atau keracunan gas.',
      },
    ],
  },
  {
    id: 'vid_auto_jaspa',
    title: 'Referensi JASPA & MLIT: Pemeriksaan Berkala & K3 Bengkel Otomotif',
    description:
      'Materi pendamping ZENORA mengacu pada panduan JASPA untuk perawatan kendaraan, penggunaan dongkrak/lift, dan inspeksi sistem rem.',
    sectorIds: ['auto_maintenance'],
    chapterIds: ['auto_ch2', 'auto_ch3', 'auto_ch4'],
    learningStage: 'level_3_technical',
    sourceRefId: 'isa_ssw_official',
    externalUrl: 'https://www.jaspa.or.jp/',
    learningObjectives: [
      'Memahami penguncian pengaman lift mobil dan urutan pemeriksaan berkala (点検).',
    ],
    companionStudy: {
      topicIntro:
        'Perawatan mobil (自動車整備) menuntut ketepatan torsi baut, keamanan dongkrak/lift, dan pemeriksaan sistem keselamatan kendaraan.',
      keyConcepts: [
        'Pastikan kunci mekanis lift (安全ロック) terpasang sebelum bekerja di bawah kendaraan.',
        'Gunakan kunci torsi (トルクレンチ) sesuai spesifikasi pengencangan baut roda.',
      ],
      technicalKnowledge: ['Pemeriksaan ketebalan kampas rem, kebocoran oli, dan tekanan ban.'],
      summary: 'Kepatuhan alat pengaman lift dan ketepatan torsi menjamin keselamatan mekanik dan pengemudi.',
      commonMistakes: ['Bekerja di bawah mobil yang hanya ditopang dongkrak tanpa jack stand/kunci lift.'],
    },
    keyTerms: [
      { japanese: '点検', kana: 'てんけん', romaji: 'tenken', indonesian: 'Pemeriksaan berkala' },
      { japanese: 'トルクレンチ', kana: 'とるくれんち', romaji: 'toruku renchi', indonesian: 'Kunci torsi' },
    ],
    postWatchQuestions: [
      {
        id: 'vid_auto_q1',
        questionNumber: 1,
        questionText: 'Mengapa kunci pengaman mekanis pada car lift wajib dikaitkan sebelum masuk ke kolong mobil?',
        options: [
          'Agar mobil lebih tinggi',
          'Mencegah mobil turun mendadak apabila sistem hidrolik mengalami kegagalan',
          'Untuk menghemat listrik bengkel',
          'Agar ban mudah dilepas',
        ],
        correctAnswerIndex: 1,
        explanation: 'Kunci mekanis menahan beban kendaraan jika terjadi penurunan tekanan hidrolik.',
      },
    ],
  },
  {
    id: 'vid_aviation_mlit',
    title: 'Referensi MLIT Koku: Keselamatan Apron & Ground Handling Penerbangan',
    description:
      'Materi pendamping ZENORA mengacu pada portal penerbangan MLIT untuk keselamatan area apron, FOD, dan penanganan bagasi pesawat.',
    sectorIds: ['aviation'],
    chapterIds: ['av_ch2', 'av_ch3', 'av_ch4'],
    learningStage: 'level_3_technical',
    sourceRefId: 'isa_ssw_official',
    externalUrl: 'https://www.mlit.go.jp/koku/',
    learningObjectives: [
      'Memahami pencegahan FOD (Foreign Object Debris) dan area bahaya mesin pesawat.',
    ],
    companionStudy: {
      topicIntro:
        'Area sisi udara bandara memiliki standar keselamatan sangat tinggi karena aktivitas pesawat dan kendaraan darat berlangsung bersamaan.',
      keyConcepts: [
        'Segera pungut benda asing (FOD) di apron agar tidak tersedot mesin pesawat.',
        'Patuhi garis batas aman mesin pesawat (インテーク/ブラスト危険区域).',
      ],
      technicalKnowledge: ['Penggunaan pelindung telinga (イヤーマフ) dan rompi reflektor di apron.'],
      summary: 'Disiplin FOD, komunikasi isyarat tangan, dan batas aman mesin melindungi keselamatan penerbangan.',
      commonMistakes: ['Mendekati area depan/belakang mesin pesawat saat lampu anti-collision masih menyala.'],
    },
    keyTerms: [
      { japanese: '異物', kana: 'いぶつ', romaji: 'ibutsu', indonesian: 'Benda asing (FOD)' },
      { japanese: '地上支援', kana: 'ちじょうしえん', romaji: 'chijō shien', indonesian: 'Ground handling' },
    ],
    postWatchQuestions: [
      {
        id: 'vid_av_q1',
        questionNumber: 1,
        questionText: 'Apa bahaya utama benda asing kecil (FOD) yang tertinggal di area apron bandara?',
        options: [
          'Membuat jadwal penerbangan lebih cepat',
          'Dapat tersedot ke mesin jet atau merusak ban pesawat',
          'Membantu pesawat mengerem',
          'Tidak berpengaruh sama sekali',
        ],
        correctAnswerIndex: 1,
        explanation: 'FOD dapat menyebabkan kerusakan serius pada bilah turbin mesin maupun ban pesawat.',
      },
    ],
  },
  {
    id: 'vid_hosp_mlit',
    title: 'Referensi MLIT Kankocho: Layanan Tamu Hotel & Keigo Omotenashi',
    description:
      'Materi pendamping ZENORA mengacu pada panduan pariwisata MLIT untuk etika check-in, pelayanan tamu, dan keselamatan darurat hotel.',
    sectorIds: ['hospitality'],
    chapterIds: ['hosp_ch2', 'hosp_ch3'],
    learningStage: 'level_2_basic',
    sourceRefId: 'isa_ssw_official',
    externalUrl: 'https://www.mlit.go.jp/kankocho/',
    learningObjectives: [
      'Menggunakan ungkapan Keigo dasar saat menyambut tamu dan menjelaskan fasilitas penginapan.',
    ],
    companionStudy: {
      topicIntro:
        'Pelayanan perhotelan di Jepang menekankan keramahan tulus (おもてなし) yang dipadukan dengan kejelasan informasi fasilitas dan jalur evakuasi.',
      keyConcepts: [
        'Gunakan ungkapan sopan seperti 「いらっしゃいませ」 dan 「かしこまりました」.',
        'Jaga kerahasiaan data tamu dan nomor kamar saat proses check-in.',
      ],
      technicalKnowledge: ['Pengecekan kesiapan kamar dan jalur evakuasi darurat (避難経路).'],
      summary: 'Keigo yang tepat dan ketelitian layanan menciptakan pengalaman menginap yang aman dan nyaman.',
      commonMistakes: ['Menyebutkan nomor kamar tamu dengan suara keras di lobi yang ramai.'],
    },
    keyTerms: [
      { japanese: '宿泊', kana: 'しゅくはく', romaji: 'shukuhaku', indonesian: 'Akomodasi / menginap' },
      { japanese: '避難経路', kana: 'ひなんけいろ', romaji: 'hinan keiro', indonesian: 'Jalur evakuasi darurat' },
    ],
    postWatchQuestions: [
      {
        id: 'vid_hosp_q1',
        questionNumber: 1,
        questionText: 'Mengapa staf front desk sebaiknya tidak menyebutkan nomor kamar tamu dengan suara keras di lobi?',
        options: [
          'Agar menghemat suara',
          'Untuk menjaga privasi dan keamanan tamu penginapan',
          'Karena dilarang memakai bahasa Jepang',
          'Agar tamu lupa nomor kamarnya',
        ],
        correctAnswerIndex: 1,
        explanation: 'Menjaga kerahasiaan nomor kamar merupakan standar keamanan tamu hotel.',
      },
    ],
  },
  {
    id: 'vid_transport_mlit',
    title: 'Referensi MLIT & ClassNK: Keselamatan Mengemudi & Pemeriksaan Harian',
    description:
      'Materi pendamping ZENORA untuk sektor Transportasi Mobil (Truk, Bus, Taksi) dan Pergudangan Logistik.',
    sectorIds: ['auto_transport', 'logistics_warehousing'],
    chapterIds: ['trans_ch2', 'trans_ch3', 'trans_ch4', 'log_ch2', 'log_ch3', 'log_ch4'],
    learningStage: 'level_3_technical',
    sourceRefId: 'isa_ssw_official',
    externalUrl: 'https://www.mlit.go.jp/jidosha/',
    learningObjectives: [
      'Memahami pemeriksaan pra-operasi (日常点検), titik buta kendaraan/forklift, dan pengikatan muatan.',
    ],
    companionStudy: {
      topicIntro:
        'Transportasi darat dan pergudangan logistik menuntut disiplin tinggi pada pengecekan pra-jalan, keamanan muatan, dan pencegahan tabrakan di titik buta.',
      keyConcepts: [
        'Lakukan pemeriksaan alkohol (点呼) dan kondisi kendaraan sebelum berangkat.',
        'Bunyikan klakson dan berhenti sejenak (一旦停止) di persimpangan lorong gudang.',
      ],
      technicalKnowledge: ['Pengamanan kargo (荷崩れ防止) dan jarak pandang aman forklift.'],
      summary: 'Pengecekan pra-operasi dan kewaspadaan titik buta mencegah kecelakaan di jalan maupun gudang.',
      commonMistakes: ['Mengangkut muatan melebihi batas tinggi pandangan operator forklift.'],
    },
    keyTerms: [
      { japanese: '日常点検', kana: 'にちじょうてんけん', romaji: 'nichijō tenken', indonesian: 'Pemeriksaan harian kendaraan' },
      { japanese: '荷崩れ', kana: 'にぐずれ', romaji: 'niguzure', indonesian: 'Muatan runtuh / bergeser' },
    ],
    postWatchQuestions: [
      {
        id: 'vid_trans_q1',
        questionNumber: 1,
        questionText: 'Apa tujuan utama pemeriksaan 「点呼」 (tenko) sebelum pengemudi memulai tugas?',
        options: [
          'Mengecek warna seragam',
          'Memastikan kondisi kesehatan, bebas alkohol, dan kesiapan dokumen/kendaraan',
          'Menghitung harga bahan bakar',
          'Mengganti oli mesin setiap pagi',
        ],
        correctAnswerIndex: 1,
        explanation: 'Tenko wajib untuk memastikan pengemudi sehat, bebas alkohol, dan kendaraan laik jalan.',
      },
    ],
  },
  {
    id: 'vid_rail_mlit',
    title: 'Referensi MLIT Tetudo: Keselamatan Jalur Rel & Pemeliharaan Kereta',
    description:
      'Materi pendamping ZENORA mengacu pada Biro Perkeretaapian MLIT untuk pekerjaan jalur rel, kelistrikan, dan keselamatan penumpang.',
    sectorIds: ['railway'],
    chapterIds: ['rail_ch2', 'rail_ch3', 'rail_ch4'],
    learningStage: 'level_3_technical',
    sourceRefId: 'isa_ssw_official',
    externalUrl: 'https://www.mlit.go.jp/tetudo/',
    learningObjectives: [
      'Memahami metode penunjukan & pengucapan (指差喚呼) untuk mencegah kelalaian prosedur.',
    ],
    companionStudy: {
      topicIntro:
        'Sistem perkeretaapian Jepang terkenal dengan ketepatan waktu dan keselamatan melalui praktik 指差喚呼 (shisa kanko — menunjuk dan menyebut keras-keras).',
      keyConcepts: [
        'Lakukan 指差喚呼 pada setiap sinyal, wesel, atau pintu peron.',
        'Patuhi zona aman jalur rel dan prosedur penguncian daya listrik saat pemeliharaan.',
      ],
      technicalKnowledge: ['Pengecekan baut pengikat rel dan pengawasan jarak aman dari kereta melintas.'],
      summary: '指差喚呼 dan disiplin zona aman mencegah kesalahan manusia di jaringan rel.',
      commonMistakes: ['Memasuki area rel aktif tanpa petugas pengawas lintasan (列車見張員).'],
    },
    keyTerms: [
      { japanese: '指差喚呼', kana: 'しさかんこ', romaji: 'shisa kanko', indonesian: 'Tunjuk dan ucapkan untuk konfirmasi' },
      { japanese: '線路', kana: 'せんろ', romaji: 'senro', indonesian: 'Jalur rel kereta' },
    ],
    postWatchQuestions: [
      {
        id: 'vid_rail_q1',
        questionNumber: 1,
        questionText: 'Apa fungsi metode 「指差喚呼」 (shisa kanko) di lingkungan kerja perkeretaapian Jepang?',
        options: [
          'Mempercepat laju kereta',
          'Mengurangi kesalahan manusia dengan menunjuk objek dan mengucapkannya secara sadar',
          'Menghibur penumpang di stasiun',
          'Menghemat daya listrik sinyal',
        ],
        correctAnswerIndex: 1,
        explanation: 'Shisa kanko terbukti menurunkan tingkat kelalaian manusia dalam konfirmasi keselamatan.',
      },
    ],
  },
  {
    id: 'vid_agri_fish_maff',
    title: 'Referensi MAFF & Fisheries Agency: Pertanian, Perikanan, Kehutanan & Kayu',
    description:
      'Materi pendamping ZENORA mengacu pada portal resmi MAFF, Fisheries Agency, dan Forestry Agency untuk keselamatan alat kerja alam terbuka dan rantai dingin.',
    sectorIds: ['agriculture', 'fishery', 'forestry', 'timber_industry'],
    chapterIds: ['agri_ch2', 'fish_ch2', 'fish_ch3', 'fish_ch4', 'for_ch2', 'for_ch3', 'for_ch4', 'timb_ch2', 'timb_ch3', 'timb_ch4'],
    learningStage: 'level_3_technical',
    sourceRefId: 'isa_ssw_official',
    externalUrl: 'https://www.maff.go.jp/',
    learningObjectives: [
      'Memahami pencegahan heatstroke di lahan terbuka, rantai dingin hasil laut, dan K3 gergaji/mesin kayu.',
    ],
    companionStudy: {
      topicIntro:
        'Sektor sumber daya alam dan pangan di bawah MAFF menuntut kewaspadaan terhadap cuaca ekstrem (熱中症), mesin berputar/potong, dan kontrol mutu hasil panen/tangkapan.',
      keyConcepts: [
        'Cegah heatstroke (熱中症予防) dengan hidrasi berkala dan istirahat di tempat teduh.',
        'Jaga suhu es/pendingin (コールドチェーン) pada hasil perikanan.',
        'Gunakan pelindung kaki anti-potong & pelindung mata saat mengoperasikan gergaji mesin atau mesin potong kayu.',
      ],
      technicalKnowledge: ['Pengecekan pengaman mata pisau/rantai sebelum menyalakan mesin.'],
      summary: 'Keselamatan alat potong, pencegahan heatstroke, dan kontrol suhu menjaga produktivitas dan keselamatan kerja.',
      commonMistakes: ['Melepas penutup pengaman mata gergaji pada mesin pemotong kayu.'],
    },
    keyTerms: [
      { japanese: '熱中症', kana: 'ねっちゅうしょう', romaji: 'necchūshō', indonesian: 'Sengatan panas / heatstroke' },
      { japanese: '保護具', kana: 'ほごぐ', romaji: 'hogogu', indonesian: 'Alat pelindung diri (APD)' },
    ],
    postWatchQuestions: [
      {
        id: 'vid_maff_q1',
        questionNumber: 1,
        questionText: 'Langkah apa yang penting untuk mencegah 熱中症 (heatstroke) saat bekerja di lahan pertanian atau hutan pada musim panas?',
        options: [
          'Tidak minum air hingga shift selesai',
          'Minum air dan elektrolit secara teratur serta beristirahat di area teduh',
          'Memakai jaket tebal kedap udara',
          'Bekerja lebih cepat di bawah terik matahari tanpa jeda',
        ],
        correctAnswerIndex: 1,
        explanation: 'Hidrasi teratur, asupan garam/elektrolit, dan jeda istirahat di tempat teduh mencegah heatstroke.',
      },
    ],
  },
  {
    id: 'vid_resource_env',
    title: 'Referensi MOE: Pemilahan Limbah & Keselamatan Fasilitas Daur Ulang',
    description:
      'Materi pendamping ZENORA mengacu pada portal Ministry of the Environment (MOE) untuk pemilahan material daur ulang dan pencegahan kebakaran baterai/limbah.',
    sectorIds: ['resource_circulation'],
    chapterIds: ['res_ch2', 'res_ch3', 'res_ch4'],
    learningStage: 'level_3_technical',
    sourceRefId: 'isa_ssw_official',
    externalUrl: 'https://www.env.go.jp/',
    learningObjectives: [
      'Memahami pemilahan limbah berbahaya (baterai litium, kaleng aerosol) dari jalur penghancur.',
    ],
    companionStudy: {
      topicIntro:
        'Fasilitas sirkulasi sumber daya memproses limbah plastik, logam, dan elektronik sehingga pemilahan bahan mudah meledak atau terbakar sangat krusial.',
      keyConcepts: [
        'Pisahkan baterai litium (リチウムイオン電池) dan tabung gas sebelum masuk mesin pencacah.',
        'Gunakan masker debu, sarung tangan anti-tusuk, dan sepatu keselamatan.',
      ],
      technicalKnowledge: ['Pemantauan conveyor belt dan tombol henti darurat pada jalur pemilahan.'],
      summary: 'Pemilahan benda berbahaya sejak awal mencegah kebakaran dan ledakan di fasilitas daur ulang.',
      commonMistakes: ['Membiarkan baterai litium atau kaleng semprot bertekanan masuk ke mesin press/pencacah.'],
    },
    keyTerms: [
      { japanese: '分別', kana: 'ぶんべつ', romaji: 'bunbetsu', indonesian: 'Pemilahan sampah / material' },
      { japanese: '発火', kana: 'はっか', romaji: 'hakka', indonesian: 'Terbakar / penyalaan api' },
    ],
    postWatchQuestions: [
      {
        id: 'vid_res_q1',
        questionNumber: 1,
        questionText: 'Mengapa baterai litium (リチウムイオン電池) harus dipisahkan sebelum limbah masuk mesin pencacah?',
        options: [
          'Karena warnanya terlalu gelap',
          'Karena tekanan dan benturan di mesin pencacah dapat memicu kebakaran hebat',
          'Agar berat timbangan bertambah',
          'Karena mudah larut dalam air',
        ],
        correctAnswerIndex: 1,
        explanation: 'Baterai litium yang terjepit atau tertusuk dapat mengalami korsleting termal dan terbakar.',
      },
    ],
  },
];

export function getSourceMetaById(id: string): SswSourceReferenceMeta | undefined {
  return SSW_SOURCE_REGISTRY.find((s) => s.id === id);
}

export function getVideosForChapter(sectorId: SswSectorId, chapterId: string): SswVideoResource[] {
  const exact = SSW_VIDEO_RESOURCES.filter(
    (v) => v.sectorIds.includes(sectorId) && v.chapterIds.includes(chapterId)
  );
  if (exact.length > 0) return exact;
  return SSW_VIDEO_RESOURCES.filter((v) => v.sectorIds.includes(sectorId));
}
