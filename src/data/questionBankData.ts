export type BankSkill = 'vocabulary' | 'kanji' | 'grammar' | 'reading' | 'listening';
export type BankLevel = 'N5' | 'N4' | 'N3' | 'N2' | 'N1';

export interface BankQuestion {
  id: string;
  level: BankLevel;
  skill: BankSkill;
  difficulty: 'mudah' | 'sedang' | 'sulit';
  question: string;
  audioText?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const QUESTION_BANK_DATA: BankQuestion[] = [
  {
    id: 'qb-n5-voc-1',
    level: 'N5',
    skill: 'vocabulary',
    difficulty: 'mudah',
    question: 'Arti kata 「図書館 (としょかん)」 adalah...',
    options: ['Rumah sakit', 'Perpustakaan', 'Stasiun', 'Kantor pos'],
    correctIndex: 1,
    explanation: '図書館 (toshokan) berarti perpustakaan.',
  },
  {
    id: 'qb-n5-kan-1',
    level: 'N5',
    skill: 'kanji',
    difficulty: 'mudah',
    question: 'Bacaan yang tepat untuk Kanji 「毎日」 adalah...',
    options: ['まいにち', 'まいしゅう', 'まいつき', 'まいとし'],
    correctIndex: 0,
    explanation: '毎 (setiap) + 日 (hari) dibaca まいにち (mainichi).',
  },
  {
    id: 'qb-n4-grm-1',
    level: 'N4',
    skill: 'grammar',
    difficulty: 'sedang',
    question: 'Pilih partikel/pola yang tepat: 日本語が 話せる（　　）、毎日 練習しています。',
    options: ['ために', 'ように', 'ことに', 'ものに'],
    correctIndex: 1,
    explanation: 'Kata kerja potensial (話せる = bisa berbicara) dipasangkan dengan ように untuk menyatakan tujuan.',
  },
  {
    id: 'qb-n4-kan-1',
    level: 'N4',
    skill: 'kanji',
    difficulty: 'sedang',
    question: 'Kanji untuk kata 「うみ (laut)」 adalah...',
    options: ['池', '川', '海', '湖'],
    correctIndex: 2,
    explanation: '海 (うみ / カイ) berarti laut.',
  },
  {
    id: 'qb-n3-grm-1',
    level: 'N3',
    skill: 'grammar',
    difficulty: 'sedang',
    question: 'Lengkapi kalimat: 嫌いな（　　）が、今は お腹がいっぱいです。',
    options: ['わけがない', 'わけではない', 'はずがない', 'ことはない'],
    correctIndex: 1,
    explanation: '「わけではない」 berarti "bukan berarti bahwa..." (meluruskan kesalahpahaman).',
  },
  {
    id: 'qb-n3-rdg-1',
    level: 'N3',
    skill: 'reading',
    difficulty: 'sedang',
    question: 'Dalam kalimat 「会議の時間が変更になった」, apa arti 「変更 (へんこう)」?',
    options: ['Pembatalan', 'Perubahan', 'Penundaan', 'Konfirmasi'],
    correctIndex: 1,
    explanation: '変更 (henkou) berarti perubahan.',
  },
  {
    id: 'qb-n2-grm-1',
    level: 'N2',
    skill: 'grammar',
    difficulty: 'sulit',
    question: 'Pilih pola formal yang tepat: 新しいプロジェクトを始める（　　）、一言ご挨拶申し上げます。',
    options: ['にあたって', 'にくらべて', 'にとって', 'にかわって'],
    correctIndex: 0,
    explanation: '「～にあたって」 dipakai untuk menyatakan "pada kesempatan / menjelang dimulainya acara atau proyek penting".',
  },
  {
    id: 'qb-n1-grm-1',
    level: 'N1',
    skill: 'grammar',
    difficulty: 'sulit',
    question: 'Pilih ungkapan yang tepat: 台風の影響で、予定の変更を（　　）。',
    options: ['余儀なくされた', '余儀なくした', '問わずにした', '兼ねていた'],
    correctIndex: 0,
    explanation: '「を余儀なくされる」 berarti "terpaksa harus (melakukan sesuatu) karena keadaan mendesak".',
  },
  {
    id: 'qb-n5-lst-1',
    level: 'N5',
    skill: 'listening',
    difficulty: 'mudah',
    question: 'Dengarkan audio berikut lalu pilih arti yang sesuai:',
    audioText: 'すみません、駅はどこですか。',
    options: ['Permisi, stasiun di mana?', 'Permisi, sekarang jam berapa?', 'Maaf, kereta sudah berangkat.', 'Terima kasih atas bantuannya.'],
    correctIndex: 0,
    explanation: '「駅はどこですか」 (eki wa doko desu ka) menanyakan lokasi stasiun.',
  },
];
