// Live Notion data for Infinity State HQ.
// Needs NOTION_TOKEN in Vercel (an internal Notion integration secret),
// and that integration must be connected to the Clients and Invoices databases in Notion.

const CLIENT_DB = '227f87ca35408137b2edc7cae299550a';
const INVOICE_DB = '8b8abcae6fec4f7e8e1b42f09bd92ab8';

async function queryAll(token, id) {
  const rows = [];
  let cursor;
  for (let i = 0; i < 20; i++) {
    const r = await fetch(`https://api.notion.com/v1/databases/${id}/query`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Notion-Version': '2022-06-28',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(cursor ? { page_size: 100, start_cursor: cursor } : { page_size: 100 }),
    });
    if (!r.ok) throw new Error(`Notion ${r.status}: ${await r.text()}`);
    const d = await r.json();
    rows.push(...d.results.map(flat));
    if (!d.has_more) break;
    cursor = d.next_cursor;
  }
  return rows;
}

function text(arr) {
  return (arr || []).map((t) => t.plain_text).join('');
}

// Turns a Notion page into the flat shape HQ expects,
// e.g. { Name, Status, "date:Next Session:start", url }.
function flat(page) {
  const o = { url: page.url };
  for (const [k, p] of Object.entries(page.properties || {})) {
    switch (p.type) {
      case 'title': o[k] = text(p.title); break;
      case 'rich_text': o[k] = text(p.rich_text); break;
      case 'number': o[k] = p.number; break;
      case 'select': o[k] = p.select ? p.select.name : ''; break;
      case 'status': o[k] = p.status ? p.status.name : ''; break;
      case 'multi_select': o[k] = (p.multi_select || []).map((s) => s.name).join(', '); break;
      case 'date': if (p.date) o[`date:${k}:start`] = p.date.start; break;
      case 'checkbox': o[k] = p.checkbox ? '__YES__' : '__NO__'; break;
      case 'url': o[k] = p.url || ''; break;
      case 'email': o[k] = p.email || ''; break;
      case 'phone_number': o[k] = p.phone_number || ''; break;
      case 'relation': o[k] = (p.relation || []).map((r) => r.id); break;
      case 'people': o[k] = (p.people || []).map((u) => u.name).join(', '); break;
      case 'files': { const f = (p.files || [])[0]; o[k] = f ? (f.file ? f.file.url : f.external ? f.external.url : '') : ''; break; }
      case 'formula': { const f = p.formula || {}; o[k] = f[f.type] ?? ''; if (f.type === 'date' && f.date) { o[`date:${k}:start`] = f.date.start; delete o[k]; } break; }
      case 'rollup': { const r = p.rollup || {}; if (r.type === 'number') o[k] = r.number; break; }
      default: break;
    }
  }
  return o;
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const token = process.env.NOTION_TOKEN;
  if (!token) {
    res.status(500).json({ error: 'Add NOTION_TOKEN in Vercel settings, then redeploy.' });
    return;
  }
  try {
    const [clients, invoices] = await Promise.all([queryAll(token, CLIENT_DB), queryAll(token, INVOICE_DB)]);
    res.status(200).json({ clients, invoices, at: new Date().toISOString() });
  } catch (e) {
    res.status(502).json({ error: String(e.message || e) });
  }
}
