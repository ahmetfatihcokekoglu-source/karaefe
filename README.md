# Karaefe Orman Ürünleri — Fiyat Listesi

> Sipariş ve fiyat teklifi formları için: [`formlar/README.md`](formlar/README.md)

Taksitli fiyatlar elle yazılmaz; **nakit fiyattan tek formülle** hesaplanır:

```
taksit = YUVARLA(nakit × (1 + oran))       (Excel ROUND gibi, yarım yukarı)
```

| Taksit | Oran | Örnek (nakit ₺1.422) |
|---|---|---|
| 3 taksit | %5,5 | 1.422 × 1,055 = 1.500,2 → **₺1.500** |
| 6 taksit | %10,5 | 1.422 × 1,105 = 1.571,3 → **₺1.571** |
| 9 taksit | %15 | 1.422 × 1,15 = 1.635,3 → **₺1.635** |

Oranlar artan olduğu sürece her satırda **nakit < 3 < 6 < 9** kendiliğinden sağlanır; `build.py` yine de her satırı denetler ve bozuk satır varsa durur.

## Dosyalar

| Dosya | Ne işe yarar |
|---|---|
| `fiyat_listesi/fiyatlar.csv` | Tek veri kaynağı: bölüm, ölçü, grup, **nakit** |
| `fiyat_listesi/oranlar.json` | 3 / 6 / 9 taksit oranları |
| `fiyat_listesi/kaynak/artboard.html` | Tasarım şablonu (orijinal artboard) |
| `fiyat_listesi/build.py` | CSV + oranlar → `cikti/karaefe-fiyat-listesi.html` ve `cikti/fiyat-listesi-tam.csv` |
| `fiyat_listesi/kontrol.py` | Herhangi bir liste HTML'ini sıra ve formül açısından denetler |
| `fiyat_listesi/onizleme.js` | HTML'den PNG + JPEG önizleme üretir (Playwright) |
| `fiyat_listesi/HATALI_SATIRLAR.md` | Eski JPEG önizlemedeki hatalı satırların listesi |

## Kullanım

```bash
python3 fiyat_listesi/build.py        # listeyi üret
python3 fiyat_listesi/kontrol.py      # denetle
node fiyat_listesi/onizleme.js        # PNG/JPEG önizleme
python3 -m pytest -q tests            # testler
```

**Fiyat değişince:** sadece `fiyatlar.csv` içindeki nakit sütununu güncelleyin.
**Taksit farkı değişince:** sadece `oranlar.json` içindeki oranı değiştirin. İkisinde de `build.py` + `onizleme.js` çalıştırın.
