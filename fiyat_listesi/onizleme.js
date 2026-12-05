// cikti/karaefe-fiyat-listesi.html dosyasından PNG ve JPEG önizleme üretir.
// Kullanım: node fiyat_listesi/onizleme.js   (Playwright + Chromium gerekir)
const path = require('path');
const { chromium } = require('playwright');

(async () => {
  const dir = path.join(__dirname, 'cikti');
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 2 });
  await page.goto('file://' + path.join(dir, 'karaefe-fiyat-listesi.html'));
  await page.waitForFunction(() => !document.getElementById('__bundler_placeholder'), null, { timeout: 30000 });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: path.join(dir, 'karaefe-fiyat-listesi.png'), fullPage: true });
  await page.screenshot({ path: path.join(dir, 'karaefe-fiyat-listesi.jpeg'), fullPage: true, type: 'jpeg', quality: 92 });
  await browser.close();
})();
