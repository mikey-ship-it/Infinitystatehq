// Password lock for Infinity State HQ.
// Every page and the Notion data route sit behind this.
// Set HQ_PASSWORD in Vercel: Project > Settings > Environment Variables.
// Log in once on each device and it stays logged in for a year, so HQ works
// as an app from your phone's home screen or your computer's dock.

export const config = { matcher: '/(.*)' };

// Safe to show without logging in: no client data.
const PUBLIC = ['/api/health', '/manifest.webmanifest', '/favicon.svg', '/icons/',
  // SOPHIA intake chats for clients, and the route that emails their answers to Mikey
  '/api/intake', '/intake', '/intake/'];
const COOKIE = 'hq_auth';
const YEAR = 60 * 60 * 24 * 365;

async function tokenFor(password) {
  const data = new TextEncoder().encode('infinity-state-hq:' + password);
  const hash = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hash)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

function readCookie(request, name) {
  const all = request.headers.get('cookie') || '';
  const hit = all.split(/;\s*/).find((c) => c.startsWith(name + '='));
  return hit ? decodeURIComponent(hit.slice(name.length + 1)) : '';
}

function loginPage(wrong) {
  const html = `<!DOCTYPE html><html lang="en-AU"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#0f0c0d"><meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="HQ">
<link rel="manifest" href="/manifest.webmanifest"><link rel="apple-touch-icon" href="/icons/apple-touch-icon.png"><link rel="icon" href="/favicon.svg">
<title>Infinity State HQ</title>
<style>*{box-sizing:border-box;margin:0}body{min-height:100vh;display:grid;place-items:center;padding:24px;background:radial-gradient(70% 50% at 50% 0%,rgba(252,72,0,.35),transparent 70%),#0f0c0d;color:#f6f1ec;font-family:ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif}
form{width:100%;max-width:340px;display:flex;flex-direction:column;gap:14px;text-align:center}img{width:64px;height:64px;border-radius:18px;margin:0 auto 6px;box-shadow:0 10px 40px rgba(252,72,0,.45)}
h1{font-weight:400;font-size:24px}p{font-size:13px;color:rgba(246,241,236,.6)}
input{height:52px;border-radius:16px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.06);color:#fff;font-size:17px;padding:0 16px;outline:none}input:focus{border-color:#fc4800}
button{height:52px;border:0;border-radius:999px;background:#fc4800;color:#fff;font-size:16px;font-weight:500}.err{color:#ff8597}</style></head>
<body><form method="POST" action="/login"><img src="/icons/apple-touch-icon.png" alt=""><h1>Infinity State HQ</h1>
${wrong ? '<p class="err">That password didn\'t work. Try again.</p>' : '<p>Log in once and this device stays logged in.</p>'}
<input type="password" name="password" placeholder="Password" autocomplete="current-password" autofocus required>
<button type="submit">Open HQ</button></form></body></html>`;
  return new Response(html, { status: 401, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
}

export default async function middleware(request) {
  const url = new URL(request.url);
  if (PUBLIC.some((p) => url.pathname === p || (p.endsWith('/') && url.pathname.startsWith(p)))) return;

  const password = process.env.HQ_PASSWORD;
  if (!password) {
    return new Response('HQ is locked. Add HQ_PASSWORD in Vercel settings, then redeploy.', { status: 500 });
  }
  const good = await tokenFor(password);

  if (url.pathname === '/login' && request.method === 'POST') {
    const form = await request.formData().catch(() => null);
    const given = form ? String(form.get('password') || '') : '';
    if (given && (await tokenFor(given)) === good) {
      return new Response(null, {
        status: 303,
        headers: {
          location: '/',
          'set-cookie': `${COOKIE}=${good}; Path=/; Max-Age=${YEAR}; HttpOnly; Secure; SameSite=Lax`,
        },
      });
    }
    return loginPage(true);
  }

  if (url.pathname === '/logout') {
    return new Response(null, { status: 303, headers: { location: '/', 'set-cookie': `${COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax` } });
  }

  if (readCookie(request, COOKIE) === good) return; // logged in, let it through

  if (url.pathname.startsWith('/api/')) {
    return new Response(JSON.stringify({ error: 'Log in to HQ first.' }), { status: 401, headers: { 'content-type': 'application/json' } });
  }
  return loginPage(false);
}
