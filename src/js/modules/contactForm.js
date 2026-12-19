export function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  const select = form.elements.namedItem('subject');
  const button = form.querySelector('button[type=submit]');
  const status = form.querySelector('[role=status]');
  const en = document.documentElement.lang === 'en';

  form.addEventListener('input', () => {
    if (!button.disabled) status.textContent = '';
  });

  function chooseService(key) {
    const option = Array.from(select.options).find(item => item.dataset.service === key);
    if (!option) return;
    select.selectedIndex = option.index;
    status.textContent = '';
  }

  chooseService(new URLSearchParams(location.search).get('service'));
  document.querySelectorAll('a[data-service]').forEach(link => {
    link.addEventListener('click', () => chooseService(link.dataset.service));
  });

  const language = document.querySelector('.lang-switch');
  language?.addEventListener('click', () => {
    const target = new URL(language.href);
    const service = select.selectedOptions[0]?.dataset.service;
    if (service) target.searchParams.set('service', service);
    else target.searchParams.delete('service');
    target.hash = location.hash;
    language.href = target.href;
  });

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (button.disabled) return;
    button.disabled = true;
    status.textContent = en ? 'Sending…' : 'Odosielam…';
    try {
      const response = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(20000),
      });
      if (!response.ok) throw new Error('Form submission failed');
      form.reset();
      status.textContent = en ? 'Message sent. I’ll reply within 24 hours.' : 'Správa bola odoslaná. Ozvem sa do 24 hodín.';
    } catch {
      status.textContent = en ? 'Couldn’t send. Try again or email me.' : 'Správu sa nepodarilo odoslať. Skúste to znova alebo mi napíšte e-mail.';
    } finally {
      button.disabled = false;
    }
  });
}
