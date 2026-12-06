// Shared helpers: AI call (OpenAI preferred, Gemini fallback) + small utils
export async function gemini(prompt) {
  const errors = [];
  if (process.env.OPENAI_API_KEY) {
    try { return await openai(prompt); } catch (e) { errors.push(e.message); console.warn('OpenAI failed, trying Gemini:', e.message.slice(0, 120)); }
  }
  if (process.env.GEMINI_API_KEY) {
    for (let i = 0; i < 2; i++) { // one retry on overload
      try { return await geminiCall(prompt); } catch (e) {
        errors.push(e.message);
        if (!/ 503|UNAVAILABLE|overloaded|high demand/i.test(e.message)) break;
        await new Promise(r => setTimeout(r, 1500));
      }
    }
  }
  throw new Error(errors.join(' | ') || 'No AI key configured');
}

async function openai(prompt) {
  const key = process.env.OPENAI_API_KEY;
  let effort = process.env.OPENAI_REASONING_EFFORT || 'minimal'; if (effort === 'none') effort = ''; // short structured text needs no long reasoning
  const call = model => fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
    body: JSON.stringify({ model, messages: [{ role: 'user', content: prompt }], response_format: { type: 'json_object' }, ...(effort ? { reasoning_effort: effort } : {}) })
  });
  let model = process.env.OPENAI_MODEL || 'gpt-5-mini';
  let r = await call(model);
  if (r.status === 400) { // model may not support this reasoning_effort value → retry with 'low', then without
    const t = await r.clone().text();
    if (/reasoning/i.test(t)) { effort = effort === 'minimal' ? 'low' : ''; r = await call(model); if (r.status === 400 && /reasoning/i.test(await r.clone().text())) { effort = ''; r = await call(model); } }
  }
  if (r.status === 404 || r.status === 400) {
    // Model name outdated? Pick the newest available "mini" model automatically.
    const err = await r.text();
    if (/model/i.test(err)) {
      const list = await (await fetch('https://api.openai.com/v1/models', { headers: { Authorization: `Bearer ${key}` } })).json();
      const minis = (list.data || []).filter(m => /^gpt-[\d.o-]+.*mini$/.test(m.id)).sort((a, b) => b.created - a.created);
      if (!minis.length) throw new Error(`OpenAI: ${err.slice(0, 300)}`);
      model = minis[0].id; console.log('Using OpenAI model', model);
      r = await call(model);
    } else throw new Error(`OpenAI ${r.status}: ${err.slice(0, 300)}`);
  }
  if (!r.ok) throw new Error(`OpenAI ${r.status}: ${(await r.text()).slice(0, 400)}`);
  const j = await r.json();
  return JSON.parse(j.choices?.[0]?.message?.content || '{}');
}

async function geminiCall(prompt) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error('GEMINI_API_KEY missing');
  const model = process.env.GEMINI_MODEL || 'gemini-3.8-flash';
  const body = JSON.stringify({
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: { responseMimeType: 'application/json', temperature: 0.4 }
  });
  // AI Studio keys start with "AIza"; Vertex AI (express mode / Cloud) keys start with "AQ."
  const vertex = key.startsWith('AQ.');
  const url = vertex
    ? `https://aiplatform.googleapis.com/v1/publishers/google/models/${model}:generateContent?key=${key}`
    : `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
  const r = await fetch(url, {
    method: 'POST',
    headers: vertex ? { 'Content-Type': 'application/json' } : { 'Content-Type': 'application/json', 'x-goog-api-key': key },
    body
  });
  if (!r.ok) throw new Error(`Gemini (${vertex ? 'Vertex' : 'AI Studio'}) ${r.status}: ${(await r.text()).slice(0, 400)}`);
  const j = await r.json();
  const text = (j.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join('');
  return JSON.parse(text.replace(/^```json\s*|```\s*$/g, ''));
}

export const clip = (s, n = 200) => String(s || '').trim().slice(0, n);

export function bad(res, code, msg) {
  res.status(code).json({ error: msg });
}
