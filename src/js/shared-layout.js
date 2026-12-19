import { initGoatCounter } from './modules/goatCounter.js';
import { initLeadSourceTracking } from './modules/leadSourceTracking.js';
import { initCookieBanner } from './modules/cookieBanner.js';

const en = document.documentElement.lang === 'en';
const home = en ? '/TH-Studio/en/' : '/TH-Studio/';
const alternate = document.querySelector(en ? 'link[hreflang="sk"]' : 'link[hreflang="en"]');
const languagePath = alternate ? new URL(alternate.href).pathname : en ? '/TH-Studio/' : '/TH-Studio/en/';

export function renderHeader() {
  const target = document.querySelector('[data-shared-header]');
  if (!target) return;
  const main = document.querySelector('main');
  if (main && !main.id) main.id = 'main-content';
  target.outerHTML = `
    <a class="skip" href="#${main?.id}">${en ? 'Skip to content' : 'Preskočiť na obsah'}</a>
    <nav id="nav" aria-label="${en ? 'Main navigation' : 'Hlavná navigácia'}">
      <div class="container nav-container">
        <a class="nav-logo" href="${home}">
          <svg width="37" height="37" viewBox="0 0 40 40" aria-hidden="true">
            <path fill="currentColor" d="M1 4h25v7h-9v7h14V4h7v32h-7V25H17v11h-7V11H1z"/>
          </svg> TH Studio
        </a>
        <div class="nav-links" id="site-links">
          <a href="${home}#prace">${en ? 'Work' : 'Portfólio'}</a>
          <a href="${home}#sluzby">${en ? 'Services & pricing' : 'Služby a ceny'}</a>
          <a href="${home}#o-mne">${en ? 'About' : 'O mne'}</a>
          <a href="${home}blog/">Blog</a>
        </div>
        <div class="nav-actions">
          <a class="lang-switch" href="${languagePath}" aria-label="${en ? 'Slovenčina' : 'English'}">${en ? 'SK' : 'EN'}</a>
          <a class="nav-cta" href="${home}#kontakt">${en ? 'Contact' : 'Kontakt'} ↗</a>
          <button type="button" id="hamburger" aria-controls="site-links" aria-expanded="false" aria-label="Menu"><span></span><span></span></button>
        </div>
      </div>
    </nav>`;
}

export function renderFooter() {
  const target = document.querySelector('[data-shared-footer]');
  if (!target) return;
  target.outerHTML = `
    <footer id="footer">
      <div class="container footer-inner">
        <strong>© 2026 Tomáš Husivarga</strong>
        <a href="/TH-Studio/gdpr.html">${en ? 'Privacy policy (SK)' : 'Ochrana osobných údajov'}</a>
        <a href="#">${en ? 'Back to top' : 'Späť hore'} ↑</a>
      </div>
    </footer>`;
}

export function initSharedNavigation() {
  const button = document.getElementById('hamburger');
  const links = document.getElementById('site-links');
  if (!button || !links) return;
  function setOpen(open) {
    links.classList.toggle('open', open);
    button.setAttribute('aria-expanded', String(open));
    if (open) links.querySelector('a').focus();
  }
  button.addEventListener('click', () => setOpen(!links.classList.contains('open')));
  document.addEventListener('click', event => {
    if (!button.contains(event.target)) setOpen(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && links.classList.contains('open')) {
      setOpen(false);
      button.focus();
    }
  });
  document.getElementById('nav').addEventListener('focusout', event => {
    if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
  });
}

renderHeader();
renderFooter();
initSharedNavigation();
initCookieBanner(() => {
  initGoatCounter();
  initLeadSourceTracking();
});
