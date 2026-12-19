import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

// The contact bands belong to these captures only. Review replacements before publishing.
const previews = [
  ['humienok', '1b606d7e45d78df169253073ee673c3643d590ae16d6a9b8eec9bf1e402330b8', 116],
  ['miningflow', 'bca099ed07ab6198f15ee1279d9fb488e4b6be7463c1f99c1afacfbda18f21f0', 27],
  ['psychiatria', '0ef2213cd0bf8fd091a9b353023a4085c4c25f847ea5f62bb23e6d4319a79285', 92],
];

export async function captureProjectPreviews(browser) {
  const page = await browser.newPage();
  const client = await page.context().newCDPSession(page);
  const assets = await readdir('dist/assets');
  for (const [name, fingerprint, top] of previews) {
    const file = assets.find(asset => asset.startsWith(name + '-shot-') && asset.endsWith('.webp'));
    if (!file) throw new Error('Missing capture for ' + name);
    const path = 'dist/assets/' + file;
    if (createHash('sha256').update(await readFile(path)).digest('hex') !== fingerprint) {
      throw new Error('Review contact details in updated ' + name + ' screenshot');
    }
    await page.goto(pathToFileURL(path).href);
    const size = await page.evaluate(() => {
      const image = document.images[0];
      return { width: image.naturalWidth, height: image.naturalHeight };
    });
    await page.setViewportSize(size);
    if (name === 'psychiatria') {
      await page.addStyleTag({ content: `
        body::before {
          content: '';
          position: fixed;
          inset: 244px 265px auto;
          height: 112px;
          z-index: 1;
          background: #eae5dd;
          filter: blur(7px);
        }
      ` });
    }
    const { data } = await client.send('Page.captureScreenshot', {
      format: 'webp', quality: 94,
      clip: { x: 0, y: top, width: size.width, height: (name === 'psychiatria' ? 600 : size.height) - top, scale: 1 },
    });
    await writeFile(path, Buffer.from(data, 'base64'));
  }
  await page.close();
}
