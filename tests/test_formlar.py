import csv
import importlib.util
from pathlib import Path

KOK = Path(__file__).resolve().parents[1]
FORMLAR = KOK / "formlar"

_spec = importlib.util.spec_from_file_location("formlar_build", FORMLAR / "build.py")
formlar_build = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(formlar_build)


def test_katalog_fiyat_listesiyle_ayni():
    kat = formlar_build.katalog()
    with open(KOK / "fiyat_listesi" / "cikti" / "fiyat-listesi-tam.csv", encoding="utf-8") as f:
        liste = [[int(r["nakit"]), int(r["3_taksit"]), int(r["6_taksit"]), int(r["9_taksit"])] for r in csv.DictReader(f)]
    assert [u["f"] for u in kat["urunler"]] == liste
    assert kat["kdv"] == 20
    assert kat["liste_tarihi"]


def test_ornek_urun():
    urunler = {u["ad"]: u["f"] for u in formlar_build.katalog()["urunler"]}
    assert urunler["Suntalam Süperfine · 8 mm · 210×280 · 1. Grup Beyaz"] == [1422, 1500, 1571, 1635]


def test_uretilen_formlar_guncel():
    """Kaynak veya fiyat değişip build.py çalıştırılmadıysa bu test düşer."""
    kat = formlar_build.katalog()
    css = (FORMLAR / "kaynak" / "ortak.css").read_text(encoding="utf-8")
    js = (FORMLAR / "kaynak" / "ortak.js").read_text(encoding="utf-8")
    for sablon, cikti in (("siparis.html", formlar_build.SIPARIS), ("teklif.html", formlar_build.TEKLIF)):
        assert (FORMLAR / cikti).read_text(encoding="utf-8") == formlar_build.uret(sablon, kat, css, js), cikti
