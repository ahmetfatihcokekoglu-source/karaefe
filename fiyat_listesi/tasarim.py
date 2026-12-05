"""Artboard HTML paketini (bundler) açıp tablo satırlarını okur / yazar."""
import html
import json
import re

TEMPLATE_RE = re.compile(r'(<script type="__bundler/template">)(.*?)(</script>)', re.S)
SATIR_RE = re.compile(r"^<sc-raw-tr>(?!.*colspan)(.*)</sc-raw-tr>$")
HUCRE_RE = re.compile(r"(<sc-raw-td[^>]*>)(.*?)(</sc-raw-td>)")
BOLUM_RE = re.compile(r'colspan="6"[^>]*>(.*?)</sc-raw-td>')


def template_ac(paket):
    m = TEMPLATE_RE.search(paket)
    if not m:
        raise ValueError("__bundler/template bulunamadı")
    return json.loads(m.group(2))


def template_kapat(paket, template):
    kod = json.dumps(template, ensure_ascii=False).replace("</", "<\\/")
    return TEMPLATE_RE.sub(lambda m: m.group(1) + kod + m.group(3), paket, count=1)


def tl(sayi):
    """1422 -> '₺1.422'"""
    return "₺" + f"{sayi:,}".replace(",", ".")


def tl_coz(metin):
    return int(metin.replace("₺", "").replace(".", "").strip())


def satirlari_oku(template):
    """Her fiyat satırı için dict: bolum, olcu, grup, nakit, t3, t6, t9."""
    bolum = None
    satirlar = []
    for satir in template.split("\n"):
        b = BOLUM_RE.search(satir)
        if b and satir.startswith("<sc-raw-tr>"):
            bolum = html.unescape(re.sub("<[^>]+>", "", b.group(1))).strip()
            continue
        if SATIR_RE.match(satir):
            h = [html.unescape(x[1]).strip() for x in HUCRE_RE.findall(satir)]
            satirlar.append(dict(bolum=bolum, olcu=h[0], grup=h[1],
                                 nakit=tl_coz(h[2]), t3=tl_coz(h[3]), t6=tl_coz(h[4]), t9=tl_coz(h[5])))
    return satirlar


def fiyatlari_yaz(template, fiyatlar):
    """fiyatlar: sırayla (olcu, grup, nakit, t3, t6, t9). Satır sayısı ve etiketler eşleşmeli."""
    cikti, i = [], 0
    for satir in template.split("\n"):
        if SATIR_RE.match(satir):
            olcu, grup, *degerler = fiyatlar[i]
            hucreler = HUCRE_RE.findall(satir)
            if html.unescape(hucreler[0][1]).strip() != olcu or html.unescape(hucreler[1][1]).strip() != grup:
                raise ValueError(f"{i + 1}. satır eşleşmedi: {olcu} / {grup}")
            sayac = iter(range(6))
            def degistir(m):
                k = next(sayac)
                return m.group(0) if k < 2 else m.group(1) + tl(degerler[k - 2]) + m.group(3)
            satir = HUCRE_RE.sub(degistir, satir)
            i += 1
        cikti.append(satir)
    if i != len(fiyatlar):
        raise ValueError(f"Tasarımda {i} satır var, veride {len(fiyatlar)}")
    return "\n".join(cikti)
