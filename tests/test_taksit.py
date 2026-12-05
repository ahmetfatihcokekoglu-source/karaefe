import csv
import sys
from decimal import Decimal
from pathlib import Path

KOK = Path(__file__).resolve().parents[1] / "fiyat_listesi"
sys.path.insert(0, str(KOK))

from taksit import oranlari_oku, sira_dogru_mu, taksit_fiyatlari  # noqa: E402

ORAN = {"3": Decimal("0.055"), "6": Decimal("0.105"), "9": Decimal("0.15")}


def test_ornek_satir():
    # Suntalam 8 mm 1. Grup: 1422 × 1,055 = 1500,21 ; × 1,105 = 1571,31 ; × 1,15 = 1635,3
    assert taksit_fiyatlari(1422, ORAN) == (1500, 1571, 1635)


def test_yarim_yukari_yuvarlanir():
    # 200 × 1,055 = 211,0 ; 10 × 1,15 = 11,5 -> 12 (Excel ROUND gibi, bankacı yuvarlaması değil)
    assert taksit_fiyatlari(10, ORAN)[2] == 12


def test_oran_dosyasi():
    assert oranlari_oku() == ORAN


def test_tum_satirlarda_sira():
    with open(KOK / "fiyatlar.csv", encoding="utf-8") as f:
        for r in csv.DictReader(f):
            n = int(r["nakit"])
            assert sira_dogru_mu(n, *taksit_fiyatlari(n, ORAN)), r


def test_cikti_html_denetimi():
    import build
    import kontrol

    build.main()
    assert kontrol.denetle(KOK / "cikti" / "karaefe-fiyat-listesi.html") == []


def test_eski_jpeg_hatasi_yakalanir():
    # Bozuk önizlemedeki Ham MDF 2 mm: nakit 476 > 3 tks 402
    assert not sira_dogru_mu(476, 402, 421, 426)
