import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { chromium } from 'playwright';
import { preview } from 'vite';
import axe from 'axe-core';

const production = 'https://tomashusivarga.github.io/TH-Studio/';
const sitemap = (await readFile('dist/sitemap.txt', 'utf8')).trim().split(/\s+/);
const xml = await readFile('dist/sitemap.xml', 'utf8');
const entries = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]);
assert.deepEqual(entries.sort(), [...sitemap].sort());
const files = (await readdir('dist', { recursive: true }))
  .map(path => path.replaceAll('\\', '/'))
  .filter(path => path.endsWith('.html') && !/^(email-templates\/|google\w+\.html)/.test(path));
assert.deepEqual(files.map(file => production + file.replace(/index\.html$/, '')).sort(), entries);

for (const language of ['', 'en/']) {
  const image = await readFile('dist/' + language + 'og-image.png');
  assert.equal(image.readUInt32BE(16), 1200);
  assert.equal(image.readUInt32BE(20), 630);
}

const server = await preview({ preview: { host: '127.0.0.1', port: 0, open: false } });
const browser = await chromium.launch();
const base = server.resolvedUrls.local[0];
const errors = new Set();
const pages = new Map();
const titles = new Set();

async function inspect(url) {
  const relative = url.slice(production.length);
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const report = issue => errors.add(`${relative || '/'}: ${issue}`);
  await page.route('**/*', route => route.request().url().startsWith(base) ? route.continue() : route.abort());
  page.on('pageerror', error => report(error.message));
  page.on('response', response => {
    if (response.status() >= 400) report(response.url());
  });
  await page.goto(base + relative);
  const data = await page.evaluate(async () => {
    await document.fonts.ready;
    const all = selector => Array.from(document.querySelectorAll(selector));
    for (const script of all('script[type="application/ld+json"]')) JSON.parse(script.textContent);
    return {
      title: document.title,
      shareUrl: document.querySelector('meta[property="og:url"]')?.content,
      shareImage: document.querySelector('meta[property="og:image"]')?.content,
      description: document.querySelector('meta[name=description]')?.content,
      canonical: all('link[rel=canonical]').map(link => link.href),
      languages: all('link[hreflang]').map(link => link.href),
      ids: all('[id]').map(element => element.id),
      links: all('a[href]').filter(link => link.origin === location.origin).map(link => link.pathname + link.hash),
      headings: all('h1').length,
      nav: all('#nav').length,
      images: all('main img').map(image => image.currentSrc || image.src),
    };
  });
  if (!data.title || titles.has(data.title)) report('missing or duplicate title');
  titles.add(data.title);
  if (new Set(data.ids).size !== data.ids.length) report('duplicate IDs');
  if (!relative.startsWith('projects/') && relative !== 'gdpr.html' && !data.languages.includes(url)) report('missing self alternate');
  if (data.shareUrl !== url || !data.shareImage) report('missing or inconsistent sharing metadata');
  if (data.shareImage?.startsWith(production)) {
    const path = data.shareImage.slice(production.length);
    if (!(await page.request.head(base + path)).ok()) report('missing share image ' + path);
  }
  if (!data.description) report('missing description');
  if (data.canonical.length !== 1 || data.canonical[0] !== url) report('canonical mismatch');
  if (data.headings !== 1 || data.nav !== 1) report('expected one heading and navigation');
  for (const image of data.images) {
    if (image.startsWith(base) && !(await page.request.head(image)).ok()) report(image);
  }
  pages.set(url, data);
  if (relative === '' || relative === 'en/') {
    const spikes = await page.locator('.sculpture canvas').evaluate(canvas => {
      const { width, height } = canvas;
      const pixels = canvas.getContext('2d').getImageData(0, 0, width, height).data;
      const edge = [];
      for (let y = 0; y < height; y++) {
        let x = 0;
        while (x < width && pixels[(y * width + x) * 4 + 3] < 128) x++;
        if (x < width) edge.push(x);
      }
      if (edge.length < height / 2) throw new Error('Missing knot silhouette');
      return edge.filter((x, i) => x + 2 < Math.min(edge[i - 4], edge[i + 4])).length;
    });
    if (spikes > 4) report(`jagged knot silhouette (${spikes} sharp tips)`);
    await page.setViewportSize({ width: 1366, height: 668 });
    const action = await page.locator('#hero .btn-primary').boundingBox();
    if (action.y + action.height > 668) report('quote action is below the first laptop screen');
  }
  for (const width of [1440, 900, 390, 320]) {
    await page.setViewportSize({ width, height: 850 });
    const extra = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (extra > 1) report(`overflow by ${extra}px at ${width}px`);
  }
  if (['', 'en/', 'blog/', 'blog/kolko-stoji-wordpress-webstranka.html', 'projects/matano.html', 'sluzby/tvorba-webstranok.html', 'gdpr.html'].includes(relative)) {
    await page.addScriptTag({ content: axe.source });
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      const issues = await page.evaluate(async () => {
        const { violations } = await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] } });
        return violations.map(rule => rule.id + ' ' + rule.nodes.map(node => node.target.join(' ')).slice(0, 4).join(', '));
      });
      issues.forEach(report);
    }
  }
  await page.close();
}

try {
  for (let i = 0; i < sitemap.length; i += 4) {
    await Promise.all(sitemap.slice(i, i + 4).map(inspect));
  }
  for (const [url, data] of pages) {
    for (const alternate of data.languages) {
      if (!pages.get(alternate)?.languages.includes(url)) errors.add(`${url} missing reciprocal ${alternate}`);
    }
    for (const href of data.links) {
      const [path, hash] = href.split('#');
      const target = new URL(path, production).href.replace(/index\.html$/, '');
      if (!pages.has(target) || (hash && !pages.get(target).ids.includes(decodeURIComponent(hash)))) {
        errors.add(`${url} broken link ${href}`);
      }
    }
  }
  console.log(`Checked ${pages.size} routes at four widths and seven templates with axe.`);
  assert.equal(errors.size, 0, [...errors].join('\n'));
} finally {
  await browser.close();
  await server.close();
}
