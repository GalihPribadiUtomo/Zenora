export const config = {
  runtime: 'edge',
};

interface InterviewTurnPayload {
  action: 'next_turn' | 'evaluate';
  config: {
    interviewType: string;
    level: string;
    difficulty: string;
    durationCount: number;
  };
  history: Array<{
    questionJp: string;
    answerText: string;
  }>;
  userAnswer?: string;
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
    },
  });
}

async function callGemini(prompt: string): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.5,
        responseMimeType: 'application/json',
      },
    }),
  });

  if (!res.ok) return null;
  const data = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  return data.candidates?.[0]?.content?.parts?.[0]?.text || null;
}

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') {
    return jsonResponse({ error: 'method_not_allowed' }, 405);
  }

  let payload: InterviewTurnPayload;
  try {
    payload = (await req.json()) as InterviewTurnPayload;
  } catch {
    return jsonResponse({ error: 'invalid_json' }, 400);
  }

  if (!payload || !payload.action || !payload.config) {
    return jsonResponse({ error: 'invalid_payload' }, 400);
  }

  if (!process.env.GEMINI_API_KEY) {
    return jsonResponse(
      {
        error: 'ai_unconfigured',
        message: 'API AI backend belum dikonfigurasi di server.',
      },
      503
    );
  }

  const historyText = (payload.history || [])
    .slice(-8)
    .map((h, i) => `Q${i + 1}: ${h.questionJp}\nA${i + 1}: ${h.answerText.slice(0, 600)}`)
    .join('\n\n');

  try {
    if (payload.action === 'next_turn') {
      const prompt = `You are a polite, professional Japanese company interviewer (佐藤 健太).
Interview type: ${payload.config.interviewType}
JLPT target level: ${payload.config.level}
Difficulty: ${payload.config.difficulty}
Conversation so far:
${historyText || '(Start of interview)'}
Latest candidate answer: ${(payload.userAnswer || '').slice(0, 600)}

Generate the next natural follow-up interview question in Japanese (1 question only), adapted to the candidate's previous answer and target JLPT level.
Return strict JSON with keys:
{
  "questionJp": "string (natural polite Japanese)",
  "questionId": "string (Indonesian translation)",
  "followUpNote": "string (brief Indonesian note showing how this connects to candidate answer)"
}`;

      const raw = await callGemini(prompt);
      if (!raw) return jsonResponse({ error: 'ai_upstream_failed' }, 502);
      return jsonResponse({ source: 'ai-backend', data: JSON.parse(raw) }, 200);
    }

    if (payload.action === 'evaluate') {
      const prompt = `You are a Japanese job interview evaluator. Analyze ONLY the actual candidate answers below.
Interview type: ${payload.config.interviewType}
JLPT target level: ${payload.config.level}
Difficulty: ${payload.config.difficulty}
Transcript:
${historyText}

Return strict JSON:
{
  "overallScore": number (0-100),
  "summaryId": "string (Indonesian summary based strictly on the answers)",
  "aspects": [
    { "key": "grammar", "label": "Grammar Accuracy", "score": number, "feedbackId": "string" },
    { "key": "vocabulary", "label": "Vocabulary Usage", "score": number, "feedbackId": "string" },
    { "key": "politeness", "label": "Japanese Politeness", "score": number, "feedbackId": "string" },
    { "key": "relevance", "label": "Answer Relevance", "score": number, "feedbackId": "string" },
    { "key": "structure", "label": "Answer Structure", "score": number, "feedbackId": "string" },
    { "key": "clarity", "label": "Communication Clarity", "score": number, "feedbackId": "string" }
  ],
  "mistakes": [
    {
      "originalAnswer": "string",
      "issueId": "string (Indonesian explanation)",
      "correctedJp": "string",
      "naturalVersionJp": "string"
    }
  ],
  "vocabularyAlternatives": [{ "word": "string", "meaningId": "string" }],
  "professionalExampleJp": "string",
  "recommendations": ["string (Indonesian actionable study recommendations)"]
}`;

      const raw = await callGemini(prompt);
      if (!raw) return jsonResponse({ error: 'ai_upstream_failed' }, 502);
      return jsonResponse({ source: 'ai-backend', data: JSON.parse(raw) }, 200);
    }

    return jsonResponse({ error: 'unsupported_action' }, 400);
  } catch {
    return jsonResponse({ error: 'ai_processing_error' }, 502);
  }
}
