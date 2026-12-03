// SOPHIA intake: emails a client's answers to Mikey through Resend.
// Public (no HQ password), so it only accepts known intake ids and small, plain-text bodies.
// Needs RESEND_API_KEY in Vercel: Project > Settings > Environment Variables.

const TO = 'mikey@innersystems.ai';
const FROM = 'SOPHIA <sophia@news.infinitystate.com.au>';
const INTAKES = { veronica: 'Veronica Jones' }; // add a line per client intake page

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.status(405).json({ ok: false, error: 'POST only' }); return; }
  const key = process.env.RESEND_API_KEY;
  if (!key) { res.status(500).json({ ok: false, error: 'RESEND_API_KEY is not set in Vercel' }); return; }

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = null; } }
  if (!body || typeof body !== 'object') { res.status(400).json({ ok: false, error: 'bad request' }); return; }
  if (body.website) { res.status(200).json({ ok: true }); return; } // honeypot: bots fill hidden fields

  const name = INTAKES[body.intake];
  const qa = Array.isArray(body.answers) ? body.answers.slice(0, 60) : null;
  if (!name || !qa) { res.status(400).json({ ok: false, error: 'unknown intake' }); return; }
  const rows = qa
    .filter((x) => x && typeof x.q === 'string' && typeof x.a === 'string')
    .map((x) => ({ q: x.q.slice(0, 400), a: x.a.slice(0, 6000) }));
  if (!rows.length || JSON.stringify(rows).length > 60000) { res.status(400).json({ ok: false, error: 'too big or empty' }); return; }

  const text = `${name}: answers from the SOPHIA intake chat\n\n` + rows.map((r) => `Q: ${r.q}\nA: ${r.a}`).join('\n\n');
  const html = `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:#241f21;max-width:640px">`
    + `<p style="margin:0 0 18px"><b>${esc(name)}</b> finished the SOPHIA intake chat.</p>`
    + rows.map((r) => `<p style="margin:0 0 4px;color:#5b5456">${esc(r.q)}</p><p style="margin:0 0 16px;white-space:pre-wrap">${esc(r.a)}</p>`).join('')
    + `</div>`;

  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: FROM, to: [TO], subject: `SOPHIA intake: ${name}`, text, html }),
    });
    if (!r.ok) { const d = await r.json().catch(() => ({})); res.status(502).json({ ok: false, error: d.message || `Resend ${r.status}` }); return; }
    res.status(200).json({ ok: true });
  } catch (e) {
    res.status(502).json({ ok: false, error: 'send failed' });
  }
}
