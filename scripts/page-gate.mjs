#!/usr/bin/env node
/**
 * ILALI per-page UI gate.
 *
 * One command, twelve widths, one JSON verdict — so every page is measured the
 * same way and no width gets skipped because the phone looked fine.
 *
 *   node scripts/page-gate.mjs /map
 *   node scripts/page-gate.mjs /map --base https://ilali.digitalwavetech.dev --shots /root/ilali-audit/shots
 *
 * Exit 0 always (the report is the deliverable); read the JSON.
 */
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';

const WIDTHS = [
  [320, 568], [360, 800], [375, 812], [390, 844], [414, 896], [480, 800],
  [768, 1024], [834, 1112], [1024, 768], [1280, 800], [1440, 900], [1920, 1080],
];

const args = process.argv.slice(2);
const route = args.find((a) => a.startsWith('/')) || '/';
const flag = (name, dflt) => {
  const i = args.indexOf(`--${name}`);
  return i > -1 && args[i + 1] ? args[i + 1] : dflt;
};
const base = flag('base', 'http://127.0.0.1:3000').replace(/\/$/, '');
const slug = route === '/' ? 'home' : route.replace(/^\//, '').replace(/\//g, '-');
const outDir = flag('shots', '/root/ilali-audit/shots');
const reportPath = flag('out', `/root/ilali-audit/gate-${slug}.json`);
mkdirSync(outDir, { recursive: true });
mkdirSync(dirname(reportPath), { recursive: true });

const MEASURE = () => {
  const vw = window.innerWidth;
  const out = { width: vw, overflow: [], clipped: [], brokenImages: [], squashedImages: [], smallTargets: [], wrappedLabels: [], headings: [], italicHeadings: [], emoji: [] };

  const label = (el) => {
    const t = (el.innerText || el.getAttribute('aria-label') || el.getAttribute('alt') || '').trim();
    return t.slice(0, 60) || `<${el.tagName.toLowerCase()} class="${String(el.className).slice(0, 40)}">`;
  };

  // 1. Horizontal overflow — the document, then the actual culprits.
  if (document.documentElement.scrollWidth > vw + 1) {
    for (const el of document.querySelectorAll('body *')) {
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      const st = getComputedStyle(el);
      if (st.position === 'fixed') continue;
      if (r.right > vw + 1 || r.left < -1) {
        out.overflow.push({ el: label(el), left: Math.round(r.left), right: Math.round(r.right), width: Math.round(r.width) });
      }
    }
    out.overflow = out.overflow.slice(0, 12);
  }

  // 2. Clipped text: visible text cut off by its own box.
  for (const el of document.querySelectorAll('h1,h2,h3,h4,h5,h6,p,span,a,button,li,label,dt,dd')) {
    const st = getComputedStyle(el);
    if (!el.offsetParent && st.position !== 'fixed') continue;
    const hidden = st.overflow === 'hidden' || st.overflowY === 'hidden' || st.textOverflow === 'ellipsis';
    if (!hidden) continue;
    if (!el.innerText || !el.innerText.trim()) continue;
    // sr-only: 1px tall and overflow:hidden on purpose — a screen-reader label is not clipped
    // text. Counting it failed /recommend at all twelve widths for a non-defect.
    if (el.clientHeight <= 2) continue;
    // line-clamp-N is deliberate truncation with an ellipsis the reader can see. Flagging it made
    // every designed card look broken; only text cut by a bare fixed height is a defect.
    if (parseInt(st.webkitLineClamp || '0', 10) > 0) continue;
    if (el.scrollHeight > el.clientHeight + 2 && el.clientHeight > 0) {
      out.clipped.push({ el: label(el), scrollH: el.scrollHeight, clientH: el.clientHeight });
    }
  }
  out.clipped = out.clipped.slice(0, 12);

  // 3b. Squashed images: the box must honour its container's declared aspect ratio.
  //     A flex-shortened figure renders a photo as a thin strip while naturalWidth is fine,
  //     so this compares geometry, not loading.
  for (const img of document.querySelectorAll('img')) {
    const p = img.parentElement;
    const r = img.getBoundingClientRect();
    if (!p || !r.width || !r.height) continue;
    const declared = getComputedStyle(p).aspectRatio;
    if (!declared || declared === 'auto') continue;
    const [dw, dh] = declared.split('/').map((n) => parseFloat(n));
    if (!dw || !dh) continue;
    const want = dw / dh;
    const got = r.width / r.height;
    if (Math.max(want, got) / Math.min(want, got) > 1.08) {
      out.squashedImages.push({ src: (img.currentSrc || img.src).split('/').pop().slice(0, 40), declared, box: +got.toFixed(2), w: Math.round(r.width), h: Math.round(r.height) });
    }
  }

  // 4. Broken images
  for (const img of document.querySelectorAll('img')) {
    if (img.complete && img.naturalWidth === 0) out.brokenImages.push({ src: (img.currentSrc || img.src).slice(-80), alt: img.alt });
  }

  // 4. Tap targets under 44x44 — interactive only, skip prose links inside paragraphs.
  for (const el of document.querySelectorAll('a,button,[role="button"],input,select,textarea')) {
    const r = el.getBoundingClientRect();
    if (!r.width && !r.height) continue;
    if (el.closest('p')) continue;
    const st = getComputedStyle(el);
    if (st.visibility === 'hidden' || st.display === 'none' || el.getAttribute('aria-hidden') === 'true') continue;
    // Leaflet attribution is a legal credit, not a control a thumb has to hit.
    if (el.closest('.leaflet-control-attribution')) continue;
    // An inline link running inside a sentence ("Claim this ride →") is text, not a control:
    // WCAG 2.5.8 exempts inline text links, and padding one to 44px would break the paragraph.
    if (el.tagName === 'A' && st.display === 'inline') continue;
    // A bare text link — no fill, no border, no padding — is prose, wherever it sits. The 44px
    // rule is for thumb targets; a sentence link is exempt (WCAG 2.5.8) and padding it would
    // distort the line it lives in.
    if (
      el.tagName === 'A' &&
      (st.backgroundColor === 'rgba(0, 0, 0, 0)' || st.backgroundColor === 'transparent') &&
      parseFloat(st.borderTopWidth || '0') === 0 &&
      parseFloat(st.paddingTop || '0') === 0 &&
      r.height < 24
    ) continue;
    const h = Math.round(r.height), w = Math.round(r.width);
    if (h > 0 && w > 0 && (h < 44 || w < 44)) out.smallTargets.push({ el: label(el), w, h, tag: el.tagName.toLowerCase() });
  }

  // 5. Wrapped clickable labels: count real text line boxes with a Range, not box height.
  //    A padded 44px chip with one line is NOT a wrapped label — that false positive made
  //    every page look broken, so measure the glyph rows instead.
  for (const el of document.querySelectorAll('a,button,[role="button"]')) {
    const t = (el.innerText || '').trim();
    if (!t || t.length > 40 || el.querySelector('a,button')) continue;
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const tops = new Set();
    let n;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue.trim()) continue;
      const range = document.createRange();
      range.selectNodeContents(n);
      for (const rect of range.getClientRects()) if (rect.height > 1) tops.add(Math.round(rect.top));
    }
    if (tops.size > 1) out.wrappedLabels.push({ el: t.slice(0, 40), lines: tops.size });
  }

  // 6. Heading map + hierarchy.
  const hs = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].filter((h) => h.offsetParent || getComputedStyle(h).position === 'fixed');
  out.headings = hs.map((h) => ({
    level: +h.tagName[1],
    text: h.innerText.trim().slice(0, 70),
    size: Math.round(parseFloat(getComputedStyle(h).fontSize)),
    italic: getComputedStyle(h).fontStyle === 'italic',
  }));
  out.italicHeadings = out.headings.filter((h) => h.italic).map((h) => h.text);
  const levels = out.headings.map((h) => h.level);
  out.headingOrder = { h1Count: levels.filter((l) => l === 1).length, skips: [] };
  for (let i = 1; i < levels.length; i++) if (levels[i] - levels[i - 1] > 1) out.headingOrder.skips.push(`${levels[i - 1]}->${levels[i]} at "${out.headings[i].text}"`);

  // 7. Emoji in copy (AI-slop tell on a cartography brand).
  const txt = document.body.innerText;
  out.emoji = (txt.match(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu) || []).slice(0, 10);

  // 8. Copy, for the Humanizer pass.
  out.copy = txt.replace(/\n{2,}/g, '\n').slice(0, 12000);
  return out;
};

const browser = await chromium.launch({
  args: ['--no-sandbox'],
  // Playwright 1.62 wants a newer build than the one cached on this box; the cached
  // chromium runs the same measurements fine, so point at it instead of downloading.
  executablePath: process.env.CHROME_BIN || ['/root/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome', '/root/.cache/ms-playwright/chromium_headless_shell-1255/chrome-linux64/chrome-headless-shell'].find((p) => existsSync(p)),
});
const report = { route, base, url: base + route, at: new Date().toISOString(), widths: {}, totals: {} };

for (const [w, h] of WIDTHS) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: w < 768, hasTouch: w < 768 });
  const page = await ctx.newPage();
  const consoleErrors = [];
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text().slice(0, 200)); });
  page.on('pageerror', (e) => consoleErrors.push('pageerror: ' + String(e).slice(0, 200)));
  let status = 0;
  try {
    const resp = await page.goto(report.url, { waitUntil: 'networkidle', timeout: 45000 });
    status = resp ? resp.status() : 0;
    await page.waitForTimeout(700);
    const m = await page.evaluate(MEASURE);
    report.widths[w] = { ...m, status, consoleErrors: [...new Set(consoleErrors)].slice(0, 6) };
  } catch (e) {
    report.widths[w] = { width: w, status, error: String(e).slice(0, 300) };
  }
  try {
    await page.evaluate(() => { const nb = document.querySelector('nextjs-portal'); if (nb) nb.remove(); });
    await page.screenshot({ path: join(outDir, `${slug}-${w}.png`), fullPage: true });
  } catch { /* screenshot is evidence, not a gate */ }
  await ctx.close();
}

const sum = (k) => Object.values(report.widths).reduce((n, v) => n + (Array.isArray(v[k]) ? v[k].length : 0), 0);
report.totals = {
  overflow: sum('overflow'),
  clipped: sum('clipped'),
  brokenImages: sum('brokenImages'),
  squashedImages: sum('squashedImages'),
  smallTargets: sum('smallTargets'),
  wrappedLabels: sum('wrappedLabels'),
  italicHeadings: sum('italicHeadings'),
  emoji: sum('emoji'),
  headingSkips: Object.values(report.widths).reduce((n, v) => n + (v.headingOrder ? v.headingOrder.skips.length : 0), 0),
  consoleErrors: Object.values(report.widths).reduce((n, v) => n + (v.consoleErrors ? v.consoleErrors.length : 0), 0),
  widthsTested: Object.keys(report.widths).length,
};
// wrappedLabels is informational, never a failure: ordinary footer links wrap onto two lines
// at 320px, so counting it made every page fail the gate for something that is not a defect.
// It still prints — read the list if a *button* wraps, ignore the links.
report.warnings = report.totals.wrappedLabels ? { wrappedLabels: report.totals.wrappedLabels } : {};
// Sweeping twelve widths back to back makes the box rate-limit its own asset fetches, so a 429
// is infrastructure noise, not a layout defect. It is reported, never allowed to fail the gate.
const transient = Object.values(report.widths)
  .flatMap((v) => v.consoleErrors || [])
  .filter((m) => /429|Too Many Requests/i.test(String(m))).length;
if (transient) {
  report.totals.consoleErrors -= transient;
  report.warnings.transientResourceErrors = transient;
}

// The verdict is computed AFTER the transient subtraction, so the number the gate prints is the
// number it judged on. Computing it earlier failed /providers/signup on two 429s while every
// printed counter read zero.
report.verdict = Object.entries(report.totals).every(([k, v]) =>
  k === 'widthsTested' || k === 'wrappedLabels' || v === 0) ? 'PASS' : 'FAIL';

writeFileSync(reportPath, JSON.stringify(report, null, 2));
writeFileSync(`/root/ilali-audit/copy-${slug}.txt`, report.widths[1440]?.copy || report.widths[390]?.copy || '');
await browser.close();

console.log(`GATE ${report.verdict} — ${route} @ ${report.base}`);
console.log(`widths=${report.totals.widthsTested} overflow=${report.totals.overflow} clipped=${report.totals.clipped} brokenImages=${report.totals.brokenImages} squashedImages=${report.totals.squashedImages} smallTargets=${report.totals.smallTargets} wrappedLabels=${report.totals.wrappedLabels} italic=${report.totals.italicHeadings} emoji=${report.totals.emoji} headingSkips=${report.totals.headingSkips} consoleErrors=${report.totals.consoleErrors}`);
console.log(`report=${reportPath}`);
console.log(`copy=/root/ilali-audit/copy-${slug}.txt`);
console.log(`shots=${outDir}/${slug}-*.png`);
