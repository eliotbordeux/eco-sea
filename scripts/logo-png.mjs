// Exporte public/logo.svg en PNG haute définition (fond transparent) via Playwright.
import { chromium } from 'playwright';
import fs from 'node:fs';
const svg = fs.readFileSync(new URL('../public/logo.svg', import.meta.url), 'utf8');
const sizes = [[1600, process.argv[2]], [512, new URL('../public/icon-512.png', import.meta.url).pathname], [192, new URL('../public/icon-192.png', import.meta.url).pathname]];
const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
for (const [s, out] of sizes) {
  if (!out) continue;
  const p = await b.newPage({ viewport: { width: s, height: s } });
  await p.setContent(`<html><body style="margin:0;background:transparent">${svg.replace('<svg ', `<svg width="${s}" height="${s}" `)}</body></html>`);
  await p.screenshot({ path: out, omitBackground: true });
  await p.close();
}
await b.close();
