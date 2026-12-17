// Serves the vendored Sveltia CMS Authenticator (a Cloudflare Workers script
// that uses only standard web APIs) from Node's http module, so it can run as
// a container beside the site instead of on Cloudflare.
//
// Caddy routes https://carte.utoronto.ca/cms-auth/* here with the prefix
// stripped, so the script sees the paths it expects (/auth, /callback).
// See docs/adr/0002-blog-mdx-and-sveltia-cms.md.
import { createServer } from 'node:http';
import worker from './vendor/sveltia-cms-auth/index.js';

const PORT = process.env.PORT || 3000;
// The only bodies are token-refresh requests: a small JSON object.
const MAX_BODY_BYTES = 10_000;

/** Build a Node request handler that forwards to the authenticator with `env`. */
export function createHandler(env) {
  return async (req, res) => {
    try {
      if ((req.method === 'GET' || req.method === 'HEAD') && req.url === '/healthz') {
        res.writeHead(200, { 'Content-Type': 'text/plain' });
        res.end(req.method === 'HEAD' ? undefined : 'ok');
        return;
      }

      let body;
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        const chunks = [];
        let size = 0;
        for await (const chunk of req) {
          size += chunk.length;
          if (size <= MAX_BODY_BYTES) chunks.push(chunk);
        }
        if (size > MAX_BODY_BYTES) {
          res.writeHead(413, { 'Content-Type': 'text/plain' });
          res.end('Request too large');
          return;
        }
        body = Buffer.concat(chunks);
      }

      const headers = new Headers();
      for (const [name, value] of Object.entries(req.headers)) {
        if (value !== undefined) headers.set(name, Array.isArray(value) ? value.join(', ') : value);
      }
      // The script only reads the path and query from the URL; the host is a placeholder.
      const request = new Request(new URL(req.url, 'http://cms-auth'), { method: req.method, headers, body });

      const response = await worker.fetch(request, env);

      const outHeaders = {};
      response.headers.forEach((value, name) => {
        if (name !== 'set-cookie') outHeaders[name] = value;
      });
      const cookies = response.headers.getSetCookie();
      if (cookies.length) outHeaders['set-cookie'] = cookies;
      res.writeHead(response.status, outHeaders);
      res.end(Buffer.from(await response.arrayBuffer()));
    } catch (err) {
      console.error('cms-auth error:', err.message);
      if (!res.headersSent) res.writeHead(500, { 'Content-Type': 'text/plain' });
      res.end('Internal error');
    }
  };
}

if (process.argv[1]?.endsWith('server.mjs')) {
  const { GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET, ALLOWED_DOMAINS } = process.env;
  if (!GITHUB_CLIENT_ID || !GITHUB_CLIENT_SECRET || !ALLOWED_DOMAINS) {
    console.error('Fatal: GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET and ALLOWED_DOMAINS must be set');
    process.exit(1);
  }
  createServer(createHandler({ GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET, ALLOWED_DOMAINS })).listen(PORT, () =>
    console.log(`cms-auth listening on port ${PORT}`),
  );
}
