"""Sarmalı pervaz hesaplayıcısının saf hesap bloğunu Node ile çalıştırıp denetler."""
import json
import re
import shutil
import subprocess
from pathlib import Path

import pytest

HTML = Path(__file__).resolve().parents[1] / "pervaz_maliyet" / "hesaplayici.html"

pytestmark = pytest.mark.skipif(shutil.which("node") is None, reason="node yok")


def hesapla(**degisen):
    blok = re.search(r'<script id="hesap">(.*?)</script>', HTML.read_text(encoding="utf-8"), re.S).group(1)
    js = blok + "\nvar g = Object.assign({}, VARSAYILAN, %s);\nconsole.log(JSON.stringify(hesapla(g)));" % json.dumps(degisen)
    cikti = subprocess.run(["node", "-e", js], capture_output=True, text=True, check=True).stdout
    return json.loads(cikti)


def test_varsayilan_maliyet():
    # 45 × 0,3124 × 1,03 = 14,4797 ; + 5,68 + 3,86 + 73,44 (= 82,98) = 97,4597
    r = hesapla()
    assert round(r["maliyet"], 2) == 97.46
    assert round(r["folyo"], 4) == 14.4797


def test_toptanciyla_fark():
    assert round(hesapla()["fark"], 2) == 0.54


def test_basabas_folyo():
    # (98 − 5,68 − 3,86 − 73,44) ÷ (0,3124 × 1,03) = 15,02 ÷ 0,321772 ≈ 46,68
    r = hesapla()
    assert round(r["basabas"], 2) == 46.68
    assert abs(hesapla(folyoTlM2=r["basabas"])["fark"]) < 1e-9


def test_pahali_folyoda_fark_eksi():
    assert hesapla(folyoTlM2=50)["fark"] < 0
