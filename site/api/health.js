// Public health check: says whether HQ can read each Notion database.
// Shows only "ok" or Notion's error code and message. Never shows client data.
const DBS = { clients: '227f87ca35408137b2edc7cae299550a', invoices: '8b8abcae6fec4f7e8e1b42f09bd92ab8' };

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const token = process.env.NOTION_TOKEN;
  if (!token) { res.status(200).json({ token: 'missing' }); return; }
  const out = { token: 'set' };
  for (const [name, id] of Object.entries(DBS)) {
    try {
      const r = await fetch(`https://api.notion.com/v1/databases/${id}/query`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Notion-Version': '2022-06-28', 'Content-Type': 'application/json' },
        body: JSON.stringify({ page_size: 1 }),
      });
      if (r.ok) out[name] = 'ok';
      else { const d = await r.json().catch(() => ({})); out[name] = `${r.status} ${d.code || ''}: ${d.message || ''}`; }
    } catch (e) { out[name] = 'fetch failed: ' + String(e.message || e); }
  }
  res.status(200).json(out);
}
