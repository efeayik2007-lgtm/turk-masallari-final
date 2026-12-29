// Türk Masalları Seçkisi - Final
// Analiz verisi data/analiz.js dosyasından geliyor (ANALIZ değişkeni).
// Bu dosya Colab çıktısıdır. Vikipedi verisi ise API ile internetten çekiliyor.

const TALE_COUNT = 12;
const ISIMLER = {};
for (let i = 1; i <= TALE_COUNT; i++) ISIMLER[i] = ANALIZ.masallar[i].baslik;

// yardımcı fonksiyonlar
function el(tag, className, text) {
  const e = document.createElement(tag);
  if (className) e.className = className;
  if (text !== undefined) e.textContent = text;
  return e;
}

function kucult(s) {
  return s.replace(/İ/g, "i").replace(/I/g, "ı").toLowerCase();
}

function sayi(n) {
  return String(n).replace(".", ",");
}

function saklaYaz(anahtar, deger) {
  try { localStorage.setItem(anahtar, deger); } catch (e) { /* tarayıcı izin vermeyebilir */ }
}
function saklaOku(anahtar) {
  try { return localStorage.getItem(anahtar); } catch (e) { return null; }
}

// hangi sayfa açık
let aktifMasal = 1;

function yonlendir() {
  const hash = location.hash.replace("#", "") || "masal-1";
  let view = "masallar";
  let parca = hash.split("/");

  if (parca[0].startsWith("masal-")) {
    const no = parseInt(parca[0].split("-")[1], 10);
    aktifMasal = no >= 1 && no <= TALE_COUNT ? no : 1;
    view = "masallar";
  } else if (parca[0] === "analiz") {
    view = "analiz";
  } else if (parca[0] === "atlas") {
    view = "atlas";
  } else if (parca[0] === "karsilastir") {
    view = "karsilastir";
    if (parca[1]) {
      const ab = parca[1].split("-").map(Number);
      if (ab.length === 2 && ab[0] >= 1 && ab[1] >= 1 && ab[0] <= TALE_COUNT && ab[1] <= TALE_COUNT) {
        cmpA.value = ab[0];
        cmpB.value = ab[1];
      }
    }
  }

  document.querySelectorAll(".view").forEach(v => { v.hidden = v.id !== "view-" + view; });
  document.querySelectorAll(".view-link").forEach(a => {
    const aktif = a.dataset.view === view;
    a.classList.toggle("active", aktif);
    if (aktif) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
  });

  if (view === "masallar") masalGoster(aktifMasal);
  if (view === "analiz") analizCiz();
  if (view === "atlas") atlasCiz();
  if (view === "karsilastir") karsilastir();
  window.scrollTo({ top: 0 });
  document.title = (view === "masallar" ? ISIMLER[aktifMasal] : view === "analiz" ? "Analiz" : view === "atlas" ? "Atlas" : "Karşılaştır")
    + " | Türk Masalları Seçkisi";
}

// hero ve selamlama
function heroDoldur() {
  const o = ANALIZ.ozet;
  const liste = [
    [o.masal, "masal"],
    [o.kelime, "kelime"],
    [o.farkli, "farklı kök kelime"],
    [sayi(o.ort_kelime), "ortalama masal uzunluğu"],
  ];
  const ul = document.getElementById("heroStats");
  liste.forEach(([deger, ad]) => {
    const li = el("li");
    li.append(el("strong", "", deger), el("span", "", ad));
    ul.append(li);
  });
}

function selamlamaKur() {
  const form = document.getElementById("greetForm");
  const input = document.getElementById("nameInput");
  const yazi = document.getElementById("welcomeText");
  const kayitli = saklaOku("masalAd");
  if (kayitli) {
    input.value = kayitli;
    yazi.textContent = "Tekrar hoş geldin " + kayitli + ", keyifli okumalar.";
  }
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    const ad = input.value.trim();
    if (ad === "") {
      yazi.textContent = "Önce adını yazmalısın.";
      input.focus();
      return;
    }
    yazi.textContent = "Hoş geldin " + ad + ", keyifli okumalar.";
    saklaYaz("masalAd", ad);
  });
}

// yan liste ve arama
function listeKur() {
  const ul = document.getElementById("taleList");
  for (let i = 1; i <= TALE_COUNT; i++) {
    const m = ANALIZ.masallar[i];
    const li = el("li");
    li.dataset.id = i;
    const b = el("button", "tale-item");
    b.type = "button";
    const no = el("span", "no", String(i).padStart(2, "0"));
    const kutu = el("span");
    kutu.append(el("span", "tt", m.baslik), el("span", "tr", m.tur));
    b.append(no, kutu);
    b.addEventListener("click", () => { location.hash = "masal-" + i; });
    li.append(b);
    ul.append(li);
  }
}

// aramada hem başlığa hem masalın metnine bakıyorum
const metinler = {};
function aramaKur() {
  document.querySelectorAll(".tale").forEach(a => {
    metinler[a.dataset.id] = kucult(a.querySelector(".tale-text").textContent);
  });
  const input = document.getElementById("searchInput");
  const tur = document.getElementById("turSelect");
  const bilgi = document.getElementById("searchInfo");

  // türleri masalların "tür" alanından topluyorum
  const turler = new Set();
  Object.values(ANALIZ.masallar).forEach(m => m.tur.split("/").forEach(t => turler.add(t.trim())));
  [...turler].sort((a, b) => a.localeCompare(b, "tr")).forEach(t => tur.append(new Option(t, t)));

  function filtrele() {
    const q = kucult(input.value.trim());
    const t = tur.value;
    let bulunan = 0;
    document.querySelectorAll("#taleList li").forEach(li => {
      const id = li.dataset.id;
      const m = ANALIZ.masallar[id];
      const aramaUyar = q === "" || kucult(m.baslik).includes(q) || kucult(m.tur).includes(q) || metinler[id].includes(q);
      const turUyar = t === "" || m.tur.split("/").map(x => x.trim()).includes(t);
      li.hidden = !(aramaUyar && turUyar);
      if (!li.hidden) bulunan++;
    });
    bilgi.textContent = q === "" && t === "" ? "" : bulunan === 0 ? "Hiç masal bulunamadı." : bulunan + " masal bulundu.";
  }
  input.addEventListener("input", filtrele);
  tur.addEventListener("change", filtrele);
}

// masal sayfası
function masalGoster(id) {
  document.querySelectorAll(".tale").forEach(a => { a.hidden = Number(a.dataset.id) !== id; });
  document.querySelectorAll(".tale-item").forEach(b => {
    const aktif = Number(b.closest("li").dataset.id) === id;
    b.classList.toggle("active", aktif);
    if (aktif) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current");
  });
  const art = document.getElementById("masal-" + id);
  sesDurdur();
  if (!art.dataset.hazir) { masalDoldur(art, id); masalAraclariKur(art, id); okunduGuncelle(); art.dataset.hazir = "1"; }
  wikiYukle(id, art.querySelector(".symbol"));
}

function masalDoldur(art, id) {
  const m = ANALIZ.masallar[id];

  // tür etiketleri
  const turUl = art.querySelector(".tur-chips");
  m.tur.split("/").forEach(t => turUl.append(el("li", "", t.trim())));

  // sayılar
  const strip = art.querySelector(".stat-strip");
  const dk = m.okuma_sn >= 60 ? Math.floor(m.okuma_sn / 60) + " dk " + (m.okuma_sn % 60) + " sn" : m.okuma_sn + " sn";
  [
    [m.kelime, "kelime"],
    [m.cumle, "cümle"],
    ["~" + dk, "okuma"],
    ["%" + sayi(m.cesitlilik), "kelime çeşitliliği"],
    ["%" + sayi(m.mis_orani), "-mış/-miş"],
  ].forEach(([d, a]) => {
    const li = el("li");
    const b = el("b", "", d);
    li.append(b, " " + a);
    strip.append(li);
  });

  // analiz kutusu
  const kutu = art.querySelector(".insights");
  kutu.append(el("h3", "", "Bu masalda öne çıkanlar"));
  kutu.append(el("p", "sub", "Colab'daki metin analizinden. Kelimeler köklerine çevrilmiş ve stop word'ler atılmış."));
  const bars = el("div", "bars");
  const enBuyuk = m.en_sik[0][1];
  m.en_sik.forEach(([k, a]) => bars.append(barSatiri(k, a, a / enBuyuk * 100, a, true)));
  kutu.append(bars);
  barlariAc(bars);
  kutu.append(el("p", "sub", "Masalı diğerlerinden ayıran anahtar kelimeler (TF-IDF):"));
  const kw = el("ul", "kw");
  m.anahtar.forEach(k => kw.append(el("li", "", k)));
  kutu.append(kw);

  const benzer = el("p", "similar");
  benzer.append("En çok benzediği masal: ");
  const btn = el("button", "link-btn", ISIMLER[m.benzer.id]);
  btn.type = "button";
  btn.addEventListener("click", () => { location.hash = "karsilastir/" + id + "-" + m.benzer.id; });
  benzer.append(btn, " (%" + sayi(m.benzer.skor) + " benzerlik). İkisini karşılaştırmak için tıkla.");
  kutu.append(benzer);

  // önceki / sonraki
  const prev = art.querySelector(".prev-btn");
  const next = art.querySelector(".next-btn");
  prev.disabled = id === 1;
  next.disabled = id === TALE_COUNT;
  prev.addEventListener("click", () => { location.hash = "masal-" + (id - 1); });
  next.addEventListener("click", () => { location.hash = "masal-" + (id + 1); });
}

function barSatiri(ad, deger, yuzde, yazi, kucuk) {
  const satir = el("div", "bar-row" + (kucuk ? " small-row" : ""));
  const label = el("span", "bar-label", ad);
  label.title = ad;
  const track = el("div", "bar-track");
  const fill = el("div", "bar-fill");
  fill.dataset.w = yuzde;
  track.append(fill);
  satir.append(label, track, el("span", "bar-val", String(yazi)));
  return satir;
}

// çubukları eklendikten sonra uzatıyorum, böylece animasyon çalışıyor
function barlariAc(kapsayici) {
  requestAnimationFrame(() => requestAnimationFrame(() => {
    kapsayici.querySelectorAll(".bar-fill").forEach(f => { f.style.width = f.dataset.w + "%"; });
  }));
}

// Vikipedi API
// Her masalın simgesini Türkçe Vikipedi'den çekiyorum.
// Önce kesin sayfa adlarını deniyorum, olmazsa arama yapıyorum.
const WIKI = {
  1: { konu: "Billur (kristal)", basliklar: ["Kristal"], ara: "kristal billur" },
  2: { konu: "Nar", basliklar: ["Nar", "Ayva"], ara: "nar meyvesi" },
  3: { konu: "Şahmeran", basliklar: ["Şahmeran"], ara: "Şahmeran" },
  4: { konu: "Bilmece", basliklar: ["Bilmece"], ara: "bilmece" },
  5: { konu: "Geyik", basliklar: ["Geyik", "Avcılık"], ara: "geyik hayvan" },
  6: { konu: "Sedef kakma", basliklar: ["Sedef kakma", "Sedef"], ara: "sedef kakma" },
  7: { konu: "Kınalı keklik", basliklar: ["Kınalı keklik"], ara: "kınalı keklik kuş" },
  8: { konu: "Nazar", basliklar: ["Nazar boncuğu", "Nazar"], ara: "nazar boncuğu" },
  9: { konu: "Padişah", basliklar: ["Padişah"], ara: "padişah" },
  10: { konu: "Çınar", basliklar: ["Doğu çınarı", "Çınar"], ara: "çınar ağacı" },
  11: { konu: "Kartal", basliklar: ["Kartal (kuş)", "Kartallar"], ara: "kartal yırtıcı kuş", ele: /ilçe|mahalle|semt|istanbul/i },
  12: { konu: "Cömertlik", basliklar: ["Cömertlik", "Cimrilik"], ara: "cömertlik" },
};

const wikiOnbellek = new Map();

async function jsonCek(url) {
  const kontrol = new AbortController();
  const zaman = setTimeout(() => kontrol.abort(), 8000);
  try {
    const cevap = await fetch(url, { signal: kontrol.signal, headers: { Accept: "application/json" } });
    if (!cevap.ok) return null;
    return await cevap.json();
  } finally {
    clearTimeout(zaman);
  }
}

function ozetAl(baslik) {
  const adres = "https://tr.wikipedia.org/api/rest_v1/page/summary/" + encodeURIComponent(baslik.replace(/ /g, "_"));
  return jsonCek(adres);
}

function ozetUygun(veri, ayar) {
  if (!veri || !veri.extract || veri.type === "disambiguation") return false;
  if (ayar.ele && ayar.ele.test((veri.description || "") + " " + veri.extract.slice(0, 160))) return false;
  return true;
}

async function wikiGetir(id) {
  const ayar = WIKI[id];
  for (const baslik of ayar.basliklar) {
    const veri = await ozetAl(baslik);
    if (ozetUygun(veri, ayar)) return veri;
  }
  // kesin başlık bulunamadı, aramayı deniyorum
  const aramaUrl = "https://tr.wikipedia.org/w/api.php?action=query&list=search&format=json&origin=*&srlimit=5&srsearch="
    + encodeURIComponent(ayar.ara);
  const sonuc = await jsonCek(aramaUrl);
  const liste = sonuc && sonuc.query ? sonuc.query.search : [];
  for (const s of liste) {
    const veri = await ozetAl(s.title);
    if (ozetUygun(veri, ayar)) return veri;
  }
  throw new Error("bulunamadı");
}

// metnin ilk iki cümlesini alıyorum
function ikiCumle(metin) {
  const temiz = metin.replace(/\s*\([^)]*\)/g, "").replace(/\s+/g, " ").trim();
  const parcalar = temiz.split(/(?<=[.!?])\s+(?=[A-ZÇĞİÖŞÜ])/);
  let kesit = parcalar.slice(0, 2).join(" ");
  if (kesit.length > 420) kesit = kesit.slice(0, 417).replace(/\s+\S*$/, "") + "…";
  return kesit;
}

function wikiCiz(kutu, id, veri) {
  kutu.replaceChildren();
  kutu.append(el("h3", "", "Masalın simgesi"));
  kutu.append(el("p", "sub", "Bilgiler Vikipedi API'sinden canlı çekildi."));
  const govde = el("div", "symbol-body");
  if (veri.thumbnail && veri.thumbnail.source) {
    const img = el("img");
    img.src = veri.thumbnail.source;
    img.alt = veri.title;
    img.loading = "lazy";
    img.addEventListener("error", () => img.remove());
    govde.append(img);
  }
  const yazi = el("div");
  yazi.append(el("p", "symbol-title", veri.title));
  if (veri.description) {
    const etiket = el("ul", "chips");
    etiket.append(el("li", "", veri.description));
    yazi.append(etiket);
  }
  yazi.append(el("p", "", ikiCumle(veri.extract)));
  const sayfa = veri.content_urls && veri.content_urls.desktop ? veri.content_urls.desktop.page : null;
  if (sayfa) {
    const a = el("a", "", "Vikipedi'de oku →");
    a.href = sayfa;
    a.target = "_blank";
    a.rel = "noopener";
    yazi.append(a);
  }
  govde.append(yazi);
  kutu.append(govde);
}

function wikiYukle(id, kutu) {
  if (wikiOnbellek.has(id)) {
    wikiCiz(kutu, id, wikiOnbellek.get(id));
    return;
  }
  if (kutu.dataset.yukleniyor) return;
  kutu.dataset.yukleniyor = "1";
  kutu.replaceChildren();
  kutu.append(el("h3", "", "Masalın simgesi"));
  kutu.append(el("p", "sub", "Vikipedi'den bilgi alınıyor…"));
  kutu.append(el("div", "skeleton"), el("div", "skeleton"));

  wikiGetir(id).then(veri => {
    wikiOnbellek.set(id, veri);
    wikiCiz(kutu, id, veri);
  }).catch(() => {
    kutu.replaceChildren();
    kutu.append(el("h3", "", "Masalın simgesi"));
    kutu.append(el("p", "state", "Vikipedi'den bilgi alınamadı. İnternet bağlantını kontrol edip tekrar deneyebilirsin."));
    const b = el("button", "btn", "Tekrar dene");
    b.type = "button";
    b.addEventListener("click", () => { delete kutu.dataset.yukleniyor; wikiYukle(id, kutu); });
    kutu.append(b);
  }).finally(() => { delete kutu.dataset.yukleniyor; });
}

// analiz sayfası
let analizCizildi = false;

function analizCiz() {
  if (!analizCizildi) {
    analizCizildi = true;
    const o = ANALIZ.ozet;
    const kartlar = [
      [o.masal, "masal"],
      [o.kelime, "toplam kelime"],
      [o.temiz, "temizlikten sonra kalan kelime"],
      [o.farkli, "farklı kök kelime"],
    ];
    const ul = document.getElementById("statCards");
    kartlar.forEach(([d, a]) => {
      const li = el("li");
      li.append(el("strong", "", d), el("span", "", a));
      ul.append(li);
    });

    const en = ANALIZ.genel_en_sik.slice(0, 15);
    const topBars = document.getElementById("topBars");
    en.forEach(([k, a]) => topBars.append(barSatiri(k, a, a / en[0][1] * 100, a)));

    document.getElementById("metricSelect").addEventListener("change", metrikCiz);
    isiHaritasiCiz();
  }
  metrikCiz();
  barlariAc(document.getElementById("topBars"));
}

function metrikCiz() {
  const alan = document.getElementById("metricSelect").value;
  const kutu = document.getElementById("metricBars");
  kutu.replaceChildren();
  const liste = Object.entries(ANALIZ.masallar)
    .map(([id, m]) => ({ id: Number(id), ad: m.baslik, d: m[alan] }))
    .sort((a, b) => b.d - a.d);
  const enBuyuk = liste[0].d;
  const onek = alan === "cesitlilik" || alan === "mis_orani" ? "%" : "";
  liste.forEach(x => {
    const satir = barSatiri(x.ad, x.d, x.d / enBuyuk * 100, onek + sayi(x.d));
    satir.classList.add("link");
    satir.title = "Masalı aç";
    satir.addEventListener("click", () => { location.hash = "masal-" + x.id; });
    kutu.append(satir);
  });
  barlariAc(kutu);
}

function isiHaritasiCiz() {
  const harita = document.getElementById("heatmap");
  const M = ANALIZ.benzerlik;
  harita.append(el("span", "hm-head"));
  for (let j = 1; j <= TALE_COUNT; j++) harita.append(el("span", "hm-head", String(j)));
  const enYuksek = 0.2;
  for (let i = 0; i < TALE_COUNT; i++) {
    const bas = el("span", "hm-head", String(i + 1));
    bas.title = ISIMLER[i + 1];
    harita.append(bas);
    for (let j = 0; j < TALE_COUNT; j++) {
      let hucre;
      if (i === j) {
        hucre = el("span", "hm-cell self");
        hucre.setAttribute("aria-hidden", "true");
      } else {
        hucre = el("button", "hm-cell");
        hucre.type = "button";
        const v = M[i][j];
        hucre.textContent = v.toFixed(2).replace("0.", ".");
        // renkleri tema fark etmeden sabit veriyorum, böylece yazı her zaman okunuyor
        const t = Math.min(v / enYuksek, 1);
        const karis = (c1, c2, k) => c1.map((x, n) => Math.round(x + (c2[n] - x) * k)).join(",");
        if (t < 0.55) {
          hucre.style.background = "rgb(" + karis([16, 29, 35], [10, 95, 124], t / 0.55) + ")";
          hucre.style.color = "#ffffff";
        } else {
          hucre.style.background = "rgb(" + karis([0, 168, 214], [0, 200, 255], (t - 0.55) / 0.45) + ")";
          hucre.style.color = "#00121a";
        }
        hucre.title = ISIMLER[i + 1] + " ve " + ISIMLER[j + 1] + ": %" + sayi((v * 100).toFixed(1));
        hucre.setAttribute("aria-label", hucre.textContent + " " + hucre.title);
        hucre.addEventListener("click", () => { location.hash = "karsilastir/" + (i + 1) + "-" + (j + 1); });
      }
      harita.append(hucre);
    }
  }
}

// karşılaştırma aracı
const cmpA = document.getElementById("cmpA");
const cmpB = document.getElementById("cmpB");

function cmpKur() {
  for (let i = 1; i <= TALE_COUNT; i++) {
    cmpA.append(new Option(i + ". " + ISIMLER[i], i));
    cmpB.append(new Option(i + ". " + ISIMLER[i], i));
  }
  cmpA.value = 4;
  cmpB.value = 9;
  [cmpA, cmpB].forEach(s => s.addEventListener("change", () => {
    history.replaceState(null, "", "#karsilastir/" + cmpA.value + "-" + cmpB.value);
    karsilastir();
  }));
  document.getElementById("cmpSwap").addEventListener("click", () => {
    const t = cmpA.value;
    cmpA.value = cmpB.value;
    cmpB.value = t;
    history.replaceState(null, "", "#karsilastir/" + cmpA.value + "-" + cmpB.value);
    karsilastir();
  });
}

function kelimeKutusu(baslik, alt, kelimeler, sinif) {
  const kutu = el("div", "cmp-col" + (sinif ? " " + sinif : ""));
  kutu.append(el("h3", "", baslik), el("p", "sub", alt));
  if (kelimeler.length === 0) {
    kutu.append(el("p", "muted small", "Ortak kelime yok."));
    return kutu;
  }
  const ul = el("ul", "word-list");
  kelimeler.slice(0, 40).forEach(k => ul.append(el("li", "", k)));
  kutu.append(ul);
  if (kelimeler.length > 40) kutu.append(el("p", "muted small", "… ve " + (kelimeler.length - 40) + " kelime daha"));
  return kutu;
}

function karsilastir() {
  const a = Number(cmpA.value);
  const b = Number(cmpB.value);
  const sonuc = document.getElementById("cmpResult");
  sonuc.replaceChildren();
  const A = ANALIZ.masallar[a];
  const B = ANALIZ.masallar[b];

  if (a === b) {
    sonuc.append(el("p", "muted", "Aynı masalı seçtin, farklı iki masal seç."));
    return;
  }

  const kumeA = new Set(A.kelimeler);
  const kumeB = new Set(B.kelimeler);
  const ortak = A.kelimeler.filter(k => kumeB.has(k));
  const sadeceA = A.kelimeler.filter(k => !kumeB.has(k));
  const sadeceB = B.kelimeler.filter(k => !kumeA.has(k));
  const birlesim = new Set([...A.kelimeler, ...B.kelimeler]).size;
  const jaccard = birlesim ? ortak.length / birlesim * 100 : 0;
  const kosinus = ANALIZ.benzerlik[a - 1][b - 1] * 100;

  const ust = el("div", "cmp-top");
  [
    ["%" + sayi(kosinus.toFixed(1)), "benzerlik (TF-IDF, kosinüs)"],
    [ortak.length, "ortak kelime"],
    ["%" + sayi(jaccard.toFixed(1)), "ortak kelime oranı (Jaccard)"],
  ].forEach(([d, ad]) => {
    const kart = el("div", "cmp-col");
    kart.append(el("strong", "", d), el("p", "muted small", ad));
    kart.querySelector("strong").style.cssText = "font-family:var(--serif);font-size:1.8rem;color:var(--accent)";
    ust.append(kart);
  });
  sonuc.append(ust);

  // sayıları yan yana koyuyorum
  const tablo = el("div", "cmp-col");
  tablo.append(el("h3", "", "Sayılarla"));
  const g = el("div", "cmp-metrics");
  g.append(el("span", "h", ""), el("span", "h n", A.baslik), el("span", "h n", B.baslik));
  [
    ["Kelime sayısı", A.kelime, B.kelime],
    ["Cümle sayısı", A.cumle, B.cumle],
    ["Kelime çeşitliliği", "%" + sayi(A.cesitlilik), "%" + sayi(B.cesitlilik)],
    ["-mış/-miş oranı", "%" + sayi(A.mis_orani), "%" + sayi(B.mis_orani)],
    ["En sık kelime", A.en_sik[0][0], B.en_sik[0][0]],
    ["Anahtar kelimeler", A.anahtar.slice(0, 3).join(", "), B.anahtar.slice(0, 3).join(", ")],
  ].forEach(([ad, x, y]) => g.append(el("span", "", ad), el("span", "n", String(x)), el("span", "n", String(y))));
  tablo.append(g);
  sonuc.append(tablo);

  const sutunlar = el("div", "cmp-cols");
  sutunlar.append(
    kelimeKutusu("Ortak kelimeler", ortak.length + " kelime iki masalda da geçiyor", ortak, "shared"),
    kelimeKutusu("Sadece " + A.baslik, sadeceA.length + " kelime", sadeceA),
    kelimeKutusu("Sadece " + B.baslik, sadeceB.length + " kelime", sadeceB)
  );
  sonuc.append(sutunlar);

  const alt = el("p", "muted small");
  alt.append("Masalları okumak için: ");
  [a, b].forEach((id, k) => {
    const link = el("a", "", ISIMLER[id]);
    link.href = "#masal-" + id;
    alt.append(link);
    if (k === 0) alt.append(" · ");
  });
  sonuc.append(alt);
}

// tema, yazı boyutu, ilerleme çubuğu
function ayarlarKur() {
  const temaBtn = document.getElementById("themeBtn");
  function temaYaz() {
    temaBtn.textContent = document.body.classList.contains("light-theme") ? "Karanlık Mod" : "Aydınlık Mod";
  }
  if (saklaOku("masalTema") === "acik") document.body.classList.add("light-theme");
  temaYaz();
  temaBtn.addEventListener("click", () => {
    document.body.classList.toggle("light-theme");
    saklaYaz("masalTema", document.body.classList.contains("light-theme") ? "acik" : "koyu");
    temaYaz();
  });

  let boyut = parseFloat(saklaOku("masalBoyut")) || 1.125;
  function boyutYaz() { document.documentElement.style.setProperty("--base-font-size", boyut + "rem"); }
  boyutYaz();
  document.getElementById("fontUpBtn").addEventListener("click", () => {
    if (boyut < 1.5) { boyut = Math.round((boyut + 0.1) * 100) / 100; boyutYaz(); saklaYaz("masalBoyut", boyut); }
  });
  document.getElementById("fontDownBtn").addEventListener("click", () => {
    if (boyut > 0.95) { boyut = Math.round((boyut - 0.1) * 100) / 100; boyutYaz(); saklaYaz("masalBoyut", boyut); }
  });

  const cubuk = document.getElementById("progress");
  window.addEventListener("scroll", () => {
    const toplam = document.documentElement.scrollHeight - window.innerHeight;
    cubuk.style.width = toplam > 0 ? (window.scrollY / toplam * 100) + "%" : "0";
  }, { passive: true });

  // ok tuşlarıyla masal değiştirme
  document.addEventListener("keydown", e => {
    const yaziyor = /INPUT|SELECT|TEXTAREA/.test((document.activeElement || {}).tagName || "");
    if (yaziyor || e.altKey || e.ctrlKey || e.metaKey) return;
    if (document.getElementById("view-masallar").hidden) return;
    if (e.key === "ArrowLeft" && aktifMasal > 1) location.hash = "masal-" + (aktifMasal - 1);
    if (e.key === "ArrowRight" && aktifMasal < TALE_COUNT) location.hash = "masal-" + (aktifMasal + 1);
  });
}

// yeni: çizim sahneleri, okundu takibi, sesli okuma, işaretleme
let okunanlar = [];
try { okunanlar = JSON.parse(saklaOku("okunan") || "[]"); } catch (e) { okunanlar = []; }

function okunduGuncelle() {
  document.querySelectorAll("#taleList li").forEach(li => {
    li.classList.toggle("okundu", okunanlar.includes(Number(li.dataset.id)));
  });
  const say = document.getElementById("okunduSay");
  if (say) say.textContent = okunanlar.length + " / " + TALE_COUNT + " masal okundu";
  document.querySelectorAll(".okundu-btn").forEach(b => {
    const id = Number(b.closest(".tale").dataset.id);
    const ok = okunanlar.includes(id);
    b.setAttribute("aria-pressed", ok ? "true" : "false");
    b.textContent = ok ? "✓ Okundu" : "Okudum olarak işaretle";
  });
}

function okunduDegistir(id) {
  const i = okunanlar.indexOf(id);
  if (i >= 0) okunanlar.splice(i, 1); else okunanlar.push(id);
  saklaYaz("okunan", JSON.stringify(okunanlar));
  okunduGuncelle();
}

function sesDurdur() {
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  document.querySelectorAll(".ses-btn").forEach(b => { b.textContent = "▶ Sesli oku"; b.setAttribute("aria-pressed", "false"); });
}

function sesliOku(art, btn) {
  if (!("speechSynthesis" in window)) { btn.textContent = "Tarayıcın sesli okumayı desteklemiyor"; btn.disabled = true; return; }
  if (btn.getAttribute("aria-pressed") === "true") { sesDurdur(); return; }
  sesDurdur();
  const ps = Array.from(art.querySelectorAll(".tale-text p"));
  const sesler = window.speechSynthesis.getVoices().filter(v => v.lang && v.lang.toLowerCase().startsWith("tr"));
  ps.forEach((p, i) => {
    const u = new SpeechSynthesisUtterance(p.textContent);
    u.lang = "tr-TR";
    if (sesler[0]) u.voice = sesler[0];
    u.rate = 0.95;
    u.onstart = () => { ps.forEach(x => x.classList.remove("okunuyor")); p.classList.add("okunuyor"); };
    if (i === ps.length - 1) u.onend = () => { ps.forEach(x => x.classList.remove("okunuyor")); sesDurdur(); };
    window.speechSynthesis.speak(u);
  });
  btn.textContent = "■ Durdur";
  btn.setAttribute("aria-pressed", "true");
}

function kelimeIsaretle(art, id) {
  const set = new Set(ANALIZ.masallar[id].isaretli || []);
  art.querySelectorAll(".tale-text p").forEach(p => {
    const parcalar = p.textContent.split(/([A-Za-zÇĞİÖŞÜâîûçğıöşü]+)/);
    p.textContent = "";
    parcalar.forEach(x => {
      if (set.has(kucult(x))) p.append(el("mark", "kw-i", x)); else p.append(document.createTextNode(x));
    });
  });
}

function masalAraclariKur(art, id) {
  const fig = art.querySelector(".tale-fig");
  const sahne = fig.querySelector(".sahne-kutu");
  sahne.innerHTML = sahneSvg(id);
  art.querySelector(".ses-btn").addEventListener("click", e => sesliOku(art, e.currentTarget));
  const isaret = art.querySelector(".isaret-btn");
  let hazir = false;
  isaret.addEventListener("click", () => {
    if (!hazir) { kelimeIsaretle(art, id); hazir = true; }
    const acik = art.classList.toggle("isaret-acik");
    isaret.setAttribute("aria-pressed", acik ? "true" : "false");
    isaret.textContent = acik ? "İşaretleri kaldır" : "Anahtar kelimeleri işaretle";
  });
  art.querySelector(".okundu-btn").addEventListener("click", () => okunduDegistir(id));
  // sayfanın sonuna gelen masalı okundu say
  const nav = art.querySelector(".tale-nav");
  if ("IntersectionObserver" in window) {
    const g = new IntersectionObserver(es => {
      es.forEach(en => { if (en.isIntersecting && !okunanlar.includes(id)) okunduDegistir(id); });
    }, { threshold: 1 });
    g.observe(nav);
  }
}

function heroKur() {
  const gok = document.querySelector(".hero-gok");
  if (gok) {
    const r = tohumlu(77);
    let h = '<defs><linearGradient id="hg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c1030"/><stop offset="1" stop-color="#0c1030" stop-opacity="0"/></linearGradient></defs><rect width="800" height="300" fill="url(#hg)"/>';
    for (let i = 0; i < 70; i++) h += '<circle class="tw" cx="' + (r() * 800).toFixed(0) + '" cy="' + (r() * 260).toFixed(0) + '" r="' + (0.7 + r() * 1.5).toFixed(1) + '" fill="#fff" style="animation-delay:' + (r() * 4).toFixed(1) + 's"/>';
    h += '<circle cx="690" cy="70" r="40" fill="#00c8ff" opacity=".10"/><circle cx="690" cy="70" r="22" fill="#d7f4ff"/>';
    gok.innerHTML = h;
  }
  document.getElementById("rastgeleBtn").addEventListener("click", () => {
    let n;
    do { n = 1 + Math.floor(Math.random() * TALE_COUNT); } while (n === aktifMasal);
    location.hash = "masal-" + n;
  });
  document.getElementById("gununMasali").addEventListener("click", () => {
    const gun = Math.floor(Date.now() / 86400000);
    location.hash = "masal-" + (gun % TALE_COUNT + 1);
  });
  okunduGuncelle();
}

// başlat
heroDoldur();
heroKur();
selamlamaKur();
listeKur();
aramaKur();
cmpKur();
ayarlarKur();
window.addEventListener("hashchange", yonlendir);
yonlendir();
