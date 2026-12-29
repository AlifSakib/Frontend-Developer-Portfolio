// Regenerates public/assets/og-image.png (the link preview) from the site's own fonts, colours and portrait.
// Usage: npm run og   (set PW_CHANNEL=chrome to use an installed Chrome)
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { chromium } from '@playwright/test';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const data = async (file, type) => `data:${type};base64,${(await readFile(path.join(root, file))).toString('base64')}`;
const [display, sans, portrait] = await Promise.all([
  data('assets/fonts/funnel-display.woff2', 'font/woff2'),
  data('assets/fonts/funnel-sans.woff2', 'font/woff2'),
  data('assets/hero/portrait-480.webp', 'image/webp'),
]);

const node = (label, x, y) => `<div class="node" style="left:${x}px;top:${y}px"><i></i>${label}</div>`;
const html = `<!doctype html><style>
  @font-face { font-family: Display; src: url(${display}); font-weight: 300 800; }
  @font-face { font-family: Sans; src: url(${sans}); font-weight: 300 800; }
  * { box-sizing: border-box; margin: 0; }
  body { width: 1200px; height: 630px; position: relative; overflow: hidden; color: #14171d; background: #eef1f4; font-family: Sans; }
  .dots { position: absolute; inset: 0; background: radial-gradient(circle at 1px 1px, #c3cad4 1px, transparent 0) 0 0 / 22px 22px; mask-image: linear-gradient(to right, transparent 48%, black 62%); }
  h1 { position: absolute; left: 64px; top: 116px; width: 580px; font: 700 68px/1.08 Display; letter-spacing: -0.035em; }
  mark { color: inherit; background: linear-gradient(#ffe04a, #ffe04a) no-repeat 0 62% / 100% 80%; padding: 0 .12em; margin: 0 -.12em; -webkit-box-decoration-break: clone; border-radius: .12em; }
  .name { position: absolute; left: 64px; bottom: 64px; font-size: 28px; font-weight: 600; } .name span { display: block; color: #535b69; font-weight: 400; margin-top: 4px; }
  img { position: absolute; left: 676px; top: 180px; width: 232px; height: 271px; padding: 6px; border: 2px solid #d5dae1; border-radius: 14px; background: #fff; }
  .node { position: absolute; width: 196px; padding: 20px 16px; font-size: 20px; white-space: nowrap; font-weight: 600; background: #fff; border: 2px solid #d5dae1; border-radius: 12px; }
  .node i { position: absolute; left: -9px; top: 50%; width: 16px; height: 16px; margin-top: -8px; border-radius: 50%; border: 2.5px solid #1f45e0; background: #fff; }
  svg { position: absolute; inset: 0; } path { fill: none; stroke: #1f45e0; stroke-width: 2.5; }
</style>
<div class="dots"></div>
<svg width="1200" height="630"><path d="M908 316 C 936 316 928 158 956 158"/><path d="M908 316 L 956 316"/><path d="M908 316 C 936 316 928 474 956 474"/></svg>
<h1>I build <mark>complex, interactive</mark> frontends that feel simple to use.</h1>
<p class="name">Alif Sakib<span>Frontend developer, Dhaka</span></p>
<img src="${portrait}">
${node('Flow builders', 956, 125)}${node('Document editors', 956, 283)}${node('Live tracking', 956, 441)}`;

const browser = await chromium.launch({ channel: process.env.PW_CHANNEL });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: path.join(root, 'public/assets/og-image.png') });
await browser.close();
