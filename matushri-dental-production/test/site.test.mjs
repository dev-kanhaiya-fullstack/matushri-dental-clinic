import assert from 'node:assert/strict';
import { randomBytes, scryptSync } from 'node:crypto';
import { mkdtempSync, readFileSync, readdirSync, rmdirSync, unlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { once } from 'node:events';
import { test } from 'node:test';
import { createApp } from '../server.mjs';
import { pages } from '../views.mjs';

const password = randomBytes(20).toString('hex');
const salt = randomBytes(16).toString('hex');
const common = {
  ADMIN_USERNAME: 'test-staff',
  ADMIN_PASSWORD_HASH: salt + ':' + scryptSync(password, salt, 64).toString('hex'),
  DATA_KEY: randomBytes(32).toString('hex'),
  SITE_URL: 'https://clinic.example',
  NODE_ENV: 'production'
};

async function start(env) {
  const server = createApp({ ...common, ...env });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const base = 'http://127.0.0.1:' + server.address().port;
  return {
    get: (path, options) => fetch(base + path, { redirect: 'manual', ...options }),
    post: (path, values, headers = {}) => fetch(base + path, {
      method: 'POST', body: new URLSearchParams(values), redirect: 'manual',
      headers: { Origin: common.SITE_URL, ...headers }
    }),
    close: () => new Promise(resolve => server.close(resolve))
  };
}

test('all pages render with clean links, SEO and two maps; verified contact settings are conditional', async t => {
  const app = await start({ DATABASE_PATH: ':memory:', ASHIYANA_PHONE: '+919000000000', ASHIYANA_WHATSAPP: '+919000000000', ASHIYANA_HOURS: 'Sample schedule' });
  t.after(() => app.close());
  const expandedSections = {
    '/': 'How to plan your visit',
    '/about': 'Who the clinic serves',
    '/dentist': 'What to discuss with Dr. Taneja',
    '/treatments': 'Unsure which treatment to select?',
    '/locations': 'Before heading to either clinic',
    '/patient-guide': 'Preparing a child for a first visit',
    '/faqs': 'What if my preferred date is unavailable?',
    '/book': 'What happens after you send a request',
    '/contact': 'How to get your question to the right clinic'
  };
  for (const path of Object.keys(pages)) {
    const response = await app.get(path);
    assert.equal(response.status, 200, path);
    const html = await response.text();
    assert.equal((html.match(/<h1>/g) ?? []).length, 1, path);
    assert.ok(html.includes('rel="canonical" href="https://clinic.example' + path + '"'));
    assert.match(html, /application\/ld\+json/);
    if (expandedSections[path]) assert.ok(html.includes(expandedSections[path]), path);
  }
  const locations = await (await app.get('/locations')).text();
  assert.equal((locations.match(/data-map="https:\/\/www\.google\.com/g) ?? []).length, 2);
  assert.match(locations, /href="tel:\+919000000000"/);
  assert.match(locations, /href="https:\/\/wa\.me\/919000000000"/);
  assert.match(locations, /Sample schedule/);
  assert.match(locations, /Awaiting clinic confirmation/);
  assert.doesNotMatch(locations, /WhatsApp Alambagh/);
  assert.equal((await app.get('/assets/consultation.jpg')).headers.get('content-type'), 'image/jpeg');
  assert.equal((await app.get('/assets/consultation-small.jpg')).headers.get('content-type'), 'image/jpeg');
  const treatmentPage = await (await app.get('/treatments')).text();
  const photos = Array.from(treatmentPage.matchAll(/class="treatment-photo" src="([^"]+)"/g), match => match[1]);
  assert.equal(new Set(photos).size, 8);
  for (const photo of photos) {
    const response = await app.get(photo);
    assert.equal(response.status, 200, photo);
    assert.equal(response.headers.get('content-type'), 'image/jpeg', photo);
    assert.equal(Buffer.from(await response.arrayBuffer()).readUInt16BE(), 0xffd8, photo);
  }
  assert.match(await (await app.get('/sitemap.xml')).text(), /https:\/\/clinic\.example\/patient-guide/);
  assert.equal((await app.get('/.env')).status, 404);
  assert.equal((await app.get('/missing')).status, 404);
});

test('valid booking persists once, is encrypted, and is managed only by authenticated staff', async t => {
  const folder = mkdtempSync(join(tmpdir(), 'matushri-tests-'));
  const database = join(folder, 'clinic.sqlite');
  let app = await start({ DATABASE_PATH: database });
  t.after(async () => {
    await app.close();
    for (const name of readdirSync(folder)) unlinkSync(join(folder, name));
    rmdirSync(folder);
  });
  assert.equal((await app.get('/admin')).headers.get('location'), '/admin/login');
  const book = await (await app.get('/book?clinic=ashiyana&treatment=children')).text();
  const submission = book.match(/name="submission" value="([^"]+)"/)[1];
  const date = book.match(/min="(\d{4}-\d{2}-\d{2})"/)[1];
  assert.match(book, /value="ashiyana" selected/);
  const data = { submission, name: 'Browser Test Patient', phone: '+919999000000', email: 'patient@example.test', treatment: 'children', clinic: 'ashiyana', date };
  assert.equal((await app.post('/book', { ...data, date: '2035-02-31', email: 'invalid' })).status, 422);
  assert.equal((await app.post('/book', data, { Origin: 'https://other.example' })).status, 403);
  const received = await app.post('/book', data);
  assert.equal(received.status, 201);
  const id = (await received.text()).match(/<code>([a-f\d-]+)<\/code>/)[1];
  assert.match(await (await app.post('/book', data)).text(), new RegExp(id));
  assert.equal((await app.get('/admin/enquiries')).headers.get('location'), '/admin/login');
  const contact = await (await app.get('/contact?clinic=alambagh')).text();
  assert.match(contact, /value="alambagh" selected/);
  const enquiry = { ...data, submission: contact.match(/name="submission" value="([^"]+)"/)[1], message: 'Please share your opening hours. <sample>' };
  assert.equal((await app.post('/contact', { ...enquiry, message: 'Short' })).status, 422);
  const enquiryResponse = await app.post('/contact', enquiry);
  assert.equal(enquiryResponse.status, 201);
  const enquiryReference = (await enquiryResponse.text()).match(/<code>([a-f\d-]+)<\/code>/)[1];
  assert.match(await (await app.post('/contact', enquiry)).text(), new RegExp(enquiryReference));
  assert.equal((await app.post('/admin/appointments/' + id, { from: 'pending', to: 'confirmed' })).status, 401);
  await app.close();
  assert.equal(readFileSync(database).includes(Buffer.from(data.email)), false);
  assert.equal(readFileSync(database).includes(Buffer.from(data.name)), false);
  assert.equal(readFileSync(database).includes(Buffer.from(enquiry.message)), false);
  app = await start({ DATABASE_PATH: database });

  assert.equal((await app.post('/admin/login', { username: 'test-staff', password: 'bad' })).status, 401);
  const login = await app.post('/admin/login', { username: 'test-staff', password });
  assert.equal(login.status, 303);
  const setCookie = login.headers.get('set-cookie');
  assert.match(setCookie, /^__Host-matushri_staff=/);
  assert.match(setCookie, /HttpOnly; SameSite=Strict; Max-Age=28800; Secure/);
  const headers = { Cookie: setCookie.split(';')[0] };
  const list = await app.get('/admin', { headers });
  assert.equal(list.headers.get('cache-control'), 'no-store');
  const dashboard = await list.text();
  assert.equal((dashboard.match(/Browser Test Patient/g) ?? []).length, 1);
  assert.match(dashboard, /patient@example\.test/);
  const inbox = await app.get('/admin/enquiries', { headers });
  assert.equal(inbox.status, 200);
  const inboxHtml = await inbox.text();
  assert.equal((inboxHtml.match(/Browser Test Patient/g) ?? []).length, 1);
  assert.match(inboxHtml, /Please share your opening hours\. &lt;sample&gt;/);
  const csrf = dashboard.match(/name="csrf" value="([^"]+)"/)[1];
  const update = '/admin/appointments/' + id;
  assert.equal((await app.post(update, { from: 'pending', to: 'confirmed' }, headers)).status, 403);
  assert.equal((await app.post(update, { csrf, from: 'pending', to: 'confirmed' }, headers)).status, 303);
  assert.equal((await app.post(update, { csrf, from: 'pending', to: 'cancelled' }, headers)).status, 409);
  assert.match(await (await app.get('/admin?status=confirmed', { headers })).text(), /Browser Test Patient/);
  assert.equal((await app.post(update, { csrf, from: 'confirmed', to: 'cancelled' }, headers)).status, 303);
  assert.match(await (await app.get('/admin?status=cancelled', { headers })).text(), /Browser Test Patient/);
  assert.equal((await app.post('/admin/logout', { csrf }, headers)).status, 303);
  assert.equal((await app.get('/admin', { headers })).headers.get('location'), '/admin/login');
});
