export type InterviewType =
  | 'general'
  | 'self_intro'
  | 'motivation'
  | 'part_time'
  | 'japanese_company'
  | 'internship';

export type InterviewLevel = 'N5' | 'N4' | 'N3' | 'N2' | 'N1';
export type InterviewDifficulty = 'Beginner' | 'Intermediate' | 'Advanced' | 'Professional';
export type InterviewMode = 'text' | 'voice';
export type InterviewDuration = 'short' | 'standard' | 'extended';

export interface InterviewQuestionItem {
  id: string;
  type: InterviewType;
  minLevel: InterviewLevel;
  questionJp: string;
  questionId: string;
  keywords: string[];
  samplePoliteJp: string;
  vocabTip: { word: string; meaningId: string };
}

export const INTERVIEW_TYPE_OPTIONS: Array<{
  id: InterviewType;
  label: string;
  jpLabel: string;
  description: string;
}> = [
  {
    id: 'general',
    label: 'General Job Interview',
    jpLabel: '一般面接',
    description: 'Pertanyaan wawancara kerja umum mengenai pengalaman, kelebihan, dan rencana kerja.',
  },
  {
    id: 'self_intro',
    label: 'Self Introduction',
    jpLabel: '自己紹介',
    description: 'Latihan perkenalan diri yang sopan, terstruktur, dan berkesan.',
  },
  {
    id: 'motivation',
    label: 'Motivation for Applying',
    jpLabel: '志望動機',
    description: 'Menjelaskan alasan melamar dan kontribusi yang dapat diberikan kepada perusahaan.',
  },
  {
    id: 'part_time',
    label: 'Part-Time Job Interview',
    jpLabel: 'アルバイト面接',
    description: 'Simulasi wawancara kerja paruh waktu (konbini, restoran, atau layanan pelanggan).',
  },
  {
    id: 'japanese_company',
    label: 'Japanese Company Interview',
    jpLabel: '日本企業・特定技能面接',
    description: 'Wawancara formal perusahaan Jepang / SSW dengan penekanan pada Keigo dan budaya kerja.',
  },
  {
    id: 'internship',
    label: 'Internship Interview',
    jpLabel: 'インターンシップ面接',
    description: 'Simulasi wawancara program magang di Jepang mengenai tujuan belajar dan kesiapan adaptasi.',
  },
];

export const INTERVIEW_DURATION_META: Record<InterviewDuration, { label: string; count: number; desc: string }> = {
  short: { label: 'Short Session', count: 3, desc: '3 pertanyaan inti (±3 menit)' },
  standard: { label: 'Standard Session', count: 5, desc: '5 pertanyaan bertahap (±6 menit)' },
  extended: { label: 'Extended Session', count: 7, desc: '7 pertanyaan mendalam (±10 menit)' },
};

export const INTERVIEW_QUESTION_BANK: InterviewQuestionItem[] = [
  // Self Introduction
  {
    id: 'si-1',
    type: 'self_intro',
    minLevel: 'N5',
    questionJp: 'まず、自己紹介をお願いします。',
    questionId: 'Pertama, silakan perkenalkan diri Anda.',
    keywords: ['です', 'ます', 'よろしく', '名前', 'なまえ', '申します', 'から', '来'],
    samplePoliteJp: 'はじめまして。アリと申します。インドネシアから参りました。日本語を一年間勉強しています。よろしくお願いいたします。',
    vocabTip: { word: '申します (もうします)', meaningId: 'Bentuk sopan (Kenjougo) dari 言います untuk menyebut nama.' },
  },
  {
    id: 'si-2',
    type: 'self_intro',
    minLevel: 'N5',
    questionJp: 'あなたの長所と短所を教えてください。',
    questionId: 'Tolong ceritakan kelebihan dan kekurangan Anda.',
    keywords: ['長所', '短所', 'です', 'ます', 'まじめ', '努力', '気をつけ'],
    samplePoliteJp: '私の長所は、何事にも真面目に取り組むことです。短所は少し緊張しやすいところですが、事前によく準備するようにしています。',
    vocabTip: { word: '長所 / 短所 (ちょうしょ / たんしょ)', meaningId: 'Kelebihan / Kekurangan diri.' },
  },
  {
    id: 'si-3',
    type: 'self_intro',
    minLevel: 'N4',
    questionJp: 'これまでの経験や勉強してきたことについて話してください。',
    questionId: 'Ceritakan tentang pengalaman atau hal yang sudah Anda pelajari selama ini.',
    keywords: ['経験', '勉強', '仕事', '学校', 'ました', 'ます', 'です'],
    samplePoliteJp: '大学では情報技術を学び、卒業後はチームでシステム開発の仕事を経験いたしました。',
    vocabTip: { word: '経験 (けいけん)', meaningId: 'Pengalaman.' },
  },
  {
    id: 'si-4',
    type: 'self_intro',
    minLevel: 'N3',
    questionJp: '趣味や休日の過ごし方を教えていただけますか。',
    questionId: 'Bisakah Anda ceritakan hobi atau cara menghabiskan hari libur?',
    keywords: ['趣味', '休み', '休日', 'ます', 'です', '好き'],
    samplePoliteJp: '休日は日本語のニュースを読んだり、ジョギングをしたりして心身を整えています。',
    vocabTip: { word: '過ごす (すごす)', meaningId: 'Menghabiskan (waktu).' },
  },

  // Motivation
  {
    id: 'mo-1',
    type: 'motivation',
    minLevel: 'N5',
    questionJp: 'なぜ当社に応募しましたか。志望動機を教えてください。',
    questionId: 'Mengapa Anda melamar ke perusahaan kami? Jelaskan motivasi Anda.',
    keywords: ['会社', '御社', '興味', '貢献', '働き', 'ます', 'です', 'たい'],
    samplePoliteJp: '御社の丁寧なサービスに強く魅力を感じ、私のこれまでの経験を活かして貢献したいと考え応募いたしました。',
    vocabTip: { word: '志望動機 (しぼうどうき)', meaningId: 'Motivasi / alasan melamar.' },
  },
  {
    id: 'mo-2',
    type: 'motivation',
    minLevel: 'N4',
    questionJp: 'どうして日本で働きたいと思いましたか。',
    questionId: 'Mengapa Anda ingin bekerja di Jepang?',
    keywords: ['日本', '技術', '文化', '学び', '働き', 'たい', 'ます', 'です'],
    samplePoliteJp: '日本の高い品質管理とチームワークを現場で学び、長く活躍したいと思ったからです。',
    vocabTip: { word: '活躍する (かつやくする)', meaningId: 'Berkontribusi secara aktif.' },
  },
  {
    id: 'mo-3',
    type: 'motivation',
    minLevel: 'N3',
    questionJp: '入社後、どのようなことで会社に貢献できますか。',
    questionId: 'Setelah bergabung, hal apa yang bisa Anda kontribusikan untuk perusahaan?',
    keywords: ['貢献', '活かし', '頑張り', '努力', 'ます', 'です', 'でき'],
    samplePoliteJp: 'これまでの接客経験と語学力を活かし、お客様にも同僚にも信頼される存在になりたいです。',
    vocabTip: { word: '貢献 (こうけん)', meaningId: 'Kontribusi.' },
  },

  // General
  {
    id: 'ge-1',
    type: 'general',
    minLevel: 'N5',
    questionJp: '仕事をするとき、一番大切にしていることは何ですか。',
    questionId: 'Saat bekerja, hal apa yang paling Anda utamakan?',
    keywords: ['大切', '時間', '約束', 'チーム', '丁寧', '確認', 'ます', 'です'],
    samplePoliteJp: '時間を守ることと、分からないことがあればすぐに確認することを一番大切にしています。',
    vocabTip: { word: '確認する (かくにんする)', meaningId: 'Memastikan / mengonfirmasi.' },
  },
  {
    id: 'ge-2',
    type: 'general',
    minLevel: 'N4',
    questionJp: 'チームで協力して何かを達成した経験はありますか。',
    questionId: 'Apakah Anda punya pengalaman bekerja sama dalam tim untuk mencapai sesuatu?',
    keywords: ['チーム', '協力', '一緒', '話', 'まし', 'ます', 'です'],
    samplePoliteJp: 'はい、前職では仲間と毎日進捗を共有し、納期どおりにプロジェクトを完了させました。',
    vocabTip: { word: '協力 (きょうりょく)', meaningId: 'Kerja sama.' },
  },
  {
    id: 'ge-3',
    type: 'general',
    minLevel: 'N4',
    questionJp: '仕事で失敗したり、困ったりしたときはどうしますか。',
    questionId: 'Apa yang Anda lakukan ketika mengalami kegagalan atau kesulitan dalam pekerjaan?',
    keywords: ['相談', '報告', '謝', '原因', '確認', 'ます', 'です'],
    samplePoliteJp: 'すぐに上司へ報告・相談し、原因を確認した上で同じミスを繰り返さないよう対策を取ります。',
    vocabTip: { word: '報告・相談 (ほうこく・そうだん)', meaningId: 'Melapor dan berkonsultasi (bagian dari Hou-Ren-Sou).' },
  },
  {
    id: 'ge-4',
    type: 'general',
    minLevel: 'N3',
    questionJp: 'これから5年間でどのようなキャリアを目指していますか。',
    questionId: 'Karier seperti apa yang ingin Anda capai dalam 5 tahun ke depan?',
    keywords: ['目標', '成長', '日本語', 'スキル', 'ます', 'です', 'たい'],
    samplePoliteJp: 'まずは現場の業務を確実に覚え、3年後には後輩の指導もできる存在を目指しています。',
    vocabTip: { word: '目指す (めざす)', meaningId: 'Menuju / menargetkan.' },
  },

  // Part-Time
  {
    id: 'pt-1',
    type: 'part_time',
    minLevel: 'N5',
    questionJp: '週に何日くらい、どの時間帯にシフトに入れますか。',
    questionId: 'Kira-kira berapa hari seminggu dan di jam berapa Anda bisa masuk shift?',
    keywords: ['日', '曜日', '時', '時間', '午前', '午後', 'でき', 'ます', 'です'],
    samplePoliteJp: '平日の午後から夜まで、週に3日から4日ほどシフトに入ることができます。',
    vocabTip: { word: 'シフトに入る', meaningId: 'Masuk jadwal kerja shift.' },
  },
  {
    id: 'pt-2',
    type: 'part_time',
    minLevel: 'N5',
    questionJp: 'アルバイトの経験はありますか。もしあれば、どんな仕事でしたか。',
    questionId: 'Apakah Anda pernah bekerja paruh waktu sebelumnya? Jika pernah, pekerjaan apa itu?',
    keywords: ['アルバイト', '経験', 'あり', 'ない', '店', '接客', 'ます', 'です'],
    samplePoliteJp: 'はい、飲食店で半年間ホールスタッフのアルバイトをしたことがあります。',
    vocabTip: { word: '接客 (せっきゃく)', meaningId: 'Melayani pelanggan.' },
  },
  {
    id: 'pt-3',
    type: 'part_time',
    minLevel: 'N4',
    questionJp: 'お客様に日本語で丁寧に対応する自信はありますか。',
    questionId: 'Apakah Anda percaya diri untuk melayani pelanggan dengan bahasa Jepang yang sopan?',
    keywords: ['はい', '頑張', '丁寧', '練習', '笑顔', 'ます', 'です'],
    samplePoliteJp: 'はい、基本的な接客表現を練習しており、笑顔で丁寧に対応できるよう努めます。',
    vocabTip: { word: '対応 (たいおう)', meaningId: 'Penanganan / pelayanan.' },
  },

  // Japanese Company / SSW
  {
    id: 'jc-1',
    type: 'japanese_company',
    minLevel: 'N4',
    questionJp: '「報連相」（報告・連絡・相談）についてどう考えますか。',
    questionId: 'Bagaimana pendapat Anda mengenai "Hou-Ren-Sou" (Lapor, Hubungi, Konsultasi)?',
    keywords: ['報告', '連絡', '相談', '大切', 'ミス', '防ぐ', 'ます', 'です'],
    samplePoliteJp: '職場でのミスを防ぎ、安全かつ効率よく仕事を進めるために欠かせない基本だと考えています。',
    vocabTip: { word: '報連相 (ほうれんそう)', meaningId: 'Prinsip komunikasi kerja Jepang: 報告・連絡・相談.' },
  },
  {
    id: 'jc-2',
    type: 'japanese_company',
    minLevel: 'N4',
    questionJp: '日本の職場のルールや安全規則を守るために気をつけていることはありますか。',
    questionId: 'Apakah ada hal yang Anda perhatikan untuk mematuhi aturan dan keselamatan kerja di Jepang?',
    keywords: ['安全', 'ルール', '確認', '守', '整理', '整頓', 'ます', 'です'],
    samplePoliteJp: '指差し確認と整理整頓を徹底し、分からない指示は必ずその場で確認いたします。',
    vocabTip: { word: '整理整頓 (せいりせいとん)', meaningId: 'Merapikan dan menata tempat kerja (bagian dari 5S).' },
  },
  {
    id: 'jc-3',
    type: 'japanese_company',
    minLevel: 'N3',
    questionJp: '文化や言葉の違いで大変なことがあったら、どのように乗り越えますか。',
    questionId: 'Jika menemui kesulitan karena perbedaan budaya atau bahasa, bagaimana Anda mengatasinya?',
    keywords: ['文化', '勉強', '質問', 'メモ', '努力', '周囲', 'ます', 'です'],
    samplePoliteJp: '毎日メモを取りながら新しい言葉を覚え、周囲の方と積極的にコミュニケーションを取って乗り越えます。',
    vocabTip: { word: '乗り越える (のりこえる)', meaningId: 'Mengatasi / melewati rintangan.' },
  },
  {
    id: 'jc-4',
    type: 'japanese_company',
    minLevel: 'N5',
    questionJp: '最後に、当社に何か質問はありますか。',
    questionId: 'Terakhir, apakah ada pertanyaan yang ingin Anda ajukan kepada perusahaan kami?',
    keywords: ['質問', '入社', '準備', 'よろしく', 'お願い', 'ます', 'です'],
    samplePoliteJp: '入社までに事前に勉強しておくべき専門用語があれば、ぜひ教えていただけますでしょうか。',
    vocabTip: { word: '専門用語 (せんもんようご)', meaningId: 'Istilah khusus / teknis bidang kerja.' },
  },

  // Internship Interview
  {
    id: 'in-1',
    type: 'internship',
    minLevel: 'N4',
    questionJp: 'このインターンシップに応募した理由と、学びたいことを教えてください。',
    questionId: 'Jelaskan alasan Anda melamar program magang ini dan hal yang ingin Anda pelajari.',
    keywords: ['インターン', '学び', '経験', '興味', '実務', 'ます', 'です'],
    samplePoliteJp: '現場での実務プロセスを直接学び、今後のキャリアに活かしたいと考え応募いたしました。',
    vocabTip: { word: '実務 (じつむ)', meaningId: 'Praktik kerja nyata di lapangan.' },
  },
  {
    id: 'in-2',
    type: 'internship',
    minLevel: 'N4',
    questionJp: 'インターンシップ期間中、どのような姿勢で業務に取り組みたいですか。',
    questionId: 'Selama masa magang, dengan sikap seperti apa Anda ingin menjalani pekerjaan?',
    keywords: ['積極的', '質問', 'メモ', '学ぶ', '挨拶', 'ます', 'です'],
    samplePoliteJp: '分からないことは積極的に質問し、メモを取りながら毎日成長できるよう取り組みたいです。',
    vocabTip: { word: '積極的 (せっきょくてき)', meaningId: 'Proaktif / berinisiatif.' },
  },
  {
    id: 'in-3',
    type: 'internship',
    minLevel: 'N3',
    questionJp: '学校やこれまでの活動で学んだことを、この現場でどう活かせますか。',
    questionId: 'Bagaimana Anda dapat menerapkan hal yang sudah dipelajari di sekolah atau kegiatan sebelumnya?',
    keywords: ['学校', '専門', 'チーム', '活かし', '基礎', 'ます', 'です'],
    samplePoliteJp: '学校で身につけた基礎知識とチームワークを活かし、周囲と協力しながら作業を進めます。',
    vocabTip: { word: '基礎知識 (きそちしき)', meaningId: 'Pengetahuan dasar.' },
  },
];
