import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, resolve } from 'node:path';
import { clinics } from '../clinic.mjs';
import { escape, layout, pages, publicPage, treatmentPhotoFiles } from '../views.mjs';

const project = fileURLToPath(new URL('../', import.meta.url));
export const rootFiles = ['googlec7ee2068262e9024.html'];
export const assets = [
  'style.css', 'site.js', 'matushri-logo.png', 'dr-pankaj-taneja.png', 'consultation.jpg',
  'consultation-small.jpg', 'family.jpg', 'dental-model.jpg', 'smile.jpg', 'child-brushing.jpg',
  ...treatmentPhotoFiles
];

function contactSettings(env) {
  return Object.fromEntries(Object.entries(clinics).map(([id, clinic]) => {
    const prefix = id.toUpperCase();
    const phone = env[prefix + '_PHONE']?.trim() || clinic.phone;
    const whatsapp = env[prefix + '_WHATSAPP']?.trim() ?? '';
    const email = env[prefix + '_EMAIL']?.trim() || clinic.email;
    const hours = env[prefix + '_HOURS']?.trim() ?? '';
    if ([phone, whatsapp].some(number => number && !/^\+[1-9]\d{7,14}$/.test(number))) {
      throw new Error(`Use international format for the ${prefix} phone and WhatsApp numbers.`);
    }
    if (email && !/^[\w.+-]+@[\w-]+(?:\.[\w-]+)+$/.test(email)) throw new Error(`Enter a valid ${prefix}_EMAIL.`);
    return [id, { phone, whatsapp, email, hours }];
  }));
}

function localLinks(html, path) {
  const prefix = path === '/' ? './' : '../'.repeat(path.slice(1).split('/').length);
  return html.replace(/\b(href|src|srcset)="([^"]*)"/g, (attribute, key, value) => {
    if (!value.startsWith('/') || value.startsWith('//')) return attribute;
    if (key !== 'href' || value.startsWith('/assets/')) {
      return `${key}="${value.replace(/(^|, )\//g, '$1' + prefix)}"`;
    }
    const [route, anchor] = value.split('#');
    if (!Object.hasOwn(pages, route)) throw new Error('Unknown internal link: ' + value);
    return `href="${prefix}${route === '/' ? '' : route.slice(1) + '/'}index.html${anchor ? '#' + anchor : ''}"`;
  });
}

export function renderPages(env = process.env) {
  const { origin, pathname } = new URL(env.SITE_URL || 'http://localhost:3000');
  if (pathname !== '/' || !/^https?:\/\//.test(origin)) throw new Error('SITE_URL must be the website origin.');
  const production = origin.startsWith('https://');
  const contacts = contactSettings(env);
  const html = Object.fromEntries(Object.keys(pages).map(path => {
    const ctx = { path, origin, production, contacts };
    return [path, localLinks(layout(ctx, publicPage(ctx)), path)];
  }));
  return { html, origin, production };
}

export function buildStatic(output = join(project, 'dist'), env = process.env) {
  const { html, origin, production } = renderPages(env);
  const publicAssets = join(output, 'assets');
  mkdirSync(publicAssets, { recursive: true });
  for (const name of rootFiles) copyFileSync(join(project, 'public', name), join(output, name));
  for (const name of assets) copyFileSync(join(project, 'public', name), join(publicAssets, name));
  for (const [path, content] of Object.entries(html)) {
    const directory = join(output, path.slice(1));
    mkdirSync(directory, { recursive: true });
    writeFileSync(join(directory, 'index.html'), content);
  }
  writeFileSync(join(output, 'robots.txt'), production
    ? `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`
    : 'User-agent: *\nDisallow: /\n');
  writeFileSync(join(output, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    Object.keys(html).map(path => `<url><loc>${escape(origin + (path === '/' ? path : path + '/'))}</loc></url>`).join('') + '</urlset>');
  return output;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  console.log('Static website built in ' + buildStatic());
}
