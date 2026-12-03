'use strict';
// Pemanggil model teks (OpenAI Chat Completions). Nama model dapat diganti lewat VELORA_TEXT_MODEL.
class UpstreamError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

function makeCallModel(apiKey, opts = {}) {
  const model = opts.model || process.env.VELORA_TEXT_MODEL || 'gpt-4.1-mini';
  // Ada beberapa panggilan model berurutan pada alur orkestrasi; timeout per panggilan
  // 20 dtk menjaga total durasi tetap di bawah batas fungsi serverless.
  const timeoutMs = opts.timeoutMs || 20000;
  const doFetch = opts.fetch || fetch;
  return async function callModel({ system, user, maxTokens, json }) {
    let res;
    try {
      res = await doFetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model,
          messages: [{ role: 'system', content: system }, { role: 'user', content: user }],
          max_completion_tokens: maxTokens || 500,
          ...(json ? { response_format: { type: 'json_object' } } : {})
        }),
        signal: AbortSignal.timeout(timeoutMs)
      });
    } catch (error) {
      const timeout = error && (error.name === 'TimeoutError' || error.name === 'AbortError');
      throw new UpstreamError(timeout ? 504 : 502, timeout ? 'Permintaan ke penyedia AI melewati batas waktu.' : 'Tidak dapat menghubungi penyedia AI.');
    }
    const payload = await res.json().catch(() => ({}));
    if (!res.ok) {
      const upstreamMessage = payload && payload.error && payload.error.message;
      if (res.status === 401) throw new UpstreamError(503, 'OPENAI_API_KEY ditolak. Periksa Environment Variables Vercel lalu redeploy.');
      if (res.status === 403) throw new UpstreamError(503, 'Akun OpenAI tidak memiliki izin untuk model yang dikonfigurasi. Periksa akses model di akun Anda.');
      if (res.status === 404) throw new UpstreamError(503, 'Model OpenAI tidak ditemukan atau tidak tersedia di akun. Periksa VELORA_TEXT_MODEL dan gunakan model yang telah diverifikasi.');
      const message = upstreamMessage || `Penyedia AI mengembalikan HTTP ${res.status}.`;
      throw new UpstreamError(res.status === 429 ? 429 : 502, message);
    }
    const text = payload && payload.choices && payload.choices[0] && payload.choices[0].message && payload.choices[0].message.content;
    if (typeof text !== 'string' || !text.trim()) throw new UpstreamError(502, 'Respons penyedia AI kosong.');
    return text.trim();
  };
}
module.exports = { makeCallModel, UpstreamError };
