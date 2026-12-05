"""Taksit fiyatlarını nakit fiyattan tek formülle hesaplar.

    taksit_n = YUVARLA(nakit × (1 + oran_n))

Yuvarlama Excel'deki ROUND(...;0) ile aynıdır (yarım değerler yukarı).
"""
import json
from decimal import Decimal, ROUND_HALF_UP
from pathlib import Path

ORAN_DOSYASI = Path(__file__).with_name("oranlar.json")
TAKSITLER = ("3", "6", "9")


def oranlari_oku(yol=ORAN_DOSYASI):
    veri = json.loads(Path(yol).read_text(encoding="utf-8"))
    oranlar = {t: Decimal(str(veri[t])) for t in TAKSITLER}
    onceki = Decimal(0)
    for t in TAKSITLER:
        if oranlar[t] <= onceki:
            raise ValueError(f"{t} taksit oranı ({oranlar[t]}) bir öncekinden büyük olmalı")
        onceki = oranlar[t]
    return oranlar


def taksit_fiyatlari(nakit, oranlar):
    """nakit -> (3 tks, 6 tks, 9 tks) tam TL."""
    n = Decimal(nakit)
    return tuple(
        int((n * (1 + oranlar[t])).quantize(Decimal(1), rounding=ROUND_HALF_UP))
        for t in TAKSITLER
    )


def sira_dogru_mu(nakit, t3, t6, t9):
    return nakit < t3 < t6 < t9
