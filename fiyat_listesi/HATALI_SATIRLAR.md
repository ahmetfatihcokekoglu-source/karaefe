# Eski önizlemedeki (Karaefe_Fiyat_Listesi_onizleme.jpeg) hatalı satırlar

**Kök neden:** HTML tasarım ve PNG önizleme kendi içinde tutarlıydı (her satır = nakit × 1,07 / 1,12 / 1,16).
Bozuk olan yalnızca **JPEG önizlemeydi**: rakamlar ve hatta ebatlar karışmış (ör. "183×266", "210×710", "120×366").
Bu yüzden bu JPEG hiçbir yerde kullanılmamalı; yeni önizleme `cikti/` klasöründen alınmalı.

"Doğru" sütunu düzeltmeden önceki HTML'deki değerdir (eski %7/%12/%16 oranlarıyla).
Yeni oranlarla (%5,5/%10,5/%15) güncel değerler `cikti/fiyat-listesi-tam.csv` içinde.

## A) Sırası bozuk satırlar (nakit < 3 < 6 < 9 sağlanmıyor) — 30 satır

| Bölüm | Satır (JPEG'deki etiket) | JPEG: Nakit / 3 / 6 / 9 | Doğru (eski HTML) |
|---|---|---|---|
| Suntalam | 8 mm 3. Grup | 1.563 / 1.672 / 1.751 / **1.613** | 1.563 / 1.672 / 1.751 / 1.813 |
| Goldstar | 18 mm 210×280 1. Grup | 1.701 / 1.820 / **1.806** / 1.973 | 1.701 / 1.820 / 1.905 / 1.973 |
| Bluestar | 18 mm 210×280 2. Grup | **1.778** / 1.847 / **1.633** / **2.003** | 1.726 / 1.847 / 1.933 / 2.002 |
| MDFlam CNC | Membranlık | **2.472** / 3.715 / **3.359** / 4.028 | 3.472 / 3.715 / 3.889 / 4.028 |
| MDFlam CNC | Lakelik | 3.472 / 3.715 / **3.089** / 4.028 | 3.472 / 3.715 / 3.889 / 4.028 |
| Mega MDF | 5 mm | **767** / 842 / 881 / **813** | 787 / 842 / 881 / 913 |
| Mega MDF | 18 mm Kapak (210×**260**) | 2.121 / **2.389** / **2.570** / 2.460 | 2.121 / 2.269 / 2.376 / 2.460 |
| Mega MDF | 16 mm 183×366 | 2.549 / 2.727 / **2.665** / **2.887** | 2.549 / 2.727 / 2.855 / 2.957 |
| Megalam | 18 mm 210×280 2. Grup | **2.885** / 2.873 / 3.007 / **3.116** | 2.685 / 2.873 / 3.007 / 3.115 |
| Ultralam | **15 mm** 210×280 | 2.700 / **2.809** / **3.314** / 3.132 | 2.700 / 2.889 / 3.024 / 3.132 |
| Ham MDF | 2 mm | **476** / 402 / 421 / **426** | 376 / 402 / 421 / 436 |
| Ham MDF | 12 mm 210×280 | **1.756** / **1.676** / **1.863** / **2.063** | 1.753 / 1.876 / 1.963 / 2.033 |
| Ham MDF | **18** mm 210×280 (aslı 16 mm) | 2.314 / **2.478** / 2.592 / **2.064** | 2.314 / 2.476 / 2.592 / 2.684 |
| Ham MDF | **18** mm 183×366 (aslı 16 mm) | 2.888 / **3.000** / **2.255** / **2.380** | 2.888 / 3.090 / 3.235 / 3.350 |
| Ham MDF | 4 mm 220×280 | **702** / 847 / 887 / **519** | 792 / 847 / 887 / 919 |
| Ham MDF | **5** mm 220×280 (aslı 6 mm) | **1.674** / 1.146 / 1.203 / **1.346** | 1.074 / 1.149 / 1.203 / 1.246 |
| Ham MDF | 9 mm 220×280 | **1.619** / 1.616 / 1.691 / **1.782** | 1.510 / 1.616 / 1.691 / 1.752 |
| Ham MDF | 22 mm HDF | 3.580 / **6.531** / **4.810** / **4.183** | 3.580 / 3.831 / 4.010 / 4.153 |
| Ham MDF | 30 mm HDF | **8.200** / 6.574 / **6.834** / 6.042 | 5.209 / 5.574 / 5.834 / 6.042 |
| Ham MDF | 8 mm FR | 3.072 / **3.297** / 3.441 / **2.584** | 3.072 / 3.287 / 3.441 / 3.564 |
| Ultra MDF | 18 mm **185×386** | 2.976 / **3.164** / **2.333** / 3.452 | 2.976 / 3.184 / 3.333 / 3.452 |
| Ham Yonga | 18 mm 210×280 Kapak suntası | **1.385** / 1.354 / 1.417 / 1.467 | 1.265 / 1.354 / 1.417 / 1.467 |
| Ham Yonga | **16** mm 183×366 Kapak suntası | **1.573** / 1.469 / 1.538 / **1.683** | 1.373 / 1.469 / 1.538 / 1.593 |
| Boyalı Yonga | 8 mm Düz/Tekyüz | **641** / 900 / 942 / **876** | 841 / 900 / 942 / 976 |
| Boyalı Yonga | 18 mm Düz/Tekyüz | **1.672** / **1.675** / **1.849** / 1.708 | 1.472 / 1.575 / 1.649 / 1.708 |
| Boyalı MDF | 2,5 mm | **682** / 601 / 629 / **662** | 562 / 601 / 629 / 652 |
| Boyalı MDF | 2,7 mm | **681** / 622 / 651 / 674 | 581 / 622 / 651 / 674 |
| Boyalı MDF | 18 mm Düz/Tekyüz | 2.853 / 3.053 / **2.135** / **3.369** | 2.853 / 3.053 / 3.195 / 3.309 |
| Boyalı MDF Mega | 4 mm | 740 / 792 / **629** / **658** | 740 / 792 / 829 / 858 |
| Boyalı MDF Mega | 5 mm | **825** / **690** / **1.058** / **1.075** | 925 / 990 / 1.036 / 1.073 |

## B) Sırası doğru ama rakamı/etiketi yanlış satırlar

Sıra bozulmadığı için ilk bakışta fark edilmiyor ama fiyat veya ebat yanlış. Örnekler:

| Satır | JPEG | Doğru |
|---|---|---|
| Süperfine Beyaz 18 mm 183×366 | ebat "180×280", 9 tks **2.541** | 183×366, 2.341 |
| Goldstar 18 mm 183×366 1./2./3. Grup | ebat "183×266 / 183×260", 9 tks **2.546**, 3 tks **2.372** … | 183×366, 2.246 / 2.272 |
| Goldstar 210×280 2. ve 3. Grup | nakit **1.701**, **1.889** | 1.781, 1.865 |
| Bluestar 183×366 satırları | ebat "183×286", 9 tks **3.391** | 183×366, 2.391 |
| MDFlam 1. Kalite | 9 tks **3.800**; "16 mm 183×286" | 3.300; 18 mm 183×366 |
| Megalam 8 mm 1. Grup | nakit **1.798** | 1.738 |
| Megalam 3. Grup | "**9** mm", nakit **1.810** | 8 mm, 1.910 |
| Megalam 183×366 3. Grup | nakit **2.515** | 3.515 |
| Mega MDF 8 mm | nakit **1.118**, 9 tks **1.867** | 1.153, 1.337 |
| Mega MDF 14 mm | nakit **1.610**, 3 tks **1.637** | 1.810, 1.937 |
| Mega MDF 10 mm 183×210 | "18 mm 183×310", 9 tks **1.972** | 10 mm 183×210, 1.072 |
| Ham MDF 4 mm 210×280 | nakit **683**, 9 tks **789** | 663, 769 |
| Ham MDF 6 mm Zımparasız | "**5** mm", 3 tks **962** | 6 mm, 982 |
| Ham MDF 2,7 mm 210×170 | "210×**710**" | 210×170 |
| Ham MDF 18 mm 183×366 | "**120**×366" | 183×366 |
| Ham MDF 4 mm 183×210 | "**180**×210", nakit **482** | 183×210, 462 |
| Ham MDF 18 mm FR | "**16** mm FR", nakit **6.161** | 18 mm, 6.181 |
| Ham Yonga Goldstar | "**Guldstar**", "16 mm" | Goldstar, 18 mm |

Tam karşılaştırma için: eski JPEG'i `cikti/karaefe-fiyat-listesi.png` ile yan yana açın; yeni dosyalar HTML'den otomatik üretildiği için bu tür kopyalama hatası oluşamaz.
