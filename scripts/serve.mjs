/** Serves dist/ the way a static host does: clean URLs, 404.html for unknown paths. */
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import path from 'node:path';
import { createGzip } from 'node:zlib';

const dist = path.resolve(import.meta.dirname, '..', 'dist');
const port = Number(process.env.PORT ?? 4173);
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
};
const isFile = (file) =>
  stat(file).then(
    (info) => info.isFile(),
    () => false,
  );

createServer(async (request, response) => {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
  } catch {
    response.writeHead(400).end();
    return;
  }
  const base = path.join(dist, pathname);
  let file = path.join(dist, '404.html');
  let status = 404;
  if (base === dist || base.startsWith(dist + path.sep)) {
    for (const candidate of [base, path.join(base, 'index.html')]) {
      if (await isFile(candidate)) {
        file = candidate;
        status = 200;
        break;
      }
    }
  }
  const extension = path.extname(file);
  const compress = /\.(html|js|css|svg|xml|txt|webmanifest)$/.test(file) && /gzip/.test(request.headers['accept-encoding'] ?? '');
  response.writeHead(status, {
    'Content-Type': types[extension] ?? 'application/octet-stream',
    'Cache-Control': pathname.startsWith('/assets/') ? 'public, max-age=31536000' : 'no-cache',
    ...(compress ? { 'Content-Encoding': 'gzip' } : {}),
  });
  const stream = createReadStream(file);
  if (compress) stream.pipe(createGzip()).pipe(response);
  else stream.pipe(response);
}).listen(port, () => console.log(`Serving dist/ at http://localhost:${port}`));
