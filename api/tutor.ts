export const config = {
  runtime: 'edge',
};

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
    },
  });
}

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') {
    return jsonResponse({ error: 'method_not_allowed' }, 405);
  }

  let body: { query?: string };
  try {
    body = (await req.json()) as { query?: string };
  } catch {
    return jsonResponse({ error: 'invalid_json' }, 400);
  }

  const query = (body?.query || '').trim().slice(0, 500);
  if (!query) {
    return jsonResponse({ error: 'empty_query' }, 400);
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return jsonResponse({ error: 'ai_unconfigured' }, 503);
  }

  try {
    const prompt = `Kamu adalah Tutor Bahasa Jepang ZENORA yang ramah dan akurat. Jawab pertanyaan pelajar berikut dalam Bahasa Indonesia yang jelas, ringkas, dan sertakan contoh kalimat Jepang (beserta cara baca romaji/hiragana) jika relevan.\n\nPertanyaan: ${query}`;
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.4 },
      }),
    });

    if (!res.ok) {
      return jsonResponse({ error: 'ai_upstream_failed' }, 502);
    }

    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const answer = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!answer) {
      return jsonResponse({ error: 'empty_ai_response' }, 502);
    }

    return jsonResponse({ answer, source: 'ai-backend' }, 200);
  } catch {
    return jsonResponse({ error: 'ai_processing_error' }, 502);
  }
}
