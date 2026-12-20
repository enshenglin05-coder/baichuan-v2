// Vercel Serverless API Handler for Baichuan TTS packets
// 只補回 TTS 連線：列出 tts_repository_folder 封包並回傳內容，其他不動。
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') { res.status(200).end(); return; }
  try {
    const listRes = await fetch('https://api.github.com/repos/enshenglin05-coder/baichuan-v2/contents/tts_repository_folder', {
      headers: { 'Accept': 'application/vnd.github+json', 'User-Agent': 'baichuan-tts' }
    });
    if (!listRes.ok) return res.status(502).json({ success: false, error: 'packet list failed' });
    const files = (await listRes.json()).filter(f => f.name.endsWith('.json'));
    const packets = [];
    for (const f of files) {
      const r = await fetch(f.download_url);
      if (r.ok) packets.push(await r.json());
    }
    return res.status(200).json({ success: true, total: packets.length, packets });
  } catch (e) {
    return res.status(500).json({ success: false, error: String(e && e.message || e) });
  }
}
