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
    sectorIds: ['kaigo', 'food_service', 'manufacturing', 'hospitality', 'agriculture', 'building_cleaning'],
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
