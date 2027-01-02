// ============================================================================
// SSW (SPECIFIED SKILLED WORKER / TOKUTEI GINOU) TYPES — ZENORA
// ============================================================================

export type SswSectorId =
  | 'kaigo'
  | 'building_cleaning'
  | 'linen_supply'
  | 'industrial_manufacturing'
  | 'construction'
  | 'shipbuilding'
  | 'auto_maintenance'
  | 'aviation'
  | 'hospitality'
  | 'auto_transport'
  | 'railway'
  | 'logistics_warehousing'
  | 'agriculture'
  | 'fishery'
  | 'manufacturing'
  | 'food_service'
  | 'forestry'
  | 'timber_industry'
  | 'resource_circulation';

export type SswFieldGroup =
  | 'care_facility'
  | 'industry_construction'
  | 'transport_hospitality'
  | 'agriculture_food'
  | 'natural_resources';

export type SswCategoryType = 
  | 'pengenalan'      // A. Pengenalan Bidang & Lingkungan Kerja
  | 'kosakata'        // B. Kosakata Khusus Pekerjaan & Situasi Kerja
  | 'komunikasi'      // C. Komunikasi di Tempat Kerja (Instruksi, Keigo, Ho-Ren-So)
  | 'keterampilan'    // D. Pengetahuan & Keterampilan Kerja (K3, SOP, Teknis)
  | 'persiapan_ujian';// E. Persiapan Ujian (Kisi-kisi, Contoh Soal & Pembahasan)

export type SswCurriculumLevel =
  | 'level_1_foundation'
  | 'level_2_basic'
  | 'level_3_technical'
  | 'level_4_exam';

export type SswAuditStatus = 'Complete' | 'Incomplete' | 'Outdated' | 'Inaccurate' | 'Missing' | 'Draft';

export interface SswVocabItem {
  id: string;
  kanji: string;
  kana: string;
  romaji: string;
  arti: string;
  categoryTag?: string;
  exampleSentence?: {
    jp: string;
    kana: string;
    romaji: string;
    id: string;
  };
}

export interface SswDialogueItem {
  speaker: string;
  role: string;
  japanese: string;
  kana: string;
  romaji: string;
  indonesian: string;
}

export interface SswQuizQuestion {
  id: string;
  questionNumber: number;
  questionText: string;
  situation?: string;
  passageText?: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
  translation?: string;
}

export interface SswKeyTerm {
  japanese: string;
  kana: string;
  romaji: string;
  indonesian: string;
  note?: string;
}

export interface SswVisualDiagram {
  title: string;
  subtitle?: string;
  type: 'steps' | 'table' | 'cards' | 'warning' | 'grid';
  items: {
    label: string;
    description: string;
    highlight?: string;
    badge?: string;
  }[];
}

export interface SswIllustration {
  title: string;
  japaneseTitle?: string;
  caption: string;
  url: string;
  tag?: string;
}

export interface SswGrammarNote {
  pattern: string;
  meaning: string;
  exampleJp: string;
  exampleId: string;
}

export interface SswLessonChapter {
  id: string;
  sectorId: SswSectorId;
  category: SswCategoryType;
  curriculumLevel?: SswCurriculumLevel;
  chapterNumber: number;
  title: string;
  japaneseTitle: string;
  estimatedMinutes: number;
  objectives: string[];
  contentExplanation: string; // Penjelasan materi komprehensif Bahasa Indonesia
  keyTerms: SswKeyTerm[];
  grammarNotes?: SswGrammarNote[];
  commonMistakes?: string[];
  illustrations?: SswIllustration[];
  workplaceCaseStudy?: {
    title: string;
    scenario: string;
    dialogue?: SswDialogueItem[];
    takeaway: string;
  };
  visualDiagram?: SswVisualDiagram;
  importantPoints: string[];
  summary: string;
  practiceQuestions: SswQuizQuestion[];
  officialReference: {
    source: string;
    agency: string;
    documentTitle: string;
  };
}

export interface SswSectorOverview {
  workEnvironment: string;
  mainDuties: string[];
  technicalExamName: string;
  examOrganizer: string;
  passRequirement: string;
  salaryInsight?: string;
}

export interface SswSectorData {
  id: SswSectorId;
  name: string;
  japaneseName: string;
  romajiName: string;
  iconName: string;
  tagline: string;
  badge: string;
  badgeColor: string;
  fieldGroup?: SswFieldGroup;
  ssw1Available?: boolean;
  ssw2Available?: boolean;
  examBlueprintStatus?: 'verified' | 'practice_only';
  lastVerifiedDate?: string;
  overview: SswSectorOverview;
  officialReferences: {
    title: string;
    agency: string;
    description: string;
  }[];
  chapters: SswLessonChapter[];
  examSimulation: {
    title: string;
    subtitle: string;
    timeMinutes: number;
    passingScorePercentage: number;
    questions: SswQuizQuestion[];
  };
}

// SSW Source Verification & Video-Based Learning Types
export type SswSourceOriginType =
  | 'official_government'
  | 'ssw_mandiri_reference'
  | 'zenora_original'
  | 'zenora_practice';

export type SswAccessStatus =
  | 'public_open'
  | 'requires_login_or_permission'
  | 'verified_summary';

export type SswLicenseStatus =
  | 'official_public_reference'
  | 'external_link_only'
  | 'licensed_embed'
  | 'zenora_original_content';

export interface SswSourceReferenceMeta {
  id: string;
  sourceName: string;
  sourceUrl: string;
  originType: SswSourceOriginType;
  fieldScope: SswSectorId | 'general_ssw';
  referenceTitle: string;
  checkedDate: string;
  accessStatus: SswAccessStatus;
  licenseStatus: SswLicenseStatus;
  verificationStatus: 'verified' | 'pending_access';
  zenoraVersion: string;
  attribution: string;
  accessNote: string;
}

export interface SswVideoResource {
  id: string;
  title: string;
  description: string;
  sectorIds: SswSectorId[];
  chapterIds: string[];
  learningStage: SswCurriculumLevel;
  sourceRefId: string;
  externalUrl: string;
  embedUrl?: string;
  learningObjectives: string[];
  companionStudy: {
    topicIntro: string;
    keyConcepts: string[];
    technicalKnowledge: string[];
    summary: string;
    commonMistakes: string[];
  };
  keyTerms: SswKeyTerm[];
  postWatchQuestions: SswQuizQuestion[];
}

export type SswResourceVerificationStatus =
  | 'VERIFIED OFFICIAL'
  | 'VERIFIED SUPPLEMENTARY'
  | 'PERMISSION REQUIRED'
  | 'EXTERNAL LINK ONLY'
  | 'ACCESS RESTRICTED'
  | 'OUTDATED'
  | 'NOT FOUND';

export type SswResourceCategory =
  | 'textbook_id'
  | 'textbook_jp'
  | 'video'
  | 'audio'
  | 'technical'
  | 'safety'
  | 'exam_guideline'
  | 'language_foundation';

export interface SswResourceEntry {
  id: string;
  title: string;
  sectorId: SswSectorId | 'general_foundation';
  organization: string;
  originalUrl: string;
  resourceType: SswResourceCategory;
  language: 'Indonesian' | 'Japanese' | 'English' | 'Multilingual';
  publishedOrEdition: string;
  version: string;
  lastVerifiedDate: string;
  accessStatus: SswAccessStatus;
  copyrightStatus: string;
  licenseInfo: string;
  verificationStatus: SswResourceVerificationStatus;
  originType: SswSourceOriginType;
  notes: string;
}

// User SSW Progress State
export interface SswUserProgress {
  completedLessonIds: string[];
  completedVideoIds?: string[];
  lastActiveSectorId: SswSectorId;
  lastActiveChapterId?: string;
  quizScores: Record<string, {
    score: number;
    total: number;
    percentage: number;
    date: string;
  }>;
}
