import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { test } from 'node:test';
import { assets, renderPages } from '../scripts/build-static.mjs';

test('all public and treatment pages link correctly without a booking backend', () => {
  const { html } = renderPages({});
  assert.equal(Object.keys(html).length, 22);
  for (const slug of ['full-mouth-rehabilitation', 'orthodontics-and-invisible-aligners', 'maxillofacial-surgery']) {
    assert.ok(html[`/treatments/${slug}`], slug);
    assert.ok(html['/treatments'].includes(`href="../treatments/${slug}/index.html"`), slug);
  }
  const files = new Set([
    ...Object.keys(html).map(path => (path === '/' ? '' : path.slice(1) + '/') + 'index.html'),
    ...assets.map(path => 'assets/' + path)
  ]);
  for (const [path, content] of Object.entries(html)) {
    const base = new URL('https://example.test' + (path === '/' ? '/' : path + '/') + 'index.html');
    assert.equal((content.match(/<h1>/g) || []).length, 1, path);
    assert.doesNotMatch(content, /<form[^>]+(?:action|method)=|\/admin\b|staff sign-in|name="submission"/i, path);
    assert.doesNotMatch(content, /https?:\/\/(?:[^\/]+\.)?(?:practo|justdial)\.com/i, path);
    assert.doesNotMatch(content, /ashiyana|two locations|both branches/i, path);
    if (path === '/contact') assert.match(content, /data-enquiry-draft/);
    else assert.doesNotMatch(content, /<form\b/, path);
    for (const [, link] of content.matchAll(/\b(?:href|src)="(\.{1,2}\/[^"]+)"/g)) {
      const target = new URL(link, base);
      assert.ok(files.has(target.pathname.slice(1)), `${path}: ${link}`);
      if (target.hash) {
        const targetRoute = target.pathname.replace(/\/index\.html$/, '') || '/';
        assert.ok(html[targetRoute].includes(`id="${target.hash.slice(1)}"`), `${path}: ${link}`);
      }
    }
  }
  assert.ok((html['/faqs'].match(/<summary>/g) || []).length >= 20);
  const faqJumps = [...html['/faqs'].matchAll(/href="#(faq-[^"]+)"/g)];
  assert.equal(faqJumps.length, 7);
  for (const [, id] of faqJumps) assert.ok(html['/faqs'].includes(`id="${id}"`), id);
  for (const [path, content] of Object.entries(html).filter(([route]) => route.startsWith('/treatments/'))) {
    assert.match(content, /Aftercare and follow-up/, path);
    assert.match(content, /Consultation and assessment/, path);
    assert.match(content, /Arrange a consultation/, path);
    assert.match(content, /\.\.\/\.\.\/assets\/style\.css/, path);
  }
  for (const asset of assets) assert.ok(existsSync(resolve('public', asset)), asset);
});

test('contact buttons use only configured public contact details', () => {
  const { html } = renderPages({
    SITE_URL: 'https://clinic.example',
    ALAMBAGH_PHONE: '+919000000000',
    ALAMBAGH_WHATSAPP: '+919000000001',
    ALAMBAGH_EMAIL: 'clinic@example.test',
    ADMIN_PASSWORD_HASH: 'private-sentinel',
    DATA_KEY: 'private-sentinel'
  });
  for (const page of ['/contact', '/book', '/locations']) {
    assert.match(html[page], /href="tel:\+919000000000"/);
    assert.match(html[page], /href="https:\/\/wa\.me\/919000000001"/);
    assert.match(html[page], /href="mailto:clinic@example\.test"/);
    assert.match(html[page], /553\/055, Tedhi Pulia/);
    assert.match(html[page], /Published hours vary/);
    assert.doesNotMatch(html[page], /private-sentinel/);
  }
  const defaultContact = renderPages({}).html['/contact'];
  assert.match(defaultContact, /href="tel:\+919935359531"/);
  assert.match(defaultContact, /href="mailto:drpankajtaneja25@gmail\.com"/);
  assert.doesNotMatch(defaultContact, /href="https:\/\/wa\.me|id="enquiry-clinic"/);
});

test('the embedded map uses the clinic listing and directions use the same pin', () => {
  const { html } = renderPages({});
  for (const path of ['/locations', '/contact']) {
    assert.match(html[path], /data-map="https:\/\/www\.google\.com\/maps\?cid=15760747532381877529&amp;output=embed"/);
    assert.match(html[path], /href="https:\/\/www\.google\.com\/maps\?cid=15760747532381877529"/);
  }
  for (const path of ['/', '/locations', '/contact', '/book']) {
    assert.match(html[path], /destination=26\.8203447%2C80\.9111432/, path);
  }
});
