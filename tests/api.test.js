const test = require('node:test');
const assert = require('node:assert/strict');
const handler = require('../api/chat.js');

function responseMock() {
  return { statusCode: 200, headers: {}, status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; }, setHeader(name, value) { this.headers[name] = value; },
    end(body) { this.rawBody = body; } };
}
test('rejects methods other than POST', async () => {
  const res = responseMock(); await handler({ method: 'GET', headers: {} }, res);
  assert.equal(res.statusCode, 405); assert.equal(res.headers.Allow, 'POST');
});
test('reports missing Gemini key', async () => {
  const old = process.env.GEMINI_API_KEY; delete process.env.GEMINI_API_KEY;
  const res = responseMock();
  await handler({ method: 'POST', headers: { 'x-forwarded-for': 'no-key-test' }, body: { messages: [{ role: 'user', content: 'Hi' }] } }, res);
  assert.equal(res.statusCode, 503); assert.match(res.body.error, /GEMINI_API_KEY/);
  if (old !== undefined) process.env.GEMINI_API_KEY = old;
});
test('validates messages before calling Gemini', async () => {
  const old = process.env.GEMINI_API_KEY; process.env.GEMINI_API_KEY = 'test-key';
  const original = global.fetch; global.fetch = async () => { throw new Error('fetch should not run'); };
  const res = responseMock();
  await handler({ method: 'POST', headers: { 'x-forwarded-for': 'invalid-test' }, body: { messages: [{ role: 'system', content: 'bad' }] } }, res);
  assert.equal(res.statusCode, 400);
  global.fetch = original; if (old === undefined) delete process.env.GEMINI_API_KEY; else process.env.GEMINI_API_KEY = old;
});
test('sends Gemini generateContent request and returns generated text', async () => {
  const oldKey = process.env.GEMINI_API_KEY, oldModel = process.env.GEMINI_MODEL, original = global.fetch;
  process.env.GEMINI_API_KEY = 'test-key'; process.env.GEMINI_MODEL = 'gemini-test-model';
  global.fetch = async (url, options) => {
    assert.ok(url.includes('/models/gemini-test-model:generateContent'));
    assert.equal(options.headers['x-goog-api-key'], 'test-key');
    const payload = JSON.parse(options.body);
    assert.match(payload.systemInstruction.parts[0].text, /Linear Algebra/);
    assert.equal(payload.contents.at(-1).parts[0].text, 'Explain a determinant.');
    return { ok: true, json: async () => ({ candidates: [{ content: { parts: [{ text: 'A determinant is a scalar associated with a square matrix.' }] } }] }) };
  };
  const res = responseMock();
  await handler({ method: 'POST', headers: { 'x-forwarded-for': 'success-test' }, body: { messages: [{ role: 'user', content: 'Explain a determinant.' }] } }, res);
  assert.equal(res.statusCode, 200); assert.match(res.body.reply, /scalar/i);
  global.fetch = original;
  if (oldKey === undefined) delete process.env.GEMINI_API_KEY; else process.env.GEMINI_API_KEY = oldKey;
  if (oldModel === undefined) delete process.env.GEMINI_MODEL; else process.env.GEMINI_MODEL = oldModel;
});
test('maps assistant history to Gemini model role', async () => {
  const old = process.env.GEMINI_API_KEY; process.env.GEMINI_API_KEY = 'test-key';
  const original = global.fetch;
  global.fetch = async (_url, options) => {
    const payload = JSON.parse(options.body);
    assert.equal(payload.contents[0].role, 'user');
    assert.equal(payload.contents[1].role, 'model');
    return { ok: true, json: async () => ({ candidates: [{ content: { parts: [{ text: 'Follow-up answer.' }] } }] }) };
  };
  const res = responseMock();
  await handler({ method: 'POST', headers: { 'x-forwarded-for': 'history-test' }, body: { messages: [{ role: 'user', content: 'What is transpose?' }, { role: 'assistant', content: 'It swaps rows and columns.' }, { role: 'user', content: 'Give an example.' }] } }, res);
  assert.equal(res.statusCode, 200);
  global.fetch = original; if (old === undefined) delete process.env.GEMINI_API_KEY; else process.env.GEMINI_API_KEY = old;
});