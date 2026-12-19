import assert from 'node:assert/strict';
import { preview } from 'vite';
import { chromium } from 'playwright';

const server = await preview({ preview: { host: '127.0.0.1', port: 0, open: false } });
const browser = await chromium.launch();
try {
  const base = server.resolvedUrls.local[0];
  const firstVisit = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await firstVisit.goto(base + '#kontakt');
  await firstVisit.evaluate(() => document.fonts.ready);
  const prompt = await firstVisit.locator('#cookie-banner').boundingBox();
  const choice = await firstVisit.locator('select').boundingBox();
  assert.ok(choice.y + choice.height <= prompt.y, 'Consent prompt should not cover service choice');
  await firstVisit.close();
  for (const language of ['en/', '']) {
    const page = await browser.newPage({ viewport: { width: 375, height: 812 } });
    let accepted = false;
    let attempts = 0;
    await page.route('**/*', route => {
      const url = new URL(route.request().url());
      if (url.origin === new URL(base).origin) return route.continue();
      if (url.hostname !== 'formspree.io') return route.abort();
      attempts++;
      return route.fulfill({ status: accepted ? 200 : 422, json: { ok: accepted } });
    });
    const landing = base + language + 'blog/';
    await page.goto(landing + '?utm_source=campaign&private=discard');
    assert.equal(await page.locator('script[data-goatcounter]').count(), 0);
    await page.locator(language ? '#cookie-accept' : '#cookie-decline').click();
    for (const [slug, service] of [
      ['tvorba-webstranok', 'website'],
      ['uprava-wordpress-webu', 'edits'],
      ['tvorba-eshopov', 'shop'],
    ]) {
      await page.goto(base + language + 'sluzby/' + slug + '.html');
      const cta = page.locator(`a[href$="?service=${service}#kontakt"]`).first();
      await cta.click({ timeout: 5000 });
      await page.waitForURL(base + language + '?service=' + service + '#kontakt');
      assert.equal(await page.locator('option:checked').getAttribute('data-service'), service);
    }
    const form = page.locator('#contact-form');
    if (language) {
      assert.equal(await form.locator('[name=landing_page]').inputValue(), landing);
      assert.equal(await form.locator('[name=utm_source]').inputValue(), 'campaign');
    } else {
      assert.equal(await form.locator('[data-lead-source-field]').count(), 0);
      assert.equal(await page.locator('script[data-goatcounter]').count(), 0);
    }
    await form.locator('[name=name]').fill('Test');
    await form.locator('[name=email]').fill('qa@example.com');
    await form.locator('[name=message]').fill('Test project');
    const subject = form.locator('[name=subject]');
    assert.match(await subject.inputValue(), /shop|obchod/i, 'Keep the chosen service');
    const send = form.locator('button[type=submit]');
    await send.click();
    await form.getByRole('status').filter({ hasText: language ? /try again/i : /skús/i }).waitFor({ timeout: 3500 });
    assert.equal(await form.locator('[name=message]').inputValue(), 'Test project');
    accepted = true;
    await send.click();
    await form.getByRole('status').filter({ hasText: language ? /sent/i : /odoslan/i }).waitFor({ timeout: 3500 });
    assert.equal(await form.locator('[name=message]').inputValue(), '');
    assert.equal(attempts, 2);
    await page.locator('#hamburger').click();
    assert.equal(await page.locator('#hamburger').getAttribute('aria-expanded'), 'true');
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#hamburger').getAttribute('aria-expanded'), 'false');
    await page.locator('a[data-service=website]').click();
    assert.match(await subject.inputValue(), /web/i);
    await page.locator('a[data-service=edits]').click();
    assert.match(await subject.inputValue(), /úpravu|updates/i);
    await page.locator('.lang-switch').click();
    assert.equal(await page.locator('html').getAttribute('lang'), language ? 'sk' : 'en');
    assert.equal(await page.evaluate(() => location.hash), '#kontakt');
    assert.match(await subject.inputValue(), /úpravu|updates/i);
    await page.close();
  }
} finally {
  await browser.close();
  await server.close();
}
