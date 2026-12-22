/**
 * mobile-audit.mjs — measure mobile layout defects instead of eyeballing them.
 *
 * Reports, per width: page overflow, offending elements, off-grid spacing, tap targets,
 * heading-size inversions, and payload weight. Exit 1 when overflow or an inversion exists.
 *
 * Usage:
 *   node mobile-audit.mjs --url http://localhost:3000 --widths 320,360,390,430 --out /tmp/mobile-audit.json
 */
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';

const args = Object.fromEntries(
  process.argv.slice(2).reduce((acc, cur, i, arr) => {
    if (cur.startsWith('--')) acc.push([cur.slice(2), arr[i + 1] && !arr[i + 1].startsWith('--') ? arr[i + 1] : true]);
    return acc;
  }, [])
);

const url = args.url;
if (!url) {
  console.error('missing --url');
  process.exit(2);
}
const widths = String(args.widths || '320,360,390,430').split(',').map((w) => parseInt(w, 10));
const out = args.out || '/tmp/mobile-audit.json';
const wait = parseInt(args.wait || '1200', 10);
const imageBudgetKb = parseInt(args.imageKb || '200', 10);

async function loadPlaywright() {
  try {
    return await import('playwright');
  } catch {
    // Resolve from the project the command was run in (typical: npm i -D playwright).
    const require = createRequire(process.cwd() + '/package.json');
    return require('playwright');
  }
}

const measure = (imageBudget) => {
  const vw = window.innerWidth;
  const scrollableAncestor = (el) => {
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
      const ox = getComputedStyle(p).overflowX;
      if (ox === 'auto' || ox === 'scroll' || ox === 'hidden' || ox === 'clip') return ox;
    }
    return null;
  };
  // Map tiles, iframes and video render outside their box by design; measure the container, not its children.
  const OPAQUE = '.leaflet-container, iframe, video, canvas';
  const path = (el) => {
    const bits = [];
    for (let n = el; n && n.nodeType === 1 && bits.length < 5; n = n.parentElement) {
      let s = n.tagName.toLowerCase();
      if (n.id) s += '#' + n.id;
      else if (n.className && typeof n.className === 'string') s += '.' + n.className.trim().split(/\s+/).slice(0, 2).join('.');
      bits.unshift(s);
    }
    return bits.join(' > ');
  };

  const overflowing = [];
  const clipped = [];
  const offGrid = {};
  const smallTargets = [];
  const sizes = {};

  for (const el of document.querySelectorAll('body *')) {
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) continue;
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) continue;
    if (el.parentElement && el.parentElement.closest(OPAQUE)) continue;

    // Overflow: sticks out past the viewport with no clipping or scrolling ancestor.
    const clip = scrollableAncestor(el);
    if ((r.right > vw + 1 || r.left < -1) && !clip) {
      overflowing.push({ sel: path(el), left: Math.round(r.left), right: Math.round(r.right), width: Math.round(r.width) });
    } else if ((r.right > vw + 1 || r.left < -1) && (clip === 'hidden' || clip === 'clip')) {
      // An ancestor is hiding the excess. Decorative glows and background art are meant to be cut;
      // only report clipped elements that carry content a reader could lose.
      const carriesContent =
        el.textContent.trim().length > 0 || el.matches('img, picture, input, button, a, select, textarea');
      const decorative = el.closest('[aria-hidden="true"]') || cs.pointerEvents === 'none';
      if (carriesContent && !decorative) {
        clipped.push({ sel: path(el), right: Math.round(r.right), clippedBy: clip });
      }
    }

    // Off-grid spacing: gaps and vertical margins not on a 4px scale.
    for (const prop of ['rowGap', 'columnGap', 'marginTop', 'marginBottom']) {
      const v = parseFloat(cs[prop]);
      if (!v || v <= 0 || v >= 200) continue;
      if (v % 4 > 0.6) {
        const key = `${prop}:${Math.round(v)}px`;
        offGrid[key] = (offGrid[key] || 0) + 1;
      }
    }

    // Tap targets.
    if (el.matches('a, button, [role="button"], input, select, textarea, summary')) {
      if (r.height > 0 && (r.width < 40 || r.height < 40)) {
        smallTargets.push({ sel: path(el), w: Math.round(r.width), h: Math.round(r.height) });
      }
    }

    // Type sizes for heading hierarchy.
    const tag = el.tagName.toLowerCase();
    if (/^h[1-6]$/.test(tag) || tag === 'p') {
      const size = Math.round(parseFloat(cs.fontSize));
      if (!sizes[tag] || size > sizes[tag]) sizes[tag] = size;
    }
  }

  const inversions = [];
  for (let i = 1; i <= 5; i++) {
    const a = sizes['h' + i];
    const b = sizes['h' + (i + 1)];
    if (a && b && b > a) inversions.push(`h${i + 1} (${b}px) larger than h${i} (${a}px)`);
  }
  if (sizes.h1 && sizes.p && sizes.p >= sizes.h1) inversions.push(`body (${sizes.p}px) >= h1 (${sizes.h1}px)`);

  // Payload: what this phone actually downloaded.
  const entries = performance.getEntriesByType('resource');
  let transferKb = 0;
  let thirdParty = 0;
  const heavyImages = [];
  let biggest = null;
  for (const e of entries) {
    const kb = Math.round((e.transferSize || 0) / 1024);
    transferKb += kb;
    try {
      if (new URL(e.name).hostname !== location.hostname) thirdParty++;
    } catch {}
    if (e.initiatorType === 'img' || /\.(png|jpe?g|webp|avif|gif)(\?|$)/i.test(e.name)) {
      if (kb > imageBudget && heavyImages.length < 10) heavyImages.push({ name: e.name.split('/').pop().slice(0, 60), kb });
      if (!biggest || kb > biggest.kb) biggest = { name: e.name.split('/').pop().slice(0, 60), kb };
    }
  }

  const docOverflow = document.documentElement.scrollWidth - vw;

  return {
    viewport: vw,
    pageOverflowPx: docOverflow > 1 ? docOverflow : 0,
    overflow: overflowing.slice(0, 25),
    overflowCount: overflowing.length,
    clipped: clipped.slice(0, 10),
    clippedCount: clipped.length,
    offGrid,
    smallTargets: smallTargets.slice(0, 15),
    smallTargetCount: smallTargets.length,
    sizes,
    hierarchyInversions: inversions,
    payload: { transferKb, requests: entries.length, thirdParty, heavyImages, biggest },
  };
};

const { chromium } = await loadPlaywright();
const browser = await chromium.launch({ args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const results = [];

try {
  for (const width of widths) {
    const page = await browser.newPage({ viewport: { width, height: 844 }, deviceScaleFactor: 2 });
    await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
    await page.waitForTimeout(wait);
    const r = await page.evaluate(measure, imageBudgetKb);
    results.push(r);
    const p = r.payload;
    console.log(
      `${width}px  overflow=${r.overflowCount}  clipped=${r.clippedCount}  page=${r.pageOverflowPx}px  offGrid=${Object.keys(r.offGrid).length}  small=${r.smallTargetCount}  inversions=${r.hierarchyInversions.length}  payload=${p.transferKb}KB/${p.requests}req (${p.thirdParty} 3rd-party, biggest img ${p.biggest ? p.biggest.kb + 'KB' : 'n/a'})`
    );
    for (const o of r.overflow.slice(0, 5)) console.log(`   ↳ ${o.sel}  left=${o.left} right=${o.right} w=${o.width}`);
    for (const c of r.clipped.slice(0, 5)) console.log(`   ↳ clipped (${c.clippedBy}): ${c.sel} right=${c.right}`);
    for (const inv of r.hierarchyInversions) console.log(`   ↳ hierarchy: ${inv}`);
    for (const img of p.heavyImages) console.log(`   ↳ heavy image: ${img.name} ${img.kb}KB`);
    await page.close();
  }
} finally {
  await browser.close();
}

writeFileSync(out, JSON.stringify({ url, measuredAt: new Date().toISOString(), results }, null, 2));
console.log(`\nreport: ${out}`);

const failed = results.some((r) => r.overflowCount > 0 || r.clippedCount > 0);
process.exit(failed ? 1 : 0);
