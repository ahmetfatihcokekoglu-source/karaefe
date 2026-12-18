"""Sipariş ve teklif formlarını üretir.

Girdi : kaynak/siparis.html, kaynak/teklif.html, kaynak/ortak.css, kaynak/ortak.js
        ../fiyat_listesi/fiyatlar.csv + oranlar.json (ürün kataloğu ve taksitli fiyatlar)
Çıktı : 001_Karaefe_Siparis_Formu.html, Karaefe_Fiyat_Teklif_Formu.html
        (tek dosya, internetsiz çalışır; katalog içine gömülür)

Fiyat listesi değişince: önce fiyat_listesi/build.py, sonra bu dosya çalıştırılır.
Kullanım: python3 formlar/build.py
"""
import json
import re
import sys
from pathlib import Path

KOK = Path(__file__).resolve().parent
LISTE = KOK.parent / "fiyat_listesi"
sys.path.insert(0, str(LISTE))

import importlib.util  # noqa: E402

_spec = importlib.util.spec_from_file_location("liste_build", LISTE / "build.py")
liste_build = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(liste_build)
from taksit import oranlari_oku  # noqa: E402

KDV = 20
SIPARIS = "001_Karaefe_Siparis_Formu.html"
TEKLIF = "Karaefe_Fiyat_Teklif_Formu.html"


def urun_adi(s):
    return " · ".join(p for p in (s["bolum"], s["olcu"], s["grup"]) if p)


def liste_tarihi():
    """Fiyat listesi tasarımındaki tarih (ör. 05.12.2026)."""
    metin = (LISTE / "kaynak" / "artboard.html").read_text(encoding="utf-8")
    m = re.search(r"dahildir.{0,400}?(\d{2}\.\d{2}\.\d{4})", metin, re.S)
    return m.group(1) if m else ""


def katalog():
    oranlar = oranlari_oku()
    satirlar = liste_build.satirlari_hesapla(oranlar)
    adlar = [urun_adi(s) for s in satirlar]
    tekrar = {a for a in adlar if adlar.count(a) > 1}
    if tekrar:
        raise SystemExit(f"Aynı adla birden fazla ürün var: {sorted(tekrar)}")
    oran_metni = ", ".join(f"{t} taksit %{float(o) * 100:g}".replace(".", ",") for t, o in oranlar.items())
    return {
        "kdv": KDV,
        "liste_tarihi": liste_tarihi(),
        "oran_metni": oran_metni,
        "siparis_dosyasi": SIPARIS,
        "urunler": [{"ad": urun_adi(s), "f": [s["nakit"], s["t3"], s["t6"], s["t9"]]} for s in satirlar],
    }


def uret(sablon, kat, css, js):
    kod = "const KATALOG = " + json.dumps(kat, ensure_ascii=False).replace("</", "<\\/") + ";"
    metin = (KOK / "kaynak" / sablon).read_text(encoding="utf-8")
    for anahtar, deger in (("{{CSS}}", css), ("{{JS}}", js), ("{{KATALOG}}", kod), ("{{LISTE_TARIHI}}", kat["liste_tarihi"])):
        metin = metin.replace(anahtar, deger)
    if "{{" in metin:
        raise SystemExit(f"{sablon}: doldurulmamış yer tutucu kaldı")
    return metin


def main():
    kat = katalog()
    css = (KOK / "kaynak" / "ortak.css").read_text(encoding="utf-8")
    js = (KOK / "kaynak" / "ortak.js").read_text(encoding="utf-8")
    for sablon, cikti in (("siparis.html", SIPARIS), ("teklif.html", TEKLIF)):
        (KOK / cikti).write_text(uret(sablon, kat, css, js), encoding="utf-8")
    print(f"{len(kat['urunler'])} ürün gömüldü, liste tarihi {kat['liste_tarihi']}: {SIPARIS}, {TEKLIF}")


if __name__ == "__main__":
    main()
