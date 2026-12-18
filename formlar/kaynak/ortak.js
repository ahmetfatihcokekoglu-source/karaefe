/* Karaefe sipariş / teklif formu ortak kodu. Tüm para hesapları kuruş (tam sayı) ile yapılır. */
const Form = (() => {
  const TUR = document.body.dataset.form;            // "siparis" | "teklif"
  const SATIR = +document.body.dataset.satir;
  const ANAHTAR = "karaefe_" + TUR;
  const FIRMA = "karaefe_firma";
  const ODEMELER = [["0", "Nakit"], ["3", "3 taksit"], ["6", "6 taksit"], ["9", "9 taksit"]];
  const VARSAYILAN_KOSULLAR = [
    "Fiyatlara KDV (%" + KATALOG.kdv + ") dahildir.",
    "Taksitli fiyatlar nakit fiyata taksit farkı eklenerek hesaplanmıştır: " + KATALOG.oran_metni + ".",
    "Teklif, stok durumuna göre geçerlidir; ürün ölçü ve renkleri sipariş öncesi teyit edilir.",
    "Kesim, kenar bandı ve nakliye ücretleri ayrıca belirtilmedikçe fiyata dahil değildir.",
    "Teklifin kabulü, imzalı onay ile siparişe dönüşür.",
  ].map((s, i) => (i + 1) + ". " + s).join("\n");

  const urunler = new Map(KATALOG.urunler.map((u) => [u.ad, u.f]));   // ad -> [nakit, 3, 6, 9]
  const $ = (s) => document.querySelector(s);
  const tl = new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY", minimumFractionDigits: 2 });
  const para = (kurus) => tl.format(kurus / 100);
  const kurus = (deger) => Math.round((parseFloat(String(deger).replace(",", ".")) || 0) * 100);
  const bugun = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
  const trTarih = (iso) => iso ? iso.split("-").reverse().join(".") : "";

  let durum;   // { alanlar: {...}, odeme: "0", kalemler: [{urun, aciklama, adet, birim, elle}] }

  function bosDurum() {
    return { alanlar: { no: varsayilanNo(), tarih: bugun(), gecerlilik: "7", kosullar: VARSAYILAN_KOSULLAR, iskonto: "", pesinat: "" },
             odeme: "0", kalemler: [] };
  }
  function varsayilanNo(sira) {
    const n = sira || +(localStorage.getItem(ANAHTAR + "_sayac") || 1);
    return TUR === "teklif" ? "TEK-" + new Date().getFullYear() + "-" + String(n).padStart(4, "0") : String(n).padStart(3, "0");
  }
  function sonrakiSira() {
    const m = String(durum.alanlar.no || "").match(/(\d+)\s*$/);
    const simdiki = m ? +m[1] : 0;
    const sayac = +(localStorage.getItem(ANAHTAR + "_sayac") || 1);
    const yeni = Math.max(simdiki, sayac) + 1;
    localStorage.setItem(ANAHTAR + "_sayac", yeni);
    return yeni;
  }

  /* ---------- Kurulum ---------- */
  function kur() {
    const dl = document.createElement("datalist");
    dl.id = "katalog";
    for (const u of KATALOG.urunler) { const o = document.createElement("option"); o.value = u.ad; dl.appendChild(o); }
    document.body.appendChild(dl);

    const govde = $("#kalemler tbody");
    for (let i = 0; i < SATIR; i++) {
      const tr = document.createElement("tr");
      tr.innerHTML = `<td class="no">${i + 1}</td><td><input list="katalog" data-s="urun"></td>` +
        `<td><textarea class="sig" rows="1" data-s="aciklama"></textarea></td>` +
        `<td><input type="number" min="0" step="any" data-s="adet"></td><td><input type="number" min="0" step="0.01" data-s="birim"></td><td class="tutar"></td>`;
      govde.appendChild(tr);
    }
    $("#odeme").innerHTML = ODEMELER.map(([d, ad]) =>
      `<label><input type="radio" name="odeme" value="${d}">${ad}</label>`).join("");
    if ($("#kdvOran")) $("#kdvOran").textContent = KATALOG.kdv;

    // Tarih kutuları yazdırırken tarayıcı diline bakmadan gg.aa.yyyy görünsün
    document.querySelectorAll(".sayfa input[type=date]").forEach((el) => el.insertAdjacentHTML("afterend", '<span class="tarih-baski"></span>'));

    document.addEventListener("input", degisti);
    document.addEventListener("change", degisti);

    durum = yukle();
    const hash = location.hash.match(/^#teklif=(.+)$/);
    if (hash && TUR === "siparis") teklifiAl(hash[1]);
    doldur();
    hesapla();
  }

  function yukle() {
    let d;
    try { d = JSON.parse(localStorage.getItem(ANAHTAR)); } catch (e) { d = null; }
    d = d || bosDurum();
    const firma = JSON.parse(localStorage.getItem(FIRMA) || "{}");
    Object.assign(d.alanlar, firma);
    return d;
  }
  function kaydet() {
    localStorage.setItem(ANAHTAR, JSON.stringify(durum));
    const firma = {};
    document.querySelectorAll("[data-kalici]").forEach((el) => (firma[el.dataset.k] = el.value));
    localStorage.setItem(FIRMA, JSON.stringify(firma));
  }

  function doldur() {
    document.querySelectorAll("[data-k]").forEach((el) => (el.value = durum.alanlar[el.dataset.k] ?? (el.tagName === "SELECT" ? el.options[0].value : "")));
    document.querySelectorAll("input[name=odeme]").forEach((r) => (r.checked = r.value === durum.odeme));
    satirlar().forEach((tr, i) => {
      const k = durum.kalemler[i] || {};
      for (const s of ["urun", "aciklama", "adet", "birim"]) tr.querySelector(`[data-s=${s}]`).value = k[s] ?? "";
      tr.querySelector("[data-s=birim]").classList.toggle("elle", !!k.elle);
    });
    hepsiniSigdir();
    tarihleriYaz();
  }

  const satirlar = () => [...document.querySelectorAll("#kalemler tbody tr")];
  const kalem = (i) => (durum.kalemler[i] = durum.kalemler[i] || { urun: "", aciklama: "", adet: "", birim: "", elle: false });
  const odemeSira = (o) => ODEMELER.findIndex(([d]) => d === o);

  /* Uzun yazı kutuya sığmazsa yazıyı küçült (yazdırırken kesilmesin) */
  function sigdir(el) {
    const metin = el.tagName === "INPUT" && ["text", ""].includes(el.getAttribute("type") || "");
    const kutu = el.tagName === "TEXTAREA" && el.classList.contains("sig");   // iki satıra kadar kayar
    if (!metin && !kutu) return;
    el.style.fontSize = "";
    let boy = parseFloat(getComputedStyle(el).fontSize);
    const tasiyor = () => metin ? el.scrollWidth > el.clientWidth + 1 : el.scrollHeight > el.clientHeight + 1;
    while (tasiyor() && boy > 8) { boy -= 0.5; el.style.fontSize = boy + "px"; }
    if (metin) el.scrollLeft = 0;
  }
  const tarihleriYaz = () => document.querySelectorAll(".sayfa input[type=date]").forEach((el) => (el.nextElementSibling.textContent = trTarih(el.value)));
  const hepsiniSigdir = () => document.querySelectorAll(".sayfa input, .sayfa textarea.sig").forEach(sigdir);

  /* ---------- Olaylar ---------- */
  function degisti(e) {
    const el = e.target;
    if (el.name === "odeme") {
      durum.odeme = el.value;
      satirlar().forEach((tr, i) => katalogFiyati(i, tr));
    } else if (el.dataset.k) {
      durum.alanlar[el.dataset.k] = el.value;
    } else if (el.dataset.s) {
      const tr = el.closest("tr"), i = satirlar().indexOf(tr), k = kalem(i);
      k[el.dataset.s] = el.value;
      if (el.dataset.s === "urun") { k.elle = false; katalogFiyati(i, tr); if (urunler.has(k.urun) && !k.adet) { k.adet = "1"; tr.querySelector("[data-s=adet]").value = "1"; } }
      if (el.dataset.s === "birim") { k.elle = el.value !== "" && !(urunler.has(k.urun) && kurus(el.value) === urunler.get(k.urun)[odemeSira(durum.odeme)] * 100); el.classList.toggle("elle", k.elle); }
    } else return;
    sigdir(el);
    tarihleriYaz();
    hesapla();
    kaydet();
  }

  function katalogFiyati(i, tr) {
    const k = durum.kalemler[i];
    if (!k || k.elle || !urunler.has(k.urun)) return;
    k.birim = String(urunler.get(k.urun)[odemeSira(durum.odeme)]);
    tr.querySelector("[data-s=birim]").value = k.birim;
  }

  /* ---------- Hesap ---------- */
  function birimFiyat(k, odeme) {
    if (!k.elle && urunler.has(k.urun)) return urunler.get(k.urun)[odemeSira(odeme)] * 100;
    return kurus(k.birim);
  }
  function toplamlar(odeme) {
    let ara = 0;
    const tutarlar = durum.kalemler.map((k) => {
      if (!k) return null;
      const adet = parseFloat(String(k.adet).replace(",", ".")) || 0;
      if (!adet && !k.birim) return null;
      const t = Math.round(adet * birimFiyat(k, odeme));
      ara += t;
      return t;
    });
    const oran = Math.min(Math.max(parseFloat(String(durum.alanlar.iskonto || "").replace(",", ".")) || 0, 0), 100);
    const iskonto = Math.round(ara * oran / 100);
    const genel = ara - iskonto;
    const matrah = Math.round(genel / (1 + KATALOG.kdv / 100));
    const pesinat = TUR === "siparis" ? kurus(durum.alanlar.pesinat || 0) : 0;
    return { tutarlar, ara, iskontoOrani: oran, iskonto, genel, matrah, kdv: genel - matrah, pesinat, kalan: genel - pesinat };
  }
  function taksitBol(tutar, n) {
    const aylik = Math.floor(tutar / n), son = tutar - aylik * (n - 1);
    return { aylik, son, metin: son === aylik ? `${n} × ${para(aylik)}` : `${n - 1} × ${para(aylik)} + 1 × ${para(son)}` };
  }

  function hesapla() {
    const t = toplamlar(durum.odeme);
    satirlar().forEach((tr, i) => (tr.querySelector(".tutar").textContent = t.tutarlar[i] != null ? para(t.tutarlar[i]) : ""));
    $("#araToplam").textContent = para(t.ara);
    $("#iskontoTutar").textContent = t.iskonto ? "− " + para(t.iskonto) : "";
    $("#genelToplam").textContent = para(t.genel);
    $("#matrah").textContent = para(t.matrah);
    $("#kdvTutar").textContent = para(t.kdv);
    if ($("#kalan")) $("#kalan").textContent = para(t.kalan);

    const n = +durum.odeme;
    const taban = TUR === "siparis" ? t.kalan : t.genel;
    $("#taksitBilgi").innerHTML = n > 1 && taban > 0
      ? `${TUR === "siparis" ? "Kalan" : "Toplam"} ${n} taksitte: <b>${taksitBol(taban, n).metin}</b>`
      : n === 0 ? "Nakit fiyat uygulanır." : "";

    if (TUR === "teklif") {
      $("#secenekler").innerHTML = ODEMELER.map(([d, ad]) => {
        const g = toplamlar(d).genel, nn = +d;
        const ay = nn ? Math.round(g / nn) : 0;
        return `<tr class="${d === durum.odeme ? "secili" : ""}"><td>${ad}${nn ? ` <small>(${ay * nn === g ? "" : "≈ "}${para(ay)} / ay)</small>` : ""}</td><td>${para(g)}</td></tr>`;
      }).join("");
      const gun = Math.max(parseInt(durum.alanlar.gecerlilik, 10) || 7, 1);
      const son = durum.alanlar.tarih ? new Date(durum.alanlar.tarih + "T00:00:00Z") : null;
      if (son) son.setUTCDate(son.getUTCDate() + gun);
      const sonIso = son ? son.toISOString().slice(0, 10) : "";
      const doldu = sonIso && sonIso < bugun();
      $("#sonTarih").textContent = trTarih(sonIso) + (doldu ? " — SÜRESİ DOLDU" : "");
      $("#sonTarih").style.color = doldu ? "var(--kirmizi)" : "";
      $("#gecerlilikMetni").innerHTML = `Bu teklif <b>${trTarih(durum.alanlar.tarih)}</b> tarihinden itibaren <b>${gun} gün</b> geçerlidir. Son geçerlilik tarihi: <b>${trTarih(sonIso)}</b>.`;
    }
    return t;
  }

  /* ---------- Teklif → sipariş ---------- */
  function sipariseCevir() {
    const a = durum.alanlar;
    const veri = { teklif_no: a.no, musteri_ad: a.musteri_ad, musteri_tel: a.musteri_tel, musteri_adres: a.musteri_adres,
      iskonto: a.iskonto, odeme: durum.odeme, konu: a.konu,
      kalemler: durum.kalemler.filter((k) => k && (k.urun || k.adet || k.birim)) };
    const kod = btoa(unescape(encodeURIComponent(JSON.stringify(veri))));
    window.open(KATALOG.siparis_dosyasi + "#teklif=" + kod, "_blank");
  }
  function teklifiAl(kod) {
    let v;
    try { v = JSON.parse(decodeURIComponent(escape(atob(kod)))); } catch (e) { return; }
    const firma = Object.fromEntries(Object.entries(durum.alanlar).filter(([k]) => k.startsWith("firma_")));
    durum = bosDurum();
    Object.assign(durum.alanlar, firma, { no: varsayilanNo(sonrakiSiraTeklifIcin()) });
    for (const k of ["teklif_no", "musteri_ad", "musteri_tel", "musteri_adres", "iskonto"]) durum.alanlar[k] = v[k] || "";
    durum.alanlar.notlar = (v.konu ? v.konu + " — " : "") + v.teklif_no + " numaralı tekliften çevrildi.";
    durum.odeme = v.odeme || "0";
    durum.kalemler = (v.kalemler || []).slice(0, SATIR);
    history.replaceState(null, "", location.pathname + location.search);
    kaydet();
  }
  function sonrakiSiraTeklifIcin() {
    // Kayıtlı bir sipariş taslağı varsa onun numarasından sonrakini al; yoksa sayaçtaki numarayı kullan.
    if (!localStorage.getItem(ANAHTAR)) return +(localStorage.getItem(ANAHTAR + "_sayac") || 1);
    return sonrakiSira();
  }

  /* ---------- Butonlar ---------- */
  function yeni() {
    if (!confirm((TUR === "teklif" ? "Yeni teklif" : "Yeni sipariş") + " açılsın mı? Mevcut formdaki bilgiler silinir (firma bilgileri kalır).")) return;
    const sira = sonrakiSira();
    const firma = Object.fromEntries(Object.entries(durum.alanlar).filter(([k]) => k.startsWith("firma_") || k === "hazirlayan"));
    durum = bosDurum();
    Object.assign(durum.alanlar, firma, { no: varsayilanNo(sira) });
    doldur(); hesapla(); kaydet();
  }
  function temizle() {
    if (!confirm("Form temizlensin mi? Numara ve tarih kalır.")) return;
    const { no, tarih } = durum.alanlar;
    const firma = Object.fromEntries(Object.entries(durum.alanlar).filter(([k]) => k.startsWith("firma_") || k === "hazirlayan"));
    durum = bosDurum();
    Object.assign(durum.alanlar, firma, { no, tarih });
    doldur(); hesapla(); kaydet();
  }

  kur();
  return { yeni, temizle, sipariseCevir, ozet: () => toplamlar(durum.odeme), durum: () => durum, taksitBol };
})();
