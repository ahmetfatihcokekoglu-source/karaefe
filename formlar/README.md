# Karaefe — Sipariş ve Fiyat Teklifi Formları

İki form da **tek HTML dosyasıdır**: çift tıklayıp tarayıcıda açılır, internet gerekmez, **tek A4 sayfaya** yazdırılır (Yazdır → "PDF olarak kaydet" ile PDF de olur).

| Dosya | Ne işe yarar |
|---|---|
| `001_Karaefe_Siparis_Formu.html` | Sipariş formu (No 001'den başlar) |
| `Karaefe_Fiyat_Teklif_Formu.html` | Fiyat teklifi (No `TEK-2026-0001`'den başlar) |
| `onizleme/` | Örnek doldurulmuş teklif ve sipariş (PNG + PDF) |

## Nasıl kullanılır

- **Sarı alanlar** doldurulur; yazdırırken sarı zemin ve boş alan yazıları çıkmaz.
- **Ürün** kutusuna yazmaya başlayınca fiyat listesindeki 93 ürün önerilir. Seçilen ürünün birim fiyatı listeden gelir, adet 1 olur.
- Listede olmayan kalem (kesim, nakliye…) için ürün adını ve birim fiyatı elle yazın. Elle değiştirilen fiyat turuncu çerçeveyle işaretlenir ve ödeme şekli değişince korunur.
- **Ödeme şekli** (Nakit / 3 / 6 / 9 taksit) seçilince listeden gelen kalemler o taksitin fiyatına geçer. Taksit tutarı kuruşu kuruşuna bölünür; artan kuruş son taksite eklenir (ör. `5 × ₺3.187,06 + 1 × ₺3.187,10`).
- Fiyatlar KDV dahildir. Formda matrah ve içindeki KDV (%20) ayrıca gösterilir. İskonto % ara toplamdan düşülür.
- Sipariş formunda **peşinat/kapora** girilir, **kalan** ve kalanın taksitleri hesaplanır.
- Form bu tarayıcıda **kendiliğinden saklanır**; kapatıp açınca kaldığı yerden devam eder. Firma adresi/telefonu bir kez yazılır, iki formda da kalır.
- **Yeni sipariş / Yeni teklif** numarayı bir artırır ve formu boşaltır. **Formu temizle** numarayı ve tarihi korur.

### Teklif formuna özel

- **Geçerlilik** varsayılan **7 gün**. Son geçerlilik tarihi teklif tarihinden kendiliğinden hesaplanır; süre geçmişse ekranda kırmızı "SÜRESİ DOLDU" yazar.
- **Teklif koşulları** kutusu hazır maddelerle gelir, istenen gibi değiştirilebilir.
- Ödeme kutusunda **dört seçeneğin toplamı** yan yana görünür; müşteri nakit ile taksit farkını tek bakışta görür.
- **Siparişe çevir**: müşteri, kalemler, ödeme şekli ve iskonto ile sipariş formunu yeni sekmede açar; sipariş formuna teklif numarası ve "… numaralı tekliften çevrildi" notu yazılır. İki dosya **aynı klasörde** durmalıdır.

## Fiyat listesi değişince

Formlardaki ürün ve fiyatlar `fiyat_listesi/fiyatlar.csv` + `oranlar.json` dosyalarından gelir (taksit formülü fiyat listesiyle aynı).

```bash
python3 fiyat_listesi/build.py     # fiyat listesini üret
python3 formlar/build.py           # formlara yeni fiyatları göm
node formlar/dogrula.js            # tarayıcıda hesap ve A4 denetimi (Playwright)
python3 -m pytest -q tests         # formlar fiyat listesiyle aynı mı, dosyalar güncel mi
```

Tasarım veya kod değişikliği `formlar/kaynak/` altındaki dosyalarda yapılır (`siparis.html`, `teklif.html`, `ortak.css`, `ortak.js`); ardından `formlar/build.py` çalıştırılır. Üretilen iki HTML elle düzenlenmez.

## Neler denetleniyor (`dogrula.js`)

Gerçek Chromium'da: katalogdan fiyat gelmesi, elle fiyatın korunması, iskonto, KDV/matrah, 3/6/9 taksit toplamları ve kuruş bölme, peşinat/kalan, siparişe çevirme, kaydedilip yeniden açılma, yeni numara verme. Ayrıca tüm satırlar uzun ürün adlarıyla doluyken iki formun da **tek A4 sayfa** PDF çıktığı ve sayfadan taşma olmadığı denetlenir.
