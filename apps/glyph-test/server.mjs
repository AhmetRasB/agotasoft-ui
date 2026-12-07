// Dependency-free static server for the glyph test (127.0.0.1 only). Fonts are served from node_modules on our own origin.
import { createServer } from 'node:http';
import { readFile, realpath } from 'node:fs/promises';
import { join, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('.', import.meta.url));
const NM = join(ROOT, 'node_modules');
const MOUNTS = {
  '/tokens/': join(NM, '@agotasoft/tokens/'),
  '/fonts/inter/': join(NM, '@fontsource-variable/inter/'),
  '/fonts/geist-mono/': join(NM, '@fontsource-variable/geist-mono/'),
  '/fonts/jetbrains-mono/': join(NM, '@fontsource-variable/jetbrains-mono/'),
};
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.woff2': 'font/woff2', '.json': 'application/json' };
const PORT = Number(process.env.PORT ?? 4310);

createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (path.includes('..')) throw new Error('forbidden');
    let file = join(ROOT, 'page', path === '/' ? 'index.html' : normalize(path));
    for (const [prefix, target] of Object.entries(MOUNTS)) if (path.startsWith(prefix)) file = join(target, path.slice(prefix.length));
    const body = await readFile(await realpath(file));
    res.writeHead(200, {
      'content-type': TYPES[extname(file)] ?? 'application/octet-stream',
      'content-security-policy': "default-src 'self'; font-src 'self'; img-src 'self'; style-src 'self'; script-src 'self'",
      'cache-control': 'no-store',
    });
    res.end(body);
  } catch {
    res.writeHead(404).end('not found');
  }
}).listen(PORT, '127.0.0.1', () => console.log(`Glyph test: http://127.0.0.1:${PORT}`));
