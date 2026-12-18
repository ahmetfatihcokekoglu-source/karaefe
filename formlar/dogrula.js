// Sipariş ve teklif formlarını gerçek tarayıcıda denetler:
//   1) hesaplar (birim fiyat, iskonto, KDV, taksit bölme, peşinat/kalan)
//   2) "Siparişe çevir" akışı
//   3) tüm satırlar dolu iken tek A4 sayfaya sığma (PDF sayfa sayısı)
// Ayrıca formlar/onizleme/ altına PNG önizleme ve PDF yazar.
// Kullanım: node formlar/dogrula.js   (Playwright gerekir)
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const DIR = __dirname;
const OUT = path.join(DIR, 'onizleme');
const GECICI = fs.mkdtempSync(path.join(require('os').tmpdir(), 'karaefe-'));   // zorlama testi çıktıları
const SIPARIS = 'file://' + path.join(DIR, '001_Karaefe_Siparis_Formu.html');
const TEKLIF = 'file://' + path.join(DIR, 'Karaefe_Fiyat_Teklif_Formu.html');

let hata = 0;
function esit(ad, gercek, beklenen) {
  const ok = JSON.stringify(gercek) === JSON.stringify(beklenen);
  console.log(`${ok ? 'TAMAM' : 'HATA '}  ${ad}: ${JSON.stringify(gercek)}${ok ? '' : '  (beklenen ' + JSON.stringify(beklenen) + ')'}`);
  if (!ok) hata++;
}
const metin = (page, sel) => page.$eval(sel, (e) => e.textContent.replace(/\u00a0/g, ' ').trim());
const satir = (i, s) => `#kalemler tbody tr:nth-child(${i}) [data-s=${s}]`;

async function tarayici() {
  try { return await chromium.launch(); }
  catch (e) { return chromium.launch({ executablePath: '/usr/bin/google-chrome' }); }
}

async function sayfaSayisi(page, dosya) {
  await page.emulateMedia({ media: 'print' });
  const pdf = await page.pdf({ path: dosya, preferCSSPageSize: true, printBackground: true });
  await page.emulateMedia({ media: 'screen' });
  return (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
}
async function tasmaYok(page) {
  return page.$eval('.sayfa', (s) => s.scrollHeight <= s.clientHeight + 1);
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await tarayici();
  const ctx = await browser.newContext({ viewport: { width: 900, height: 1200 }, deviceScaleFactor: 1.5, locale: 'tr-TR' });
  ctx.on('page', (p) => p.on('dialog', (d) => d.accept()));
  const page = await ctx.newPage();

  // ---------------- TEKLİF ----------------
  await page.goto(TEKLIF);
  const yil = new Date().getFullYear();
  esit('teklif no', await page.inputValue('#belgeNo'), `TEK-${yil}-0001`);
  esit('geçerlilik varsayılan', await page.inputValue('#gecerlilik'), '7');
  await page.fill('#tarih', '2026-12-18');
  esit('son geçerlilik', (await metin(page, '#sonTarih')).slice(0, 10), '25.12.2026');
  esit('koşullar dolu', (await page.inputValue('[data-k=kosullar]')).startsWith('1. Fiyatlara KDV (%20) dahildir.'), true);

  await page.fill('[data-k=musteri_ad]', 'Örnek Mobilya Ltd.');
  await page.fill('[data-k=musteri_tel]', '0532 000 00 00');
  await page.fill('[data-k=konu]', 'Mutfak dolabı');
  await page.fill(satir(1, 'urun'), 'Suntalam Süperfine · 8 mm · 210×280 · 1. Grup Beyaz');
  esit('katalogdan birim fiyat', await page.inputValue(satir(1, 'birim')), '1422');
  esit('adet kendiliğinden 1', await page.inputValue(satir(1, 'adet')), '1');
  await page.fill(satir(1, 'adet'), '10');
  await page.fill(satir(2, 'urun'), 'Kesim hizmeti');
  await page.fill(satir(2, 'adet'), '1');
  await page.fill(satir(2, 'birim'), '250');
  await page.fill(satir(3, 'urun'), 'MDFlam 1. Kalite · Beyaz · 18 mm · 210×280 · 1. Grup Beyaz');
  await page.fill(satir(3, 'adet'), '3');
  await page.fill('#iskonto', '5');

  // Nakit: 14.220 + 250 + 8.535 = 23.005 ; %5 = 1.150,25 ; toplam 21.854,75
  esit('satır tutarı', await metin(page, '#kalemler tbody tr:nth-child(1) .tutar'), '₺14.220,00');
  esit('ara toplam', await metin(page, '#araToplam'), '₺23.005,00');
  esit('iskonto', await metin(page, '#iskontoTutar'), '− ₺1.150,25');
  esit('teklif toplamı', await metin(page, '#genelToplam'), '₺21.854,75');
  // KDV dahil: matrah = 21.854,75 / 1,20 = 18.212,29 ; KDV 3.642,46
  esit('matrah', await metin(page, '#matrah'), '₺18.212,29');
  esit('KDV', await metin(page, '#kdvTutar'), '₺3.642,46');

  // 6 taksit: 1.571 × 10 + 250 + 3.144 × 3 = 25.392 ; %5 → 24.122,40 ; 6 × 4.020,40
  await page.check('input[name=odeme][value="6"]');
  esit('6 taksit birim', await page.inputValue(satir(1, 'birim')), '1571');
  esit('elle fiyat korunur', await page.inputValue(satir(2, 'birim')), '250');
  esit('6 taksit toplam', await metin(page, '#genelToplam'), '₺24.122,40');
  esit('6 taksit bölme', await metin(page, '#taksitBilgi'), 'Toplam 6 taksitte: 6 × ₺4.020,40');
  esit('seçenek tablosu', await page.$$eval('#secenekler td:last-child', (t) => t.map((e) => e.textContent.replace(/\u00a0/g, ' '))),
    ['₺21.854,75', '₺23.040,35', '₺24.122,40', '₺25.095,20']);

  await page.screenshot({ path: path.join(OUT, 'teklif.png'), fullPage: true });
  esit('teklif örnek PDF sayfa sayısı', await sayfaSayisi(page, path.join(OUT, 'teklif-ornek.pdf')), 1);
  esit('yazdırmada tarih gg.aa.yyyy', await metin(page, '#tarih + .tarih-baski'), '18.12.2026');

  // Siparişe çevir
  const [siparis] = await Promise.all([ctx.waitForEvent('page'), page.click('text=Siparişe çevir')]);
  await siparis.waitForLoadState();
  esit('sipariş no', await siparis.inputValue('#belgeNo'), '001');
  esit('teklif no taşındı', await siparis.inputValue('[data-k=teklif_no]'), `TEK-${yil}-0001`);
  esit('müşteri taşındı', await siparis.inputValue('[data-k=musteri_ad]'), 'Örnek Mobilya Ltd.');
  esit('ödeme taşındı', await siparis.$eval('input[name=odeme]:checked', (e) => e.value), '6');
  esit('sipariş toplamı = teklif', await metin(siparis, '#genelToplam'), '₺24.122,40');
  esit('adres çubuğu temizlendi', await siparis.evaluate(() => location.hash), '');
  // Peşinat 5.000 → kalan 19.122,40 → 6 taksit: 5 × 3.187,06 + 1 × 3.187,10
  await siparis.fill('#pesinat', '5000');
  esit('kalan', await metin(siparis, '#kalan'), '₺19.122,40');
  esit('kalan taksit bölme', await metin(siparis, '#taksitBilgi'), 'Kalan 6 taksitte: 5 × ₺3.187,06 + 1 × ₺3.187,10');
  await siparis.check('input[name=odeme][value="0"]');
  esit('nakite dönünce', await metin(siparis, '#genelToplam'), '₺21.854,75');
  await siparis.reload();
  esit('kayıt yeniden açılışta korunur', await metin(siparis, '#kalan'), '₺16.854,75');
  await siparis.screenshot({ path: path.join(OUT, 'siparis.png'), fullPage: true });
  esit('sipariş örnek PDF sayfa sayısı', await sayfaSayisi(siparis, path.join(OUT, 'siparis-ornek.pdf')), 1);

  // Yeni sipariş / yeni teklif numarası
  await siparis.click('text=Yeni sipariş');
  esit('yeni sipariş no', await siparis.inputValue('#belgeNo'), '002');
  await page.click('text=Yeni teklif');
  esit('yeni teklif no', await page.inputValue('#belgeNo'), `TEK-${yil}-0002`);

  // ---------------- A4 tek sayfa (tüm satırlar dolu, uzun metinler) ----------------
  for (const [ad, p] of [['teklif', page], ['siparis', siparis]]) {
    const n = await p.$$eval('#kalemler tbody tr', (r) => r.length);
    for (let i = 1; i <= n; i++) {
      await p.fill(satir(i, 'urun'), 'MDFlam CNC · Karbeyaz Tekyüz · 18 mm · 210×280 · Beyaz Membran');
      await p.fill(satir(i, 'aciklama'), 'Kesim listesine göre, 4 kenar 0,8 mm PVC bant');
      await p.fill(satir(i, 'adet'), '125');
    }
    await p.fill('[data-k=musteri_adres]', 'Organize Sanayi Bölgesi 12. Cadde No: 34/5, Kat 2 Daire 7, Merkez / İl');
    esit(`${ad}: ${n} satır sayfadan taşmıyor`, await tasmaYok(p), true);
    esit(`${ad}: PDF sayfa sayısı`, await sayfaSayisi(p, path.join(GECICI, ad + '-dolu.pdf')), 1);
    await p.screenshot({ path: path.join(GECICI, ad + '-dolu.png'), fullPage: true });
  }
  // Boş form da tek sayfa
  const bos = await browser.newPage({ locale: 'tr-TR' });
  await bos.goto(SIPARIS);
  esit('boş sipariş PDF sayfa sayısı', await sayfaSayisi(bos, path.join(GECICI, 'siparis-bos.pdf')), 1);

  await browser.close();
  console.log(`Zorlama testi çıktıları: ${GECICI}`);
  console.log(hata ? `\n${hata} HATA` : '\nTüm denetimler geçti.');
  process.exit(hata ? 1 : 0);
})();
