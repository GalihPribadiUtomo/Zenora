import { GRAMMAR_DATA } from '../data/grammarData';
import { KOTOBA_DATA } from '../data/kotobaData';
import { KANJI_DATA } from '../data/kanjiData';

export interface TutorResponse {
  answer: string;
  source: 'verified-curriculum' | 'ai-backend';
  relatedItems: { label: string; detail: string }[];
}

export interface ConversationScenario {
  id: string;
  title: string;
  level: 'N5' | 'N4' | 'N3';
  turns: {
    partnerJp: string;
    partnerRomaji: string;
    partnerId: string;
    choices: {
      jp: string;
      romaji: string;
      id: string;
      feedback: string;
    }[];
  }[];
}

export const CONVERSATION_SCENARIOS: ConversationScenario[] = [
  {
    id: 'conv-station',
    title: 'Bertanya Arah di Stasiun',
    level: 'N5',
    turns: [
      {
        partnerJp: 'すみません、切符売り場はどこですか。',
        partnerRomaji: 'Sumimasen, kippu uriba wa doko desu ka.',
        partnerId: 'Permisi, loket tiket ada di mana ya?',
        choices: [
          {
            jp: 'あそこです。階段の右にあります。',
            romaji: 'Asoko desu. Kaidan no migi ni arimasu.',
            id: 'Di sebelah sana. Ada di sebelah kanan tangga.',
            feedback: 'Tepat dan sopan untuk menunjukkan lokasi.',
          },
          {
            jp: '毎日電車で行きます。',
            romaji: 'Mainichi densha de ikimasu.',
            id: 'Setiap hari pergi naik kereta.',
            feedback: 'Kurang sesuai karena lawan bicara menanyakan lokasi loket tiket.',
          },
        ],
      },
    ],
  },
  {
    id: 'conv-restaurant',
    title: 'Memesan Makanan di Restoran',
    level: 'N5',
    turns: [
      {
        partnerJp: 'いらっしゃいませ。ご注文はお決まりですか。',
        partnerRomaji: 'Irasshaimase. Gochuumon wa okimari desu ka.',
        partnerId: 'Selamat datang. Sudah memutuskan pesanannya?',
        choices: [
          {
            jp: 'はい、ラーメンを一つお願いします。',
            romaji: 'Hai, raamen o hitotsu onegaishimasu.',
            id: 'Ya, tolong satu ramen.',
            feedback: 'Sempurna! Bentuk 「～をお願いします」 sangat natural saat memesan.',
          },
          {
            jp: 'いくらですか。',
            romaji: 'Ikura desu ka.',
            id: 'Berapa harganya?',
            feedback: 'Boleh untuk bertanya harga, tetapi belum menyebutkan pesanan.',
          },
        ],
      },
    ],
  },
  {
    id: 'conv-ssw-workplace',
    title: 'Melapor ke Atasan di Tempat Kerja (SSW)',
    level: 'N4',
    turns: [
      {
        partnerJp: '午後の作業はもう終わりましたか。',
        partnerRomaji: 'Gogo no sagyou wa mou owarimashita ka.',
        partnerId: 'Apakah pekerjaan sore ini sudah selesai?',
        choices: [
          {
            jp: 'はい、ただいま終わりました。確認をお願いします。',
            romaji: 'Hai, tadaima owarimashita. Kakunin o onegaishimasu.',
            id: 'Ya, baru saja selesai. Mohon diperiksa.',
            feedback: 'Sangat baik! Prinsip Hou-Ren-Sou (lapor & minta konfirmasi) diterapkan dengan tepat.',
          },
          {
            jp: 'まだです。あと三十分かかります。',
            romaji: 'Mada desu. Ato sanjuppun kakarimasu.',
            id: 'Belum. Masih butuh 30 menit lagi.',
            feedback: 'Baik! Memberikan estimasi waktu saat belum selesai sangat profesional.',
          },
        ],
      },
    ],
  },
];

let lastRequestTime = 0;

export function queryLocalCurriculumTutor(query: string): TutorResponse {
  const q = query.trim().toLowerCase();
  if (!q) {
    return {
      answer: 'Silakan ketik kata bahasa Jepang, Kanji, atau pola tata bahasa (mis. "ます", "図書館", "ように") untuk mencari penjelasan terverifikasi dari kurikulum ZENORA.',
      source: 'verified-curriculum',
      relatedItems: [],
    };
  }

  const grammarMatches = GRAMMAR_DATA.filter(
    (g) =>
      g.pattern.toLowerCase().includes(q) ||
      g.reading.toLowerCase().includes(q) ||
      g.meaning.toLowerCase().includes(q) ||
      g.explanation.toLowerCase().includes(q)
  ).slice(0, 2);

  const kanjiMatches = KANJI_DATA.filter(
    (k) =>
      k.kanji.includes(query.trim()) ||
      k.meaning.toLowerCase().includes(q) ||
      k.onyomi.toLowerCase().includes(q) ||
      k.kunyomi.toLowerCase().includes(q)
  ).slice(0, 3);

  const kotobaMatches = KOTOBA_DATA.filter(
    (w) =>
      w.kanji.includes(query.trim()) ||
      w.kana.includes(query.trim()) ||
      w.romaji.toLowerCase().includes(q) ||
      w.arti.toLowerCase().includes(q)
  ).slice(0, 3);

  const relatedItems: { label: string; detail: string }[] = [];

  for (const g of grammarMatches) {
    relatedItems.push({
      label: `Tata Bahasa ${g.level}: ${g.pattern}`,
      detail: `${g.meaning} — ${g.explanation} (Konjugasi: ${g.conjugationRule})`,
    });
  }
  for (const k of kanjiMatches) {
    relatedItems.push({
      label: `Kanji ${k.jlpt}: ${k.kanji} (${k.meaning})`,
      detail: `On'yomi: ${k.onyomi || '-'} | Kun'yomi: ${k.kunyomi || '-'}`,
    });
  }
  for (const w of kotobaMatches) {
    relatedItems.push({
      label: `Kosakata Bab ${w.bab}: ${w.kanji || w.kana} (${w.romaji})`,
      detail: `Arti: ${w.arti}`,
    });
  }

  if (relatedItems.length === 0) {
    return {
      answer: `Tidak ditemukan kecocokan langsung untuk "${query}" di basis kurikulum lokal. Coba gunakan kata kunci lebih pendek (mis. "desu", "makan", "belajar", atau 1 karakter Kanji).`,
      source: 'verified-curriculum',
      relatedItems: [],
    };
  }

  return {
    answer: `Ditemukan ${relatedItems.length} referensi kurikulum ZENORA yang relevan untuk "${query}". Seluruh penjelasan di bawah bersumber langsung dari data terverifikasi ZENORA:`,
    source: 'verified-curriculum',
    relatedItems,
  };
}

export async function askAiTutor(query: string): Promise<TutorResponse> {
  const now = Date.now();
  if (now - lastRequestTime < 1500) {
    return queryLocalCurriculumTutor(query);
  }
  lastRequestTime = now;

  const rawEndpoint = import.meta.env.VITE_AI_API_ENDPOINT as string | undefined;
  const endpoint = rawEndpoint && rawEndpoint.trim() ? rawEndpoint.trim() : '/api/tutor';

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query }),
    });
    if (!res.ok) {
      return queryLocalCurriculumTutor(query);
    }
    const data = (await res.json()) as { answer?: string };
    if (!data.answer) {
      return queryLocalCurriculumTutor(query);
    }
    return {
      answer: data.answer,
      source: 'ai-backend',
      relatedItems: queryLocalCurriculumTutor(query).relatedItems,
    };
  } catch {
    return queryLocalCurriculumTutor(query);
  }
}
