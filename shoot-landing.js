// Real-browser evidence: desktop + phone, full page and per-section.
const { chromium } = require("playwright");
const fs = require("fs");

const OUT = "/root/ilali-shots";
fs.mkdirSync(OUT, { recursive: true });

(async () => {
  const browser = await chromium.launch({
    executablePath: "/usr/local/bin/chrome-nosandbox",
    args: ["--no-sandbox"],
  });

  const shots = [
    { name: "desktop", width: 1440, height: 900 },
    { name: "phone", width: 390, height: 844 },
  ];

  for (const v of shots) {
    const page = await browser.newPage({
      viewport: { width: v.width, height: v.height },
      deviceScaleFactor: 1,
    });
    await page.goto("http://127.0.0.1:3000/", { waitUntil: "networkidle" });
    // The Next dev badge is furniture, not design — never in evidence shots.
    await page.addStyleTag({ content: "nextjs-portal { display: none !important; }" });
    await page.waitForTimeout(1800);
    await page.screenshot({ path: `${OUT}/${v.name}-fold.png` });
    await page.screenshot({ path: `${OUT}/${v.name}-full.png`, fullPage: true });

    // One frame per section, at the scroll position a person would land on.
    const boxes = await page.evaluate(() =>
      Array.from(document.querySelectorAll("main > section, footer.closing")).map((el, i) => {
        const r = el.getBoundingClientRect();
        return { i, top: Math.round(r.top + window.scrollY), h: Math.round(r.height) };
      })
    );
    for (const b of boxes) {
      await page.evaluate((y) => window.scrollTo(0, y), b.top);
      await page.waitForTimeout(450);
      await page.screenshot({ path: `${OUT}/${v.name}-s${b.i + 1}.png` });
    }
    console.log(v.name, JSON.stringify(boxes));
    await page.close();
  }

  await browser.close();
})();
