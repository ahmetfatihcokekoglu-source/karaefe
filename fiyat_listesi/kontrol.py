"""Bir fiyat listesi HTML'ini denetler: nakit < 3 < 6 < 9 ve oran formülüne uygunluk.

Kullanım: python fiyat_listesi/kontrol.py [html_yolu]
(varsayılan: cikti/karaefe-fiyat-listesi.html)
"""
import sys
from pathlib import Path

KOK = Path(__file__).resolve().parent
sys.path.insert(0, str(KOK))

import tasarim  # noqa: E402
from taksit import oranlari_oku, sira_dogru_mu, taksit_fiyatlari  # noqa: E402


def denetle(html_yolu):
    oranlar = oranlari_oku()
    template = tasarim.template_ac(Path(html_yolu).read_text(encoding="utf-8"))
    hatalar = []
    for s in tasarim.satirlari_oku(template):
        beklenen = taksit_fiyatlari(s["nakit"], oranlar)
        gercek = (s["t3"], s["t6"], s["t9"])
        if not sira_dogru_mu(s["nakit"], *gercek):
            hatalar.append(("SIRA", s))
        elif gercek != beklenen:
            hatalar.append(("FORMÜL", s, beklenen))
    return hatalar


if __name__ == "__main__":
    yol = sys.argv[1] if len(sys.argv) > 1 else KOK / "cikti" / "karaefe-fiyat-listesi.html"
    hatalar = denetle(yol)
    for h in hatalar:
        print(*h)
    print("Hata yok." if not hatalar else f"{len(hatalar)} hatalı satır.")
    sys.exit(1 if hatalar else 0)
