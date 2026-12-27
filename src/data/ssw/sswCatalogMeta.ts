import type {
  SswAuditStatus,
  SswCurriculumLevel,
  SswFieldGroup,
  SswLessonChapter,
  SswSectorData,
  SswSectorId,
} from '../../types/ssw';

export const SSW_CURRICULUM_LEVEL_META: Record<
  SswCurriculumLevel,
  { id: SswCurriculumLevel; label: string; shortLabel: string; description: string }
> = {
  level_1_foundation: {
    id: 'level_1_foundation',
    label: 'Level 1 · Foundation',
    shortLabel: 'L1 Foundation',
    description: 'Pengenalan industri, istilah dasar, kosakata umum, dan tanggung jawab kerja.',
  },
  level_2_basic: {
    id: 'level_2_basic',
    label: 'Level 2 · Basic Knowledge',
    shortLabel: 'L2 Basic',
    description: 'Komunikasi tempat kerja, instruksi kerja, peralatan, dan konsep dasar.',
  },
  level_3_technical: {
    id: 'level_3_technical',
    label: 'Level 3 · Technical Competency',
    shortLabel: 'L3 Technical',
    description: 'Prosedur operasional, kontrol kualitas, keselamatan kerja (K3), dan studi kasus.',
  },
  level_4_exam: {
    id: 'level_4_exam',
    label: 'Level 4 · Exam Preparation',
    shortLabel: 'L4 Exam Prep',
    description: 'Review topik, latihan campuran, dan persiapan evaluasi keterampilan bidang.',
  },
};

export function getChapterCurriculumLevel(ch: SswLessonChapter): SswCurriculumLevel {
  if (ch.curriculumLevel) return ch.curriculumLevel;
  if (ch.category === 'pengenalan' || ch.category === 'kosakata') return 'level_1_foundation';
  if (ch.category === 'komunikasi') return 'level_2_basic';
  if (ch.category === 'keterampilan') return 'level_3_technical';
  return 'level_4_exam';
}

export interface SswFieldClassificationMeta {
  id: SswSectorId;
  order: number;
  group: SswFieldGroup;
  groupLabel: string;
  ssw1Available: boolean;
  ssw2Available: boolean;
  examBlueprintStatus: 'verified' | 'practice_only';
  lastVerifiedDate: string;
  officialAgency: string;
  visualFocus: string;
}

export const SSW_GROUP_LABELS: Record<SswFieldGroup, string> = {
  care_facility: 'Group A · Care & Facility Services',
  industry_construction: 'Group B · Industry & Construction',
  transport_hospitality: 'Group C · Transportation & Hospitality',
  agriculture_food: 'Group D · Agriculture & Food',
  natural_resources: 'Group E · Natural Resources & Materials',
};

export const SSW_CATALOG_META: Record<SswSectorId, SswFieldClassificationMeta> = {
  kaigo: {
    id: 'kaigo',
    order: 1,
    group: 'care_facility',
    groupLabel: SSW_GROUP_LABELS.care_facility,
    ssw1Available: true,
    ssw2Available: false, // Kaigo transitions to Nursing Care (介護) status rather than SSW (ii)
    examBlueprintStatus: 'verified',
    lastVerifiedDate: '2026-12',
    officialAgency: 'Ministry of Health, Labour and Welfare (MHLW)',
    visualFocus: 'Lingkungan perawatan, alat bantu transfer & pencegahan infeksi',
  },
  building_cleaning: {
    id: 'building_cleaning',
    order: 2,
    group: 'care_facility',
    groupLabel: SSW_GROUP_LABELS.care_facility,
    ssw1Available: true,
    ssw2Available: true,
    examBlueprintStatus: 'verified',
    lastVerifiedDate: '2026-12',
    officialAgency: 'Japan Building Maintenance Association / MHLW',
    visualFocus: 'Mesin kebersihan lantai, bahan kimia & jenis permukaan',
  },
  linen_supply: {
    id: 'linen_supply',
    order: 3,
    group: 'care_facility',
    groupLabel: SSW_GROUP_LABELS.care_facility,
    ssw1Available: true,
    ssw2Available: false,
    examBlueprintStatus: 'practice_only',
    lastVerifiedDate: '2026-12',
    officialAgency: 'Ministry of Health, Labour and Welfare (MHLW)',
    visualFocus: 'Alur pencucian industri, pemilahan linen & finishing',
  },
  industrial_manufacturing: {
    id: 'industrial_manufacturing',
    order: 4,
    group: 'industry_construction',
    groupLabel: SSW_GROUP_LABELS.industry_construction,
    ssw1Available: true,
    ssw2Available: true,
    examBlueprintStatus: 'verified',
    lastVerifiedDate: '2026-12',
    officialAgency: 'Ministry of Economy, Trade and Industry (METI)',
    visualFocus: 'Mesin produksi, alat ukur presisi & alur kontrol kualitas',
  },
  construction: {
    id: 'construction',
    order: 5,
    group: 'industry_construction',
    groupLabel: SSW_GROUP_LABELS.industry_construction,
    ssw1Available: true,
    ssw2Available: true,
    examBlueprintStatus: 'verified',
    lastVerifiedDate: '2026-12',
    officialAgency: 'Ministry of Land, Infrastructure, Transport and Tourism (MLIT) / JAC',
    visualFocus: 'Peralatan konstruksi, APD proyek, perancah & gambar kerja',
  },
  shipbuilding: {
    id: 'shipbuilding',
    order: 6,
    group: 'industry_construction',
    groupLabel: SSW_GROUP_LABELS.industry_construction,
    ssw1Available: true,
    ssw2Available: true,
    examBlueprintStatus: 'verified',
    lastVerifiedDate: '2026-12',
    officialAgency: 'Ministry of Land, Infrastructure, Transport and Tourism (MLIT)',
    visualFocus: 'Komponen lambung kapal, pengelasan & keselamatan maritim',
  },
  auto_maintenance: {
    id: 'auto_maintenance',
    order: 7,
    group: 'industry_construction',
    groupLabel: SSW_GROUP_LABELS.industry_construction,
    ssw1Available: true,
    ssw2Available: true,
    examBlueprintStatus: 'verified',
    lastVerifiedDate: '2026-12',
    officialAgency: 'MLIT / Japan Automobile Service Promotion Association (JASPA)',
    visualFocus: 'Komponen mesin kendaraan, inspeksi berkala & keselamatan bengkel',
  },
  aviation: {
    id: 'aviation',
    order: 8,
    group: 'transport_hospitality',
    groupLabel: SSW_GROUP_LABELS.transport_hospitality,
    ssw1Available: true,
    ssw2Available: true,
    examBlueprintStatus: 'verified',
    lastVerifiedDate: '2026-12',
    officialAgency: 'MLIT / Japan Aviation Exam Association',
    visualFocus: 'Operasional ground handling bandara, bagasi & keselamatan apron',
  },
  hospitality: {
    id: 'hospitality',
    order: 9,
    group: 'transport_hospitality',
    groupLabel: SSW_GROUP_LABELS.transport_hospitality,
    ssw1Available: true,
    ssw2Available: true,
    examBlueprintStatus: 'verified',
    lastVerifiedDate: '2026-12',
    officialAgency: 'Japan Tourism Agency (MLIT)',
    visualFocus: 'Front desk hotel, layanan tamu & koordinasi housekeeping',
  },
  auto_transport: {
    id: 'auto_transport',
    order: 10,
    group: 'transport_hospitality',
    groupLabel: SSW_GROUP_LABELS.transport_hospitality,
    ssw1Available: true,
    ssw2Available: false,
    examBlueprintStatus: 'practice_only',
    lastVerifiedDate: '2026-12',
    officialAgency: 'Ministry of Land, Infrastructure, Transport and Tourism (MLIT)',
    visualFocus: 'Inspeksi pra-operasi kendaraan, pengiriman & keselamatan jalan',
  },
  railway: {
    id: 'railway',
    order: 11,
    group: 'transport_hospitality',
    groupLabel: SSW_GROUP_LABELS.transport_hospitality,
    ssw1Available: true,
    ssw2Available: false,
    examBlueprintStatus: 'practice_only',
    lastVerifiedDate: '2026-12',
    officialAgency: 'Ministry of Land, Infrastructure, Transport and Tourism (MLIT)',
    visualFocus: 'Operasional stasiun, perawatan rel/kereta & keselamatan penumpang',
  },
  logistics_warehousing: {
    id: 'logistics_warehousing',
    order: 12,
    group: 'transport_hospitality',
    groupLabel: SSW_GROUP_LABELS.transport_hospitality,
    ssw1Available: true,
    ssw2Available: false,
    examBlueprintStatus: 'practice_only',
    lastVerifiedDate: '2026-12',
    officialAgency: 'Ministry of Land, Infrastructure, Transport and Tourism (MLIT)',
    visualFocus: 'Penerimaan barang, rak penyimpanan, picking & keselamatan gudang',
  },
  agriculture: {
    id: 'agriculture',
    order: 13,
    group: 'agriculture_food',
    groupLabel: SSW_GROUP_LABELS.agriculture_food,
    ssw1Available: true,
    ssw2Available: true,
    examBlueprintStatus: 'verified',
    lastVerifiedDate: '2026-12',
    officialAgency: 'Ministry of Agriculture, Forestry and Fisheries (MAFF)',
    visualFocus: 'Budidaya tanaman, rumah kaca, alat tani & keselamatan lahan',
  },
  fishery: {
    id: 'fishery',
    order: 14,
    group: 'agriculture_food',
    groupLabel: SSW_GROUP_LABELS.agriculture_food,
    ssw1Available: true,
    ssw2Available: true,
    examBlueprintStatus: 'verified',
    lastVerifiedDate: '2026-12',
    officialAgency: 'Fisheries Agency / MAFF',
    visualFocus: 'Operasi penangkapan ikan, akuakultur, rantai dingin & K3 laut',
  },
  manufacturing: {
    id: 'manufacturing',
    order: 15,
    group: 'agriculture_food',
    groupLabel: SSW_GROUP_LABELS.agriculture_food,
    ssw1Available: true,
    ssw2Available: true,
    examBlueprintStatus: 'verified',
    lastVerifiedDate: '2026-12',
    officialAgency: 'MAFF / OTAFF (Organization for Technical Skill Assessment)',
    visualFocus: 'Lini produksi makanan, sanitasi HACCP & deteksi benda asing',
  },
  food_service: {
    id: 'food_service',
    order: 16,
    group: 'agriculture_food',
    groupLabel: SSW_GROUP_LABELS.agriculture_food,
    ssw1Available: true,
    ssw2Available: true,
    examBlueprintStatus: 'verified',
    lastVerifiedDate: '2026-12',
    officialAgency: 'MAFF / OTAFF',
    visualFocus: 'Operasional dapur restoran, higienitas pangan & layanan pelanggan',
  },
  forestry: {
    id: 'forestry',
    order: 17,
    group: 'natural_resources',
    groupLabel: SSW_GROUP_LABELS.natural_resources,
    ssw1Available: true,
    ssw2Available: false,
    examBlueprintStatus: 'practice_only',
    lastVerifiedDate: '2026-12',
    officialAgency: 'Forestry Agency / MAFF',
    visualFocus: 'Pengelolaan hutan, penanaman pohon, gergaji mesin & K3 kehutanan',
  },
  timber_industry: {
    id: 'timber_industry',
    order: 18,
    group: 'natural_resources',
    groupLabel: SSW_GROUP_LABELS.natural_resources,
    ssw1Available: true,
    ssw2Available: false,
    examBlueprintStatus: 'practice_only',
    lastVerifiedDate: '2026-12',
    officialAgency: 'Forestry Agency / MAFF',
    visualFocus: 'Klasifikasi jenis kayu, mesin pemotongan & pengeringan kayu',
  },
  resource_circulation: {
    id: 'resource_circulation',
    order: 19,
    group: 'natural_resources',
    groupLabel: SSW_GROUP_LABELS.natural_resources,
    ssw1Available: true,
    ssw2Available: false,
    examBlueprintStatus: 'practice_only',
    lastVerifiedDate: '2026-12',
    officialAgency: 'Ministry of the Environment / Immigration Services Agency',
    visualFocus: 'Pemilahan material daur ulang, klasifikasi limbah & K3 fasilitas',
  },
};

export interface SswCompletenessRow {
  component: string;
  status: 'Complete' | 'Partial' | 'Verified' | 'Practice Only' | 'Not Started';
  detail: string;
}

export function computeSswFieldCompleteness(sector: SswSectorData): SswCompletenessRow[] {
  const meta = SSW_CATALOG_META[sector.id];
  const totalTerms = sector.chapters.reduce((s, c) => s + c.keyTerms.length, 0);
  const diagramCount = sector.chapters.filter((c) => Boolean(c.visualDiagram)).length;
  const safetyCount = sector.chapters.filter((c) => c.category === 'keterampilan').length;
  const totalPracticeQ = sector.chapters.reduce((s, c) => s + c.practiceQuestions.length, 0);

  return [
    {
      component: 'Field Overview',
      status: sector.overview.workEnvironment && sector.overview.mainDuties.length > 0 ? 'Complete' : 'Not Started',
      detail: `${sector.overview.mainDuties.length} tugas utama`,
    },
    {
      component: 'Curriculum & Lessons',
      status: sector.chapters.length >= 3 ? 'Complete' : sector.chapters.length > 0 ? 'Partial' : 'Not Started',
      detail: `${sector.chapters.length} bab terstruktur`,
    },
    {
      component: 'Technical Diagrams & Visual',
      status: diagramCount >= 2 ? 'Complete' : diagramCount > 0 ? 'Partial' : 'Not Started',
      detail: `${diagramCount} diagram alur/tabel`,
    },
    {
      component: 'Field Vocabulary',
      status: totalTerms >= 8 ? 'Complete' : totalTerms > 0 ? 'Partial' : 'Not Started',
      detail: `${totalTerms} istilah kerja`,
    },
    {
      component: 'Safety Materials (K3)',
      status: safetyCount > 0 ? 'Complete' : 'Not Started',
      detail: `${safetyCount} modul K3`,
    },
    {
      component: 'Practice Questions',
      status: totalPracticeQ >= 4 ? 'Complete' : totalPracticeQ > 0 ? 'Partial' : 'Not Started',
      detail: `${totalPracticeQ} soal bab`,
    },
    {
      component: 'Exam Blueprint',
      status: meta?.examBlueprintStatus === 'verified' ? 'Verified' : 'Practice Only',
      detail: `${sector.examSimulation.questions.length} soal simulasi`,
    },
  ];
}

export interface SswFieldInventorySummary {
  fieldId: SswSectorId;
  chapters: number;
  levelsCovered: number;
  terms: number;
  dialogues: number;
  practiceQuestions: number;
  simQuestions: number;
  overallStatus: SswAuditStatus;
}

export function auditSswFieldInventory(sector: SswSectorData): SswFieldInventorySummary {
  const levels = new Set(sector.chapters.map((c) => getChapterCurriculumLevel(c)));
  const terms = sector.chapters.reduce((s, c) => s + c.keyTerms.length, 0);
  const dialogues = sector.chapters.filter(
    (c) => Boolean(c.workplaceCaseStudy?.dialogue && c.workplaceCaseStudy.dialogue.length > 0)
  ).length;
  const practiceQuestions = sector.chapters.reduce((s, c) => s + c.practiceQuestions.length, 0);
  const simQuestions = sector.examSimulation.questions.length;

  const isComplete =
    sector.chapters.length >= 4 &&
    levels.size >= 4 &&
    terms >= 12 &&
    dialogues >= 1 &&
    practiceQuestions >= 4 &&
    simQuestions >= 2;

  return {
    fieldId: sector.id,
    chapters: sector.chapters.length,
    levelsCovered: levels.size,
    terms,
    dialogues,
    practiceQuestions,
    simQuestions,
    overallStatus: isComplete ? 'Complete' : 'Incomplete',
  };
}
