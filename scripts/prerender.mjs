/**
 * Renders every public route to static HTML after the client and server builds,
 * then writes robots.txt and (when VITE_SITE_URL is set) sitemap.xml.
 */
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = path.resolve(import.meta.dirname, '..');
const dist = path.join(root, 'dist');
const serverDir = path.join(root, '.prerender');

const { pages, render, siteUrl } = await import(pathToFileURL(path.join(serverDir, 'entry-server.js')).href);
const shell = await readFile(path.join(dist, 'index.html'), 'utf8');

// Preload both font files so text does not wait for the stylesheet.
const fontTag = (await readdir(path.join(dist, 'assets')))
  .filter((file) => file.endsWith('.woff2'))
  .map((file) => `<link rel="preload" href="/assets/${file}" as="font" type="font/woff2" crossorigin />\n    `)
  .join('');

const writePage = async (route, file) => {
  const { html, head } = await render(route);
  // Function replacers: page text may contain "$" sequences that replace() would expand.
  const page = shell.replace('<!--app-head-->', () => fontTag + head).replace('<!--app-html-->', () => html);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, page);
};

for (const { path: route } of pages) await writePage(route, path.join(dist, route, 'index.html'));
await writePage('/404', path.join(dist, '404.html'));

const robots = ['User-agent: *', 'Allow: /'];
if (siteUrl) {
  const today = new Date().toISOString().slice(0, 10);
  const urls = pages
    .filter((page) => page.inSitemap)
    .map((page) => `  <url><loc>${siteUrl}${page.path}</loc><lastmod>${today}</lastmod></url>`);
  await writeFile(
    path.join(dist, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
  );
  robots.push('', `Sitemap: ${siteUrl}/sitemap.xml`);
}
await writeFile(path.join(dist, 'robots.txt'), `${robots.join('\n')}\n`);
await rm(serverDir, { recursive: true, force: true });

console.log(`Prerendered ${pages.length} pages and 404.html.`);
if (!siteUrl) {
  console.warn('VITE_SITE_URL is not set: canonical URLs, og:url, og:image and sitemap.xml were left out.');
}
