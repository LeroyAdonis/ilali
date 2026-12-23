const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('file:///root/ilali/architecture-diagram.html');
  await page.pdf({
    path: '/root/ilali/ILALI-Architecture-Diagram.pdf',
    format: 'A4',
    printBackground: true,
    margin: { top: '5mm', right: '5mm', bottom: '5mm', left: '5mm' },
  });
  await browser.close();
  console.log('PDF generated: /root/ilali/ILALI-Architecture-Diagram.pdf');
})();
