"""Colab çıktılarını ve siteyi kontrol eden 14 veri testi.
Çalıştırmak için: python3 testler/veri_testleri.py (final klasöründen)"""
import json, re, os, sys
from html.parser import HTMLParser

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
veri = json.load(open(os.path.join(KOK, "data/analiz.json"), encoding="utf-8"))
js = open(os.path.join(KOK, "data/analiz.js"), encoding="utf-8").read()
hepsi = open(os.path.join(KOK, "data/temiz_metinler/hepsi.txt"), encoding="utf-8").read()
stoplar = set(open(os.path.join(KOK, "data/temiz_metinler/stop_kelimeler.txt"), encoding="utf-8").read().split())
html = open(os.path.join(KOK, "index.html"), encoding="utf-8").read()
M = veri["masallar"]
B = veri["benzerlik"]
sonuclar = []

def test(ad, f):
    try:
        ok, ayrinti = f()
    except Exception as e:
        ok, ayrinti = False, "hata: " + repr(e)
    sonuclar.append({"no": len(sonuclar) + 1, "ad": ad, "gecti": bool(ok), "ayrinti": ayrinti})

temiz_kelimeler = []
for satir in hepsi.splitlines():
    if satir and not satir.startswith("["):
        temiz_kelimeler += satir.split()

test("12 masal var", lambda: (len(M) == 12, f"{len(M)} masal"))
test("Toplam kelime, masalların toplamına eşit", lambda: (veri["ozet"]["kelime"] == sum(m["kelime"] for m in M.values()), f'{veri["ozet"]["kelime"]} kelime'))
test("Benzerlik matrisi 12x12, simetrik ve köşegeni 1", lambda: (len(B) == 12 and all(len(r) == 12 for r in B) and all(abs(B[i][j] - B[j][i]) < 1e-9 for i in range(12) for j in range(12)) and all(abs(B[i][i] - 1) < 1e-6 for i in range(12)), "12x12, simetrik, köşegen 1"))
test("Benzerlik değerleri 0 ile 1 arasında", lambda: (all(0 <= x <= 1.0001 for r in B for x in r), f"en küçük {min(min(r) for r in B)}, en büyük köşegen dışı {max(B[i][j] for i in range(12) for j in range(12) if i != j)}"))
test("Temiz metinde stop word kalmamış", lambda: (not [k for k in temiz_kelimeler if k in stoplar], f"{len(temiz_kelimeler)} temiz kelime kontrol edildi"))
test("Temiz metinde 3 harften kısa kelime yok", lambda: (all(len(k) > 2 for k in temiz_kelimeler), "en kısa kelime " + str(min(len(k) for k in temiz_kelimeler)) + " harfli"))
test("Temiz metin klasöründe 14 txt dosyası var", lambda: (len([f for f in os.listdir(os.path.join(KOK, "data/temiz_metinler")) if f.endswith(".txt")]) == 14, "12 masal + hepsi.txt + stop_kelimeler.txt"))
test("Her masalın en fazla 6 anahtar kelimesi var", lambda: (all(1 <= len(m["anahtar"]) <= 6 for m in M.values()), "anahtar kelime sayıları: " + ",".join(str(len(m["anahtar"])) for m in M.values())))
test("Genel en sık kelimeler azalan sırada", lambda: ([a for _, a in veri["genel_en_sik"]] == sorted([a for _, a in veri["genel_en_sik"]], reverse=True), "ilk kelime: " + veri["genel_en_sik"][0][0] + " (" + str(veri["genel_en_sik"][0][1]) + ")"))
test("Çeşitlilik ve -mış oranı yüzde aralığında", lambda: (all(0 < m["cesitlilik"] <= 100 and 0 <= m["mis_orani"] <= 100 for m in M.values()), "değerler 0-100 arası"))
test("analiz.js, analiz.json ile aynı veriyi içeriyor", lambda: (json.loads(js[js.index("{"):js.rindex("}") + 1]) == veri, "iki dosya aynı"))

class Sayac(HTMLParser):
    def __init__(self):
        super().__init__(); self.icinde = False; self.metin = ""; self.tum = {}; self.id = None
    def handle_starttag(self, t, a):
        a = dict(a)
        if t == "article" and "tale" in (a.get("class") or ""):
            self.id = int(a["data-id"]); self.tum[self.id] = ""
        if t == "div" and "tale-text" in (a.get("class") or "") and self.id: self.icinde = True
    def handle_endtag(self, t):
        if t == "div": self.icinde = False
    def handle_data(self, d):
        if self.icinde: self.tum[self.id] += d + " "
p = Sayac(); p.feed(html)
test("Sitedeki masal metinleri, analizdeki kelime sayısıyla uyuşuyor", lambda: (all(len(p.tum[int(i)].split()) == m["kelime"] for i, m in M.items()), "12 masalın kelime sayısı aynı"))
test("Haritadaki masal numaraları 1-12 ve koordinatlar 0-1", lambda: (sorted(h["id"] for h in veri["harita"]) == list(range(1, 13)) and all(0 <= h["x"] <= 1 and 0 <= h["y"] <= 1 for h in veri["harita"]), "12 nokta"))
test("Hayvan sayıları pozitif ve masal numaraları geçerli", lambda: (all(h["adet"] >= 1 and all(1 <= x <= 12 for x in h["masallar"]) for h in veri["hayvanlar"]), f'{len(veri["hayvanlar"])} hayvan, toplam {sum(h["adet"] for h in veri["hayvanlar"])} geçiş'))

json.dump(sonuclar, open(os.path.join(KOK, "testler/veri_sonuc.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
for s in sonuclar: print(s["no"], "GEÇTİ" if s["gecti"] else "KALDI", s["ad"], "|", s["ayrinti"])
print(len(sonuclar), "test,", sum(s["gecti"] for s in sonuclar), "geçti")
