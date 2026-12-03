// Measure horizontal overflow + element collisions at 390 and 1440.
const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch({
    executablePath: "/usr/local/bin/chrome-nosandbox",
    args: ["--no-sandbox"],
  });

  for (const v of [
    { name: "phone", width: 390, height: 844 },
    { name: "desktop", width: 1440, height: 900 },
  ]) {
    const page = await browser.newPage({ viewport: { width: v.width, height: v.height } });
    await page.goto("http://127.0.0.1:3000/", { waitUntil: "networkidle" });
    await page.waitForTimeout(1200);

    const report = await page.evaluate(() => {
      const vw = window.innerWidth;
      const offenders = [];
      for (const el of document.querySelectorAll("body *")) {
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) continue;
        const cs = getComputedStyle(el);
        if (cs.position === "fixed") continue;
        if (r.right > vw + 1 || r.left < -1) {
          offenders.push({
            tag: el.tagName.toLowerCase(),
            cls: (el.className || "").toString().slice(0, 90),
            left: Math.round(r.left),
            right: Math.round(r.right),
          });
        }
      }
      return {
        docScrollWidth: document.documentElement.scrollWidth,
        innerWidth: vw,
        count: offenders.length,
        sample: offenders.slice(0, 12),
      };
    });

    console.log(v.name, JSON.stringify(report, null, 1));
    await page.close();
  }

  await browser.close();
})();
