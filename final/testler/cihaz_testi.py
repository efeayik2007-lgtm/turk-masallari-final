"""Cihaz uyumu: farklı ekran boyutlarında her sayfada yatay taşma ve ekran görüntüsü (Chromium)."""
import json, os
from playwright.sync_api import sync_playwright
from PIL import Image
KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EKRAN = os.path.join(KOK, "img/kanit"); os.makedirs(EKRAN, exist_ok=True)
CIHAZLAR = [("Küçük telefon", 360, 640, True), ("Telefon", 390, 844, True), ("Tablet (dikey)", 768, 1024, True),
            ("Dizüstü", 1280, 800, False), ("Geniş ekran", 1920, 1080, False)]
SAYFALAR = [("Masallar", "index.html#masal-4"), ("Analiz", "index.html#analiz"), ("Atlas", "index.html#atlas"),
            ("Karşılaştır", "index.html#karsilastir/4-9"), ("Masalino", "masalino.html")]
sonuc = []
with sync_playwright() as p:
    b = p.chromium.launch()
    for ad, w, h, dokunmatik in CIHAZLAR:
        satir = {"cihaz": ad, "boyut": f"{w}x{h}", "sayfalar": {}, "ekran": ""}
        ctx = b.new_context(viewport={"width": w, "height": h}, has_touch=dokunmatik, is_mobile=dokunmatik)
        for sad, url in SAYFALAR:
            pg = ctx.new_page()
            pg.route("**/tr.wikipedia.org/**", lambda r: r.abort())
            pg.goto("file://" + KOK + "/" + url); pg.wait_for_timeout(900)
            tasma = pg.evaluate("document.documentElement.scrollWidth - window.innerWidth")
            # görünür ama ekran dışına taşan öğeler (kaydırılabilir kutular hariç)
            dis = pg.evaluate("""() => [...document.querySelectorAll('body *')].filter(e => {
                const r = e.getBoundingClientRect(); if (r.width === 0) return false;
                if (e.closest('.heat-wrap, .tale-list, svg, .morph-cloud, .sidebar, .tale-fig, .table-wrap')) return false;
                return r.right > window.innerWidth + 1; }).length""")
            satir["sayfalar"][sad] = {"tasma_px": tasma, "disari_tasan": dis, "ok": tasma <= 0 and dis == 0}
            if sad == "Masallar":
                yol = os.path.join(EKRAN, f"cihaz-{w}.png")
                pg.screenshot(path=yol)
                Image.open(yol).convert("RGB").save(yol.replace(".png", ".jpg"), quality=75); os.remove(yol)
                satir["ekran"] = f"img/kanit/cihaz-{w}.jpg"
            pg.close()
        ctx.close(); sonuc.append(satir)
    b.close()
json.dump(sonuc, open(os.path.join(KOK, "testler/cihaz_sonuc.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
for s in sonuc: print(s["cihaz"], s["boyut"], {k: v["ok"] for k, v in s["sayfalar"].items()}, [(k, v["tasma_px"], v["disari_tasan"]) for k, v in s["sayfalar"].items() if not v["ok"]])
