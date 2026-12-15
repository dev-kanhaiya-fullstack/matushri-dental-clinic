import { createServer } from 'node:http';
import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { isIP } from 'node:net';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { clinics, treatments } from './clinic.mjs';
import { openStore } from './store.mjs';
import { bookingForm, dashboard, enquiryDashboard, escape, layout, loginForm, message, pages, publicPage, treatmentPhotoFiles } from './views.mjs';

const scryptAsync = promisify(scrypt);
const minute = 60_000;
const idPattern = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;
const tokenPattern = /^[A-Za-z0-9_-]{43}$/;
const statuses = ['pending', 'confirmed', 'cancelled'];
const dateFormat = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit'
});
const assets = new Map(Object.entries({
  'style.css': 'text/css; charset=utf-8',
  'site.js': 'text/javascript; charset=utf-8',
  'matushri-logo.png': 'image/png',
  'dr-pankaj-taneja.png': 'image/png',
  'consultation.jpg': 'image/jpeg',
  'consultation-small.jpg': 'image/jpeg',
  'child-brushing.jpg': 'image/jpeg',
  'dental-model.jpg': 'image/jpeg',
  'dental-xray.jpg': 'image/jpeg',
  'dentures.jpg': 'image/jpeg',
  'implant-model.jpg': 'image/jpeg',
  'smile.jpg': 'image/jpeg',
  'family.jpg': 'image/jpeg',
  ...Object.fromEntries(treatmentPhotoFiles.map(name => [name, 'image/jpeg']))
}).map(([name, type]) => ['/assets/' + name, { type, body: readFileSync(new URL('./public/' + name, import.meta.url)) }]));

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function config(env) {
  const production = env.NODE_ENV === 'production';
  const url = new URL(env.SITE_URL ?? 'http://localhost:3000');
  if (!['http:', 'https:'].includes(url.protocol) || url.href !== url.origin + '/' || (production && url.protocol !== 'https:')) {
    throw new Error('SITE_URL must be the site origin, using HTTPS in production.');
  }
  const [salt, digest, extra] = (env.ADMIN_PASSWORD_HASH ?? '').split(':');
  if (!/^[a-f0-9]{32}$/.test(salt ?? '') || !/^[a-f0-9]{128}$/.test(digest ?? '') || extra !== undefined) {
    throw new Error('Set ADMIN_PASSWORD_HASH. For a local setup, run npm run setup.');
  }
  if (!/^[a-f0-9]{64}$/i.test(env.DATA_KEY ?? '')) throw new Error('Set DATA_KEY to a 32-byte hexadecimal key. For local setup, run npm run setup.');
  const contacts = Object.fromEntries(Object.keys(clinics).map(id => {
    const prefix = id.toUpperCase();
    const phone = env[prefix + '_PHONE'] ?? '';
    const whatsapp = env[prefix + '_WHATSAPP'] ?? '';
    for (const value of [phone, whatsapp]) {
      if (value && !/^\+[1-9]\d{7,14}$/.test(value)) throw new Error(`Use international format for ${prefix} contact numbers.`);
    }
    const hours = (env[prefix + '_HOURS'] ?? '').trim();
    if (hours.length > 200) throw new Error(`${prefix}_HOURS must be 200 characters or fewer.`);
    return [id, { phone, whatsapp, hours }];
  }));
  return {
    production, origin: url.origin, secure: url.protocol === 'https:', contacts, salt, digest: Buffer.from(digest, 'hex'),
    username: env.ADMIN_USERNAME ?? 'clinic-admin', key: Buffer.from(env.DATA_KEY, 'hex'),
    filename: env.DATABASE_PATH ?? fileURLToPath(new URL('./data/clinic.sqlite', import.meta.url)),
    proxy: env.TRUST_PROXY_IP || ''
  };
}

function respond(req, res, status, body = '', type = 'text/html; charset=utf-8') {
  res.statusCode = status;
  res.setHeader('Content-Type', type);
  res.end(req.method === 'HEAD' ? '' : body);
}

function redirect(res, location) {
  res.writeHead(303, { Location: location });
  res.end();
}

async function readForm(req) {
  if (req.headers['content-type']?.split(';')[0] !== 'application/x-www-form-urlencoded') throw new HttpError(415, 'Submit the form from the website.');
  if (Number(req.headers['content-length']) > 8192) {
    req.resume();
    throw new HttpError(413, 'This form submission is too large.');
  }
  const chunks = [];
  let size = 0;
  for await (const chunk of req.iterator({ destroyOnReturn: false })) {
    size += chunk.length;
    if (size > 8192) {
      req.resume();
      throw new HttpError(413, 'This form submission is too large.');
    }
    chunks.push(chunk);
  }
  return Object.fromEntries(new URLSearchParams(Buffer.concat(chunks).toString('utf8')));
}

function dates(now = Date.now()) {
  const format = time => {
    const parts = Object.fromEntries(dateFormat.formatToParts(time).map(({ type, value }) => [type, value]));
    return `${parts.year}-${parts.month}-${parts.day}`;
  };
  return { today: format(now), lastDate: format(now + 180 * 24 * 60 * minute) };
}

const formValues = (form, fields) => Object.fromEntries(fields.map(field => [field, (form[field] ?? '').trim()]));
const pageNumber = params => {
  const number = Number(params.get('page') ?? 1);
  return Number.isSafeInteger(number) ? Math.min(10000, Math.max(1, number)) : 1;
};

function validateContact(values) {
  const errors = {};
  if (values.name.length < 2 || values.name.length > 100 || /[\x00-\x1f\x7f]/.test(values.name)) errors.name = 'Enter a patient name between 2 and 100 characters.';
  if (!/^\+?[0-9 ()-]{8,25}$/.test(values.phone) || !/^\d{8,15}$/.test(values.phone.replace(/\D/g, ''))) errors.phone = 'Enter a valid phone number with 8 to 15 digits.';
  if (values.email.length > 254 || !/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(values.email)) errors.email = 'Enter a valid email address.';
  if (!Object.hasOwn(clinics, values.clinic)) errors.clinic = 'Choose Ashiyana or Alambagh.';
  return errors;
}

function validate(form, { today, lastDate }) {
  const values = formValues(form, ['name', 'phone', 'email', 'treatment', 'clinic', 'date']);
  const errors = validateContact(values);
  if (!Object.hasOwn(treatments, values.treatment)) errors.treatment = 'Choose a treatment from the list.';
  const validDate = /^\d{4}-\d{2}-\d{2}$/.test(values.date) && values.date >= today && values.date <= lastDate;
  const parsed = validDate ? new Date(values.date + 'T00:00:00Z') : null;
  if (!parsed || !Number.isFinite(parsed.valueOf()) || parsed.toISOString().slice(0, 10) !== values.date) errors.date = 'Choose a valid date within the next 180 days.';
  return { values, errors };
}

export function createApp(env = process.env) {
  const settings = config(env);
  const store = openStore(settings.filename, settings.key);
  store.prune();
  const cleanup = setInterval(() => store.prune(), 30 * minute).unref();
  const cookieName = settings.secure ? '__Host-matushri_staff' : 'matushri_staff';
  const sessionCookie = (token, duration) => `${cookieName}=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${duration}${settings.secure ? '; Secure' : ''}`;

  const server = createServer(async (req, res) => {
    const nonce = randomBytes(18).toString('base64');
    res.setHeader('Content-Security-Policy', `default-src 'none'; style-src 'self'; script-src 'self' 'nonce-${nonce}'; img-src 'self'; frame-src https://www.google.com; frame-ancestors 'none'; base-uri 'none'; form-action 'self'`);
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    res.setHeader('Cache-Control', 'no-store');
    if (settings.secure) res.setHeader('Strict-Transport-Security', 'max-age=31536000');

    const ctx = { ...settings, nonce, path: '/' };
    const html = (status, body, options) => respond(req, res, status, layout(ctx, body, options));

    try {
      if (!req.url?.startsWith('/') || req.url.startsWith('//')) throw new HttpError(400, 'Invalid request.');
      const url = new URL(req.url, settings.origin);
      const path = url.pathname;
      ctx.path = path;
      const read = req.method === 'GET' || req.method === 'HEAD';
      if (!read && req.method !== 'POST') {
        res.setHeader('Allow', 'GET, HEAD, POST');
        throw new HttpError(405, 'This request method is unavailable.');
      }
      const requestOrigin = req.headers.origin;
      const fetchSite = req.headers['sec-fetch-site'];
      if (!read && (requestOrigin ? requestOrigin !== settings.origin : fetchSite !== 'same-origin')) {
        throw new HttpError(403, 'Open the website directly and submit the form again.');
      }

      const asset = read && assets.get(path);
      if (asset) {
        res.setHeader('Cache-Control', 'public, max-age=3600');
        return respond(req, res, 200, asset.body, asset.type);
      }
      if (read && path === '/robots.txt') return respond(req, res, 200, settings.production
        ? `User-agent: *\nDisallow: /admin\nSitemap: ${settings.origin}/sitemap.xml\n`
        : 'User-agent: *\nDisallow: /\n', 'text/plain; charset=utf-8');
      if (read && path === '/sitemap.xml' && settings.production) return respond(req, res, 200,
        `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${Object.keys(pages).map(route => `<url><loc>${escape(settings.origin + route)}</loc></url>`).join('')}</urlset>`, 'application/xml; charset=utf-8');
      if (read && path === '/healthz') return respond(req, res, 200, 'ok', 'text/plain; charset=utf-8');

      const peer = req.socket.remoteAddress ?? '';
      const forward = req.headers['x-forwarded-for'];
      const address = settings.proxy === peer && typeof forward === 'string' && isIP(forward.trim()) ? forward.trim() : peer;
      const limited = (scope, max, window) => {
        if (!store.allow(scope, address, max, window)) {
          res.setHeader('Retry-After', String(Math.ceil(window / 1000)));
          throw new HttpError(429, 'Too many attempts. Please wait and try again.');
        }
      };

      if (path === '/book') {
        const bounds = dates();
        if (read) return html(200, bookingForm({
          ...bounds, submission: randomBytes(32).toString('base64url'),
          values: { clinic: url.searchParams.get('clinic'), treatment: url.searchParams.get('treatment') }
        }));
        limited('booking', 12, 10 * minute);
        const form = await readForm(req);
        if (!tokenPattern.test(form.submission ?? '') || form.company) throw new HttpError(400, 'Reopen the appointment form and try again.');
        const { values, errors } = validate(form, bounds);
        if (Object.keys(errors).length) return html(422, bookingForm({ ...bounds, values, errors, submission: form.submission }));
        const id = store.createAppointment(form.submission, values);
        return html(201, message('Appointment request received', 'The clinic will contact you to confirm availability. Save the reference below if you need to follow up.',
          `<p class="notice">Request reference <code>${id}</code></p><a class="text-link" href="/locations">View clinic locations</a>`), { title: 'Request received', privatePage: true });
      }

      if (path === '/contact') {
        if (read) return html(200, publicPage(ctx, {
          submission: randomBytes(32).toString('base64url'), values: { clinic: url.searchParams.get('clinic') }
        }));
        limited('enquiry', 8, 10 * minute);
        const form = await readForm(req);
        if (!tokenPattern.test(form.submission ?? '') || form.company) throw new HttpError(400, 'Reopen the enquiry form and try again.');
        const values = formValues(form, ['name', 'phone', 'email', 'clinic', 'message']);
        const errors = validateContact(values);
        if (values.message.length < 10 || values.message.length > 1000 || /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(values.message)) {
          errors.message = 'Enter a message between 10 and 1,000 characters.';
        }
        if (Object.keys(errors).length) return html(422, publicPage(ctx, { values, errors, submission: form.submission }));
        const id = store.createEnquiry(form.submission, values);
        return html(201, message('Patient enquiry received', 'Your message is in the clinic’s staff inbox. Keep the reference below if you need to follow up.',
          `<p class="notice">Enquiry reference <code>${id}</code></p><a class="text-link" href="/contact">Return to contact options</a>`), { title: 'Enquiry received', privatePage: true });
      }

      if (path.startsWith('/admin')) {
        res.setHeader('X-Robots-Tag', 'noindex, nofollow');
        const token = (req.headers.cookie ?? '').split(';').map(value => value.trim()).find(value => value.startsWith(cookieName + '='))?.split('=')[1];
        const session = tokenPattern.test(token ?? '') ? store.getSession(token) : undefined;
        const adminHtml = (status, body, title) => html(status, body, { title, privatePage: true });
        if (path === '/admin/login') {
          if (read) return session ? redirect(res, '/admin') : adminHtml(200, loginForm(), 'Staff sign-in');
          limited('login', 8, 15 * minute);
          if (!store.allow('login-global', 'staff', 100, 15 * minute)) throw new HttpError(429, 'Too many attempts. Please wait and try again.');
          const form = await readForm(req);
          const supplied = (form.password ?? '').slice(0, 256);
          const digest = await scryptAsync(supplied, settings.salt, 64);
          if (!timingSafeEqual(digest, settings.digest) || form.username !== settings.username || supplied !== form.password) {
            return adminHtml(401, loginForm('The username or password was incorrect.'), 'Staff sign-in');
          }
          if (session) store.deleteSession(token);
          res.setHeader('Set-Cookie', sessionCookie(store.createSession(), 8 * 60 * 60));
          return redirect(res, '/admin');
        }
        if (!session) {
          if (read) return redirect(res, '/admin/login');
          throw new HttpError(401, 'Sign in to manage appointments.');
        }
        if (read && path === '/admin') {
          const status = url.searchParams.get('status');
          const filter = statuses.includes(status) ? status : '';
          const page = pageNumber(url.searchParams);
          return adminHtml(200, dashboard({ rows: store.listAppointments(filter, page), csrf: session.csrf, filter, page, notice: url.searchParams.get('updated') === '1' }), 'Staff appointments');
        }
        if (read && path === '/admin/enquiries') {
          const page = pageNumber(url.searchParams);
          return adminHtml(200, enquiryDashboard({ rows: store.listEnquiries(page), page, csrf: session.csrf }), 'Patient enquiries');
        }
        if (!read && (path === '/admin/logout' || path.startsWith('/admin/appointments/'))) {
          const form = await readForm(req);
          if (form.csrf !== session.csrf) throw new HttpError(403, 'The staff form expired. Reload the dashboard.');
          if (path === '/admin/logout') {
            store.deleteSession(token);
            res.setHeader('Set-Cookie', sessionCookie('', 0));
            return redirect(res, '/admin/login');
          }
          const id = path.slice('/admin/appointments/'.length);
          const valid = (form.from === 'pending' && ['confirmed', 'cancelled'].includes(form.to)) ||
            (form.from === 'confirmed' && form.to === 'cancelled');
          if (!idPattern.test(id) || !valid) throw new HttpError(400, 'This appointment action is unavailable.');
          if (!store.updateAppointment(id, form.from, form.to)) throw new HttpError(409, 'The request changed. Reload the dashboard before trying again.');
          return redirect(res, '/admin?updated=1');
        }
      }
      if (read && Object.hasOwn(pages, path)) return html(200, publicPage(ctx));
      throw new HttpError(404, 'The page you requested could not be found.');
    } catch (error) {
      const status = error instanceof HttpError ? error.status : 500;
      if (status === 500) console.error('Request failed:', error.code ?? error.name);
      if (!res.destroyed && !res.headersSent) html(status, message(
        status === 404 ? 'Page not found' : 'Unable to complete this request',
        status === 500 ? 'Please try again in a moment.' : error.message,
        '<a class="text-link" href="/">Return to the homepage</a>'
      ), { title: status === 404 ? 'Page not found' : 'Request unavailable', privatePage: true });
    }
  });
  server.requestTimeout = 30_000;
  server.headersTimeout = 15_000;
  server.on('close', () => { clearInterval(cleanup); store.close(); });
  return server;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const server = createApp();
  const host = process.env.HOST ?? '127.0.0.1';
  const port = Number(process.env.PORT ?? 3000);
  server.listen(port, host, () => console.log(`Matushri Dental Care is running at ${process.env.SITE_URL ?? 'http://localhost:3000'}`));
  for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => server.close());
}
