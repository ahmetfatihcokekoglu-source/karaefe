"""Fiyat listesini üretir.

Girdi : fiyatlar.csv (sadece NAKİT), oranlar.json, kaynak/artboard.html (tasarım)
Çıktı : cikti/karaefe-fiyat-listesi.html  (tasarım, yeni fiyatlarla)
        cikti/fiyat-listesi-tam.csv       (nakit + 3/6/9 taksit)

Kullanım: python fiyat_listesi/build.py
"""
import csv
import sys
from pathlib import Path

KOK = Path(__file__).resolve().parent
sys.path.insert(0, str(KOK))

import tasarim  # noqa: E402
from taksit import oranlari_oku, sira_dogru_mu, taksit_fiyatlari  # noqa: E402


def satirlari_hesapla(oranlar):
    satirlar = []
    with open(KOK / "fiyatlar.csv", encoding="utf-8", newline="") as f:
        for r in csv.DictReader(f):
            nakit = int(r["nakit"])
            t3, t6, t9 = taksit_fiyatlari(nakit, oranlar)
            satirlar.append(dict(r, nakit=nakit, t3=t3, t6=t6, t9=t9))
    return satirlar


def main():
    oranlar = oranlari_oku()
    satirlar = satirlari_hesapla(oranlar)

    bozuk = [s for s in satirlar if not sira_dogru_mu(s["nakit"], s["t3"], s["t6"], s["t9"])]
    if bozuk:
        for s in bozuk:
            print("SIRA HATASI:", s)
        sys.exit(1)

    paket = (KOK / "kaynak" / "artboard.html").read_text(encoding="utf-8")
    template = tasarim.template_ac(paket)
    yeni = tasarim.fiyatlari_yaz(
        template, [(s["olcu"], s["grup"], s["nakit"], s["t3"], s["t6"], s["t9"]) for s in satirlar]
    )
    cikti = KOK / "cikti"
    cikti.mkdir(exist_ok=True)
    (cikti / "karaefe-fiyat-listesi.html").write_text(tasarim.template_kapat(paket, yeni), encoding="utf-8")

    with open(cikti / "fiyat-listesi-tam.csv", "w", encoding="utf-8", newline="") as f:
        w = csv.writer(f)
        w.writerow(["bolum", "olcu", "grup", "nakit", "3_taksit", "6_taksit", "9_taksit"])
        for s in satirlar:
            w.writerow([s["bolum"], s["olcu"], s["grup"], s["nakit"], s["t3"], s["t6"], s["t9"]])

    print(f"{len(satirlar)} satır yazıldı, oranlar: " + " / ".join(f"{t} tks %{float(o) * 100:g}".replace(".", ",") for t, o in oranlar.items()))


if __name__ == "__main__":
    main()
