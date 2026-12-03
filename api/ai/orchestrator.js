'use strict';
const { cors, send, authorized, rateAllowed, requestLimit, clientIp, readJson } = require('../_lib');
const { makeCallModel, UpstreamError } = require('../_ai');
const { runOrchestrator, sanitizeInput } = require('../_orchestrator-core');

module.exports = async (req, res) => {
  if (!cors(res, req)) return send(res, 403, { error: 'Origin tidak diizinkan. Periksa VELORA_ALLOWED_ORIGINS.' });
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return send(res, 405, { error: 'Method tidak didukung.' });
  if (!authorized(req)) return send(res, 401, { error: 'Token akses VELORA tidak valid atau belum dikonfigurasi.' });

  const apiKey = process.env.OPENAI_API_KEY || '';
  if (!apiKey) return send(res, 503, { error: 'OPENAI_API_KEY belum diisi di Environment Variables Vercel.' });

  const limit = requestLimit(process.env.ORCHESTRATOR_REQUESTS_PER_MINUTE, 6);
  if (!rateAllowed('orc:' + clientIp(req), limit)) {
    return send(res, 429, { error: 'Batas permintaan sementara tercapai. Coba lagi satu menit kemudian.' });
  }

  const parsed = sanitizeInput(readJson(req));
  if (parsed.error) return send(res, 400, { error: parsed.error });

  try {
    const result = await runOrchestrator({ message: parsed.message, context: parsed.context, callModel: makeCallModel(apiKey) });
    return send(res, 200, { ok: true, reply: result.reply, agents: result.agents });
  } catch (error) {
    if (error instanceof UpstreamError) return send(res, error.status, { error: error.message });
    return send(res, 500, { error: 'Orkestrator gagal memproses permintaan. Periksa log fungsi Vercel untuk detail.' });
  }
};
