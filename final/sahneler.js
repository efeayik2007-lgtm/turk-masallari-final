// 12 masal için sahneler (SVG, 800x400).
// Hepsinde aynı üslup var: katman katman düz siluetler, parlayan bir odak noktası ve az sayıda hareket.

function tohumlu(n) {
  let t = n * 9301 + 49297;
  return () => { t = (t * 9301 + 49297) % 233280; return t / 233280; };
}

function yildizlar(n, tohum, ustSinir, adet) {
  const r = tohumlu(tohum);
  let s = "";
  for (let i = 0; i < adet; i++) {
    const x = (r() * 800).toFixed(0), y = (r() * ustSinir).toFixed(0), b = (0.8 + r() * 1.6).toFixed(1);
    s += `<circle class="tw" cx="${x}" cy="${y}" r="${b}" style="animation-delay:${(r() * 4).toFixed(1)}s"/>`;
  }
  return `<g fill="#fff">${s}</g>`;
}

function tepe(renk, y, genlik, tohum, opak) {
  const r = tohumlu(tohum);
  let d = `M0 400 L0 ${y}`;
  for (let x = 0; x <= 800; x += 100) d += ` Q${x + 50} ${y - genlik * (0.4 + r())} ${x + 100} ${y + (r() - 0.5) * genlik * 0.6}`;
  d += " L800 400Z";
  return `<path d="${d}" fill="${renk}" opacity="${opak || 1}"/>`;
}

function gokyuzu(no, ust, alt) {
  return `<defs><linearGradient id="g${no}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${ust}"/><stop offset="1" stop-color="${alt}"/></linearGradient>
  <radialGradient id="v${no}" cx=".5" cy=".5" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient>
  <filter id="n${no}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="${no}"/><feColorMatrix type="saturate" values="0"/></filter>
  <filter id="w${no}" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".022" numOctaves="3" seed="${no + 3}" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="7" xChannelSelector="R" yChannelSelector="G"/></filter>
  <filter id="f${no}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".012 .22" numOctaves="3" seed="${no + 9}"/><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 .95  0 0 0 0 .85  0 0 0 .9 -.35"/></filter>
  <filter id="gs${no}" x="-20%" y="-20%" width="150%" height="150%"><feDropShadow dx="5" dy="8" stdDeviation="5" flood-color="#000" flood-opacity=".5"/></filter>
  <filter id="gk${no}" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="3" dy="4" stdDeviation="2.4" flood-color="#000" flood-opacity=".45"/></filter>
  <pattern id="cv${no}" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 .5H4M0 2.5H4" stroke="#000" stroke-width=".7" opacity=".5"/><path d="M.5 0V4M2.5 0V4" stroke="#fff" stroke-width=".6" opacity=".38"/></pattern>
  <filter id="bn${no}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="2" seed="${no + 21}"/><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 .96  0 0 0 0 .86  0 0 0 9 -5.6"/></filter>
  <linearGradient id="is${no}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".4"/></linearGradient>
  <radialGradient id="p${no}"><stop offset="0" stop-color="#00c8ff" stop-opacity=".55"/><stop offset="1" stop-color="#00c8ff" stop-opacity="0"/></radialGradient></defs>
  <rect x="-30" y="-30" width="860" height="460" fill="url(#g${no})"/>`;
}

function ay(x, y, r) {
  return `<circle cx="${x}" cy="${y}" r="${r * 2.4}" fill="#cfefff" opacity=".12"/><circle cx="${x}" cy="${y}" r="${r}" fill="#eaf8ff"/><circle cx="${x + r * 0.35}" cy="${y - r * 0.15}" r="${r * 0.9}" fill="none"/>`;
}

function cam(x, y, h, renk) {
  return `<g transform="translate(${x},${y})"><path d="M0 0 L${h * 0.28} ${-h * 0.4} L0 ${-h} L${-h * 0.28} ${-h * 0.4}Z" fill="${renk}"/><path d="M0 0 L0 ${-h} L${h * 0.28} ${-h * 0.4}Z" fill="#fff" opacity=".25"/></g>`;
}

function cam_agaci(x, y, h) {
  return `<path d="M${x} ${y} L${x - h * 0.22} ${y - h * 0.4} L${x - h * 0.1} ${y - h * 0.4} L${x - h * 0.28} ${y - h * 0.72} L${x - h * 0.12} ${y - h * 0.72} L${x} ${y - h} L${x + h * 0.12} ${y - h * 0.72} L${x + h * 0.28} ${y - h * 0.72} L${x + h * 0.1} ${y - h * 0.4} L${x + h * 0.22} ${y - h * 0.4}Z"/>`;
}


// ortak parçalar: insan figürü, geyik, kuş, sis, ışık huzmesi, kıvılcım
function kisi(x, y, o) {
  o = o || {};
  const b = o.boy || 1, g = o.govde || "#00c8ff", sac = o.sac || "#2a1a1a", ten = o.ten || "#f2c9a0";
  const baslik = o.baslik || "";
  const kol = o.uzat ? "M9 -52 Q24 -44 36 -34" : "M9 -52 Q22 -40 18 -22";
  const el = o.uzat ? [37, -34] : [19, -21];
  return `<g transform="translate(${x},${y}) scale(${b})" filter="url(#gkX)">
    <ellipse cx="0" cy="3" rx="26" ry="6" fill="#000" opacity=".32"/>
    <path d="M-9 -58 Q-24 -20 -22 2 H22 Q24 -20 9 -58Z" fill="${g}"/>
    <path d="M2 -58 Q16 -20 22 2 H24 Q24 -20 9 -58Z M2 -58 Q8 -24 6 2 H22 Q16 -24 9 -58Z" fill="#000" opacity=".22"/>
    <path d="M-9 -58 Q-18 -24 -16 2 H-10 Q-10 -24 -4 -56Z" fill="#fff" opacity=".18"/>
    <path d="M-20 -6 Q0 2 20 -6 L21 2 H-21Z" fill="#000" opacity=".22"/>
    <path d="M-12 -30 Q0 -26 12 -30" stroke="#000" stroke-width="2" fill="none" opacity=".3"/><path d="M-6 -20 Q-4 -8 -8 2 M6 -20 Q5 -8 9 2" stroke="#000" stroke-width="1.6" fill="none" opacity=".28"/>
    <path d="M-10 -52 Q0 -46 10 -52 L8 -44 Q0 -40 -8 -44Z" fill="#fff" opacity=".28"/>
    <path d="${kol}" stroke="${g}" stroke-width="8" stroke-linecap="round" fill="none"/>
    <path d="${kol}" stroke="#000" stroke-width="3" stroke-linecap="round" fill="none" opacity=".2" transform="translate(1.5,2)"/>
    <circle cx="${el[0]}" cy="${el[1]}" r="4.6" fill="${ten}"/>
    <rect x="-3.8" y="-66" width="7.6" height="10" fill="${ten}"/><rect x="-3.8" y="-62" width="7.6" height="5" fill="#000" opacity=".15"/>
    <ellipse cx="0" cy="-75" rx="10.5" ry="11.5" fill="${ten}"/>
    <path d="M3 -86 Q12 -78 9 -66 Q6 -64 3 -66Z" fill="#000" opacity=".14"/>
    <circle cx="-4" cy="-76" r="1.4" fill="#2a1a1a"/><circle cx="4" cy="-76" r="1.4" fill="#2a1a1a"/><path d="M-6 -79.5 q2 -1.4 4 0 M2 -79.5 q2 -1.4 4 0" stroke="#3a2a1a" stroke-width=".9" fill="none"/>
    <path d="M0 -75 q1.6 4 0 5" stroke="#b8805a" stroke-width=".9" fill="none"/><path d="M-3 -68.5 q3 2 6 0" stroke="#a0504a" stroke-width="1.2" fill="none"/>
    <ellipse cx="-6.6" cy="-71" rx="2.4" ry="1.6" fill="#e87a6a" opacity=".4"/><ellipse cx="6.6" cy="-71" rx="2.4" ry="1.6" fill="#e87a6a" opacity=".4"/>
    ${o.kadin ? `<path d="M-12 -77 Q-13 -92 0 -92 Q13 -92 12 -74 Q17 -54 9 -46 Q10 -66 4 -80 Q-6 -82 -11 -74 Q-15 -54 -9 -46Z" fill="${sac}"/><path d="M-6 -90 Q-10 -80 -8 -70" stroke="#fff" stroke-width="1.4" fill="none" opacity=".3"/>` : `<path d="M-11 -78 Q-9 -90 0 -90 Q10 -90 11 -78 Q0 -84 -11 -78Z" fill="${sac}"/><path d="M-6 -88 Q-8 -83 -9 -80" stroke="#fff" stroke-width="1.2" fill="none" opacity=".3"/>`}
    ${baslik}
  </g>`;
}

function sis(y, renk, hiz, tohum) {
  return `<g class="sis" style="animation-duration:${hiz}s"><ellipse cx="200" cy="${y}" rx="260" ry="26" fill="${renk}" opacity=".08"/><ellipse cx="620" cy="${y + 14}" rx="300" ry="30" fill="${renk}" opacity=".07"/><ellipse cx="900" cy="${y - 8}" rx="240" ry="22" fill="${renk}" opacity=".06"/></g>`;
}

function huzme(x, ust, renk, adet) {
  let h = "";
  for (let i = 0; i < (adet || 4); i++) {
    const a = x + (i - (adet || 4) / 2) * 60;
    h += `<path d="M${x} ${ust} L${a - 20} 400 L${a + 24} 400Z" fill="${renk}" opacity="${0.05 + (i % 2) * 0.04}"/>`;
  }
  return `<g class="huzme">${h}</g>`;
}

function kivilcim(tohum, adet, renk, ymin, ymax) {
  const r = tohumlu(tohum);
  let k = "";
  for (let i = 0; i < adet; i++) {
    k += `<circle class="kv" cx="${(r() * 800).toFixed(0)}" cy="${(ymin + r() * (ymax - ymin)).toFixed(0)}" r="${(1.2 + r() * 2).toFixed(1)}" fill="${renk}" style="animation-delay:${(r() * 6).toFixed(1)}s;animation-duration:${(5 + r() * 5).toFixed(1)}s"/>`;
  }
  return k;
}

function geyik(x, y, olcek, govde) {
  return `<g class="float" transform="translate(${x},${y}) scale(${olcek})">
    <ellipse cx="0" cy="104" rx="60" ry="7" fill="#000" opacity=".25"/>
    <path d="M-52 30 Q-60 56 -40 62 L40 62 Q62 58 56 34 Q40 12 0 12 Q-36 12 -52 30Z" fill="${govde}"/>
    <path d="M44 28 Q60 -6 66 -26 L82 -22 Q76 8 62 40Z" fill="${govde}"/>
    <path d="M66 -26 Q78 -42 96 -30 Q104 -22 96 -16 Q84 -14 82 -22Z" fill="${govde}"/>
    <path d="M-44 52 Q-40 78 -44 90 L-46 104 L-36 104 L-32 88 Q-30 72 -26 56Z M-22 56 Q-18 78 -20 92 L-22 104 L-12 104 L-8 90 Q-8 74 -4 58Z M16 58 Q14 80 18 92 L18 104 L28 104 L30 90 Q32 74 28 58Z M36 54 Q38 76 34 90 L36 104 L46 104 L50 90 Q50 70 50 52Z" fill="${govde}"/><path d="M-36 104 h-12 M-12 104 h-12 M28 104 h-12 M46 104 h-12" stroke="#2a3a34" stroke-width="3"/>
    <path d="M70 -30 Q64 -62 50 -78 M62 -50 Q48 -52 40 -62 M72 -40 Q86 -66 84 -86 M78 -58 Q94 -62 100 -76 M62 -66 Q58 -84 66 -96" stroke="#7fe3ff" stroke-width="3.5" stroke-linecap="round" fill="none"/>
    <path d="M-48 46 Q0 66 54 48 L50 62 L-40 62Z" fill="#a8741a" opacity=".6"/><path d="M-40 18 Q0 8 44 24" stroke="#fff" stroke-width="3" fill="none" opacity=".6"/><path d="M50 -8 Q66 -14 80 -30" stroke="#a8741a" stroke-width="5" fill="none" opacity=".6"/><circle cx="90" cy="-26" r="2.6" fill="#06101e"/><circle cx="91" cy="-27" r=".9" fill="#fff"/><path d="M96 -16 q4 2 6 -2" stroke="#06101e" stroke-width="2" fill="none"/>
    <path d="M-52 34 Q-62 28 -60 20" stroke="${govde}" stroke-width="8" stroke-linecap="round" fill="none"/>
    <g fill="#fff3c0" opacity=".8"><circle cx="-18" cy="30" r="3"/><circle cx="2" cy="24" r="3"/><circle cx="20" cy="32" r="3"/><circle cx="-30" cy="42" r="2.5"/><circle cx="10" cy="44" r="2.5"/></g>
  </g>`;
}

// bütün sahnelere eklenen son katman: sis, tanecik ve karartma (derinlik)
function son(no, dahil) {
  return `<rect width="800" height="400" fill="url(#is${no})" style="mix-blend-mode:soft-light"/>` +
    `<rect width="800" height="400" fill="url(#v${no})"/>` +
    `<rect width="800" height="400" filter="url(#f${no})" opacity=".26" style="mix-blend-mode:soft-light"/>` +
    `<rect width="800" height="400" filter="url(#bn${no})" opacity=".1" style="mix-blend-mode:screen"/>` +
    `<rect width="800" height="400" fill="url(#cv${no})" opacity=".22" style="mix-blend-mode:soft-light"/>` +
    `<rect width="800" height="400" filter="url(#n${no})" opacity=".2" style="mix-blend-mode:overlay"/>`;
}


// yaprak kümesi: üst üste binen daireler, koyu/orta/açık üç ton (gouache gibi)
function kume(cx, cy, rx, ry, tohum, renkler, adet) {
  const r = tohumlu(tohum);
  let h = "";
  for (let k = 0; k < 3; k++) {
    for (let i = 0; i < (adet || 40) / (k + 1); i++) {
      const a = r() * Math.PI * 2, d = Math.sqrt(r());
      const x = cx + Math.cos(a) * rx * d * (1 - k * 0.12), y = cy + Math.sin(a) * ry * d * (1 - k * 0.12) - k * ry * 0.12;
      h += `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${(10 + r() * 12 - k * 2).toFixed(0)}" ry="${(7 + r() * 8 - k).toFixed(0)}" fill="${renkler[k]}" transform="rotate(${(r() * 180).toFixed(0)} ${x.toFixed(0)} ${y.toFixed(0)})"/>`;
    }
  }
  return h;
}

// ayrıntılı çizim parçaları
// tüp: bir yolu gölgeli, silindir gibi çizer (koyu geniş, orta, açık ince çizgi)
function tup(d, w, koyu, orta, acik) {
  return `<path d="${d}" stroke="${koyu}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="${d}" stroke="${orta}" stroke-width="${w * 0.78}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="${d}" stroke="${acik}" stroke-width="${w * 0.22}" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".85" transform="translate(${-w * 0.14},${-w * 0.14})"/>`;
}
// kristal: üç yüzlü prizma (sol açık, sağ koyu, tepe parlak)
function kristal(x, y, w, h, egim, a, b, c) {
  const e = egim || 0;
  return `<g><path d="M${x - w / 2} ${y} L${x - w / 2 + e * .3} ${y - h * .7} L${x + e} ${y - h} L${x + e} ${y}Z" fill="${a}"/>` +
    `<path d="M${x + e} ${y - h} L${x + w / 2 + e * .3} ${y - h * .7} L${x + w / 2} ${y} L${x + e} ${y}Z" fill="${b}"/>` +
    `<path d="M${x - w / 2 + e * .3} ${y - h * .7} L${x + e} ${y - h} L${x + w / 2 + e * .3} ${y - h * .7} L${x + e} ${y - h * .55}Z" fill="${c}" opacity=".9"/>` +
    `<path d="M${x - w / 2 + 2} ${y - 4} L${x - w / 2 + e * .3 + 2} ${y - h * .68}" stroke="#fff" stroke-width="1.6" opacity=".55"/></g>`;
}
function ev(x, y, w, h, duvar, cati, pencere) {
  let p = "";
  const n = Math.max(1, Math.floor(w / 28));
  for (let i = 0; i < n; i++) p += `<rect x="${x + 8 + i * (w - 16) / n + 3}" y="${y - h * .62}" width="9" height="12" fill="${pencere}"/>`;
  return `<g><rect x="${x}" y="${y - h}" width="${w}" height="${h}" fill="${duvar}"/><rect x="${x + w * .62}" y="${y - h}" width="${w * .38}" height="${h}" fill="#000" opacity=".22"/>` +
    `<path d="M${x - 8} ${y - h} L${x + w / 2} ${y - h - w * .46} L${x + w + 8} ${y - h}Z" fill="${cati}"/><path d="M${x + w / 2} ${y - h - w * .46} L${x + w + 8} ${y - h} L${x + w / 2} ${y - h}Z" fill="#000" opacity=".25"/>` +
    `<rect x="${x + w * .76}" y="${y - h - w * .5}" width="8" height="${w * .3}" fill="${duvar}"/>${p}<rect x="${x + w * .3}" y="${y - h * .36}" width="${w * .2}" height="${h * .36}" fill="#1a0f1a"/></g>`;
}
function bulut(x, y, olcek, renk, tohum) {
  const r = tohumlu(tohum || 1); let h = "";
  for (let i = 0; i < 7; i++) h += `<ellipse cx="${(x + (i - 3) * 22 * olcek + (r() - .5) * 10).toFixed(0)}" cy="${(y - Math.abs(i - 3) * -4 * olcek + (r() - .5) * 6).toFixed(0)}" rx="${(28 * olcek * (1 - Math.abs(i - 3) * .12)).toFixed(0)}" ry="${(16 * olcek).toFixed(0)}" fill="${renk}"/>`;
  return `<g opacity=".92">${h}</g>`;
}
function dag(renkA, renkB, y, h, tohum, kar) {
  const r = tohumlu(tohum); let pts = [], d = `M-20 400 L-20 ${y}`;
  let x = -20;
  while (x < 840) { const nx = x + 60 + r() * 70, ny = y - h * (.35 + r() * .65); pts.push([x, y, nx, ny]); d += ` L${nx.toFixed(0)} ${ny.toFixed(0)}`; x = nx; d += ` L${(x + 40 + r() * 50).toFixed(0)} ${(y + 10 + r() * 20).toFixed(0)}`; x += 40; }
  d += ` L840 400Z`;
  // sağ yüzleri koyu: aynı yolun yarısını kaydır
  return `<path d="${d}" fill="${renkA}"/><path d="${d}" fill="${renkB}" opacity=".55" transform="translate(30,0)" clip-path="inset(0)"/>`;
}

// at (eşek de olabilir): gövde, boyun, baş, eklemli bacaklar, yele, kuyruk
function at(x, y, o, renk, koyu, esek) {
  const k = esek ? .72 : 1;
  const kulak = esek ? `<path d="M80 -166 L72 -208 L94 -172Z M92 -168 L104 -206 L108 -164Z" fill="${renk}"/><path d="M78 -176 L74 -200 M96 -174 L102 -196" stroke="${koyu}" stroke-width="3"/>` : `<path d="M82 -168 L82 -190 L96 -170Z M92 -170 L100 -190 L106 -168Z" fill="${renk}"/>`;
  const yele = esek ? `<path d="M52 -104 Q66 -140 80 -166 L88 -160 Q76 -130 62 -96Z" fill="${koyu}"/>` : `<path d="M44 -104 Q60 -146 82 -170 Q92 -176 96 -166 Q80 -150 70 -120 Q64 -100 60 -92Z" fill="${koyu}"/><path d="M52 -112 Q70 -150 90 -168" stroke="#fff" stroke-width="2" fill="none" opacity=".25"/>`;
  const kuyruk = esek ? `<path d="M-64 -86 Q-84 -70 -78 -30 Q-72 -60 -62 -74Z" fill="${koyu}"/>` : `<path d="M-64 -92 Q-110 -80 -104 -16 Q-100 -52 -92 -64 Q-90 -40 -84 -24 Q-82 -66 -62 -80Z" fill="${koyu}"/><path d="M-70 -86 Q-96 -66 -98 -30" stroke="#fff" stroke-width="2" fill="none" opacity=".25"/>`;
  return `<g transform="translate(${x},${y}) scale(${o * k})" filter="url(#gkX)">
    <ellipse cx="0" cy="3" rx="86" ry="8" fill="#000" opacity=".32"/>
    <path d="M-58 -64 Q-70 -92 -52 -104 Q-6 -122 50 -106 Q74 -98 68 -70 Q62 -50 40 -48 L-40 -46 Q-54 -50 -58 -64Z" fill="${renk}"/>
    <path d="M-52 -60 Q-4 -40 56 -54 L50 -46 Q0 -34 -48 -48Z" fill="${koyu}" opacity=".5"/>
    <path d="M-40 -104 Q0 -118 40 -108" stroke="#fff" stroke-width="3" fill="none" opacity=".3"/>
    <path d="M40 -108 L76 -170 L104 -162 Q112 -146 96 -134 L74 -84Z" fill="${renk}"/>
    <path d="M76 -170 L102 -176 Q126 -166 134 -138 Q132 -126 120 -128 Q108 -134 100 -140 L88 -146Z" fill="${renk}"/>
    <path d="M122 -130 Q130 -134 134 -138" stroke="${koyu}" stroke-width="4" fill="none"/><circle cx="126" cy="-134" r="1.8" fill="${koyu}"/>
    ${kulak}${yele}${kuyruk}
    <circle cx="104" cy="-160" r="3" fill="#14100c"/><circle cx="105" cy="-161" r="1" fill="#fff"/>
    <path d="M-44 -54 L-50 -28 L-46 -2" stroke="${koyu}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <path d="M-24 -50 L-22 -28 L-24 -2" stroke="${koyu}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <path d="M30 -52 L34 -28 L32 -2" stroke="${renk}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <path d="M52 -56 L60 -30 L58 -2" stroke="${renk}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <path d="M-52 -2 h12 M-30 -2 h12 M26 -2 h12 M52 -2 h12" stroke="#14100c" stroke-width="6" stroke-linecap="round"/>
  </g>`;
}

const SAHNE = {
  1() { // Billur Köşk
    const arka = [[300, 262, 34, 120, -8], [350, 262, 40, 170, 6], [400, 262, 46, 230, 0], [452, 262, 40, 190, -6], [502, 262, 34, 140, 8], [262, 262, 28, 84, -10], [540, 262, 28, 96, 10]];
    const on = [[318, 270, 38, 96, 4], [372, 270, 44, 140, -3], [430, 270, 44, 124, 5], [486, 270, 38, 104, -4], [280, 270, 30, 60, -6], [524, 270, 30, 66, 6]];
    let K = "";
    arka.forEach(c => { K += kristal(c[0], c[1], c[2], c[3], c[4], "#cfe6ff", "#6a9ad8", "#ffffff"); });
    on.forEach(c => { K += kristal(c[0], c[1], c[2], c[3], c[4], "#eaf5ff", "#9cc4f0", "#ffffff"); });
    K += `<path d="M240 270 H570 L585 284 H225Z" fill="#a8c8f0"/><path d="M225 284 H585 V292 H225Z" fill="#5a7ab0"/>`;
    K += `<g fill="#fff6c8">${[[372, 214], [430, 222], [318, 236], [486, 232], [400, 160]].map(p => `<rect class="pulse" x="${p[0] - 3}" y="${p[1]}" width="6" height="12" rx="3"/>`).join("")}</g>`;
    let sinir = ""; for (let i = 0; i < 9; i++) sinir += `<path d="M${400 + (i - 4) * 70} 262 L${400 + (i - 4) * 160} 120" stroke="#fff6c8" stroke-width="${i % 2 ? 6 : 12}" opacity=".07"/>`;
    return gokyuzu(1, "#3a2a6c", "#f6a070") + `<circle cx="420" cy="262" r="260" fill="#ffd9a0" opacity=".22"/><circle cx="420" cy="262" r="110" fill="#ffe7b8" opacity=".45"/>` +
      yildizlar(1, 3, 90, 20) + bulut(130, 110, 1.2, "#f2a0a8", 3) + bulut(660, 90, 1, "#e890a8", 4) + bulut(560, 150, .8, "#f6b0a0", 5) +
      `<circle cx="420" cy="268" r="46" fill="#fff4d0"/>` +
      dag("#7a4a8a", "#5a2e6a", 262, 80, 5) + dag("#4a2a6a", "#34204c", 292, 60, 6) +
      `<g>${sinir}</g>` + `<circle cx="410" cy="200" r="220" fill="url(#p1)" opacity=".7"/><g class="pulse">${K}</g>` +
      `<path d="M-20 296 H840 V420 H-20Z" fill="#24183c"/><g opacity=".3" transform="translate(0,588) scale(1,-1)">${K}</g>` +
      `<path d="M-20 300 Q200 296 420 300 T840 298" stroke="#ffd9a0" stroke-width="2" fill="none" opacity=".5"/>` +
      `<path d="M290 400 Q320 368 420 354 L450 400Z" fill="#150e26"/><path d="M-20 400 Q60 340 200 336 Q300 334 330 400Z" fill="#150e26"/><path d="M330 400 Q420 330 600 320 Q720 316 840 344 V400Z" fill="#150e26"/>` +
      
      `<g fill="#7a5a9a">${[[80, 384], [130, 392], [600, 372], [680, 380]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="3.4"/>`).join("")}</g>` +
      at(150, 378, .78, "#efe8e0", "#9a8878", false).replace(/gkX/g, "gk1") +
      kisi(158, 318, { boy: .72, govde: "#f5c542", kadin: true, sac: "#2a1a1a", baslik: `<path d="M-8 -86 L-6 -98 L0 -90 L6 -98 L8 -86Z" fill="#fff6c8"/>` }) + sis(330, "#ffd9c0", 25);
  },
  2() { // Ağlayan Nar ile Gülen Ayva
    const yaprak = (x, y, a, o) => `<path d="M${x} ${y} q${14 * o} ${-20 * o} ${34 * o} ${-8 * o} q${-10 * o} ${22 * o} ${-34 * o} ${8 * o}Z" fill="#3e8e5a" transform="rotate(${a} ${x} ${y})"/><path d="M${x} ${y} q${14 * o} ${-8 * o} ${32 * o} ${-8 * o}" stroke="#7ad39a" stroke-width="1.5" fill="none" transform="rotate(${a} ${x} ${y})"/>`;
    let agaclar = "";
    const r = tohumlu(22);
    for (let i = 0; i < 9; i++) agaclar += `<g fill="#2a1a3a"><rect x="${40 + i * 90}" y="300" width="6" height="40"/>${kume(43 + i * 90, 290, 40, 28, i + 2, ["#2a1a3a", "#34203f", "#3e2646"], 8)}</g>`;
    let tane = ""; for (let i = 0; i < 12; i++) tane += `<path class="drip" style="animation-delay:${i * .5}s;animation-duration:7s;transform-origin:${40 + i * 70}px 0" d="M${40 + i * 70} ${r() * 200} q4 8 0 12 q-4 -4 0 -12Z" fill="#f5a0b0" opacity=".7"/>`;
    return gokyuzu(2, "#2b1238", "#b0525a") + `<defs><radialGradient id="nar" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ff7a86"/><stop offset=".55" stop-color="#d6304a"/><stop offset="1" stop-color="#7a1228"/></radialGradient><radialGradient id="ayva" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff0a0"/><stop offset=".55" stop-color="#f2c83a"/><stop offset="1" stop-color="#b8861a"/></radialGradient></defs>` +
      yildizlar(2, 5, 110, 26) + `<circle cx="680" cy="110" r="90" fill="#ffd9a0" opacity=".3"/><circle cx="680" cy="110" r="44" fill="#ffe7b8"/>` +
      dag("#5a4478", "#3a2a58", 306, 110, 13) + `<path d="M120 238 l18 -26 l18 26 l-9 -6 l-9 8 l-9 -8Z M520 224 l24 -34 l24 34 l-12 -8 l-12 10 l-12 -10Z" fill="#f2e8ff" opacity=".75"/><g>${agaclar}</g>` + tepe("#3a2145", 340, 36, 8, 1) + `<path d="M0 400 V350 Q200 330 400 352 T800 340 V400Z" fill="#241230"/>` +
      `<path d="M-20 70 Q150 50 300 100 Q420 140 560 110 Q680 90 820 140" stroke="#2f1d12" stroke-width="22" fill="none" stroke-linecap="round"/><path d="M-20 62 Q150 42 300 92 Q420 132 560 102 Q680 82 820 132" stroke="#5a3a22" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/>` +
      `<path d="M120 100 q-10 -40 -50 -60 M300 100 q-20 -40 -10 -80 M600 105 q10 -30 50 -40" stroke="#2f1d12" stroke-width="7" fill="none" stroke-linecap="round"/>` +
      `<g class="sway">${kume(120, 80, 90, 30, 11, ["#1f5a43", "#3e8e5a", "#7ad39a"], 18)}${kume(600, 100, 120, 34, 12, ["#1f5a43", "#3e8e5a", "#7ad39a"], 22)}${yaprak(300, 100, -30, 1.3)}${yaprak(500, 120, 200, 1.2)}${yaprak(340, 100, 20, 1)}</g>` +
      // nar
      `<path d="M330 106 Q330 130 332 152" stroke="#3b2a1a" stroke-width="7" fill="none"/><g class="float" style="animation-duration:6s">` +
      `<ellipse cx="334" cy="318" rx="70" ry="9" fill="#000" opacity=".25"/>` +
      `<circle cx="332" cy="230" r="80" fill="url(#nar)"/><path d="M310 152 l8 -14 l8 12 l10 -14 l8 14 l8 -10 l4 14 q-24 12 -46 2Z" fill="#a8402a"/><path d="M314 150 l4 -10 l6 8 l8 -12 l6 12 l8 -8" stroke="#f2b04a" stroke-width="2.2" fill="none"/>` +
      `<ellipse cx="300" cy="196" rx="14" ry="26" fill="#fff" opacity=".22" transform="rotate(20 300 196)"/><circle cx="306" cy="250" r="6.5" fill="#2a0f18"/><circle cx="362" cy="250" r="6.5" fill="#2a0f18"/><path d="M300 245 q6 -8 14 -3 M356 242 q8 -5 14 3" stroke="#2a0f18" stroke-width="3" fill="none"/><path d="M312 290 Q334 274 358 290" stroke="#2a0f18" stroke-width="5" fill="none" stroke-linecap="round"/>` +
      `<path class="drip" d="M372 262 q12 20 0 30 q-12 -10 0 -30Z" fill="#9fe8ff" stroke="#fff" stroke-width="1"/><path class="drip" style="animation-delay:1.2s" d="M300 266 q9 15 0 22 q-9 -7 0 -22Z" fill="#9fe8ff"/></g>` +
      // ayva
      `<path d="M520 120 Q518 142 520 158" stroke="#3b2a1a" stroke-width="7" fill="none"/><g class="float" style="animation-duration:5s;animation-delay:.6s"><ellipse cx="522" cy="318" rx="72" ry="9" fill="#000" opacity=".25"/>` +
      `<path d="M522 154 Q440 176 446 252 Q452 316 522 316 Q592 316 598 252 Q604 176 522 154Z" fill="url(#ayva)"/><path d="M500 158 Q522 146 544 158 Q522 170 500 158Z" fill="#8a6a1a"/>` +
      `<g fill="#fff" opacity=".18">${[[480, 200], [560, 210], [500, 280], [550, 290], [520, 190]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="2.6"/>`).join("")}</g><ellipse cx="478" cy="216" rx="12" ry="28" fill="#fff" opacity=".3" transform="rotate(14 478 216)"/>` +
      `<circle cx="496" cy="246" r="6" fill="#3a2a05"/><circle cx="548" cy="246" r="6" fill="#3a2a05"/><path d="M490 240 q6 -7 13 -2 M541 238 q7 -5 13 2" stroke="#3a2a05" stroke-width="3" fill="none"/><path d="M490 270 Q520 300 556 268" stroke="#3a2a05" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="480" cy="266" rx="9" ry="5" fill="#e87a5a" opacity=".5"/><ellipse cx="562" cy="266" rx="9" ry="5" fill="#e87a5a" opacity=".5"/></g>` +
      `<g>${tane}</g>`;
  },
  3() { // Şahmeran
    let sark = "";
    const r = tohumlu(30);
    for (let i = 0; i < 18; i++) { const x = 20 + i * 46 + r() * 22, h = 40 + r() * 100; sark += `<path d="M${x - 14} -10 L${x} ${h} L${x + 14} -10Z" fill="#071520"/><path d="M${x} -10 L${x} ${h} L${x + 14} -10Z" fill="#030b12"/><path d="M${x - 8} 10 L${x - 2} ${h - 10}" stroke="#2a6a88" stroke-width="1.5" opacity=".5"/>`; }
    const govde = "M200 408 C120 350 170 296 290 296 C420 296 520 300 488 250 C456 204 340 236 372 190 C396 160 436 178 420 150";
    let pul = "";
    for (let i = 0; i < 30; i++) pul += "";
    const baslik = `<g transform="translate(418,152)">` +
      `<path d="M-46 14 Q-52 -30 0 -42 Q52 -30 46 14 Q30 34 0 34 Q-30 34 -46 14Z" fill="#10305a"/><path d="M-46 14 Q-52 -30 0 -42 Q52 -30 46 14" fill="none" stroke="#2a6a9a" stroke-width="3" opacity=".7"/>` +
      `<path d="M-12 -44 Q-58 -40 -52 30 Q-44 74 -62 104 Q-26 80 -20 28Z M12 -44 Q58 -40 52 30 Q44 74 62 104 Q26 80 20 28Z" fill="#0a1e3a"/><path d="M-30 -30 Q-44 10 -40 60 M30 -30 Q44 10 40 60" stroke="#2a6a9a" stroke-width="2" fill="none" opacity=".6"/>` +
      `<path d="M-46 4 Q-72 30 -56 56" stroke="#f2c9a0" stroke-width="9" stroke-linecap="round" fill="none"/><path d="M46 4 Q72 30 56 56" stroke="#f2c9a0" stroke-width="9" stroke-linecap="round" fill="none"/>` +
      `<path d="M-14 -36 Q0 -28 14 -36 L10 -22 Q0 -16 -10 -22Z" fill="#f5c542" stroke="#b8860b" stroke-width="1.5"/><circle cx="0" cy="-26" r="3.4" fill="#d6304a"/>` +
      `<path d="M-22 -82 Q-44 -56 -38 -6 Q-34 14 -22 8 L-20 -50Z M22 -82 Q44 -56 38 -6 Q34 14 22 8 L20 -50Z" fill="#241210"/><path d="M-30 -60 Q-36 -30 -32 -4 M30 -60 Q36 -30 32 -4" stroke="#7a4a3a" stroke-width="2" fill="none" opacity=".7"/><rect x="-6" y="-56" width="12" height="16" fill="#f2c9a0"/><rect x="-6" y="-50" width="12" height="6" fill="#000" opacity=".15"/>` +
      `<ellipse cx="0" cy="-74" rx="20" ry="23" fill="#f2c9a0"/><path d="M8 -94 Q24 -80 18 -58 Q12 -54 8 -58Z" fill="#000" opacity=".12"/>` +
      `<path d="M-23 -78 Q-26 -108 0 -108 Q26 -108 23 -76 Q14 -92 0 -92 Q-14 -92 -23 -78Z" fill="#0a1e3a"/><path d="M-12 -104 Q-18 -94 -18 -84" stroke="#fff" stroke-width="1.6" fill="none" opacity=".35"/>` +
      `<path d="M-30 -94 L-24 -122 L-12 -104 L0 -130 L12 -104 L24 -122 L30 -94Z" fill="#f5c542" stroke="#b8860b" stroke-width="2.4"/><circle cx="0" cy="-114" r="4.4" fill="#d6304a"/><circle cx="-14" cy="-102" r="2.6" fill="#7fe3ff"/><circle cx="14" cy="-102" r="2.6" fill="#7fe3ff"/>` +
      `<path d="M-12 -76 q4 -4 9 0 M3 -76 q4 -4 9 0" stroke="#2a1a1a" stroke-width="1.8" fill="none"/><circle cx="-7" cy="-74" r="1.6" fill="#2a1a1a"/><circle cx="8" cy="-74" r="1.6" fill="#2a1a1a"/><path d="M0 -72 q2 6 0 8" stroke="#b8805a" stroke-width="1.2" fill="none"/><path d="M-5 -62 Q0 -58 5 -62" stroke="#a0504a" stroke-width="2.2" fill="none"/><ellipse cx="-12" cy="-65" rx="3.4" ry="2.2" fill="#e87a6a" opacity=".4"/><ellipse cx="12" cy="-65" rx="3.4" ry="2.2" fill="#e87a6a" opacity=".4"/></g>`;
    return gokyuzu(3, "#030a12", "#0b2c3d") + `<rect width="800" height="400" fill="#04101a" opacity=".6"/>` +
      `<g>${sark}</g>` +
      `<path d="M60 400 V210 Q60 60 400 40 Q740 60 740 210 V400 H690 V220 Q690 100 400 84 Q110 100 110 220 V400Z" fill="#0d2233"/><path d="M110 400 V220 Q110 100 400 84 V400Z" fill="#06121d" opacity=".5"/>` +
      `<ellipse cx="400" cy="378" rx="320" ry="36" fill="#0a3a52"/><ellipse cx="400" cy="378" rx="320" ry="36" fill="url(#p3)" opacity=".9"/><path d="M120 378 Q400 366 680 378" stroke="#7fe3ff" stroke-width="2" fill="none" opacity=".4"/>` +
      `<g opacity=".28" transform="translate(0,756) scale(1,-1)">${kristal(150, 378, 40, 150, -10, "#58d7ff", "#1b79ad", "#e0fbff")}${kristal(650, 378, 46, 176, 10, "#58d7ff", "#1b79ad", "#e0fbff")}</g>` +
      `<circle cx="420" cy="230" r="270" fill="url(#p3)"/>` +
      kristal(150, 384, 44, 170, -10, "#7fe3ff", "#1b79ad", "#e8fcff") + kristal(200, 392, 30, 100, 6, "#58d7ff", "#1b79ad", "#e8fcff") + kristal(106, 396, 28, 86, -8, "#58d7ff", "#1b79ad", "#e8fcff") +
      kristal(650, 384, 50, 190, 10, "#7fe3ff", "#1b79ad", "#e8fcff") + kristal(602, 392, 32, 110, -6, "#58d7ff", "#1b79ad", "#e8fcff") + kristal(704, 398, 30, 92, 8, "#58d7ff", "#1b79ad", "#e8fcff") +
      `<g class="float" style="animation-duration:6s">` +
      `<path d="${govde}" stroke="#04283a" stroke-width="50" fill="none" stroke-linecap="round" stroke-linejoin="round" transform="translate(4,6)" opacity=".5"/>` +
      tup(govde, 44, "#6a5a8a", "#d8cce8", "#ffffff") +
      `<path d="${govde}" stroke="#fff6e8" stroke-width="16" fill="none" stroke-linecap="round" opacity=".7" transform="translate(0,5)"/>` +
      `<path d="${govde}" stroke="#7a6a9a" stroke-width="42" stroke-dasharray="3 17" fill="none" opacity=".2"/>` +
      `<path d="${govde}" stroke="#f5c542" stroke-width="3" stroke-dasharray="1 22" fill="none" opacity=".7" transform="translate(0,-13)"/>` +
      `<path d="M200 408 C170 398 150 388 130 380" stroke="#d8cce8" stroke-width="16" fill="none" stroke-linecap="round"/><path d="${govde}" stroke="#8ae8e0" stroke-width="30" stroke-dasharray="6 26" fill="none" opacity=".35" stroke-linecap="round"/><path d="${govde}" stroke="#f0a8d8" stroke-width="30" stroke-dasharray="6 26" stroke-dashoffset="13" fill="none" opacity=".35" stroke-linecap="round"/>` + baslik + `</g>` +
      `<g>` + kisi(96, 378, { boy: .85, govde: "#8a6a3a", sac: "#2a1a1a" }) + `<path d="M66 336 L134 326 M72 330 L132 334" stroke="#6a4a22" stroke-width="5" stroke-linecap="round"/></g>` +
      kivilcim(4, 24, "#bff4ff", 60, 360);
  },
  4() { // Akıllı Köylü Kızı
    let evler = ev(40, 322, 70, 52, "#4a3a5a", "#7a2a3a", "#ffd77a") + ev(128, 330, 56, 42, "#5a4a6a", "#8a3a2a", "#ffd77a");
    let dumanlar = [[84, 252]].map(p => `<g class="float" opacity=".5"><circle cx="${p[0]}" cy="${p[1]}" r="8" fill="#cfc8e0"/><circle cx="${p[0] + 8}" cy="${p[1] - 16}" r="11" fill="#cfc8e0"/><circle cx="${p[0] + 18}" cy="${p[1] - 34}" r="14" fill="#cfc8e0"/></g>`).join("");
    let tarla = "";
    for (let i = 0; i < 9; i++) tarla += `<path d="M${-20 + i * 110} 400 Q${40 + i * 110} ${340 - i * 3} ${300 + i * 90} ${330 + i * 2}" stroke="${i % 2 ? "#6a7a3a" : "#8a8a44"}" stroke-width="14" fill="none" opacity=".35"/>`;
    return gokyuzu(4, "#1a2a6c", "#f08a5d") + `<defs><pattern id="ag4" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="9" height="9" fill="#00a8d8"/><path d="M0 0H9M0 0V9" stroke="#e8d8a0" stroke-width="1.4"/></pattern></defs>` +
      `<circle cx="640" cy="230" r="150" fill="#ffd9a0" opacity=".28"/><circle cx="640" cy="230" r="70" fill="#ffe7b8"/>` +
      yildizlar(4, 9, 110, 28) + bulut(160, 120, 1.1, "#e8a090", 2) + bulut(430, 80, .8, "#d88a8a", 3) +
      dag("#4a4a8a", "#2c2c60", 290, 60, 14) +
      `<path d="M500 300 Q580 240 660 250 Q740 244 820 300Z" fill="#2a2a58"/>` +
      `<g fill="#1a1840"><rect x="590" y="170" width="18" height="90"/><rect x="620" y="140" width="24" height="120"/><rect x="656" y="176" width="18" height="84"/><rect x="582" y="238" width="104" height="24"/>` +
      `<path d="M582 170 L599 138 L616 170Z M612 140 L632 96 L652 140Z M648 176 L665 144 L682 176Z"/></g>` +
      `<g fill="#ffd77a"><rect x="628" y="170" width="6" height="12"/><rect x="628" y="196" width="6" height="12"/><rect x="596" y="190" width="5" height="10"/><rect x="662" y="196" width="5" height="10"/></g>` +
      `<path d="M632 96 V74 M632 76 L654 82 L632 90" stroke="#ffd77a" stroke-width="2" fill="#d6304a"/>` +
      `<rect x="-20" y="318" width="860" height="90" fill="#2a2a58"/>` + tarla + dumanlar + `<g>${evler}</g>` +
      `<path d="M300 400 Q380 360 470 350 Q560 340 620 288 L636 292 Q580 350 520 366 Q450 380 420 400Z" fill="#c9a36a" opacity=".6"/>` +
      `<g fill="#1a1230">${[[10, 330], [250, 336]].map(p => cam_agaci(p[0] + 20, p[1] + 40, 90)).join("")}</g>` +
      // eşek ve kız: ayakları yere değiyor
      at(400, 380, 1.0, "#9a8a7a", "#5a4a3c", true) +
      `<g filter="url(#gk4)"><path d="M382 306 Q372 340 380 372 M402 306 Q410 340 402 374" stroke="#f2c9a0" stroke-width="7" stroke-linecap="round" fill="none"/><ellipse cx="379" cy="376" rx="7" ry="3" fill="#4a3220"/><ellipse cx="403" cy="377" rx="7" ry="3" fill="#4a3220"/></g>` +
      kisi(392, 322, { boy: .72, govde: "url(#ag4)", kadin: true, sac: "#2a1a1a", uzat: true }) +
      `<g transform="translate(440,306)" filter="url(#gk4)"><path d="M-14 -4 Q-18 18 -8 22 H8 Q18 18 14 -4Z" fill="#a05a2a"/><path d="M-14 -4 H14" stroke="#5a2a10" stroke-width="3"/><path d="M-10 -4 Q0 -24 10 -4" stroke="#5a2a10" stroke-width="2" fill="none"/></g>` +
      `<g class="fly"><ellipse cx="452" cy="268" rx="9" ry="5.5" fill="#8a6a4a"/><circle cx="460" cy="264" r="4" fill="#8a6a4a"/><path d="M462 264 l5 1 l-5 2Z" fill="#e8a030"/><path d="M446 266 q-8 -12 -16 -8 q6 8 14 12Z M450 264 q4 -14 -2 -20 q-4 10 -4 20Z" fill="#a8845a"/></g>` +
      `<g class="float" font-family="Georgia,serif" fill="#fff" opacity=".85" font-size="44"><text x="520" y="150">?</text><text x="552" y="190" font-size="30">!</text></g>` +
      `<g fill="#1a1230">${[[200, 120], [240, 104], [280, 124]].map(p => `<path class="fly" d="M${p[0]} ${p[1]} q8 -10 16 0 q8 -10 16 0" stroke="#1a1230" stroke-width="2.5" fill="none"/>`).join("")}</g>`;
  },
  5() { // Avcı Ahmet
    let a = "", b = "", c = "";
    const r = tohumlu(11);
    for (let i = 0; i < 20; i++) a += `<g fill="#0e3329">${cam_agaci(6 + i * 42 + r() * 20, 320, 130 + r() * 80)}</g>`;
    for (let i = 0; i < 15; i++) c += `<g fill="#0a241d">${cam_agaci(20 + i * 56 + r() * 24, 362, 190 + r() * 90)}</g>`;
    [0, 1, 9, 10].forEach(i => { b += `<path d="M${i * 80 - 16} 420 Q${i * 80 - 10} 330 ${i * 80} 100 L${i * 80 + 30} 100 Q${i * 80 + 34} 330 ${i * 80 + 46} 420Z" fill="#050f0b"/>${kume(i * 80 + 14, 70, 70, 50, i + 5, ["#04140e", "#071d15", "#0b2a1f"], 18)}`; });
    let felek = ""; for (let i = 0; i < 6; i++) felek += `<path d="M${540 + i * 36} 396 q${6} -40 ${20} -50 M${540 + i * 36} 396 q${-8} -30 ${-20} -40" stroke="#1a5a40" stroke-width="3" fill="none"/>`;
    return gokyuzu(5, "#071a1a", "#1d4d3f") + yildizlar(5, 2, 150, 40) + ay(330, 74, 30) + a + sis(300, "#9fe8d0", 22) + c +
      huzme(330, 80, "#cfeee0", 5) +
      `<path d="M-20 372 Q200 350 400 366 T840 360 V420 H-20Z" fill="#12402f"/><path d="M60 400 Q200 372 360 384 Q520 394 700 380" stroke="#7fe3ff" stroke-width="12" fill="none" opacity=".45" stroke-linecap="round"/><path d="M80 396 Q220 376 360 388" stroke="#e8fbff" stroke-width="2" fill="none" opacity=".6"/>` +
      `<g opacity=".28" transform="translate(0,820) scale(1,-1)"></g>` + geyik(480, 200, 1.2, "#f0c050") +
      `<g stroke-linecap="round">${felek}</g>` +
      `<g>${[[330, 392], [352, 398], [610, 394]].map(p => `<g><path d="M${p[0]} ${p[1]} v-12" stroke="#d8c8a8" stroke-width="3"/><path d="M${p[0] - 9} ${p[1] - 12} q9 -14 18 0Z" fill="#c0452a"/><circle cx="${p[0] - 3}" cy="${p[1] - 16}" r="1.6" fill="#fff"/></g>`).join("")}</g>` +
      kisi(230, 356, { boy: 1.05, govde: "#2b1b10", sac: "#3a2412", baslik: `<path d="M-14 -78 H14 L9 -98 H-9Z" fill="#7a5530"/><path d="M-16 -78 H16" stroke="#4a3220" stroke-width="3"/><path d="M36 -46 Q56 -8 36 30" stroke="#d9b077" stroke-width="3.5" fill="none"/><path d="M36 -46 L36 30" stroke="#fff" stroke-width="1"/>`, uzat: true }) +
      b + kivilcim(5, 30, "#d7ff6a", 140, 380);
  },
  6() { // Sedef Kakmalı Beşik
    let tahta = ""; for (let i = 0; i < 9; i++) tahta += `<path d="M${i * 100 - 40} 330 L${i * 120 - 120} 410" stroke="#241522" stroke-width="2" opacity=".7"/>`;
    let duvar = ""; for (let i = 0; i < 14; i++) for (let j = 0; j < 4; j++) duvar += `<path d="M${i * 62 + (j % 2) * 31} ${j * 70 + 12} l8 -9 l8 9 l-8 9Z" fill="#4a3258" opacity=".35"/>`;
    let yildiz = "";
    for (let i = 0; i < 5; i++) yildiz += `<g class="sway" style="animation-delay:${i * .35}s"><path d="M${546 + i * 36} 0 V${64 + (i % 2) * 26}" stroke="#d8c9a8" stroke-width="1.5"/><path d="M${546 + i * 36} ${64 + (i % 2) * 26} l5 10 l11 1 l-8 7 l2 11 l-10 -6 l-10 6 l2 -11 l-8 -7 l11 -1Z" fill="#f5c542" stroke="#b8860b" stroke-width="1"/></g>`;
    let sedef = "";
    for (let i = 0; i < 9; i++) sedef += `<path d="M${334 + i * 30} 272 l9 12 l-9 12 l-9 -12Z" fill="url(#sd)" stroke="#6b4a2e" stroke-width="1.2"/>`;
    return gokyuzu(6, "#241636", "#4a3258") + `<defs><linearGradient id="sd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e8f7ff"/><stop offset=".3" stop-color="#ffd6f0"/><stop offset=".65" stop-color="#bfe9ff"/><stop offset="1" stop-color="#f5f0ff"/></linearGradient><linearGradient id="ahsap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a5a30"/><stop offset="1" stop-color="#4a2c16"/></linearGradient></defs>` +
      duvar + `<rect y="316" width="800" height="100" fill="#2c1a2a"/>` + tahta + `<path d="M-20 316 H840" stroke="#6a4a50" stroke-width="5"/>` +
      // pencere
      `<g><rect x="50" y="44" width="200" height="250" rx="10" fill="#6a4a2e"/><rect x="62" y="56" width="176" height="226" rx="6" fill="#0a1030"/>` + yildizlar(6, 8, 0, 0) + `<g fill="#fff">${[[90, 90], [200, 80], [110, 240], [210, 250], [80, 160], [220, 170]].map(p => `<circle class="tw" cx="${p[0]}" cy="${p[1]}" r="1.8"/>`).join("")}</g><circle cx="170" cy="120" r="44" fill="#ffe7b8" opacity=".25"/><circle cx="170" cy="120" r="26" fill="#fff4d0"/><path d="M62 170 H238 M150 56 V282" stroke="#6a4a2e" stroke-width="6"/>` +
      `<path d="M30 38 Q50 150 40 300 L80 300 Q70 150 90 38Z" fill="#7a2a4a"/><path d="M270 38 Q250 150 260 300 L220 300 Q230 150 210 38Z" fill="#7a2a4a"/><path d="M40 60 Q60 150 52 290 M255 60 Q238 150 246 290" stroke="#a04a6a" stroke-width="3" fill="none" opacity=".6"/></g>` +
      // raf
      `<rect x="290" y="150" width="190" height="9" fill="#6a4a2e"/><rect x="300" y="159" width="8" height="16" fill="#4a2c16"/><rect x="462" y="159" width="8" height="16" fill="#4a2c16"/>` +
      `<g><rect x="316" y="104" width="38" height="46" rx="4" fill="#d6304a"/><rect x="324" y="114" width="22" height="9" fill="#ffd77a"/><circle cx="400" cy="130" r="20" fill="#f5c542"/><path d="M392 128 h16 M400 120 v16" stroke="#a8801f" stroke-width="2"/><rect x="430" y="110" width="30" height="40" rx="3" fill="#2f8aa8"/><path d="M436 118 l18 24 M454 118 l-18 24" stroke="#fff" stroke-width="2" opacity=".6"/></g>` +
      // halı
      `<ellipse cx="450" cy="360" rx="270" ry="38" fill="#7a2a4a"/><ellipse cx="450" cy="360" rx="240" ry="31" fill="#a04a6a"/><ellipse cx="450" cy="360" rx="190" ry="24" fill="none" stroke="#f5c542" stroke-width="2.5" stroke-dasharray="10 8"/><ellipse cx="450" cy="360" rx="130" ry="16" fill="none" stroke="#ffd6f0" stroke-width="2"/>` +
      `<circle cx="448" cy="240" r="200" fill="url(#p6)"/>` +
      // beşik
      `<g class="rock" style="transform-origin:448px 340px"><path d="M300 236 Q448 346 596 236 L568 320 Q448 374 328 320Z" fill="url(#ahsap)"/><path d="M300 236 Q448 346 596 236" fill="none" stroke="#b07a40" stroke-width="7" stroke-linecap="round"/>` +
      `<path d="M312 262 Q448 350 584 262" stroke="#e8c080" stroke-width="2" fill="none" opacity=".6"/>${sedef}` +
      `<path d="M300 236 V176 Q300 156 318 158 M596 236 V176 Q596 156 578 158" stroke="#b07a40" stroke-width="9" fill="none" stroke-linecap="round"/>` +
      `<path d="M318 158 Q448 118 578 158" stroke="#b07a40" stroke-width="7" fill="none" stroke-linecap="round"/>` +
      `<path d="M318 168 Q448 196 578 168 L578 236 Q448 330 318 236Z" fill="#3a2440"/><path d="M318 168 Q448 196 578 168 L578 190 Q448 218 318 190Z" fill="#1a0f22" opacity=".6"/>` +
      `<g><path d="M334 226 Q448 300 562 226 Q560 196 448 210 Q336 196 334 226Z" fill="#f2a0c0"/><path d="M334 226 Q448 300 562 226" fill="none" stroke="#fff" stroke-width="2" opacity=".5"/>${[0, 1, 2, 3, 4, 5].map(i => `<path d="M${368 + i * 30} ${240 + Math.abs(i - 2.5) * 5} l4 7 l8 1 l-6 5 l2 8 l-8 -4 l-8 4 l2 -8 l-6 -5 l8 -1Z" fill="#ffd6f0" opacity=".75"/>`).join("")}</g>` +
      `<g transform="translate(448,196)"><ellipse cx="0" cy="6" rx="34" ry="24" fill="#f0e0f0"/><circle cx="0" cy="0" r="22" fill="#f2c9a0"/><path d="M-22 -4 Q-20 -22 0 -22 Q20 -22 22 -4 Q10 -14 0 -14 Q-10 -14 -22 -4Z" fill="#3a2412"/><path d="M-9 0 q4 3 8 0 M3 0 q4 3 8 0" stroke="#4a2a1a" stroke-width="1.8" fill="none"/><path d="M-3 9 q3 2 6 0" stroke="#a0504a" stroke-width="2" fill="none"/><ellipse cx="-13" cy="5" rx="4" ry="2.6" fill="#e87a6a" opacity=".5"/><ellipse cx="13" cy="5" rx="4" ry="2.6" fill="#e87a6a" opacity=".5"/></g>` +
      `<path d="M334 226 Q448 300 562 226 Q448 270 334 226Z" fill="#f2a0c0"/></g>` +
      `<g>${yildiz}</g>` + kivilcim(6, 16, "#ffd6f0", 120, 330);
  },
  7() { // Kınalı Keklik
    let cubuk = "";
    for (let i = 0; i <= 10; i++) { const t = i / 10, x = 30 + t * 140; cubuk += `<path d="M${x} 22 Q${x + (t - .5) * 40} 94 ${x + (t - .5) * 34} 164" stroke="#e8b830" stroke-width="2.6" fill="none"/>`; }
    let halka = [40, 80, 120, 150].map(y => `<ellipse cx="100" cy="${y}" rx="${70 - (y < 60 ? (60 - y) * .8 : 0)}" ry="7" fill="none" stroke="#e8b830" stroke-width="2.2" opacity=".9"/>`).join("");
    let cicek = ""; const r = tohumlu(14);
    for (let i = 0; i < 26; i++) { const x = r() * 800, y = 350 + r() * 44; cicek += `<path d="M${x.toFixed(0)} ${y.toFixed(0)} v-${(10 + r() * 14).toFixed(0)}" stroke="#2a5a3a" stroke-width="2"/><circle cx="${x.toFixed(0)}" cy="${(y - 22 + r() * 8).toFixed(0)}" r="${(3 + r() * 2).toFixed(1)}" fill="${["#e04a4a", "#f5c542", "#f2a0c0"][i % 3]}"/>`; }
    return gokyuzu(7, "#2a1740", "#f0905a") + `<circle cx="580" cy="190" r="140" fill="#ffd9a0" opacity=".25"/><circle cx="580" cy="190" r="48" fill="#ffe7b8"/>` +
      yildizlar(7, 4, 90, 24) + bulut(300, 90, .9, "#e8907a", 8) + bulut(660, 130, .7, "#d87a7a", 9) +
      dag("#5a3668", "#3a2248", 280, 100, 20) + dag("#3a2248", "#241432", 316, 60, 21) + tepe("#1a0f24", 362, 34, 22, 1) + `<rect x="-20" y="370" width="860" height="50" fill="#120a1a"/>` + cicek +
      `<g transform="translate(60,130)"><path d="M100 -30 V22" stroke="#c9a040" stroke-width="3"/><circle cx="100" cy="-34" r="7" fill="none" stroke="#e8b830" stroke-width="3"/>` +
      `<path d="M30 164 Q30 60 100 24 Q170 60 170 164Z" fill="#e8b830" opacity=".07"/>${cubuk}${halka}<path d="M28 166 H172" stroke="#e8b830" stroke-width="6"/><ellipse cx="100" cy="168" rx="74" ry="8" fill="#b8901f"/>` +
      `<path d="M62 44 Q100 4 138 44" stroke="#e8b830" stroke-width="3" fill="none"/>` +
      `<g transform="rotate(-24 172 164)"><path d="M170 24 Q196 60 196 164 L170 164Z" fill="none" stroke="#e8b830" stroke-width="3"/><path d="M178 30 V164 M186 40 V164" stroke="#e8b830" stroke-width="2"/><circle cx="196" cy="100" r="4" fill="#f5c542"/></g></g>` +
      `<g class="fly" style="transform-origin:420px 210px">` +
      `<path d="M370 216 Q330 150 262 126 Q290 190 346 232Z" fill="#7a4020"/><path d="M382 208 Q362 126 314 90 Q340 150 392 212Z" fill="#9a5a30"/><path d="M392 206 Q386 140 360 100 Q378 156 402 210Z" fill="#c07a44"/>` +
      `<path d="M300 140 l14 8 M286 160 l16 6 M326 116 l8 14 M348 120 l4 14" stroke="#e8b27a" stroke-width="2.2" opacity=".7"/>` +
      `<path d="M362 220 Q372 262 440 256 Q488 246 484 206 Q472 176 436 176 Q388 178 362 220Z" fill="#b8703a"/><path d="M380 232 Q430 262 478 232 Q470 252 430 256 Q394 254 380 232Z" fill="#e8c898"/>` +
      `<g fill="#6a3a1a" opacity=".65">${[[404, 204], [420, 196], [436, 200], [452, 208], [410, 218], [428, 214], [446, 222], [394, 224]].map(p => `<path d="M${p[0] - 6} ${p[1]} q6 -8 12 0 q-6 4 -12 0Z"/>`).join("")}</g>` +
      `<circle cx="478" cy="188" r="17" fill="#b8703a"/><path d="M462 196 Q478 214 494 196 L492 204 Q478 214 464 204Z" fill="#14100c"/><path d="M468 174 Q478 166 490 174" stroke="#f5e8d0" stroke-width="3" fill="none"/>` +
      `<path d="M492 188 L516 196 L492 202Z" fill="#e04a4a"/><circle cx="484" cy="184" r="3.4" fill="#111"/><circle cx="485" cy="183" r="1" fill="#fff"/>` +
      `<path d="M410 252 l-6 22 M430 254 l-2 22" stroke="#e04a4a" stroke-width="3" stroke-linecap="round"/>` +
      `<g fill="#e04a4a"><circle cx="406" cy="238" r="3.6"/><circle cx="424" cy="244" r="3.6"/><circle cx="442" cy="240" r="3.6"/><circle cx="458" cy="230" r="3.6"/></g><path d="M366 226 L326 252 L372 242Z" fill="#7a4020"/></g>` +
      kivilcim(7, 22, "#ffd9a0", 80, 340);
  },
  8() { // Nazar Otu
    let otlar = "", o = "";
    const r = tohumlu(40);
    for (let i = 0; i < 16; i++) { const x = 20 + i * 52 + r() * 24, h = 40 + r() * 50; otlar += `<g class="sway" style="animation-delay:${(r() * 2).toFixed(1)}s;transform-origin:${x}px 400px"><path d="M${x} 400 Q${x + 10} ${400 - h / 2} ${x + (r() - .5) * 16} ${400 - h}" stroke="#1f6a46" stroke-width="3" fill="none"/><path d="M${x + 2} ${400 - h * .5} q14 -8 22 -20 q-4 16 -22 20Z" fill="#2f8a5a"/><path d="M${x} ${400 - h * .4} q-14 -8 -20 -18 q4 14 20 18Z" fill="#3aa86a"/></g>`; }
    for (let i = 0; i < 18; i++) o += `<circle class="tw" cx="${(r() * 800).toFixed(0)}" cy="${(190 + r() * 190).toFixed(0)}" r="${(2 + r() * 2).toFixed(1)}" fill="#d7ff6a" style="animation-delay:${(r() * 3).toFixed(1)}s"/>`;
    const gz = (cx, cy, R) => `<circle cx="${cx}" cy="${cy}" r="${R + 24}" fill="url(#p8)"/><circle cx="${cx}" cy="${cy}" r="${R}" fill="#1a54c8"/><circle cx="${cx}" cy="${cy}" r="${R * .72}" fill="#f4f8ff"/><circle cx="${cx}" cy="${cy}" r="${R * .46}" fill="#00a8ff"/><circle cx="${cx}" cy="${cy}" r="${R * .22}" fill="#06101e"/><circle cx="${cx - R * .1}" cy="${cy - R * .1}" r="${R * .08}" fill="#fff"/><path d="M${cx - R} ${cy} A${R} ${R} 0 0 1 ${cx + R} ${cy}" stroke="#fff" stroke-width="2" fill="none" opacity=".25"/>`;
    return gokyuzu(8, "#06101e", "#0f4040") + yildizlar(8, 6, 170, 60) + `<circle cx="150" cy="80" r="36" fill="#eaf8ff" opacity=".85"/><circle cx="150" cy="80" r="70" fill="#9fe8ff" opacity=".1"/>` +
      dag("#0a2c34", "#061c24", 300, 80, 41) + tepe("#0a2428", 340, 30, 9, 1) + `<path d="M-20 400 V350 Q200 330 400 350 T840 340 V400Z" fill="#071a20"/>` +
      `<g class="float">${gz(400, 110, 62)}<path d="M400 172 Q394 200 400 240" stroke="#7fe3ff" stroke-width="2" opacity=".4"/></g>` +
      `<g>${gz(180, 250, 20)}${gz(640, 230, 26)}</g>` +
      `<path d="M400 400 Q396 330 402 262" stroke="#1f6a46" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M400 400 Q396 330 402 262" stroke="#46c67f" stroke-width="3" fill="none" transform="translate(-2,0)"/>` +
      `<g class="sway" style="transform-origin:400px 350px"><path d="M400 340 Q344 340 316 298 Q374 296 400 330Z" fill="#2f8a5a"/><path d="M400 340 Q356 332 326 304" stroke="#7ad39a" stroke-width="2" fill="none"/><path d="M402 310 Q458 306 486 262 Q428 264 402 300Z" fill="#3aa86a"/><path d="M404 300 Q450 288 476 268" stroke="#9aeab0" stroke-width="2" fill="none"/><path d="M400 372 Q336 376 314 346 Q372 338 400 362Z" fill="#256e48"/><path d="M402 354 Q464 358 490 326 Q430 318 402 344Z" fill="#46c67f"/>` +
      `<circle cx="402" cy="256" r="46" fill="#d7ff6a" opacity=".16"/><circle cx="402" cy="256" r="14" fill="#d7ff6a"/><circle cx="398" cy="252" r="5" fill="#fffbc0"/>${[0, 1, 2, 3, 4, 5].map(i => `<path d="M402 256 L${(402 + Math.cos(i * 1.05) * 28).toFixed(0)} ${(256 + Math.sin(i * 1.05) * 28).toFixed(0)}" stroke="#d7ff6a" stroke-width="3" stroke-linecap="round"/>`).join("")}</g>` +
      otlar + o;
  },
  9() { // Cüce Padişah
    let kemer = "", sutun = "", lamba = "";
    [40, 180, 620, 760].forEach((x, i) => {
      sutun += `<rect x="${x - 24}" y="60" width="48" height="300" fill="#251a42"/><rect x="${x + 4}" y="60" width="20" height="300" fill="#150f2c" opacity=".7"/><path d="M${x - 30} 60 H${x + 30} L${x + 24} 44 H${x - 24}Z" fill="#3a2a62"/><path d="M${x - 32} 360 H${x + 32} V376 H${x - 32}Z" fill="#3a2a62"/>`;
      sutun += `<path d="M${x - 10} 80 V350 M${x} 80 V350 M${x + 10} 80 V350" stroke="#3a2a62" stroke-width="2" opacity=".6"/>`;
    });
    kemer += `<path d="M180 60 Q400 -20 620 60" stroke="#3a2a62" stroke-width="16" fill="none"/><path d="M40 60 Q110 -10 180 60" stroke="#3a2a62" stroke-width="14" fill="none"/><path d="M620 60 Q690 -10 760 60" stroke="#3a2a62" stroke-width="14" fill="none"/>`;
    [[260, 130], [400, 100], [540, 130]].forEach(p => { lamba += `<g class="sway" style="transform-origin:${p[0]}px 0"><path d="M${p[0]} 0 V${p[1] - 18}" stroke="#d8c9a8" stroke-width="1.6"/><path d="M${p[0] - 14} ${p[1] - 14} H${p[0] + 14} L${p[0] + 9} ${p[1] + 14} H${p[0] - 9}Z" fill="#e8b830"/><ellipse cx="${p[0]}" cy="${p[1]}" rx="8" ry="10" fill="#fff0b0"/><circle cx="${p[0]}" cy="${p[1]}" r="44" fill="#ffd77a" opacity=".16"/></g>`; });
    const renk = ["#5b3a8a", "#2f6f8f", "#8a3a5b", "#3a6a4a", "#8a6a2f", "#4a4a8f"];
    let halk = "";
    [100, 200, 300, 500, 600, 700].forEach((x, i) => { halk += kisi(x, 386, { boy: 1.7, govde: renk[i], kadin: i % 2 === 1, sac: i % 2 ? "#2a1a1a" : "#3a2a1a" }); });
    return gokyuzu(9, "#1d1240", "#4a2a6b") + `<rect x="-20" y="-20" width="860" height="440" fill="#2a1a4a"/>` +
      `<g opacity=".2">${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => `<path d="M${i * 100 + 20} 70 l14 14 l-14 14 l-14 -14Z M${i * 100 + 70} 100 l14 14 l-14 14 l-14 -14Z" fill="#8a6ac0"/>`).join("")}</g>` +
      `<path d="M300 40 Q400 -10 500 40 V240 H300Z" fill="#1a1030"/><path d="M300 40 Q400 -10 500 40" stroke="#8a6ac0" stroke-width="4" fill="none"/>` +
      kemer + sutun + lamba +
      `<path d="M340 380 L370 276 H430 L460 380Z" fill="#7a2a4a"/><path d="M356 380 L378 276 H422 L444 380Z" fill="#a04a6a"/><path d="M-20 380 H840 V420 H-20Z" fill="#150c28"/>` +
      `<path d="M300 380 H500 L470 296 H330Z" fill="#3a2a5a"/><path d="M330 296 H470 V284 H330Z" fill="#4a3a72"/>` +
      `<g class="pulse"><path d="M358 284 V196 Q400 170 442 196 V284Z" fill="#5a2a7a"/><path d="M350 200 Q400 130 450 200 V210 H350Z" fill="#7a3a9a"/></g>` +
      `<circle cx="400" cy="240" r="170" fill="url(#p9)"/>` + halk +
      kisi(400, 292, { boy: .6, govde: "#f5c542", sac: "#d8d8d8", baslik: `<path d="M-24 -78 L-24 -112 L-12 -96 L0 -122 L12 -96 L24 -112 L24 -78Z" fill="#f5c542" stroke="#b8860b" stroke-width="2.4"/><circle cx="0" cy="-104" r="4" fill="#d6304a"/><circle cx="-14" cy="-90" r="2.6" fill="#7fe3ff"/><circle cx="14" cy="-90" r="2.6" fill="#7fe3ff"/><path d="M-10 -66 Q0 -50 10 -66 L8 -46 Q0 -40 -8 -46Z" fill="#e8e8e8"/>` }) +
      `<g>${lamba}</g>`;
  },
  10() { // Ağlayan Ağaç
    let sark = "", d = "";
    const r = tohumlu(71);
    for (let i = 0; i < 26; i++) {
      const x = 210 + i * 15 + r() * 8, ust = 150 + Math.abs(i - 13) * -3 + r() * 30, boy = 70 + r() * 70;
      sark += `<path d="M${x} ${ust} Q${x + (r() - .5) * 16} ${ust + boy * .5} ${x + (r() - .5) * 10} ${ust + boy}" stroke="${i % 3 ? "#2e7d5b" : "#58b98a"}" stroke-width="3" fill="none"/>`;
      for (let j = 1; j < 5; j++) sark += `<ellipse cx="${(x + (r() - .5) * 6).toFixed(0)}" cy="${(ust + j * boy / 5).toFixed(0)}" rx="3.4" ry="7" fill="${j % 2 ? "#3e9a6e" : "#2e7d5b"}" transform="rotate(${(r() * 50 - 25).toFixed(0)})" transform-origin="${x} ${ust + j * boy / 5}"/>`;
    }
    for (let i = 0; i < 14; i++) d += `<path class="drip" style="animation-delay:${i * .37}s" d="M${230 + i * 25} ${250 + (i % 3) * 18} q7 12 0 18 q-7 -6 0 -18Z" fill="#9fe8ff" stroke="#fff" stroke-width=".8"/>`;
    let ot = ""; for (let i = 0; i < 40; i++) ot += `<path d="M${i * 21} 400 q3 -14 ${(r() - .5) * 10} -${18 + r() * 14}" stroke="#1f5a43" stroke-width="2.4" fill="none"/>`;
    return gokyuzu(10, "#102233", "#3a6a6a") + yildizlar(10, 8, 120, 30) + `<circle cx="140" cy="90" r="64" fill="#ffe7b8" opacity=".14"/><circle cx="140" cy="90" r="38" fill="#ffe7b8" opacity=".85"/>` + dag("#264a50", "#1a3a40", 300, 50, 72) + tepe("#1c3a3c", 330, 30, 21, 1) +
      `<path d="M-20 400 V356 Q200 336 400 356 T840 348 V400Z" fill="#12302e"/>` +
      `<path d="M318 400 Q366 376 372 320 Q368 270 366 230 Q352 200 346 170 L376 190 Q392 210 400 214 Q410 208 428 188 L456 168 Q448 200 434 230 Q430 280 428 320 Q434 376 482 400Z" fill="#2a1d14"/>` +
      `<path d="M372 320 Q380 280 374 240 M406 400 Q410 320 404 226 M428 330 Q422 290 428 250" stroke="#4a3322" stroke-width="5" fill="none"/><path d="M386 400 Q396 340 392 280" stroke="#6a4a30" stroke-width="2" fill="none" opacity=".7"/>` +
      `<path d="M346 400 Q330 398 316 404 M470 400 Q486 398 500 404" stroke="#2a1d14" stroke-width="9" fill="none" stroke-linecap="round"/>` +
      `<g class="sway" style="transform-origin:400px 200px">${kume(400, 120, 230, 96, 5, ["#1f5a43", "#2e7d5b", "#58b98a"], 95)}${kume(330, 150, 130, 60, 8, ["#1f5a43", "#2e7d5b", "#58b98a"], 40)}${sark}</g>` + d +
      `<g>${ot}</g>` +
      `<g>` + kisi(560, 384, { boy: .9, govde: "#c05a3a", sac: "#2a1a1a" }) + kisi(612, 388, { boy: .65, govde: "#e0b040", kadin: true, sac: "#2a1a1a" }) + kisi(250, 388, { boy: .7, govde: "#4a7ab0", sac: "#1a1010" }) + `</g>` + kivilcim(10, 14, "#d7ff6a", 200, 380);
  },
  11() { // Gümüş Kanat
    let b = "";
    const r = tohumlu(51);
    for (let i = 0; i < 50; i++) { const x = i * 16 + 6, h = 30 + (i % 5) * 7 + r() * 8; b += `<g class="sway" style="animation-delay:${(r() * 3).toFixed(1)}s;transform-origin:${x}px 400px"><path d="M${x} 400 Q${x + 3} ${400 - h / 2} ${x + 6} ${400 - h}" stroke="#d8a530" stroke-width="2.4" fill="none"/><ellipse cx="${x + 6}" cy="${400 - h - 8}" rx="3.4" ry="10" fill="#f5c542" transform="rotate(${(r() * 16 - 8).toFixed(0)} ${x + 6} ${400 - h - 8})"/><path d="M${x + 6} ${400 - h - 16} v-8" stroke="#f5d878" stroke-width="1"/></g>`; }
    let tuy = "";
    [[-1, 90], [-1, 120], [-1, 150], [1, 90], [1, 120], [1, 150]].forEach(p => { const d = p[0]; tuy += `<path d="M${400 + d * 40} ${150 + (p[1] - 90) * .2} Q${400 + d * 200} ${p[1] - 60} ${400 + d * (330 - (p[1] - 90) * .4)} ${p[1] - 8}" stroke="#c8d6e2" stroke-width="2.4" fill="none" opacity=".8"/>`; });
    return gokyuzu(11, "#0b1c3a", "#7ab0e0") + `<circle cx="640" cy="110" r="110" fill="#fff" opacity=".16"/><circle cx="640" cy="110" r="48" fill="#fff6d8"/>` + yildizlar(11, 3, 80, 16) +
      bulut(150, 90, 1.2, "#c8dcf0", 3) + bulut(520, 150, .9, "#b8d0ea", 4) +
      dag("#3a5a8a", "#264266", 270, 130, 31) + `<path d="M0 300 L120 190 L220 270 L330 160 L450 280 L560 200 L680 290 L800 220 V400 H0Z" fill="#26426a" opacity=".0"/>` + dag("#26426a", "#183050", 316, 70, 32) +
      `<rect x="-20" y="330" width="860" height="80" fill="#8a6a1a"/><rect x="-20" y="330" width="860" height="80" fill="#f0c040" opacity=".25"/>` + b +
      `<g class="glide"><path d="M400 150 Q300 56 120 86 Q240 110 330 168Z" fill="#cfdde9"/><path d="M400 150 Q500 56 680 86 Q560 110 470 168Z" fill="#cfdde9"/>` +
      `<path d="M400 150 Q300 84 190 106 Q280 128 346 168Z" fill="#fff" opacity=".7"/><path d="M400 150 Q500 84 610 106 Q520 128 454 168Z" fill="#fff" opacity=".7"/>` +
      `<path d="M120 86 Q104 96 100 112 Q122 102 142 92Z M148 90 Q136 104 136 122 Q156 110 176 98Z M680 86 Q696 96 700 112 Q678 102 658 92Z M652 90 Q664 104 664 122 Q644 110 624 98Z" fill="#dbe6f0"/>` + tuy +
      `<path d="M388 176 Q400 232 412 176Z" fill="#e8f0f8"/><path d="M392 200 Q400 262 408 200Z" fill="#b8c8d8"/><path d="M380 214 L400 262 L420 214 Q400 224 380 214Z" fill="#fff"/>` +
      `<ellipse cx="400" cy="168" rx="24" ry="46" fill="#eef4f9"/><ellipse cx="392" cy="160" rx="10" ry="30" fill="#fff" opacity=".7"/>` +
      `<circle cx="400" cy="116" r="17" fill="#eef4f9"/><path d="M400 120 L420 132 L398 130Z" fill="#f5c542"/><path d="M400 120 L412 130 L398 130Z" fill="#c8901e"/><circle cx="394" cy="112" r="3.4" fill="#111"/><circle cx="395" cy="111" r="1" fill="#fff"/><path d="M386 104 q8 -5 16 0" stroke="#a9bccb" stroke-width="2" fill="none"/>` +
      `<g stroke="#f5c542" stroke-width="2.5" stroke-linecap="round"><path d="M392 210 l-6 14 M386 224 l-8 3 M386 224 l-3 8 M408 210 l6 14 M414 224 l8 3 M414 224 l3 8"/></g></g>` +
      `<g opacity=".7">${[0, 1, 2, 3, 4].map(i => `<path class="fly" style="animation-delay:${i * .4}s" d="M${620 + i * 30} ${190 + (i % 2) * 16} q6 -8 12 0 q6 -8 12 0" stroke="#10203a" stroke-width="2" fill="none"/>`).join("")}</g>`;
  },
  12() { // Cömert ile Cimri
    let kum = "";
    const r = tohumlu(60);
    for (let i = 0; i < 40; i++) kum += `<ellipse cx="${(r() * 800).toFixed(0)}" cy="${(350 + r() * 50).toFixed(0)}" rx="${(10 + r() * 20).toFixed(0)}" ry="2.4" fill="#f0c080" opacity=".4"/>`;
    let ekmek = ""; for (let i = 0; i < 3; i++) ekmek += `<ellipse cx="${262 + i * 6}" cy="${322 - i * 6}" rx="19" ry="9" fill="#d9a35a"/><path d="M${250 + i * 6} ${320 - i * 6} q6 -4 12 0 M${262 + i * 6} ${318 - i * 6} q6 -4 12 0" stroke="#a8742c" stroke-width="1.6" fill="none"/>`;
    return gokyuzu(12, "#3a1d52", "#f2a35a") + `<circle cx="400" cy="262" r="200" fill="#ffd9a0" opacity=".25"/><circle cx="400" cy="262" r="90" fill="#ffe7b8"/><circle cx="400" cy="262" r="62" fill="#fff4d0" opacity=".7"/>` +
      yildizlar(12, 7, 80, 16) + bulut(140, 90, 1, "#e8909a", 6) + bulut(660, 70, .8, "#e8909a", 7) +
      dag("#9a4a6a", "#6a2a4a", 296, 60, 61) +
      `<path d="M-20 330 Q160 270 300 322 T620 308 T840 330 V420 H-20Z" fill="#c9843e"/><path d="M-20 330 Q160 270 300 322" stroke="#f0b068" stroke-width="3" fill="none" opacity=".7"/>` +
      `<path d="M-20 372 Q200 330 400 362 T840 356 V420 H-20Z" fill="#a8672b"/><path d="M-20 372 Q200 330 400 362" stroke="#d89050" stroke-width="3" fill="none" opacity=".6"/>` + kum +
      
      `<g class="fly" style="animation-duration:6s"><path d="M120 120 q14 -14 28 0 q14 -14 28 0" stroke="#2a1a1a" stroke-width="3" fill="none"/><path d="M200 80 q10 -10 20 0 q10 -10 20 0" stroke="#2a1a1a" stroke-width="3" fill="none"/><path d="M640 100 q12 -12 24 0 q12 -12 24 0" stroke="#2a1a1a" stroke-width="3" fill="none"/></g>` +
      // cömert: ekmek veriyor, yanında aç çocuk
      kisi(220, 376, { boy: 1.25, govde: "#00c8ff", sac: "#e8e8e8", uzat: true, baslik: `<path d="M-14 -82 Q0 -104 14 -82 L12 -74 Q0 -84 -12 -74Z" fill="#f1f1f1"/><path d="M-10 -66 Q0 -52 10 -66 L7 -52 Q0 -48 -7 -52Z" fill="#e8e8e8"/>` }) + `<g>${ekmek}</g>` +
      kisi(318, 384, { boy: .6, govde: "#b8845a", sac: "#2a1a1a", uzat: true }) +
      // cimri: altın torbasına sarılmış
      kisi(580, 376, { boy: 1.25, govde: "#4a3a2a", sac: "#2a1a1a", baslik: `<path d="M-16 -82 H16 Q16 -104 0 -104 Q-16 -104 -16 -82Z" fill="#2a1a1a"/><path d="M-10 -72 Q0 -66 10 -72" stroke="#14100c" stroke-width="2.4" fill="none"/>` }) +
      `<g class="float"><path d="M522 330 Q500 340 504 366 Q528 384 552 366 Q556 340 538 330Z" fill="#c9962a"/><path d="M522 330 q8 -14 16 0" stroke="#7a5a10" stroke-width="3" fill="none"/><path d="M518 332 H542" stroke="#7a5a10" stroke-width="4"/><circle cx="528" cy="352" r="10" fill="#f5c542"/><path d="M522 352 h12 M528 346 v12" stroke="#8a6a10" stroke-width="2"/></g>` +
      `<g fill="#f5c542" stroke="#8a6a10" stroke-width="1.5">${[[500, 374], [514, 380], [492, 384]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="6"/>`).join("")}</g>` +
      `<path d="M430 392 H470" stroke="#a8672b" stroke-width="3" opacity=".5"/>`;
  },
};

const EKLER = {
  2() { let o = ""; const r = tohumlu(41); for (let i = 0; i < 46; i++) { const x = r() * 800, y = 360 + r() * 36; o += `<path d="M${x.toFixed(0)} ${y.toFixed(0)} q2 -${(8 + r() * 8).toFixed(0)} ${((r() - .5) * 6).toFixed(0)} -${(10 + r() * 8).toFixed(0)}" stroke="#4a3060" stroke-width="2" fill="none"/>`; } for (let i = 0; i < 10; i++) o += `<ellipse cx="${(60 + r() * 680).toFixed(0)}" cy="${(372 + r() * 20).toFixed(0)}" rx="4" ry="2" fill="#f5a0b0" opacity=".8" transform="rotate(${(r() * 60 - 30).toFixed(0)})"/>`; return `<g>${o}</g>`; },
  7() { let d = ""; [[128, 196], [166, 180], [206, 200], [148, 246], [190, 252], [172, 214]].forEach((p, i) => { d += `<path class="pulse" d="M${p[0]} ${p[1] - 9} l8 9 l-8 11 l-8 -11Z" fill="#e8f8ff" stroke="#9ad8f0" stroke-width="1.4" style="animation-delay:${i * .4}s"/>`; }); return `<g>${d}</g><path d="M-20 66 Q60 56 120 80 Q150 90 167 100" stroke="#3a2418" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M-20 60 Q60 50 120 74" stroke="#5a3a26" stroke-width="3" fill="none"/><path d="M60 62 q10 -18 28 -10 q-6 16 -28 10Z M100 74 q12 -14 28 -6 q-8 14 -28 6Z" fill="#3e7a4a"/>`; },
  9() { return `<g><path d="M358 284 V196 Q400 170 442 196 V284" stroke="#f5c542" stroke-width="4" fill="none"/><circle cx="358" cy="196" r="5" fill="#f5c542"/><circle cx="442" cy="196" r="5" fill="#f5c542"/><circle cx="400" cy="178" r="5" fill="#d6304a"/></g><g><path d="M360 296 H440 V280 Q440 272 432 272 H368 Q360 272 360 280Z" fill="#8a3a5a"/><path d="M360 296 H440 V290 H360Z" fill="#5a2038"/><path d="M356 266 H366 V298 H356Z M434 266 H444 V298 H434Z" fill="#b8860b"/><path d="M362 274 H438" stroke="#f5c542" stroke-width="2.4"/></g>`; },

  10() { let f = ""; const r = tohumlu(88); for (let i = 0; i < 26; i++) { const x = 230 + r() * 340, y = 90 + r() * 150; f += `<g transform="translate(${x.toFixed(0)},${y.toFixed(0)})"><circle r="5.2" fill="#f5c542"/><circle r="2.2" fill="#fff3b0"/>${[0, 72, 144, 216, 288].map(a => `<circle cx="${(Math.cos(a * Math.PI / 180) * 5.6).toFixed(1)}" cy="${(Math.sin(a * Math.PI / 180) * 5.6).toFixed(1)}" r="2.6" fill="#ffd96a"/>`).join("")}</g>`; } return `<g class="pulse">${f}</g>`; },
  11() { return kisi(120, 388, { boy: .55, govde: "#a8603a", sac: "#2a1a1a", baslik: "" }) + kisi(168, 390, { boy: .5, govde: "#4a7ab0", kadin: true, sac: "#2a1a1a" }) + kisi(660, 388, { boy: .58, govde: "#7a5a9a", sac: "#2a1a1a" }) + kisi(708, 390, { boy: .42, govde: "#e0b040", kadin: true, sac: "#2a1a1a" }); },
  12() { return `<g filter="url(#gk12)"><path d="M284 338 Q278 322 290 318 Q302 322 296 338 Q298 352 290 354 Q282 352 284 338Z" fill="#8a5a2a"/><rect x="287" y="311" width="6" height="8" fill="#5a3a18"/><path d="M290 318 Q300 300 316 296" stroke="#5a3a18" stroke-width="2" fill="none"/><path d="M286 330 h8" stroke="#d9a35a" stroke-width="2"/></g>`; },
};

const SAHNE_ADI = {
  1: "Billur Köşk gece parlıyor", 2: "Ağlayan nar ve gülen ayva", 3: "Şahmeran'ın mağarası", 4: "Köylü kızı saraya giderken",
  5: "Ormanda geyik ve avcı", 6: "Sedef kakmalı beşik", 7: "Kafesten uçan keklik", 8: "Nazar otu ve nazar boncuğu",
  9: "Tahttaki cüce padişah", 10: "Ağlayan çınar ağacı", 11: "Gümüş kanatlı kartal", 12: "Çölde cömert ile cimri",
};

function gol(m, id) {
  return m.replace(/<g class="(float|pulse|rock|fly|glide)"/g, '<g filter="url(#gs' + id + ')" class="$1"').replace(/gkX/g, "gk" + id);
}

function sahneSvg(id, kucuk) {
  const ozel = id === 5 || id === 7;
  const ek = (ozel ? "" : sis(330, "#ffffff", 20 + id) + kivilcim(id * 3, 14, "#bfeaff", 60, 340)) + son(id);
  return `<svg viewBox="0 0 800 400" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${SAHNE_ADI[id]}, çizim" class="sahne"><g filter="url(#w${id})">${gol(SAHNE[id]() + (EKLER[id] ? EKLER[id]() : ''), id)}</g>${ek}</svg>`;
}

