import { readFile, readdir, writeFile } from 'node:fs/promises';
import { captureProjectPreviews } from './project-previews.mjs';
import { chromium } from 'playwright';
import { preview } from 'vite';

async function addSharingMetadata(page) {
  const files = await readdir('dist', { recursive: true });
  for (const file of files.filter(path => path.endsWith('.html'))) {
    const path = 'dist/' + file;
    const html = await readFile(path, 'utf8');
    if (!html.includes('rel="canonical"')) continue;
    const tags = await page.evaluate(source => {
      const doc = new DOMParser().parseFromString(source, 'text/html');
      const canonical = doc.querySelector('link[rel=canonical]').href;
      const language = doc.documentElement.lang === 'en' ? 'en/' : '';
      const image = new URL('/TH-Studio/' + language + 'og-image.png', canonical).href;
      const fields = {
        'og:title': doc.title,
        'og:description': doc.querySelector('meta[name=description]').content,
        'og:url': canonical,
        'og:type': /\/blog\/.+\.html$/.test(canonical) ? 'article' : 'website',
        'og:site_name': 'TH Studio',
        'og:image': image,
        'twitter:card': 'summary_large_image',
      };
      return Object.entries(fields).flatMap(([key, value]) => {
        const attr = key.startsWith('og:') ? 'property' : 'name';
        if (doc.querySelector(`meta[${attr}="${key}"]`)) return [];
        const tag = doc.createElement('meta');
        tag.setAttribute(attr, key);
        tag.content = value;
        return [tag.outerHTML];
      });
    }, html);
    if (tags.length) await writeFile(path, html.replace('</head>', () => '  ' + tags.join('\n  ') + '\n</head>'));
  }
}

const browser = await chromium.launch();
const server = await preview({ preview: { host: '127.0.0.1', port: 0, open: false } });
try {
  await captureProjectPreviews(browser);
  const base = server.resolvedUrls.local[0];
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce' });
  await page.route('**/*', route => route.request().url().startsWith(base) ? route.continue() : route.abort());
  await addSharingMetadata(page);
  await page.addInitScript(() => localStorage.setItem('th-cookie-consent', 'declined'));
  for (const language of ['', 'en/']) {
    await page.goto(base + language);
    await page.addStyleTag({ content: `
      #nav, .home .actions, .proof, .home main > section:not(#hero), #footer { display: none; }
      .home main, #hero { padding: 0; }
      #hero { height: 630px; }
      .home .eyebrow::before { content: 'TH Studio'; background: none; color: #b73110; width: auto; height: auto; }
      .home .lead { margin-bottom: 0; text-wrap: balance; }
    ` });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: `dist/${language}og-image.png` });
  }
} finally {
  await browser.close();
  await server.close();
}
