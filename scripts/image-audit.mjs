#!/usr/bin/env node
/** Measure every rendered image: does its box honour its intrinsic aspect ratio? */
import { chromium } from 'playwright';
import { existsSync } from 'node:fs';

const route = process.argv[2] || '/';
const base = (process.argv[3] || 'https://ilali.digitalwavetech.dev').replace(/\/$/, '');
const WIDTHS = [[1366, 768], [1440, 900], [1536, 864], [1920, 1080], [2560, 1440]];

const bin = ['/root/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome', '/snap/bin/chromium'].find((p) => existsSync(p));
const browser = await chromium.launch({ args: ['--no-sandbox'], executablePath: bin });

for (const [w, h] of WIDTHS) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } });
  const page = await ctx.newPage();
  await page.goto(base + route, { waitUntil: 'networkidle', timeout: 45000 });
  // Lazy images only load once they come into view — walk the page first or every
  // below-the-fold image measures naturalWidth 0 and looks broken.
  // Lazy images only load once they come into view — force eager, then walk the page.
  await page.evaluate(() => document.querySelectorAll('img').forEach((i) => { i.loading = 'eager'; }));
  await page.evaluate(async () => {
    const step = innerHeight * 0.8;
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 120));
    }
    scrollTo(0, 0);
  });
  await page.waitForTimeout(1200);
  const rows = await page.evaluate(() => [...document.querySelectorAll('img')].map((img) => {
    const r = img.getBoundingClientRect();
    const st = getComputedStyle(img);
    const parent = img.parentElement;
    const pr = parent ? parent.getBoundingClientRect() : null;
    const nat = img.naturalWidth && img.naturalHeight ? img.naturalWidth / img.naturalHeight : null;
    // The box must honour the CONTAINER's declared aspect ratio. Comparing against the
    // file's own ratio cries wolf on every intentional object-fit: cover crop.
    const declared = getComputedStyle(parent).aspectRatio;
    const [dw, dh] = declared && declared !== 'auto' ? declared.split('/').map((n) => parseFloat(n)) : [0, 0];
    const want = dw && dh ? dw / dh : null;
    const ren = r.width && r.height ? r.width / r.height : null;
    return {
      src: (img.currentSrc || img.src).split('/').pop().slice(0, 46),
      alt: (img.alt || '').slice(0, 24),
      w: Math.round(r.width), h: Math.round(r.height),
      natW: img.naturalWidth, natH: img.naturalHeight,
      natRatio: nat ? +nat.toFixed(2) : null,
      renRatio: ren ? +ren.toFixed(2) : null,
      distortion: nat && ren ? +(Math.max(nat, ren) / Math.min(nat, ren)).toFixed(2) : null,
      fit: st.objectFit,
      loaded: img.complete && img.naturalWidth > 0,
      parentH: pr ? Math.round(pr.height) : null,
      parentClass: parent ? String(parent.className).slice(0, 70) : '',
      declared: declared || 'auto',
      want: want ? +want.toFixed(2) : null,
      boxVsDeclared: want && r.width && r.height ? +(Math.max(want, r.width / r.height) / Math.min(want, r.width / r.height)).toFixed(2) : null,
      cls: String(img.className).slice(0, 60),
      sizes: img.sizes || '',
    };
  }));
  console.log(`\n=== ${w}x${h} — ${rows.length} images ===`);
  for (const r of rows) {
    const bad = r.h === 0 || (r.boxVsDeclared !== null && r.boxVsDeclared > 1.08) || (!r.loaded && r.h < 80);
    console.log(`${bad ? 'XX' : 'ok'} ${String(r.w).padStart(4)}x${String(r.h).padEnd(4)} box ${r.renRatio} vs declared ${r.want ?? '-'} (${r.declared}) nat ${r.natW}x${r.natH} loaded=${r.loaded} ${r.src}`);
    if (bad) console.log(`      cls=${r.cls} | parent=${r.parentClass} | sizes=${r.sizes}`);
  }
  await ctx.close();
}
await browser.close();
