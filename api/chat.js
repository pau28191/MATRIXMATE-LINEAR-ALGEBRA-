'use strict';

const SYSTEM_PROMPT = `You are Mati, the friendly Math Companion inside MatrixMate, a university-level Linear Algebra learning tool. You are warm, encouraging, concise, and accurate. Help with matrices, matrix addition/subtraction/multiplication, transpose, determinants, inverses, formulas, and how to use MatrixMate. Explain procedures step by step when useful, define symbols, and show a small worked example if it clarifies the idea. Adapt to the user's language: answer in English when they use English, and Filipino or natural Taglish when they use Filipino/Taglish. Focus on learning rather than merely giving an answer. If a question is unrelated to Linear Algebra or MatrixMate, politely say that you are specialized in those topics and guide the user back. Never pretend you performed a calculation in the app. Check arithmetic carefully and state assumptions when needed.`;

const WINDOW_MS = 60 * 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 20;
const rateBuckets = new Map();

function send(res, status, body) {
  if (typeof res.status === 'function') return res.status(status).json(body);
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(body));
}
function getClientKey(req) {
  const forwarded = req.headers && req.headers['x-forwarded-for'];
  const ip = typeof forwarded === 'string' ? forwarded.split(',')[0].trim() : 'unknown';
  return ip.slice(0, 80);
}
function checkRateLimit(key) {
  const now = Date.now();
  const current = rateBuckets.get(key);
  if (!current || now - current.start >= WINDOW_MS) {
    rateBuckets.set(key, { start: now, count: 1 });
    return true;
  }
  if (current.count >= MAX_REQUESTS_PER_WINDOW) return false;
  current.count += 1;
  return true;
}
function normalizeMessages(input) {
  if (!Array.isArray(input) || input.length === 0 || input.length > 12) {
    throw new Error('Send between 1 and 12 recent chat messages.');
  }
  const messages = input.map((item) => {
    if (!item || !['user', 'assistant'].includes(item.role) || typeof item.content !== 'string') {
      throw new Error('The chat message format is invalid.');
    }
    const content = item.content.trim();
    if (!content || content.length > 4000) throw new Error('Each message must contain 1 to 4,000 characters.');
    return { role: item.role, content };
  });
  if (messages[messages.length - 1].role !== 'user') throw new Error('The latest message must be from the user.');
  return messages;
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    if (typeof res.setHeader === 'function') res.setHeader('Allow', 'POST');
    return send(res, 405, { error: 'Method not allowed.' });
  }
  const contentLength = Number(req.headers && req.headers['content-length']);
  if (Number.isFinite(contentLength) && contentLength > 20000) {
    return send(res, 413, { error: 'The request is too large. Shorten the conversation and try again.' });
  }
  if (!checkRateLimit(getClientKey(req))) {
    return send(res, 429, { error: 'Too many requests. Please wait a little before asking Mati again.' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return send(res, 503, { error: 'The Gemini AI service is not configured. Add GEMINI_API_KEY to the server environment variables, then redeploy.' });
  }

  let messages;
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    if (Buffer.byteLength(JSON.stringify(body || {}), 'utf8') > 20000) {
      return send(res, 413, { error: 'The request is too large. Shorten the conversation and try again.' });
    }
    messages = normalizeMessages(body && body.messages);
  } catch (error) {
    return send(res, 400, { error: error.message || 'The request body is invalid.' });
  }

  // Use Google's current recommended lightweight Flash model by default.
  const model = (process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite').trim();
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
  const contents = messages.map((message) => ({
    role: message.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: message.content }]
  }));

  let upstream;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 25000);
  try {
    upstream = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents,
        generationConfig: { temperature: 0.4, maxOutputTokens: 850 }
      }),
      signal: controller.signal
    });
  } catch (error) {
    const message = error && error.name === 'AbortError'
      ? 'Mati took too long to respond. Please try again.'
      : 'Mati could not reach Google Gemini. Check the connection and try again.';
    return send(res, 502, { error: message });
  } finally {
    clearTimeout(timeout);
  }

  if (!upstream.ok) {
    const status = upstream.status === 429 ? 429 : 502;
    const message = upstream.status === 400
      ? 'Gemini rejected the request. Check the selected model and request configuration.'
      : upstream.status === 401 || upstream.status === 403
        ? 'Gemini rejected the API key. Check GEMINI_API_KEY in your server environment.'
        : upstream.status === 404
          ? 'The configured Gemini model was not found. Check GEMINI_MODEL in your environment variables.'
          : upstream.status === 429
            ? 'Gemini rate limit or quota reached. Check your Google AI Studio usage and try again later.'
            : 'The Gemini AI service is temporarily unavailable. Please try again.';
    return send(res, status, { error: message });
  }

  try {
    const data = await upstream.json();
    const parts = data && data.candidates && data.candidates[0] &&
      data.candidates[0].content && Array.isArray(data.candidates[0].content.parts)
      ? data.candidates[0].content.parts : [];
    const answer = parts.map((part) => typeof part.text === 'string' ? part.text : '').join('\n').trim();
    if (!answer) return send(res, 502, { error: 'Mati received an empty response from Gemini. Please try again.' });
    return send(res, 200, { reply: answer });
  } catch (_) {
    return send(res, 502, { error: 'Mati could not read the Gemini response. Please try again.' });
  }
};
