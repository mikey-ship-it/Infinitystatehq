// Password lock for Infinity State HQ.
// Every page and the Notion data route sit behind this.
// Set HQ_PASSWORD in Vercel: Project > Settings > Environment Variables.
// When the browser asks, type anything as the username and your password as the password.

export const config = { matcher: '/(.*)' };

export default function middleware(request) {
  const path = new URL(request.url).pathname;
  if (path === '/api/health') return; // public, no client data
  if (path === '/api/intake' || path === '/intake' || path.startsWith('/intake/')) return; // public SOPHIA intake pages for clients
  const password = process.env.HQ_PASSWORD;
  if (!password) {
    return new Response('HQ is locked. Add HQ_PASSWORD in Vercel settings, then redeploy.', { status: 500 });
  }
  const header = request.headers.get('authorization') || '';
  if (header.startsWith('Basic ')) {
    try {
      const decoded = atob(header.slice(6));
      const given = decoded.slice(decoded.indexOf(':') + 1);
      if (given === password) return; // let the request through
    } catch (e) {
      // fall through to the login prompt
    }
  }
  return new Response('Login required', {
    status: 401,
    headers: { 'WWW-Authenticate': 'Basic realm="Infinity State HQ", charset="UTF-8"' },
  });
}
