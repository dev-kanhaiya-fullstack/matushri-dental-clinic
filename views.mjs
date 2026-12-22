import { clinics, facebook, faqGroups, treatments } from './clinic.mjs';
import { reading, serviceContent } from './service-content.mjs';

const servicePath = id => '/treatments/' + serviceContent[id].slug;
const serviceRoutes = Object.fromEntries(Object.keys(serviceContent).map(id => [servicePath(id), id]));

export const pages = {
  '/': ['Dental clinic in Alambagh, Lucknow', 'Matushri Dental Care with Dr. Pankaj Taneja. Explore dental care for children and adults in Alambagh, Lucknow.'],
  '/about': ['About the clinic', 'Learn about Matushri Dental Care in Alambagh, Lucknow.'],
  '/dentist': ['Meet Dr. Pankaj Taneja', 'Learn about Dr. Pankaj Taneja, dentist and pediatric dentist in Lucknow.'],
  '/treatments': ['Treatments and services', 'Explore pediatric dentistry, gum care, cosmetic dentistry and restorative consultation options.'],
  '/locations': ['Clinic location in Alambagh', 'Find the address, listed hours and Google Maps directions for Matushri Dental Care in Alambagh, Lucknow.'],
  '/patient-guide': ['Patient guide', 'Learn what to bring and how to plan your first dental appointment.'],
  '/faqs': ['Frequently asked questions', 'Answers about dental appointments, the clinic location and first visits.'],
  '/book': ['Arrange an appointment', 'Call or email Matushri Dental Care directly to arrange an appointment in Alambagh.'],
  '/contact': ['Contact Matushri Dental Care in Lucknow', 'Find the phone number, email, listed hours and directions for Matushri Dental Care in Alambagh.'],
  '/privacy': ['Privacy and external links', 'How contact links and optional Google Maps work on the Matushri Dental Care website.'],
  ...Object.fromEntries(Object.entries(serviceRoutes).map(([path, id]) => [path, [
    treatments[id].title + ' in Lucknow',
    serviceContent[id].intro
  ]]))
};

export const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);

const links = { '/': 'Home', '/about': 'About', '/dentist': 'Dentist', '/treatments': 'Treatments', '/locations': 'Location', '/patient-guide': 'Patient guide', '/faqs': 'FAQs', '/contact': 'Contact' };
const navigation = path => Object.entries(links).map(([url, label]) =>
  `<a href="${url}"${path === url ? ' aria-current="page"' : url === '/treatments' && path.startsWith('/treatments/') ? ' aria-current="location"' : ''}>${label}</a>`).join('');
const book = (label = 'Arrange an appointment', url = '/book') => `<a class="button" href="${url}">${label}</a>`;
const brand = `<a class="brand" href="/"><img src="/assets/matushri-logo.png" alt="" width="48" height="48"><span>Matushri <strong>Dental Care</strong></span></a>`;
const heading = (label, title, copy) => `<section class="page-head wrap"><p class="eyebrow">${label}</p><h1>${title}</h1><p>${copy}</p></section>`;
const callout = `<section class="wrap callout"><div><h2>Plan your next visit</h2><p>Call or email our Alambagh clinic to ask about available appointment times.</p></div>${book()}</section>`;
const guide = (title, cards) => `<section class="wrap section information"><h2>${title}</h2>
  <div class="card-grid">${cards.map(([label, copy]) => `<article class="treatment-card"><h3>${label}</h3><p>${copy}</p></article>`).join('')}</div></section>`;
const accordion = items => items.map(([question, answer]) => `<details><summary>${question}</summary><p>${answer}</p></details>`).join('');
const readingLinks = (keys, headingLevel = 3) => `<div class="reading-links"><h${headingLevel}>Further reading</h${headingLevel}><ul>${keys.map(key => {
  const [url, label] = reading[key];
  return `<li><a href="${url}">${label}</a></li>`;
}).join('')}</ul></div>`;

function structuredData(origin, contacts) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Organization', '@id': origin + '/#clinic', name: 'Matushri Dental Care', url: origin, logo: origin + '/assets/matushri-logo.png', sameAs: [facebook] },
      { '@type': 'Person', '@id': origin + '/dentist#doctor', name: 'Dr. Pankaj Taneja', jobTitle: 'Dentist and pediatric dentist', url: origin + '/dentist', image: origin + '/assets/dr-pankaj-taneja.png', worksFor: { '@id': origin + '/#clinic' } },
      ...Object.entries(clinics).map(([id, clinic]) => ({
        '@type': 'Dentist', '@id': origin + '/locations#' + id, name: clinic.clinic,
        url: origin + '/locations#' + id, hasMap: mapLink(clinic),
        geo: { '@type': 'GeoCoordinates', latitude: clinic.latitude, longitude: clinic.longitude },
        address: { '@type': 'PostalAddress', streetAddress: clinic.street, addressLocality: 'Lucknow', addressRegion: 'Uttar Pradesh', addressCountry: 'IN', ...(clinic.postalCode ? { postalCode: clinic.postalCode } : {}) },
        ...(contacts[id].phone ? { telephone: contacts[id].phone } : {}),
        ...(contacts[id].email ? { email: contacts[id].email } : {})
      }))
    ]
  };
}

export function layout(ctx, body, { title, description, privatePage = false } = {}) {
  const { path, origin, production, nonce, contacts } = ctx;
  const [pageTitle, pageDescription] = pages[path] ?? [];
  const fullTitle = `${title ?? pageTitle ?? 'Clinic website'} | Matushri Dental Care`;
  const indexable = production && !privatePage && Boolean(pages[path]);
  const canonical = origin + (path === '/' ? path : path + '/');
  return `<!doctype html><html lang="en-IN"><head>
    <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="google-site-verification" content="GC77Yb5o5msFFEHqceQDEbnoe6WHTlG7wKpeK22-c2E" />
    <title>${escape(fullTitle)}</title><meta name="description" content="${escape(description ?? pageDescription ?? 'Matushri Dental Care, Lucknow.')}">
    ${indexable ? `<link rel="canonical" href="${escape(canonical)}"><meta property="og:title" content="${escape(fullTitle)}"><meta property="og:description" content="${escape(description ?? pageDescription)}"><meta property="og:url" content="${escape(canonical)}"><meta property="og:image" content="${escape(origin)}/assets/consultation.jpg">` : '<meta name="robots" content="noindex,nofollow">'}
    <link rel="icon" href="/assets/matushri-logo.png"><link rel="stylesheet" href="/assets/style.css">
    <script defer src="/assets/site.js"></script>
    ${!privatePage && pages[path] ? `<script type="application/ld+json"${nonce ? ` nonce="${nonce}"` : ''}>${JSON.stringify(structuredData(origin, contacts)).replaceAll('<', '\\u003c')}</script>` : ''}
    </head><body>
    <a class="skip" href="#main">Skip to content</a>
    <header class="site-header"><div class="wrap header-row">${brand}
      <nav class="desktop-nav" aria-label="Main navigation">${navigation(path)}</nav>
      <a class="button header-cta" href="/book"${path === '/book' ? ' aria-current="page"' : ''}><span class="header-cta-full">Book appointment</span><span class="header-cta-short">Book a visit</span></a>
      <details class="mobile-menu"><summary><span class="menu-bars" aria-hidden="true"></span>Menu</summary><nav aria-label="Main navigation">${navigation(path)}</nav></details>
    </div></header>
    <main id="main" tabindex="-1">${body}</main>
    <footer><div class="wrap footer-grid">
      <div>${brand}<p>Dental care in Alambagh, Lucknow.</p></div>
      <nav aria-label="Patient links"><strong>Patients</strong><a href="/patient-guide">Patient guide</a><a href="/faqs">FAQs</a><a href="/book">Arrange an appointment</a></nav>
      <nav aria-label="Clinic links"><strong>Clinic</strong><a href="/locations">Find a clinic</a><a href="/contact">Contact us</a><a href="/privacy">Privacy and external links</a><a href="/privacy#photo-credits">Photo credits</a></nav>
    </div></footer>
    <script src="https://widget.kriyaos.page/widget/loader.js" data-org="org_JpnlldpIIxkR5m7mRZaKJg" data-channel="chn_rRRwqsD-uAvdY0o1syLIpA" async></script>
    </body></html>`;
}

const mapLink = clinic => 'https://www.google.com/maps?cid=' + clinic.googleMapsCid;
const directionsLink = clinic => 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(`${clinic.latitude},${clinic.longitude}`);
const faqTopics = Object.entries(faqGroups).map(([category, questions]) => ({
  category, questions, id: 'faq-' + category.toLowerCase().replace(/[^a-z0-9 ]/g, '').replaceAll(' ', '-')
}));
function locationCard(id, { maps = false, contacts, compact = false, direct = maps, appointment = !direct }) {
  const clinic = clinics[id];
  const { phone, whatsapp, email, hours } = contacts[id];
  const map = mapLink(clinic) + '&output=embed';
  return `<article class="location-card" id="${id}">
    <div class="location-summary">
      <h${compact ? '3' : '2'}>${clinic.name}</h${compact ? '3' : '2'}><p class="location-name">${clinic.clinic}</p><address>${clinic.address}</address>
    </div>
    <dl class="location-facts">
      <div><dt>${hours ? 'Opening hours' : 'Listed opening hours'}</dt><dd>${hours ? escape(hours) : `
        <ul class="clinic-hours">${clinic.listedHours.map(([days, time]) => `<li><strong>${days}</strong><span>${time}</span></li>`).join('')}</ul>
        <p class="contact-status">Published hours vary. Please call before travelling.</p>`}</dd></div>
      ${direct ? `<div><dt>Phone</dt><dd>${phone ? `<a href="tel:${phone}">${phone}</a>` : 'Awaiting clinic confirmation'}</dd></div>
      <div><dt>Email</dt><dd>${email ? `<a href="mailto:${escape(email)}">${escape(email)}</a>` : 'Awaiting clinic confirmation'}</dd></div>` : ''}
    </dl>
    <div class="actions location-actions">${appointment ? book('Plan a visit', '/book#' + id) : ''}<a class="button secondary" href="${escape(directionsLink(clinic))}">Get directions<span class="sr-only"> to ${clinic.name}</span></a></div>
    ${direct ? `${phone || whatsapp || email ? `<div class="actions contact-actions">
      ${phone ? `<a class="button" href="tel:${phone}">Call now<span class="sr-only"> · ${clinic.name}</span></a>` : ''}
      ${whatsapp ? `<a class="button secondary" href="https://wa.me/${whatsapp.slice(1)}">WhatsApp<span class="sr-only"> · ${clinic.name}</span></a>` : ''}
      ${email ? `<a class="button secondary" href="mailto:${escape(email)}">Email<span class="sr-only"> · ${clinic.name}</span></a>` : ''}
    </div>` : ''}
    ${maps ? `<details class="map"><summary>Explore the Google Map<span class="sr-only"> for ${clinic.name}</span></summary><iframe data-map="${escape(map)}" title="Google Map for ${clinic.name}" referrerpolicy="no-referrer"></iframe><a class="text-link" href="${mapLink(clinic)}">Open in Google Maps</a></details>` : ''}` : `
    <a class="text-link location-contact" href="/contact#${id}">Contact options<span class="sr-only"> for ${clinic.name}</span></a>`}
  </article>`;
}

const treatmentPhotos = {
  consultation: 'consultation',
  children: 'child-brushing',
  cosmetic: 'smile',
  crowns: 'dental-model',
  fillings: 'tooth-fillings',
  gums: 'family',
  dentures: 'dentures',
  implants: 'implant-model',
  extraction: 'dental-xray',
  rehabilitation: 'full-mouth-rehabilitation',
  orthodontics: 'orthodontics-aligners',
  maxillofacial: 'maxillofacial-surgery'
};
export const treatmentPhotoFiles = [...new Set(Object.values(treatmentPhotos))].map(name => name + '.jpg');
const treatmentPrompts = {
  consultation: 'When did you first notice the concern? Bring any previous recommendations you want to discuss.',
  children: 'Ask what to expect at a first visit and mention anything that helps your child feel comfortable in a new setting.',
  cosmetic: 'Describe the change you’re looking for. Ask what options fit your priorities and what follow-up would involve.',
  crowns: 'Ask whether the tooth can be restored and how the available options differ in materials, visits and cost.',
  fillings: 'Mention any sensitivity or an existing filling. Ask what the dentist needs to check before recommending treatment.',
  gums: 'Tell the dentist about any changes you’ve noticed and ask what the assessment will cover.',
  dentures: 'Mention if you already wear a denture. Ask about fit, adjustment visits and day-to-day care.',
  implants: 'Ask how suitability is assessed, what the stages of treatment are and what alternatives you can consider.',
  extraction: 'Bring any relevant X-rays and ask what the dentist needs to assess before recommending next steps.',
  rehabilitation: 'Ask which concerns the dentist would address first and how the proposed restorations would work together.',
  orthodontics: 'Ask whether braces or clear aligners suit your bite and what follow-up and retention would involve.',
  maxillofacial: 'Bring any relevant reports or X-rays and ask whether you need a specialist assessment.'
};
const featuredTreatments = ['rehabilitation', 'orthodontics', 'maxillofacial', 'implants'];
const treatmentCard = (id, level) => `<article class="treatment-card">
  <img class="treatment-photo" src="/assets/${treatmentPhotos[id]}.jpg" alt="" loading="lazy" decoding="async">
  <h${level}>${treatments[id].title}</h${level}><p>${treatments[id].description}</p>
  ${level === 2 ? `<details class="treatment-prompt"><summary>What to discuss</summary><p>${treatmentPrompts[id]}</p></details>` : ''}
  <div class="actions treatment-actions"><a class="text-link" href="${servicePath(id)}">Learn about ${treatments[id].title.toLowerCase()}</a>
  ${level === 2 ? '<a class="text-link" href="/book">Arrange a visit</a>' : ''}</div></article>`;

function servicePage(id) {
  const details = serviceContent[id];
  const steps = [
    ['What it involves', details.involves],
    ['When to ask for an assessment', details.reasons],
    ['Consultation and assessment', details.assessment],
    ['What a typical course of care may look like', details.procedure],
    ['Aftercare and follow-up', details.aftercare]
  ];
  return `
    <nav class="wrap service-breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">/</span><a href="/treatments">Treatments</a></nav>
    ${heading('Treatment guide · Lucknow', treatments[id].title, details.intro)}
    <section class="wrap section service-layout">
      <article class="service-content">${steps.map(([title, copy]) => `<section class="service-detail"><h2>${title}</h2><p>${copy}</p></section>`).join('')}</article>
      <aside class="booking-note"><img class="treatment-photo" src="/assets/${treatmentPhotos[id]}.jpg" alt="" loading="lazy" decoding="async"><p class="photo-credit">Illustrative dental photography</p>
        <h2>Discuss your options</h2><p>Contact the Alambagh clinic to ask about availability. The right plan depends on the dentist’s assessment.</p>
        ${book('Arrange a consultation')}${readingLinks(details.sources)}</aside>
    </section>
    <section class="wrap section readable faq"><h2>Common questions about this treatment</h2>${accordion(details.faq)}</section>
    ${callout}`;
}

function staticEnquiry({ email, whatsapp }) {
  return `<section class="wrap section form-layout" id="enquiry">
    <form class="form-card" data-enquiry-draft data-email="${escape(email)}" data-whatsapp="${escape(whatsapp)}" hidden>
      <h2>Prepare an enquiry</h2><p>Write a short question for the Alambagh clinic about a visit, opening hours or available treatments.</p>
      <div class="field"><label for="enquiry-name">Your name</label><input id="enquiry-name" autocomplete="name" maxlength="80" required></div>
      <div class="field"><label for="enquiry-question">Your question</label><textarea id="enquiry-question" rows="4" maxlength="500" required aria-describedby="enquiry-note"></textarea></div>
      <p class="form-note" id="enquiry-note">Please leave out medical records and sensitive health details.</p>
      <button type="submit" class="button">Preview message</button>
      <section class="enquiry-draft" aria-labelledby="enquiry-draft-title" hidden>
        <h3 id="enquiry-draft-title" tabindex="-1">Review your message</h3>
        ${email ? `<p class="enquiry-recipient"><strong>Clinic email</strong> ${escape(email)}</p>` : ''}
        <div id="enquiry-result" class="enquiry-message-preview"></div>
        <p class="form-note" role="status"></p>
        <div class="actions"><a class="button" data-email-link hidden>Continue to email</a><a class="button secondary" data-whatsapp-link hidden>Open WhatsApp</a></div>
      </section>
    </form>
    <aside class="booking-note"><h2>Contact the clinic directly</h2><p>Call the clinic or use the email link above. To arrange an appointment, share your preferred date and ask staff to confirm availability.</p><a class="text-link" href="/book">Arrange a dental visit</a></aside>
  </section>`;
}

export function publicPage(ctx) {
  if (Object.hasOwn(serviceRoutes, ctx.path)) return servicePage(serviceRoutes[ctx.path]);
  const options = { contacts: ctx.contacts };
  const numbers = [...new Set(Object.values(ctx.contacts).map(contact => contact.phone).filter(Boolean))];
  switch (ctx.path) {
    case '/':
      return `<section class="hero wrap"><div>
        <p class="eyebrow">Alambagh · Lucknow</p><h1>Dental care for every age, close to home.</h1>
        <p class="hero-copy">Visit Dr. Pankaj Taneja in Tedhi Pulia, Alambagh, for pediatric, preventive and restorative dental care.</p>
        <div class="actions hero-actions">${book()}<a class="button secondary" href="${numbers.length === 1 ? 'tel:' + numbers[0] : '/contact'}">${numbers.length === 1 ? 'Call now' : 'Clinic contact options'}</a><a class="text-link" href="/locations">Find your clinic</a></div>
      </div><figure class="hero-photo"><img src="/assets/consultation.jpg" srcset="/assets/consultation-small.jpg 760w, /assets/consultation.jpg 1500w" sizes="(max-width: 784px) calc(100vw - 2rem), 600px" alt="A dentist discussing an X-ray with a patient" width="1500" height="1125" fetchpriority="high"><figcaption>Illustrative dental photography</figcaption></figure></section>
      <section class="care-band"><div class="wrap care-grid">
        <a href="/treatments"><span>Treatments</span><strong>Care for children and adults</strong></a>
        <a href="/dentist"><span>Your dentist</span><strong>Meet Dr. Pankaj Taneja</strong></a>
        <a href="/patient-guide"><span>First visit</span><strong>Know what to expect</strong></a>
      </div></section>
      <section class="wrap section split">
        <div><p class="eyebrow">About Matushri Dental Care</p><h2>Dental care for Lucknow families</h2>
          <p>Matushri Dental Care serves children and adults in Alambagh, Lucknow. You can arrange a first check-up, ask about a symptom, or discuss options for restoring or replacing teeth with Dr. Pankaj Taneja.</p>
          <p>At a consultation, tell the dentist what matters to you. Ask what the assessment found, what your options are and what each option would mean for your schedule and budget.</p>
          <a class="text-link" href="/about">Get to know the clinic</a></div>
        <aside class="booking-note"><h3>Make the visit work for you</h3><p>If dental visits make you anxious, or you need help with access or communication, tell the clinic before your appointment. You can also ask the dentist to pause or explain a step during your visit.</p><a class="text-link" href="/patient-guide">Read the patient guide</a></aside>
      </section>
      <section class="wrap section"><p class="eyebrow">Find the clinic</p><h2>Visit us in Alambagh</h2>
        <div class="location-grid">${Object.keys(clinics).map(id => locationCard(id, { ...options, compact: true })).join('')}</div>
      </section>
      <section class="section surface"><div class="wrap"><p class="eyebrow">Explore treatments</p><h2>Care for your dental needs</h2>
        <div class="card-grid">${['children', 'cosmetic', 'crowns'].map(id => treatmentCard(id, 3)).join('')}</div>
        <p class="photo-credit">Treatment photos are illustrative.</p><a class="text-link section-link" href="/treatments">View all treatments</a></div></section>
      <section class="wrap section doctor-feature" aria-labelledby="doctor-feature-title">
        <figure class="doctor-feature-photo"><img src="/assets/dr-pankaj-taneja.png" alt="Dr. Pankaj Taneja" width="341" height="651" loading="lazy" decoding="async"></figure>
        <div class="doctor-feature-copy"><p class="eyebrow">Meet your dentist</p><h2 id="doctor-feature-title">Dr. Pankaj Taneja</h2>
        <p class="lead">Dentist and pediatric dentist in Alambagh, Lucknow.</p>
        <p>Dr. Taneja completed his BDS and MDS in Paedodontics and Preventive Dentistry at KGMC, Lucknow. Children and adults can see him to discuss preventive care and treatment options.</p>
        <div class="actions"><a class="button" href="/dentist">View doctor profile</a><a class="text-link" href="/book">Arrange a consultation</a></div></div>
      </section>
      <section class="trust-band"><div class="wrap"><h2>Experience and qualifications</h2><dl class="trust-facts">
        <div><dt>20+ years</dt><dd>Experience listed on Practo</dd></div>
        <div><dt>BDS and MDS</dt><dd>Paedodontics and Preventive Dentistry</dd></div>
        <div><dt>Alambagh</dt><dd>Tedhi Pulia, Adarsh Nagar, Lucknow</dd></div>
      </dl></div>
      </section>${guide('How to plan your visit', [
        ['Find the clinic', 'Open directions to Tedhi Pulia, Adarsh Nagar, Alambagh. Kumar Electronics is a nearby landmark.'],
        ['Contact the clinic', 'Use an available phone, WhatsApp or email link and share your preferred date.'],
        ['Confirm your visit', 'Ask the clinic to confirm your appointment time and consultation fee before you travel.']
      ])}
      <section class="wrap section readable faq"><h2>Before you book</h2>${accordion([faqGroups.Appointments[0], faqGroups['Children’s dentistry'][0], faqGroups['Clinic location'][1]])}<a class="text-link section-link" href="/faqs">See all patient questions</a></section>${callout}`;
    case '/about':
      return `<section class="wrap about-intro">
        <div><p class="eyebrow">About Matushri Dental Care</p><h1>Dental care in Alambagh, Lucknow</h1>
          <p class="lead">Dr. Pankaj Taneja sees children and adults at our clinic in Tedhi Pulia, Adarsh Nagar.</p>
          <div class="actions">${book('Arrange a consultation')}<a class="text-link" href="/locations">Find the clinic</a></div>
        </div>
        <figure class="about-photo"><img class="content-photo" src="/assets/dental-model.jpg" alt="A dental professional holding models of teeth" decoding="async"><figcaption>Illustrative dental photography</figcaption></figure>
      </section>
      <section class="wrap about-consultation" aria-labelledby="about-consultation-title">
        <div><h2 id="about-consultation-title">Start with a consultation</h2>
          <p>Tell Dr. Taneja what brings you in, whether it’s a checkup, a concern about your child’s teeth, or a treatment you’d like to explore. Ask about your options, expected visits, and costs before deciding what comes next.</p>
        </div>
        <a class="button secondary" href="/treatments">Explore treatments</a>
      </section>
        <section class="wrap section about-audience" aria-labelledby="about-audience-title">
          <h2 id="about-audience-title">Who the clinic serves</h2>
          <div class="card-grid">
            ${[
              ['child-brushing', 'Children and families', 'Planning a first checkup or have questions about developing teeth? Dr. Taneja’s specialty includes pediatric dentistry.', servicePath('children'), 'Explore children’s dentistry'],
              ['smile', 'Adults exploring treatment', 'Use a consultation to ask about restoring a damaged tooth, replacing missing teeth or discussing cosmetic options.', '/treatments', 'Explore treatment options'],
              ['consultation', 'Patients seeking a second opinion', 'Bring your existing treatment plan, estimates or available X-rays so you can discuss the recommendation and your questions.', servicePath('consultation'), 'See what a consultation involves']
            ].map(([photo, title, copy, url, label]) => `<article class="treatment-card about-audience-card">
              <img src="/assets/${photo}.jpg" alt="" loading="lazy" decoding="async">
              <div><h3>${title}</h3><p>${copy}</p><a class="text-link" href="${url}">${label}</a></div>
            </article>`).join('')}
          </div>
          <p class="photo-credit">Illustrative dental photography</p>
        </section>
        <section class="wrap about-principles" aria-labelledby="about-mission-title">
          <div><h2 id="about-mission-title">Our mission and vision</h2><p>Help patients understand their oral health and make informed decisions about their care.</p></div>
          <dl>
            <div><dt>Our mission</dt><dd>Explain what the dentist finds, which options are available and what each option would involve.</dd></div>
            <div><dt>Our vision</dt><dd>Make it easier for families in Lucknow to plan preventive visits and ask questions early.</dd></div>
            <div><dt>Our commitment to dental health</dt><dd>Start with an assessment and discuss how daily care, treatment and follow-up fit together for each patient.</dd></div>
          </dl>
        </section>
        <section class="wrap section visit-support" aria-labelledby="visit-support-title">
          <div class="visit-support-head"><h2 id="visit-support-title">A visit that feels manageable</h2><p>Tell us what helps you feel more comfortable and check the practical details with the clinic.</p></div>
          <div class="visit-support-grid">
            <article class="visit-support-card">
              <p class="visit-support-label">During your visit</p><h3>Comfort and communication</h3>
              <ul>
                <li><strong>Share any worries early.</strong> Let the team know if a previous visit was difficult.</li>
                <li><strong>Ask for an explanation.</strong> You can ask the dentist to talk through each step before starting.</li>
                <li><strong>Agree on a pause signal.</strong> Decide how you’ll let the dentist know you need a break.</li>
              </ul>
              <a class="text-link" href="/patient-guide">Read the patient guide</a>
            </article>
            <article class="visit-support-card visit-support-card-dark">
              <p class="visit-support-label">Before you leave home</p><h3>Check with the clinic</h3>
              <ul>
                <li><strong>Confirm where to go.</strong> Check the address and directions to the Alambagh clinic.</li>
                <li><strong>Discuss access needs.</strong> Ask about step-free access or a quieter appointment if that would help.</li>
                <li><strong>Ask about bringing someone.</strong> Check with the clinic if you’d like a companion to come with you.</li>
              </ul>
              <a class="text-link" href="/contact">Contact the clinic</a>
            </article>
          </div>
        </section>
        <section class="wrap callout"><div><h2>Our clinic in Alambagh</h2><p>Visit us at 553/055, Tedhi Pulia, Adarsh Nagar, near Kumar Electronics.</p></div><a class="button" href="/locations">Find the clinic</a></section>`;
    case '/dentist':
      return `<section class="wrap section split doctor-page"><img class="portrait" src="/assets/dr-pankaj-taneja.png" alt="Dr. Pankaj Taneja" width="341" height="651">
        <div><p class="eyebrow">Meet the dentist</p><h1>Dr. Pankaj Taneja</h1><p class="lead">Dentist and pediatric dentist in Lucknow.</p>
        <p>Dr. Taneja’s postgraduate training is in Paedodontics and Preventive Dentistry. His public Practo profile lists more than 20 years of overall experience and his practice in Lucknow.</p>
        <dl class="facts"><div><dt>BDS · 2004</dt><dd>King George’s Medical College, Lucknow</dd></div><div><dt>MDS · 2010</dt><dd>Paedodontics and Preventive Dentistry, KGMC</dd></div>
        <div><dt>Certificate in Oral Implantology · 2018</dt><dd>Osstem</dd></div><div><dt>Professional registration</dt><dd>Uttar Pradesh Dental Council · Registration no. 3245</dd></div></dl>
        <a class="text-link" href="/book">Arrange a consultation</a></div></section>
        ${guide('What to discuss with Dr. Taneja', [
          ['Your child’s dental visits', 'Ask how to prepare for a first visit and what to bring if your child has had previous dental treatment.'],
          ['Your treatment options', 'Share what you want to address and ask how your options compare in terms of appointments, cost and follow-up.'],
          ['Existing treatment plans', 'Bring prior recommendations or X-rays if available. Write down any questions you would like answered.']
        ])}
        <div class="wrap section visit-support-grid dentist-visit-overview">
          <section class="visit-support-card" aria-labelledby="areas-of-practice">
            <h2 id="areas-of-practice">Areas of practice</h2>
            <dl class="practice-links">
              <div><dt><a class="text-link" href="${servicePath('children')}">Children’s dentistry</a></dt><dd>First checkups, preventive care and questions about developing teeth.</dd></div>
              <div><dt><a class="text-link" href="${servicePath('gums')}">Gum care</a></dt><dd>Bleeding gums, swelling or changes you’ve noticed around your teeth.</dd></div>
              <div><dt><a class="text-link" href="${servicePath('consultation')}">Dental consultations</a></dt><dd>Discuss missing teeth, options for restoring a tooth or a treatment plan you already have.</dd></div>
            </dl>
          </section>
          <section class="visit-support-card visit-support-card-dark" aria-labelledby="care-decision">
            <h2 id="care-decision">Making a decision about care</h2>
            <p>Tell Dr. Taneja what matters to you, then bring these questions to your consultation.</p>
            <ul>
              <li>What did you find during the assessment?</li>
              <li>Which options are suitable, and what are the risks and costs?</li>
              <li>How many visits might I need, and what happens at each one?</li>
              <li>What follow-up care should I plan for?</li>
            </ul>
            <a class="text-link" href="/patient-guide">Prepare for your visit</a>
          </section>
        </div>${callout}`;
    case '/treatments':
      return `<section class="wrap treatments-intro">
        <div><p class="eyebrow">Treatments · Alambagh, Lucknow</p><h1>Explore our dental treatments</h1>
          <p class="lead">Read about care for children and adults, including checkups, gum care, cosmetic options and ways to restore or replace teeth.</p>
          <div class="actions"><a class="button" href="#treatment-catalogue">Browse treatments</a><a class="text-link" href="/book">Arrange an appointment</a></div>
        </div>
        <aside class="visit-support-card visit-support-card-dark"><h2>Unsure where to start?</h2>
          <p>Start with a consultation. Tell the dentist what’s bothering you and ask what they’ll assess, which options fit, and what each might cost.</p>
          <a class="text-link" href="${servicePath('consultation')}">See what a consultation involves</a>
        </aside>
      </section>
        <section class="wrap section treatment-catalogue" id="treatment-catalogue" aria-label="Treatment catalogue"><div class="card-grid">${[...featuredTreatments, ...Object.keys(treatments).filter(id => !featuredTreatments.includes(id))].map(id => treatmentCard(id, 2)).join('')}</div></section>
        <section class="wrap callout"><div><h2>Unsure which treatment you need?</h2><p>Ask the clinic about a dental consultation. At the visit, ask what the dentist needs to assess and which options are suitable for you.</p></div>${book('Arrange a consultation')}</section>`;
    case '/locations':
      return `${heading('Clinic location', 'Find us in Alambagh', 'Get directions to Tedhi Pulia, Adarsh Nagar. Call before you travel to confirm the clinic’s hours and consultation fee.')}
        <section class="wrap section location-grid">${Object.keys(clinics).map(id => locationCard(id, { ...options, maps: true, appointment: true })).join('')}</section>
        ${guide('Before heading to either clinic', [
          ['Check the landmark', 'Look for Kumar Electronics near Tedhi Pulia, Adarsh Nagar. Compare your map directions with the street address above.'],
          ['Confirm your visit details', 'Ask the clinic to confirm its current hours, the consultation fee and whether the treatment you need is available.'],
          ['Ask about arrival needs', 'If you have mobility needs or questions about drop-off or parking, check directly with the clinic before travelling.']
        ])}`;
    case '/patient-guide':
      return `${heading('Patient guide', 'Prepare for your visit', 'A short checklist for your first appointment or your child’s first dental visit.')}
        <section class="wrap section appointment-checklist" aria-labelledby="appointment-checklist-title">
          <h2 id="appointment-checklist-title">Your appointment checklist</h2>
          <div class="card-grid">
            <article class="visit-support-card">
              <h3>Before you go</h3>
              <ul><li>Confirm your appointment time and consultation fee with the clinic.</li><li>Save the directions to the Alambagh clinic.</li></ul>
              <a class="text-link" href="${escape(directionsLink(clinics.alambagh))}">Get directions to the clinic</a>
            </article>
            <article class="visit-support-card">
              <h3>What to bring</h3>
              <ul><li>Relevant dental records or X-rays, if available.</li><li>A list of your current medicines and allergies.</li><li>Any questions you’d like to ask.</li></ul>
            </article>
            <article class="visit-support-card visit-support-card-dark">
              <h3>At your consultation</h3>
              <ul><li>Explain what brought you in and what you’d like help with.</li><li>Ask about your options, expected visits and costs.</li></ul>
              <a class="text-link" href="${servicePath('consultation')}">See what a consultation involves</a>
            </article>
          </div>
        </section>
        <section class="wrap section patient-care-guide" aria-labelledby="patient-care-title">
          <div class="visit-support-head"><h2 id="patient-care-title">Caring for your teeth before and after a visit</h2></div>
          <div class="visit-support-grid">
            <article class="visit-support-card">
              <h3>Preparing a child for a first visit</h3>
              <ul><li>Tell the clinic it’s your child’s first appointment.</li><li>Share any worries, communication needs or previous experiences that would help the dentist plan the visit.</li></ul>
              <a class="text-link" href="${servicePath('children')}">Explore children’s dentistry</a>
            </article>
            <article class="visit-support-card">
              <h3>Daily oral hygiene</h3>
              <ul><li>Brush twice a day with fluoride toothpaste.</li><li>Clean between your teeth daily using a method your dentist recommends.</li><li>Help children brush and ask how much toothpaste to use for their age.</li></ul>
            </article>
            <article class="visit-support-card">
              <h3>Aftercare and follow-up</h3>
              <ul><li>Follow the instructions for your specific treatment.</li><li>Before leaving, ask about eating, brushing, temporary restorations and when to contact the clinic.</li><li>Note your review date if advised. Your dentist can recommend how often to return for check-ups.</li></ul>
            </article>
            <article class="visit-support-card visit-support-card-dark">
              <h3>Questions to take home</h3>
              <ul><li>What are my options and what does each involve?</li><li>Which part of the plan needs a follow-up visit?</li><li>Who should I contact with questions after the appointment?</li></ul>
              <a class="text-link" href="/faqs">Read common patient questions</a>
            </article>
          </div>
          ${readingLinks(['visit', 'hygiene', 'children'])}
        </section>${callout}`;
    case '/faqs':
      return `${heading('Patient information', 'Frequently asked questions', 'Answers about requesting appointments and planning a visit.')}
        <nav class="wrap faq-topics" aria-label="FAQ topics">
          ${faqTopics.map(({ category, id }) => `<a href="#${id}">${category}</a>`).join('')}
        </nav>
        <div class="wrap section faq-directory">
          ${faqTopics.map(({ category, id, questions }) => `<section class="faq faq-topic" id="${id}"><h2>${category}</h2>${accordion(questions)}</section>`).join('')}
          <section class="faq-resources">${readingLinks(['checkups', 'children', 'whitening', 'treatments'], 2)}<a class="text-link" href="/patient-guide">Explore the patient guide</a></section>
        </div>
        <section class="wrap callout"><div><h2>Have a question about your own visit?</h2><p>Call or email the Alambagh clinic.</p></div><a class="button" href="/contact">Find clinic contact options</a></section>`;
    case '/book':
      return `${heading('Appointments', 'Arrange a dental appointment', 'Call or email the Alambagh clinic to check availability.')}
        <section class="wrap section location-grid">${Object.keys(clinics).map(id => locationCard(id, { ...options, direct: true })).join('')}</section>
        ${guide('What to share with the clinic', [
          ['Preferred date', 'Give one or two dates that work for you.'],
          ['Reason for your visit', 'Tell staff whether you’re booking for a child or adult and whether you want a consultation or a specific treatment.'],
          ['Confirm the details', 'Ask staff to confirm your time and consultation fee before travelling.']
        ])}`;
    case '/contact':
      return `${heading('Contact us', 'Get in touch with the clinic', 'Find direct contact details, directions and appointment options for our Alambagh clinic.')}
        <div class="wrap actions contact-jumps"><a class="button" href="#alambagh">Clinic contact details</a><a class="button secondary" href="#enquiry">Prepare an email enquiry</a></div>
        <section class="wrap section location-grid">${Object.keys(clinics).map(id => locationCard(id, { ...options, maps: true })).join('')}</section>
        ${staticEnquiry(ctx.contacts.alambagh)}
        ${guide('What to include when you contact us', [
          ['New appointment', 'Share your preferred date and ask about a consultation if you’re unsure which treatment you need.'],
          ['Existing appointment', 'Tell staff the date and time you were offered and what you need to change.'],
          ['General enquiry', 'Ask the clinic to confirm its current hours, fees or whether the service you need is available.']
        ])}
        <section class="wrap callout"><div><h2>Clinic updates</h2><p>Visit the clinic’s Facebook page for updates.</p></div><a class="button" href="${facebook}">Matushri Dental Care on Facebook</a></section>`;
    case '/privacy':
      return `${heading('Patient information', 'Privacy and external links', 'How this website connects you to the clinic.')}
        <section class="wrap readable section"><h2>Contacting the clinic</h2><p>This website displays clinic information. Phone, WhatsApp and email links open the appropriate app on your device. Contact the clinic for guidance before sharing sensitive medical information.</p>
        <h2>Maps and social links</h2><p>The optional map loads Google Maps when opened. Social links take you to the clinic’s Facebook page.</p><a class="text-link" href="/contact">Contact the clinic</a>
        <h2 id="photo-credits" class="photo-credit-heading">Photo credits</h2><p>Treatment photos are illustrative. The <a href="https://commons.wikimedia.org/wiki/File:Full_dentures.jpg">denture photograph by Tiia Monto</a> is shown at reduced size under <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.</p></section>`;
    default:
      return '';
  }
}

function formControls(values, errors) {
  const attributesFor = key => errors[key] ? ` aria-invalid="true" aria-describedby="${key}-error"` : '';
  const errorFor = key => errors[key] ? `<p class="error" id="${key}-error">${escape(errors[key])}</p>` : '';
  const field = (key, label, type, attributes) => `<div class="field"><label for="${key}">${label}</label>
    <input id="${key}" name="${key}" type="${type}" value="${escape(values[key])}" ${attributes} required${attributesFor(key)}>${errorFor(key)}</div>`;
  const select = (key, label, choices) => `<div class="field"><label for="${key}">${label}</label><select id="${key}" name="${key}" required${attributesFor(key)}>
    <option value="">Choose ${key === 'clinic' ? 'a clinic' : 'a treatment'}</option>${Object.entries(choices).map(([id, name]) => `<option value="${id}"${values[key] === id ? ' selected' : ''}>${name}</option>`).join('')}</select>${errorFor(key)}</div>`;
  const summary = Object.keys(errors).length ? `<div class="notice error error-summary" role="alert" tabindex="-1"><strong>Check these fields and try again</strong><ul>
    ${Object.entries(errors).map(([key, error]) => `<li><a href="#${escape(key)}">${escape(error)}</a></li>`).join('')}</ul></div>` : '';
  return { field, select, errorFor, attributesFor, summary };
}

const clinicOptions = Object.fromEntries(Object.entries(clinics).map(([id, item]) => [id, item.name]));
const formToken = submission => `<input type="hidden" name="submission" value="${escape(submission)}">
    <div class="trap" aria-hidden="true"><label for="company">Leave blank</label><input id="company" name="company" tabindex="-1" autocomplete="off"></div>`;

function enquiryForm({ values = {}, errors = {}, submission }) {
  const { field, select, attributesFor, errorFor, summary } = formControls(values, errors);
  return `<section class="wrap section form-layout" id="patient-enquiry"><form class="form-card" method="post" action="/contact#patient-enquiry">
    <h2>Send a patient enquiry</h2><p>Ask about clinic hours, treatment availability or an existing request. All fields are required.</p>
    ${summary}${formToken(submission)}
    <div class="fields">
      ${field('name', 'Your name', 'text', 'autocomplete="name" maxlength="100"')}
      ${field('phone', 'Phone number', 'tel', 'autocomplete="tel" maxlength="25"')}
      ${field('email', 'Email address', 'email', 'autocomplete="email" maxlength="254"')}
      ${select('clinic', 'Preferred clinic', clinicOptions)}
    </div>
    <div class="field"><label for="message">Your question</label>
      <textarea id="message" name="message" rows="5" minlength="10" maxlength="1000" required${attributesFor('message')}>${escape(values.message)}</textarea>${errorFor('message')}</div>
    <p class="form-note">Keep your message brief. Please leave out medical records and sensitive health information. <a href="/privacy">Appointment and enquiry privacy</a></p>
    <button class="button" type="submit">Send enquiry</button>
  </form><aside class="booking-note"><h2>Planning a visit?</h2><p>Use the appointment form to request a date. If you already have a reference, include it in your enquiry.</p>${book()}</aside></section>`;
}

export function bookingForm({ values = {}, errors = {}, submission, today, lastDate }) {
  const { field, select, summary } = formControls(values, errors);
  return `${heading('Appointments', 'Request a dental appointment', 'Tell us which clinic and date work for you. The clinic will contact you to confirm availability.')}
  <section class="wrap section form-layout"><form class="form-card" method="post" action="/book">
    <p class="form-note">All fields are required.</p>
    ${summary}${formToken(submission)}
    <div class="fields">
    ${field('name', 'Patient name', 'text', 'autocomplete="name" maxlength="100"')}
    ${field('phone', 'Phone number', 'tel', 'autocomplete="tel" maxlength="25"')}
    ${field('email', 'Email address', 'email', 'autocomplete="email" maxlength="254"')}
    ${select('treatment', 'Treatment', Object.fromEntries(Object.entries(treatments).map(([id, item]) => [id, item.title])))}
    ${select('clinic', 'Preferred clinic', clinicOptions)}
    ${field('date', 'Preferred date', 'date', `min="${today}" max="${lastDate}"`)}
    </div>
    <p class="form-note">We’ll use your details to respond to this request. <a href="/privacy">Appointment data privacy</a></p>
    <button class="button" type="submit">Send appointment request</button>
  </form><aside class="booking-note"><h2>Before you submit</h2><ul><li>Pick the clinic you can travel to.</li><li>Use a phone number where the clinic can reach you.</li><li>Choose Dental consultation if you’re unsure what to select.</li></ul><a class="text-link" href="/locations">Compare clinic locations</a></aside></section>
  ${guide('What happens after you send a request', [
    ['Save your reference', 'The confirmation screen displays a request reference. Keep it for any follow-up with the clinic.'],
    ['Watch for a reply', 'Staff review your request and contact you about availability. They may offer a different date.'],
    ['Confirm before travelling', 'Use the clinic listing if you need to change your request. Check your branch, time and consultation fee before you leave.']
  ])}`;
}

export const message = (title, copy, actions = '') => `<section class="wrap section readable"><h1>${escape(title)}</h1><p>${escape(copy)}</p>${actions}</section>`;

export function loginForm(error = '') {
  return `<section class="wrap section readable"><h1>Staff sign-in</h1>
    <form class="form-card" method="post" action="/admin/login">
      ${error ? `<p class="notice error" role="alert">${escape(error)}</p>` : ''}
      <div class="field"><label for="username">Username</label><input id="username" name="username" autocomplete="username" maxlength="100" required></div>
      <div class="field"><label for="password">Password</label><input id="password" name="password" type="password" autocomplete="current-password" maxlength="256" required></div>
      <button class="button" type="submit">Sign in</button>
    </form></section>`;
}

export function dashboard({ rows, csrf, filter, page, notice }) {
  const statuses = { '': 'All requests', pending: 'Pending', confirmed: 'Confirmed', cancelled: 'Cancelled' };
  const pagination = number => '/admin?status=' + filter + '&amp;page=' + number;
  return `<section class="wrap section dashboard">
    <div class="dashboard-head"><div><p class="eyebrow">Staff dashboard</p><h1>Appointments</h1></div><form method="post" action="/admin/logout"><input type="hidden" name="csrf" value="${csrf}"><button class="button secondary">Sign out</button></form></div>
    <a class="text-link dashboard-link" href="/admin/enquiries">View patient enquiries</a>
    ${notice ? '<p class="notice" role="status">Appointment status updated. Contact the patient to communicate the change.</p>' : ''}
    <nav class="filters" aria-label="Filter appointment status">${Object.entries(statuses).map(([id, label]) => `<a href="/admin?status=${id}"${filter === id ? ' aria-current="page"' : ''}>${label}</a>`).join('')}</nav>
    ${rows.length ? `<div class="admin-list">${rows.slice(0, 25).map(row => `<article class="appointment-row">
      <div><h2>${escape(row.name)}</h2><p class="status">${statuses[row.status]}</p><p>Reference <code>${row.id}</code></p></div>
      <dl><div><dt>Phone</dt><dd>${escape(row.phone)}</dd></div><div><dt>Email</dt><dd>${escape(row.email)}</dd></div><div><dt>Clinic</dt><dd>${clinics[row.clinic]?.name ?? ''}</dd></div>
      <div><dt>Treatment</dt><dd>${treatments[row.treatment]?.title ?? ''}</dd></div><div><dt>Preferred date</dt><dd>${escape(row.date)}</dd></div></dl>
      ${row.status === 'cancelled' ? '' : `<form class="actions" method="post" action="/admin/appointments/${row.id}">
        <input type="hidden" name="csrf" value="${csrf}"><input type="hidden" name="from" value="${row.status}">
        ${row.status === 'pending' ? '<button class="button" name="to" value="confirmed">Confirm</button>' : ''}
        <button class="button secondary" name="to" value="cancelled">Cancel request</button>
      </form>`}
    </article>`).join('')}</div>` : '<p>No appointments in this view.</p>'}
    <div class="actions section-link">${page > 1 ? `<a class="text-link" href="${pagination(page - 1)}">Previous page</a>` : ''}${rows.length > 25 ? `<a class="text-link" href="${pagination(page + 1)}">Next page</a>` : ''}</div>
  </section>`;
}

export function enquiryDashboard({ rows, page, csrf }) {
  return `<section class="wrap section dashboard">
    <div class="dashboard-head"><div><p class="eyebrow">Staff dashboard</p><h1>Patient enquiries</h1></div><form method="post" action="/admin/logout"><input type="hidden" name="csrf" value="${csrf}"><button class="button secondary">Sign out</button></form></div>
    <a class="text-link dashboard-link" href="/admin">View appointments</a>
    ${rows.length ? `<div class="admin-list">${rows.slice(0, 25).map(row => `<article class="appointment-row">
      <h2>${escape(row.name)}</h2><p>Reference <code>${row.id}</code></p>
      <dl><div><dt>Phone</dt><dd>${escape(row.phone)}</dd></div><div><dt>Email</dt><dd>${escape(row.email)}</dd></div><div><dt>Clinic</dt><dd>${clinics[row.clinic]?.name ?? ''}</dd></div></dl>
      <p class="enquiry-message">${escape(row.message)}</p>
    </article>`).join('')}</div>` : '<p>No patient enquiries yet.</p>'}
    <div class="actions section-link">${page > 1 ? `<a class="text-link" href="/admin/enquiries?page=${page - 1}">Previous page</a>` : ''}${rows.length > 25 ? `<a class="text-link" href="/admin/enquiries?page=${page + 1}">Next page</a>` : ''}</div>
  </section>`;
}
