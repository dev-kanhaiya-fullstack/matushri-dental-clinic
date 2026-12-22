import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { extname, join } from 'node:path';
import { pages } from '../views.mjs';
import { assets, rootFiles } from './build-static.mjs';

const root = fileURLToPath(new URL('../dist/', import.meta.url));
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.jpg': 'image/jpeg', '.png': 'image/png', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml; charset=utf-8' };
const routes = new Map([['/robots.txt', 'robots.txt'], ['/sitemap.xml', 'sitemap.xml']]);
for (const name of rootFiles) routes.set('/' + name, name);
for (const path of Object.keys(pages)) {
  const file = path === '/' ? 'index.html' : path.slice(1) + '/index.html';
  for (const url of [path, '/' + file, path === '/' ? '/' : path + '/']) routes.set(url, file);
}
for (const name of assets) routes.set('/assets/' + name, 'assets/' + name);

const port = Number(process.env.PORT || 3000);
createServer(async (request, response) => {
  if (!['GET', 'HEAD'].includes(request.method)) {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end('Method not allowed');
    return;
  }
  const pathname = request.url?.split('?')[0] ?? '/';
  const file = routes.get(pathname);
  if (!file) {
    response.writeHead(404).end('Page not found');
    return;
  }
  if (pathname !== '/' && Object.hasOwn(pages, pathname)) {
    response.writeHead(308, { Location: pathname + '/' }).end();
    return;
  }
  try {
    const body = await readFile(join(root, file));
    response.writeHead(200, { 'Content-Type': types[extname(file)], 'X-Content-Type-Options': 'nosniff' });
    response.end(request.method === 'HEAD' ? '' : body);
  } catch {
    response.writeHead(404).end('Page not found');
  }
}).listen(port, '127.0.0.1', () => console.log(`Static preview at http://127.0.0.1:${port}`));
