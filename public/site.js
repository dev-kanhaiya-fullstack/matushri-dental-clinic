for (const panel of document.querySelectorAll('details.map')) {
  panel.addEventListener('toggle', () => {
    const frame = panel.querySelector('iframe');
    if (panel.open && !frame.hasAttribute('src')) frame.src = frame.dataset.map;
  });
}

const mobileMenu = document.querySelector('.mobile-menu');
if (mobileMenu) {
  mobileMenu.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !mobileMenu.open) return;
    mobileMenu.open = false;
    mobileMenu.querySelector('summary').focus();
  });
  document.addEventListener('pointerdown', event => {
    if (mobileMenu.open && !mobileMenu.contains(event.target)) mobileMenu.open = false;
  });
}

document.querySelector('.error-summary')?.focus();

const draftForm = document.querySelector('[data-enquiry-draft]');
if (draftForm) {
  const name = draftForm.querySelector('#enquiry-name');
  const question = draftForm.querySelector('#enquiry-question');
  const result = draftForm.querySelector('.enquiry-draft');
  const emailLink = result.querySelector('[data-email-link]');
  const whatsappLink = result.querySelector('[data-whatsapp-link]');

  draftForm.addEventListener('input', () => {
    result.hidden = true;
  });
  draftForm.addEventListener('submit', event => {
    event.preventDefault();
    const text = `Hello, I have an enquiry for Matushri Dental Care in Alambagh.\n\nName: ${name.value.trim()}\n\n${question.value.trim()}`;
    const { email, whatsapp } = draftForm.dataset;
    const encoded = encodeURIComponent(text);
    draftForm.querySelector('#enquiry-result').textContent = text;
    emailLink.hidden = !email;
    whatsappLink.hidden = !whatsapp;
    if (email) emailLink.href = `mailto:${email}?subject=Dental%20enquiry&body=${encoded}`;
    if (whatsapp) whatsappLink.href = `https://wa.me/${whatsapp.slice(1)}?text=${encoded}`;
    result.querySelector('[role="status"]').textContent = email || whatsapp
      ? 'Open your preferred app to send this message.'
      : 'You can copy this draft or call the clinic using the number above.';
    result.hidden = false;
    draftForm.querySelector('#enquiry-draft-title').focus();
  });
  draftForm.hidden = false;
}
