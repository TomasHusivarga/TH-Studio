export function initCookieBanner(onAccept) {
  let consent;
  try {
    consent = localStorage.getItem('th-cookie-consent');
  } catch {
    return;
  }
  if (consent === 'accepted') onAccept();
  if (consent) return;

  const en = document.documentElement.lang === 'en';
  const banner = document.createElement('aside');
  banner.id = 'cookie-banner';
  banner.innerHTML = `
    <p>${en ? 'Allow anonymous visit statistics?' : 'Povolíte anonymnú štatistiku návštevnosti?'}
      <a href="/TH-Studio/gdpr.html">${en ? 'Details' : 'Podrobnosti'}</a>
    </p>
    <button id="cookie-decline">${en ? 'Decline' : 'Nie'}</button>
    <button id="cookie-accept">${en ? 'Allow' : 'Áno'}</button>`;
  document.body.append(banner);
  banner.addEventListener('click', event => {
    if (!event.target.matches('button')) return;
    const accepted = event.target.id === 'cookie-accept';
    banner.remove();
    try {
      localStorage.setItem('th-cookie-consent', accepted ? 'accepted' : 'declined');
    } catch {
      return;
    }
    if (accepted) onAccept();
  });
}
