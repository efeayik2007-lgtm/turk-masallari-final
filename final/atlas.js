// Atlas sayfası: hayvanlar, kelime bulutu, karakterler, ağ, yüzler.
// Veriler data/analiz.js dosyasından (Colab çıktısı) geliyor.
// Bu dosya script.js'den önce yükleniyor, o yüzden el() gibi yardımcıları sadece çağrılınca kullanıyorum.

const SVGNS = "http://www.w3.org/2000/svg";

function svgEl(tag, attrs, text) {
  const e = document.createElementNS(SVGNS, tag);
  for (const k in (attrs || {})) e.setAttribute(k, attrs[k]);
  if (text !== undefined) e.textContent = text;
  return e;
}

function htmlEl(tag, className, text) {
  const e = document.createElement(tag);
  if (className) e.className = className;
  if (text !== undefined) e.textContent = text;
  return e;
}

// basit çizimler
// Hayvanlar: 100x100 kutuda
const HAYVAN_RESIM = {
  kus: '<ellipse cx="46" cy="58" rx="28" ry="17" class="a"/><circle cx="72" cy="42" r="11" class="a"/><path class="y" d="M82 41 L96 45 L82 49Z"/><path class="w" d="M30 52 Q44 26 66 54 Q48 66 30 52Z"/><path class="a" d="M20 62 L2 74 L24 70Z"/><circle cx="75" cy="40" r="2" class="d"/><path class="l" d="M44 75 V90 M54 74 V90"/>',
  serce: '<ellipse cx="46" cy="58" rx="24" ry="16" class="a"/><circle cx="68" cy="44" r="10" class="a"/><path class="y" d="M77 43 L88 46 L77 49Z"/><path class="w" d="M32 54 Q44 36 60 56 Q46 64 32 54Z"/><path class="a" d="M24 62 L8 70 L26 68Z"/><circle cx="71" cy="42" r="2" class="d"/><path class="l" d="M44 74 V88 M52 73 V88"/>',
  kartal: '<path class="a" d="M50 50 L2 22 Q12 52 30 64Z"/><path class="a" d="M50 50 L98 22 Q88 52 70 64Z"/><ellipse cx="50" cy="62" rx="12" ry="20" class="w"/><circle cx="50" cy="38" r="9" class="w"/><path class="y" d="M50 40 L56 48 L46 46Z"/><circle cx="47" cy="36" r="2" class="d"/><path class="a" d="M44 80 L50 96 L56 80Z"/>',
  geyik: '<ellipse cx="50" cy="58" rx="26" ry="14" class="a"/><path class="a" d="M70 52 L80 30 L90 34 L82 58Z"/><ellipse cx="86" cy="30" rx="8" ry="6" class="a"/><path class="l" d="M30 68 V92 M40 70 V92 M62 70 V92 M72 68 V92"/><path class="l" d="M82 24 L78 6 M78 14 L70 10 M88 24 L94 6 M92 14 L99 10"/><circle cx="88" cy="29" r="1.8" class="d"/><path class="a" d="M24 54 L16 48 L26 60Z"/>',
  yilan: '<path class="sn" d="M12 78 Q26 52 40 74 T68 66 T88 40"/><circle cx="90" cy="34" r="8" class="a"/><circle cx="92" cy="32" r="1.8" class="d"/><path class="r" d="M96 36 L99 40 M96 36 L100 34"/>',
  deve: '<ellipse cx="46" cy="56" rx="26" ry="13" class="a"/><circle cx="36" cy="40" r="9" class="a"/><circle cx="56" cy="40" r="9" class="a"/><path class="a" d="M68 52 L78 28 L88 30 L82 56Z"/><ellipse cx="86" cy="28" rx="8" ry="5" class="a"/><path class="l" d="M28 66 V92 M38 68 V92 M56 68 V92 M66 66 V92"/><circle cx="88" cy="26" r="1.6" class="d"/>',
  at: '<ellipse cx="46" cy="58" rx="27" ry="14" class="a"/><path class="a" d="M64 52 L74 24 L86 28 L80 56Z"/><path class="a" d="M74 24 L84 20 L92 32 L84 34Z"/><path class="w" d="M70 26 Q64 40 62 52 L68 50 Q70 38 74 28Z"/><path class="l" d="M26 68 V92 M36 70 V92 M58 70 V92 M68 68 V92"/><path class="a" d="M20 52 Q8 56 12 80 Q18 64 24 60Z"/><circle cx="84" cy="27" r="1.6" class="d"/>',
  esek: '<ellipse cx="46" cy="58" rx="27" ry="14" class="a"/><path class="a" d="M64 52 L72 30 L84 34 L80 56Z"/><ellipse cx="82" cy="34" rx="10" ry="7" class="a"/><path class="a" d="M72 28 L68 10 L76 22Z M80 26 L82 8 L86 24Z"/><path class="l" d="M26 68 V92 M36 70 V92 M58 70 V92 M68 68 V92"/><path class="l" d="M20 54 Q12 60 16 74"/><circle cx="84" cy="32" r="1.6" class="d"/>',
  balik: '<ellipse cx="46" cy="50" rx="32" ry="20" class="a"/><path class="a" d="M74 50 L98 32 L98 68Z"/><path class="w" d="M30 46 Q42 36 54 46 Q42 56 30 46Z"/><circle cx="26" cy="46" r="3" class="d"/><path class="w" d="M44 30 L52 18 L58 32Z"/>',
};
const HAYVAN_ESLE = { kuş: "kus", keklik: "kus", serçe: "serce", kartal: "kartal", geyik: "geyik", yılan: "yilan", deve: "deve", at: "at", eşek: "esek", balık: "balik" };

// Karakterler: 100x130 kutuda, yuvarlak çerçeve yok
const KARAKTER_RESIM = {
  "Prenses": '<path class="a" d="M50 56 L20 126 H80Z"/><path class="w" d="M42 100 Q50 108 58 100 L62 126 H38Z" opacity=".35"/><path class="lw" d="M36 72 L22 96 M64 72 L78 96"/><circle class="s" cx="50" cy="36" r="14"/><path class="h" d="M35 34 Q50 8 65 34 Q66 46 62 58 L57 40 Q50 32 43 40 L38 58 Q34 46 35 34Z"/><path class="y" d="M38 22 L40 8 L46 18 L50 5 L54 18 L60 8 L62 22Z"/><circle cx="45" cy="38" r="1.6" class="d"/><circle cx="55" cy="38" r="1.6" class="d"/>',
  "Şahmeran": '<path class="sn" d="M50 70 Q20 84 38 102 T58 118 T84 108"/><circle class="s" cx="50" cy="34" r="13"/><path class="h" d="M36 34 Q50 8 64 34 Q64 52 58 64 L54 40 Q50 32 46 40 L42 64 Q36 52 36 34Z"/><path class="a" d="M38 54 Q50 50 62 54 L58 76 Q50 82 42 76Z"/><path class="y" d="M40 22 L42 10 L47 19 L50 8 L53 19 L58 10 L60 22Z"/><circle cx="45" cy="36" r="1.6" class="d"/><circle cx="55" cy="36" r="1.6" class="d"/><circle cx="46" cy="96" r="2" class="y"/><circle cx="60" cy="108" r="2" class="y"/>',
  "Köylü Kızı": '<path class="a" d="M50 56 L26 124 H74Z"/><path class="w" d="M42 72 H58 L62 124 H38Z" opacity=".85"/><path class="lw" d="M38 72 L26 98 M62 72 L74 94"/><rect class="y" x="68" y="88" width="16" height="14" rx="2"/><path class="d2" d="M76 88 V102 M68 95 H84"/><circle class="s" cx="50" cy="36" r="14"/><path class="w" d="M34 38 Q34 12 50 12 Q66 12 66 38 Q60 28 50 28 Q40 28 34 38Z"/><circle cx="45" cy="38" r="1.6" class="d"/><circle cx="55" cy="38" r="1.6" class="d"/>',
  "Avcı Ahmet": '<rect class="a" x="32" y="52" width="36" height="48" rx="8"/><path class="l" d="M42 100 V126 M58 100 V126"/><path class="lw" d="M32 62 L18 86 M68 62 L80 78"/><circle class="s" cx="50" cy="36" r="14"/><path class="b" d="M30 30 H70 L62 12 H38Z"/><path class="b" d="M26 32 H74 V36 H26Z"/><path class="bw" d="M86 40 Q104 74 86 108"/><path class="l" d="M86 40 L86 108"/><circle cx="45" cy="38" r="1.6" class="d"/><circle cx="55" cy="38" r="1.6" class="d"/>',
  "Cüce Padişah": '<path class="y" d="M50 76 L26 126 H74Z"/><path class="a" d="M36 96 H64 V104 H36Z"/><path class="lw" d="M36 90 L24 108 M64 90 L76 108"/><circle class="s" cx="50" cy="58" r="14"/><path class="w" d="M36 62 Q50 92 64 62 Q64 74 50 82 Q36 74 36 62Z"/><ellipse class="w" cx="50" cy="42" rx="20" ry="11"/><circle class="a" cx="50" cy="38" r="4"/><path class="y" d="M50 22 L52 32 L48 32Z"/><circle cx="45" cy="58" r="1.6" class="d"/><circle cx="55" cy="58" r="1.6" class="d"/>',
  "Keklik": '<ellipse cx="50" cy="78" rx="30" ry="22" class="a"/><circle cx="74" cy="52" r="13" class="a"/><path class="y" d="M85 50 L100 55 L85 59Z"/><path class="w" d="M30 70 Q48 38 72 76 Q50 90 30 70Z"/><path class="a" d="M22 88 L2 100 L28 96Z"/><circle cx="77" cy="50" r="2.4" class="d"/><path class="r2" d="M46 98 V120 M58 98 V120"/><path class="r2" d="M40 120 H50 M52 120 H62"/>',
  "Kartal": '<path class="a" d="M50 56 L2 28 Q12 66 32 80Z"/><path class="a" d="M50 56 L98 28 Q88 66 68 80Z"/><ellipse cx="50" cy="76" rx="13" ry="24" class="w"/><circle cx="50" cy="42" r="11" class="w"/><path class="y" d="M50 44 L58 54 L44 50Z"/><circle cx="46" cy="40" r="2.2" class="d"/><path class="a" d="M43 98 L50 122 L57 98Z"/>',
  "Cimri": '<rect class="a" x="32" y="54" width="36" height="52" rx="8"/><path class="l" d="M42 106 V126 M58 106 V126"/><path class="lw" d="M32 64 L24 90 M68 64 L78 88"/><circle class="s" cx="50" cy="38" r="14"/><path class="d2" d="M34 28 H66 Q66 18 50 18 Q34 18 34 28Z"/><circle class="y" cx="82" cy="98" r="14"/><path class="d2" d="M76 98 H88 M82 91 V105"/><path class="bw" d="M70 80 L78 86"/><circle cx="45" cy="40" r="1.6" class="d"/><circle cx="55" cy="40" r="1.6" class="d"/><path class="d2" d="M44 48 Q50 44 56 48"/>',
};

function ciz(rengiBilgi, ic, boyut) {
  const s = svgEl("svg", { viewBox: rengiBilgi, width: boyut, height: boyut, "aria-hidden": "true", class: "fig" });
  s.innerHTML = ic;
  return s;
}

// hayvanlar
function hayvanlariCiz() {
  const ul = document.getElementById("animalGrid");
  ul.replaceChildren();
  const liste = ANALIZ.hayvanlar;
  const enCok = liste[0].adet;
  liste.forEach(h => {
    const boyut = Math.round(56 + (h.adet / enCok) * 70);
    const li = htmlEl("li", "animal");
    const kutu = htmlEl("div", "animal-pic");
    kutu.append(ciz("0 0 100 100", HAYVAN_RESIM[HAYVAN_ESLE[h.ad]], boyut));
    li.append(kutu, htmlEl("strong", "", h.ad), htmlEl("span", "muted small", h.adet + " kez"));
    const m = htmlEl("span", "muted small");
    m.append("Masal ");
    h.masallar.forEach((id, i) => {
      const a = htmlEl("a", "", String(id));
      a.href = "#masal-" + id;
      a.title = ISIMLER[id];
      m.append(a);
      if (i < h.masallar.length - 1) m.append(", ");
    });
    li.append(m);
    ul.append(li);
  });
}

// figüre dönüşen kelime bulutu
const SEKILLER = {
  kus(c) {
    c.beginPath(); c.ellipse(290, 250, 130, 78, -0.12, 0, 7); c.fill();
    c.beginPath(); c.arc(420, 170, 50, 0, 7); c.fill();
    c.beginPath(); c.moveTo(455, 150); c.lineTo(560, 185); c.lineTo(455, 205); c.fill();
    c.beginPath(); c.moveTo(220, 220); c.quadraticCurveTo(170, 60, 90, 20); c.lineTo(110, 110); c.quadraticCurveTo(200, 200, 380, 235); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(190, 250); c.lineTo(20, 350); c.lineTo(60, 250); c.lineTo(30, 205); c.closePath(); c.fill();
    c.fillRect(270, 310, 16, 70); c.fillRect(325, 305, 16, 75);
    c.fillRect(250, 372, 60, 12); c.fillRect(305, 372, 60, 12);
  },
  agac(c) {
    [[300, 125, 90], [215, 175, 72], [385, 175, 72], [300, 205, 82], [250, 110, 60], [350, 110, 60]].forEach(a => {
      c.beginPath(); c.arc(a[0], a[1], a[2], 0, 7); c.fill();
    });
    c.fillRect(272, 240, 56, 150);
    c.beginPath(); c.moveTo(272, 390); c.lineTo(220, 395); c.lineTo(272, 350); c.fill();
    c.beginPath(); c.moveTo(328, 390); c.lineTo(380, 395); c.lineTo(328, 350); c.fill();
  },
  saray(c) {
    c.fillRect(170, 190, 260, 195);
    c.fillRect(125, 140, 60, 245); c.fillRect(415, 140, 60, 245); c.fillRect(268, 105, 64, 100);
    [[125, 140, 60], [415, 140, 60], [268, 105, 64]].forEach(t => {
      c.beginPath(); c.moveTo(t[0] - 8, t[1]); c.lineTo(t[0] + t[2] / 2, t[1] - 70); c.lineTo(t[0] + t[2] + 8, t[1]); c.fill();
    });
  },
};

const morph = { kelimeler: [], sekil: "kus", acik: false, hazir: false, spanlar: [], boyut: [0, 0] };

function sekilMaske(ad) {
  const cv = document.createElement("canvas");
  cv.width = 600; cv.height = 400;
  const c = cv.getContext("2d");
  c.fillStyle = "#000";
  SEKILLER[ad](c);
  const veri = c.getImageData(0, 0, 600, 400).data;
  return (x, y) => x >= 0 && y >= 0 && x < 600 && y < 400 && veri[(Math.floor(y) * 600 + Math.floor(x)) * 4 + 3] > 128;
}

function sekilNoktalari(ad, adet) {
  const cv = document.createElement("canvas");
  cv.width = 600; cv.height = 400;
  const c = cv.getContext("2d");
  c.fillStyle = "#000";
  SEKILLER[ad](c);
  const veri = c.getImageData(0, 0, 600, 400).data;
  const icerde = (x, y) => x >= 0 && y >= 0 && x < 600 && y < 400 && veri[(Math.floor(y) * 600 + Math.floor(x)) * 4 + 3] > 128;
  const adaylar = [];
  for (let y = 6; y < 400; y += 4) for (let x = 6; x < 600; x += 4) if (icerde(x, y)) adaylar.push([x, y]);
  // aynı sonucu versin diye sabit sayılarla karıştırıyorum
  let tohum = 7;
  const rnd = () => { tohum = (tohum * 16807) % 2147483647; return tohum / 2147483647; };
  for (let i = adaylar.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [adaylar[i], adaylar[j]] = [adaylar[j], adaylar[i]]; }
  for (let d = 26; d >= 6; d -= 1) {
    const secilen = [];
    for (const p of adaylar) {
      if (secilen.every(q => (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2 >= d * d)) secilen.push(p);
    }
    if (secilen.length >= adet) return secilen.slice(0, adet).map(p => [p[0] / 600, p[1] / 400]);
    if (d === 6) return secilen.map(p => [p[0] / 600, p[1] / 400]);
  }
  return [];
}

let KOPYA = 4;   // şekilde kelimeler 3 kez tekrar ediyor ki şekil belli olsun

function bulutKur() {
  const kap = document.getElementById("morphCloud");
  kap.replaceChildren();
  morph.kelimeler = ANALIZ.bulut_kelimeleri;
  const enCok = morph.kelimeler[0][1];
  const genis = kap.clientWidth || 700;
  const kucuk = genis < 520;
  KOPYA = kucuk ? 2 : 4;
  morph.spanlar = [];
  for (let c = 0; c < KOPYA; c++) {
    morph.kelimeler.forEach(([k, a]) => {
      const s = htmlEl("span", "mw" + (c > 0 ? " extra" : ""), k);
      s.style.fontSize = ((kucuk ? 11 : 14) + (a / enCok) * (kucuk ? 14 : 24)).toFixed(1) + "px";
      s.style.opacity = c > 0 ? 0 : (0.6 + 0.4 * a / enCok).toFixed(2);
      s.dataset.puan = a;
      s.setAttribute("aria-hidden", c > 0 ? "true" : "false");
      kap.append(s);
      morph.spanlar.push(s);
    });
  }
  morph.hazir = true;
  morphKonum();
}

function morphKonum() {
  const kap = document.getElementById("morphCloud");
  const W = kap.clientWidth, H = kap.clientHeight;
  const n = morph.kelimeler.length;
  const toplam = morph.spanlar.length;
  const bulut = morph.kelimeler.map((_, i) => {
    const r = Math.sqrt(i / n), t = i * 2.39996;
    return [0.5 + 0.43 * r * Math.cos(t), 0.5 + 0.42 * r * Math.sin(t)];
  });
  const bilgi = document.getElementById("morphInfo");
  let konum = morph.spanlar.map((_, i) => bulut[i % n]);
    const gizli = new Set();
  let olcekler = null;
  if (morph.acik) {
    // Kelimeleri satır satır şeklin içine diziyorum (satırdaki boşluğa sığdığı kadar)
    const icerde = sekilMaske(morph.sekil);
    const olc = Math.min(W / 600, H / 400) * 0.96;
    const ox = W / 2 - 300 * olc, oy = H / 2 - 200 * olc;
    const satirH = 17, yaziPx = 12.5;
    let tohum = 11;
    const rnd = () => { tohum = (tohum * 16807) % 2147483647; return tohum / 2147483647; };
    const kuyruk = morph.spanlar.map((_, i) => i);
    for (let i = kuyruk.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [kuyruk[i], kuyruk[j]] = [kuyruk[j], kuyruk[i]]; }
    olcekler = morph.spanlar.map(sp => yaziPx / parseFloat(sp.style.fontSize));
    const genislik = morph.spanlar.map((sp, i) => sp.offsetWidth * olcekler[i]);
    const yeni = [];
    let k = 0;
    for (let y = oy + satirH / 2; y < oy + 400 * olc; y += satirH) {
      const cy = (y - oy) / olc;
      let x = 0;
      while (x < 600) {
        while (x < 600 && !icerde(x, cy)) x += 2;
        let bitis = x;
        while (bitis < 600 && icerde(bitis, cy)) bitis += 2;
        let imlec = ox + x * olc + 3;
        const son = ox + bitis * olc - 3;
        while (k < kuyruk.length && imlec + genislik[kuyruk[k]] <= son) {
          const idx = kuyruk[k++];
          yeni[idx] = [(imlec + genislik[idx] / 2) / W, y / H];
          imlec += genislik[idx] + 5;
        }
        x = bitis + 2;
      }
    }
    morph.spanlar.forEach((_, i) => { if (!yeni[i]) { gizli.add(i); yeni[i] = [0.5, 0.5]; } });
    konum = yeni;
    bilgi.textContent = "Kelimeler şimdi " + { kus: "kuş", agac: "ağaç", saray: "saray" }[morph.sekil] + " şeklinde. Geri dönmek için tekrar tıkla.";
  } else {
    bilgi.textContent = "Kelimeler sık geçtikçe büyük yazılmış. Şekle dönüştürmek için tıkla.";
  }
  morph.spanlar.forEach((s, i) => {
    const sc = morph.acik ? olcekler[i] : 1;
    s.style.transform = "translate(" + (konum[i][0] * W).toFixed(1) + "px," + (konum[i][1] * H).toFixed(1) + "px) translate(-50%,-50%) scale(" + sc.toFixed(3) + ")";
    if (morph.acik) s.style.opacity = gizli.has(i) ? 0 : 0.95;
    else s.style.opacity = s.classList.contains("extra") ? 0 : (0.6 + 0.4 * s.dataset.puan / morph.kelimeler[0][1]).toFixed(2);
  });
}

function morphKur() {
  const kap = document.getElementById("morphCloud");
  const degistir = () => { morph.acik = !morph.acik; kap.classList.toggle("sekil", morph.acik); morphKonum(); };
  kap.addEventListener("click", degistir);
  document.getElementById("morphBtn").addEventListener("click", degistir);
  document.querySelectorAll(".shape-btn").forEach(b => b.addEventListener("click", () => {
    document.querySelectorAll(".shape-btn").forEach(x => { x.classList.remove("active"); x.setAttribute("aria-pressed", "false"); });
    b.classList.add("active");
    b.setAttribute("aria-pressed", "true");
    morph.sekil = b.dataset.shape;
    morph.acik = true;
    kap.classList.add("sekil");
    morphKonum();
  }));
  let zaman;
  window.addEventListener("resize", () => { clearTimeout(zaman); zaman = setTimeout(() => { if (morph.hazir && !kap.closest("[hidden]")) bulutKur(); }, 200); });
}

// 8 karakter ve takımyıldızı
function karakterFigur(ad, olcek) {
  const g = svgEl("g", { transform: "scale(" + olcek + ") translate(-50,-65)" });
  g.innerHTML = KARAKTER_RESIM[ad];
  return g;
}

let seciliKarakter = -1;

function karakterleriCiz() {
  const halka = document.getElementById("charRing");
  halka.replaceChildren();
  const liste = ANALIZ.karakterler;
  liste.forEach((k, i) => {
    const a = -Math.PI / 2 + i * 2 * Math.PI / liste.length;
    const x = 360 + 285 * Math.cos(a), y = 360 + 285 * Math.sin(a);
    const dis = svgEl("g", { transform: "translate(" + x.toFixed(1) + "," + y.toFixed(1) + ")", class: "char", tabindex: "0", role: "button", "aria-label": k.ad + ", " + ISIMLER[k.masal] + " masalının karakteri" });
    const ic = svgEl("g", { class: "bob" });
    ic.style.animationDelay = (-i * 0.45) + "s";
    ic.append(karakterFigur(k.ad, 0.9));
    dis.append(ic, svgEl("text", { y: 78, "text-anchor": "middle", class: "char-name" }, k.ad));
    const sec = () => karakterSec(i);
    dis.addEventListener("click", sec);
    dis.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); sec(); } });
    halka.append(dis);
  });
  if (seciliKarakter < 0) karakterSec(0, true);
}

function karakterSec(i, sessiz) {
  seciliKarakter = i;
  const k = ANALIZ.karakterler[i];
  document.querySelectorAll("#charRing .char").forEach((g, j) => g.classList.toggle("sel", j === i));

  const yildiz = document.getElementById("constellation");
  yildiz.replaceChildren();
  const n = k.kelimeler.length;
  const noktalar = k.kelimeler.map((w, j) => {
    const a = -Math.PI / 2 + j * 2 * Math.PI / n + (i * 0.37);
    const r = j % 2 === 0 ? 150 : 95;
    return [360 + r * Math.cos(a), 360 + r * Math.sin(a), w];
  });
  // çizgiler: sırayla bağla, sonra bir iki tane çapraz ekle
  const cizgiler = [];
  for (let j = 0; j < n - 1; j++) cizgiler.push([j, j + 1]);
  cizgiler.push([0, 3], [2, 5], [1, 6]);
  cizgiler.forEach(([a, b], s) => {
    const l = svgEl("line", { x1: noktalar[a][0], y1: noktalar[a][1], x2: noktalar[b][0], y2: noktalar[b][1], class: "star-line" });
    l.style.animationDelay = (s * 0.06) + "s";
    yildiz.append(l);
  });
  noktalar.forEach((p, j) => {
    const g = svgEl("g", { class: "star" });
    g.style.animationDelay = (j * 0.08) + "s";
    g.append(svgEl("circle", { cx: p[0], cy: p[1], r: j === 0 ? 7 : 4.5 }));
    const sag = p[0] >= 360;
    g.append(svgEl("text", { x: p[0] + (sag ? 11 : -11), y: p[1] + 4, "text-anchor": sag ? "start" : "end" }, p[2]));
    yildiz.append(g);
  });

  const bilgi = document.getElementById("charInfo");
  bilgi.replaceChildren();
  bilgi.append(htmlEl("h3", "", k.ad));
  const p = htmlEl("p", "muted");
  p.append("Masal " + String(k.masal).padStart(2, "0") + ": ");
  const a = htmlEl("a", "", ISIMLER[k.masal]);
  a.href = "#masal-" + k.masal;
  p.append(a);
  bilgi.append(p, htmlEl("p", "sub", "Takımyıldızındaki kelimeler (masalın sık ve anahtar kelimeleri):"));
  const ul = htmlEl("ul", "kw");
  k.kelimeler.forEach(w => ul.append(htmlEl("li", "", w)));
  bilgi.append(ul);
}

// karakter ağı
const ag = { dugumler: [], baglar: [], surukle: null, kuruldu: false };

function agKur() {
  const svg = document.getElementById("netSvg");
  svg.replaceChildren();
  const liste = ANALIZ.karakterler;
  ag.dugumler = liste.map((k, i) => {
    const a = i * 2 * Math.PI / liste.length;
    return { k, i, x: 360 + 150 * Math.cos(a), y: 230 + 120 * Math.sin(a), vx: 0, vy: 0 };
  });
  ag.baglar = [];
  for (let i = 0; i < liste.length; i++) {
    for (let j = i + 1; j < liste.length; j++) {
      const s = ANALIZ.benzerlik[liste[i].masal - 1][liste[j].masal - 1];
      if (s >= 0.06) ag.baglar.push({ a: i, b: j, s });
    }
  }
  // basit kuvvet hesabı: itme, yay ve merkeze çekme
  for (let tur = 0; tur < 500; tur++) {
    ag.dugumler.forEach(d => { d.fx = (360 - d.x) * 0.004; d.fy = (230 - d.y) * 0.006; });
    for (let i = 0; i < ag.dugumler.length; i++) for (let j = i + 1; j < ag.dugumler.length; j++) {
      const A = ag.dugumler[i], B = ag.dugumler[j];
      let dx = A.x - B.x, dy = A.y - B.y;
      const d2 = Math.max(dx * dx + dy * dy, 100), d = Math.sqrt(d2);
      const f = 14000 / d2;
      A.fx += f * dx / d; A.fy += f * dy / d; B.fx -= f * dx / d; B.fy -= f * dy / d;
    }
    ag.baglar.forEach(b => {
      const A = ag.dugumler[b.a], B = ag.dugumler[b.b];
      const dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy) || 1;
      const hedef = 230 - b.s * 700;
      const f = (d - hedef) * 0.02;
      A.fx += f * dx / d; A.fy += f * dy / d; B.fx -= f * dx / d; B.fy -= f * dy / d;
    });
    ag.dugumler.forEach(d => {
      d.vx = (d.vx + d.fx) * 0.85; d.vy = (d.vy + d.fy) * 0.85;
      d.x = Math.min(660, Math.max(60, d.x + d.vx)); d.y = Math.min(400, Math.max(60, d.y + d.vy));
    });
  }

  const cizgiG = svgEl("g");
  ag.baglar.forEach(b => {
    b.el = svgEl("line", { class: "net-edge", "stroke-width": (1 + b.s * 28).toFixed(1) });
    const t = svgEl("title", {}, liste[b.a].ad + " ve " + liste[b.b].ad + ": %" + sayi((b.s * 100).toFixed(1)));
    b.el.append(t);
    cizgiG.append(b.el);
  });
  svg.append(cizgiG);
  ag.dugumler.forEach(d => {
    d.el = svgEl("g", { class: "net-node", tabindex: "0", role: "button", "aria-label": d.k.ad });
    const ic = svgEl("g", { transform: "scale(.5) translate(-50,-65)" });
    ic.innerHTML = KARAKTER_RESIM[d.k.ad];
    d.el.append(ic, svgEl("text", { y: 40, "text-anchor": "middle" }, d.k.ad));
    svg.append(d.el);
    d.el.addEventListener("pointerenter", () => agVurgu(d.i));
    d.el.addEventListener("pointerleave", () => agVurgu(-1));
    d.el.addEventListener("focus", () => agVurgu(d.i));
    d.el.addEventListener("blur", () => agVurgu(-1));
    d.el.addEventListener("click", () => agVurgu(d.i, true));
    d.el.addEventListener("pointerdown", e => { ag.surukle = d; d.el.setPointerCapture(e.pointerId); });
    d.el.addEventListener("pointermove", e => {
      if (ag.surukle !== d) return;
      const r = svg.getBoundingClientRect();
      d.x = Math.min(690, Math.max(30, (e.clientX - r.left) / r.width * 720));
      d.y = Math.min(430, Math.max(30, (e.clientY - r.top) / r.height * 460));
      agKonum();
    });
    d.el.addEventListener("pointerup", () => { ag.surukle = null; });
  });
  ag.kuruldu = true;
  agKonum();
}

function agKonum() {
  ag.dugumler.forEach(d => d.el.setAttribute("transform", "translate(" + d.x.toFixed(1) + "," + d.y.toFixed(1) + ")"));
  ag.baglar.forEach(b => {
    const A = ag.dugumler[b.a], B = ag.dugumler[b.b];
    b.el.setAttribute("x1", A.x); b.el.setAttribute("y1", A.y);
    b.el.setAttribute("x2", B.x); b.el.setAttribute("y2", B.y);
  });
}

function agVurgu(i, tikla) {
  const bilgi = document.getElementById("netInfo");
  ag.dugumler.forEach(d => d.el.classList.remove("dim", "on"));
  ag.baglar.forEach(b => b.el.classList.remove("dim", "on"));
  if (i < 0) { if (!tikla) bilgi.textContent = "Bir karakterin üzerine gel veya tıkla."; return; }
  const komsu = new Set([i]);
  const metin = [];
  ag.baglar.forEach(b => {
    const bagli = b.a === i || b.b === i;
    b.el.classList.toggle("on", bagli);
    b.el.classList.toggle("dim", !bagli);
    if (bagli) {
      const o = b.a === i ? b.b : b.a;
      komsu.add(o);
      metin.push(ag.dugumler[o].k.ad + " %" + sayi((b.s * 100).toFixed(1)));
    }
  });
  ag.dugumler.forEach(d => d.el.classList.toggle("dim", !komsu.has(d.i)));
  bilgi.textContent = ag.dugumler[i].k.ad + ": " + (metin.length ? "bağlantılar: " + metin.join(", ") + "." : "Bu karakterin masalı diğerleriyle çok benzemiyor (en az %6 benzerlik gösteriliyor).");
}

// en sık 10 kelime ve yüzler
function top10Ciz() {
  const kap = document.getElementById("top10");
  kap.replaceChildren();
  const liste = ANALIZ.genel_en_sik.slice(0, 10);
  const enCok = liste[0][1];
  liste.forEach(([k, a]) => {
    const s = htmlEl("div", "col");
    const bar = htmlEl("div", "col-bar");
    bar.style.height = (a / enCok * 100) + "%";
    bar.append(htmlEl("span", "col-n", String(a)));
    s.append(bar, htmlEl("span", "col-l", k));
    kap.append(s);
  });
}

function yuzCiz() {
  const ul = document.getElementById("faceGrid");
  ul.replaceChildren();
  const hepsi = Object.entries(ANALIZ.masallar).map(([id, m]) => ({ id: Number(id), m }));
  const aralik = f => { const d = hepsi.map(x => x.m[f]); return [Math.min(...d), Math.max(...d)]; };
  const norm = (v, f) => { const [a, b] = aralik(f); return b === a ? 0.5 : (v - a) / (b - a); };
  hepsi.forEach(({ id, m }) => {
    const genis = 30 + norm(m.kelime, "kelime") * 14;
    const goz = 2.6 + norm(m.cesitlilik, "cesitlilik") * 3.4;
    const gulus = 66 + norm(m.mis_orani, "mis_orani") * 16;
    const svg = svgEl("svg", { viewBox: "0 0 100 100", width: 96, height: 96, "aria-hidden": "true", class: "face" });
    // saçlar
    for (let s = 0; s < m.cumle; s++) {
      const a = Math.PI + (s + 0.5) / m.cumle * Math.PI;
      const x1 = 50 + Math.cos(a) * genis * 0.92, y1 = 52 + Math.sin(a) * 38 * 0.92;
      svg.append(svgEl("line", { x1, y1, x2: 50 + Math.cos(a) * (genis + 8), y2: 52 + Math.sin(a) * 47, class: "hair" }));
    }
    svg.append(svgEl("ellipse", { cx: 50, cy: 52, rx: genis, ry: 38, class: "face-bg" }));
    svg.append(svgEl("circle", { cx: 38, cy: 46, r: goz, class: "eye" }));
    svg.append(svgEl("circle", { cx: 62, cy: 46, r: goz, class: "eye" }));
    svg.append(svgEl("path", { d: "M36 " + 68 + " Q50 " + gulus + " 64 68", class: "mouth" }));
    const b = htmlEl("a", "face-item");
    b.href = "#masal-" + id;
    b.title = m.baslik;
    b.append(svg, htmlEl("span", "no", String(id).padStart(2, "0")), htmlEl("span", "nm", m.baslik));
    const li = htmlEl("li");
    li.append(b);
    ul.append(li);
  });
}

// sayfa açılınca
let atlasHazir = false;
function atlasCiz() {
  if (!atlasHazir) {
    atlasHazir = true;
    hayvanlariCiz();
    morphKur();
    karakterleriCiz();
    top10Ciz();
    yuzCiz();
  }
  // bulut ve ağ, sayfa görünür olduktan sonra çiziliyor (genişlik gerekiyor)
  bulutKur();
  if (!ag.kuruldu) agKur();
}
