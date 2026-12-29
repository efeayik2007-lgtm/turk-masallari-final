"""19 uçtan uca test (Playwright, Chromium). Vikipedi yanıtları sahte (mock), çünkü test ortamından Vikipedi'ye erişim yok.
Çalıştırmak için: python3 testler/e2e_testleri.py (final klasöründen)"""
import json, os, re
from playwright.sync_api import sync_playwright
from PIL import Image

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
URL = "file://" + KOK + "/index.html"
EKRAN = os.path.join(KOK, "img/kanit")
os.makedirs(EKRAN, exist_ok=True)
sonuclar = []
hatalar = []

def vikipedi_sahte(route):
    u = route.request.url
    if "rest_v1" in u:
        baslik = u.split("summary/")[1]
        return route.fulfill(content_type="application/json", headers={"access-control-allow-origin": "*"},
            body=json.dumps({"type": "standard", "title": baslik, "description": "test maddesi",
                "extract": "Birinci cümle burada. İkinci cümle burada. Üçüncü cümle görünmemeli.",
                "content_urls": {"desktop": {"page": "https://tr.wikipedia.org/wiki/" + baslik}}}))
    route.continue_()

def kaydet(sayfa, no, tam=False):
    yol = os.path.join(EKRAN, f"e2e-{no:02d}.jpg")
    sayfa.screenshot(path=yol.replace(".jpg", ".png"), full_page=tam)
    Image.open(yol.replace(".jpg", ".png")).convert("RGB").save(yol, quality=78)
    os.remove(yol.replace(".jpg", ".png"))
    return f"img/kanit/e2e-{no:02d}.jpg"

def yeni(b, genis=1280, yuksek=800, mock=True):
    s = b.new_page(viewport={"width": genis, "height": yuksek})
    s.on("console", lambda m: hatalar.append(m.text) if m.type == "error" else None)
    s.on("pageerror", lambda e: hatalar.append(str(e)))
    if mock: s.route("**/tr.wikipedia.org/**", vikipedi_sahte)
    return s

def test(ad, f, b):
    no = len(sonuclar) + 1
    sayfa = None
    try:
        sayfa, ayrinti, tam = f(b)
        ok = True
    except AssertionError as e:
        ok, ayrinti, tam = False, "beklenen değer çıkmadı: " + str(e)[:150], False
    except Exception as e:
        ok, ayrinti, tam = False, "hata: " + repr(e)[:150], False
    ekran = kaydet(sayfa, no, tam) if sayfa else ""
    sonuclar.append({"no": no, "ad": ad, "gecti": ok, "ayrinti": ayrinti, "ekran": ekran})
    if sayfa: sayfa.close()

def t1(b):
    s = yeni(b); s.goto(URL); s.wait_for_timeout(600)
    assert "Türk Masalları" in s.title(), s.title()
    assert s.is_visible("#masal-1")
    return s, "Sayfa açıldı, başlık: " + s.title(), False

def t2(b):
    s = yeni(b); s.goto(URL); s.wait_for_timeout(400)
    m = s.inner_text("#heroStats")
    assert "12" in m and "1294" in m and "515" in m, m
    return s, "Özet kutuları: " + m.replace("\n", " "), False

def t3(b):
    s = yeni(b); s.goto(URL); s.wait_for_timeout(400)
    n = s.locator("#taleList li").count(); assert n == 12, n
    return s, "Listede 12 masal var", False

def t4(b):
    s = yeni(b); s.goto(URL); s.wait_for_timeout(400)
    s.click("#taleList li[data-id='5'] button"); s.wait_for_timeout(500)
    assert s.evaluate("location.hash") == "#masal-5"
    assert s.inner_text("#masal-5 h2") == "Avcı Ahmet"
    assert not s.is_visible("#masal-1")
    # çizim sahnesi, fotoğraf düğmesi, okundu işareti, kelime işaretleme
    assert s.is_visible("#masal-5 svg.sahne"), "çizim sahnesi görünmüyor"
    assert s.get_attribute("#masal-5 svg.sahne", "aria-label"), "sahnenin alt metni yok"
    assert s.locator("#masal-5 img").count() == 0, "fotoğraf kalmamalı"
    s.click("#masal-5 .isaret-btn"); s.wait_for_timeout(200)
    isl = s.locator("#masal-5 mark.kw-i").count(); assert isl >= 5, isl
    assert s.is_visible("#masal-5 .ses-btn")
    s.click("#masal-5 .okundu-btn"); s.wait_for_timeout(200)
    assert "1 / 12" in s.inner_text("#okunduSay"), s.inner_text("#okunduSay")
    assert s.locator("#taleList li.okundu").count() == 1
    return s, f"5. masala tıklandı, başlık 'Avcı Ahmet'. Sadece çizim var, fotoğraf yok, {isl} kelime işaretlendi, okundu sayacı 1 / 12 oldu", False

def t5(b):
    s = yeni(b); s.goto(URL); s.wait_for_timeout(400)
    s.fill("#searchInput", "billur"); s.wait_for_timeout(200)
    n = s.locator("#taleList li:visible").count()
    assert 1 <= n < 12 and "Billur Köşk" in s.inner_text("#taleList li:visible"), n
    return s, f"'billur' araması: {n} masal, '{s.inner_text('#searchInfo')}'", False

def t6(b):
    s = yeni(b); s.goto(URL); s.wait_for_timeout(400)
    s.fill("#searchInput", "ahmet"); s.wait_for_timeout(200)
    ad = s.inner_text("#taleList li:visible .tt")
    assert ad == "Avcı Ahmet", ad
    s.fill("#searchInput", "zzzxyz"); s.wait_for_timeout(200)
    assert "bulunamadı" in s.inner_text("#searchInfo")
    s.fill("#searchInput", "ahmet")
    return s, "Metin içinde 'ahmet' aranınca sadece Avcı Ahmet kaldı, olmayan kelimede 'bulunamadı' yazıyor", False

def t7(b):
    s = yeni(b); s.goto(URL); s.wait_for_timeout(400)
    s.select_option("#turSelect", "Doğa"); s.wait_for_timeout(200)
    adlar = s.locator("#taleList li:visible .tt").all_inner_texts()
    assert sorted(adlar) == sorted(["Avcı Ahmet", "Kınalı Keklik", "Ağlayan Ağaç"]), adlar
    return s, "Tür 'Doğa' seçilince 3 masal kaldı: " + ", ".join(adlar), False

def t8(b):
    s = yeni(b); s.goto(URL); s.wait_for_timeout(400)
    s.keyboard.press("ArrowRight"); s.wait_for_timeout(300)
    assert s.evaluate("location.hash") == "#masal-2"
    s.keyboard.press("ArrowLeft"); s.wait_for_timeout(300)
    assert s.evaluate("location.hash") == "#masal-1"
    s.keyboard.press("ArrowRight")
    return s, "Sağ ok 2. masala, sol ok 1. masala götürdü", False

def t9(b):
    s = yeni(b); s.goto(URL); s.wait_for_timeout(300)
    s.click("#themeBtn"); assert s.evaluate("document.body.classList.contains('light-theme')")
    assert s.inner_text("#themeBtn") == "Karanlık Mod"
    s.reload(); s.wait_for_timeout(400)
    assert s.evaluate("document.body.classList.contains('light-theme')"), "yenileyince tema kayboldu"
    return s, "Aydınlık tema açıldı ve sayfa yenilenince kaldı", False

def t10(b):
    s = yeni(b); s.goto(URL); s.wait_for_timeout(300)
    onceki = s.evaluate("parseFloat(getComputedStyle(document.querySelector('.tale-text')).fontSize)")
    s.click("#fontUpBtn"); s.wait_for_timeout(200)
    sonra = s.evaluate("parseFloat(getComputedStyle(document.querySelector('.tale-text')).fontSize)")
    assert sonra > onceki, (onceki, sonra)
    s.reload(); s.wait_for_timeout(300)
    kalici = s.evaluate("parseFloat(getComputedStyle(document.querySelector('.tale-text')).fontSize)")
    assert kalici == sonra, (kalici, sonra)
    return s, f"A+ ile yazı {onceki:g}px -> {sonra:g}px oldu, yenileyince korundu", False

def t11(b):
    s = yeni(b); s.goto(URL); s.wait_for_timeout(300)
    s.click("#welcomeBtn"); assert "Önce adını" in s.inner_text("#welcomeText")
    s.fill("#nameInput", "Efe"); s.click("#welcomeBtn")
    assert "Hoş geldin Efe" in s.inner_text("#welcomeText")
    s.reload(); s.wait_for_timeout(300)
    assert "Efe" in s.inner_text("#welcomeText")
    return s, "Boş ad uyarı verdi, 'Efe' yazınca selam çıktı ve yenileyince hatırladı", False

def t12(b):
    s = yeni(b); s.goto(URL + "#masal-3"); s.wait_for_timeout(1000)
    kart = s.inner_text("#masal-3 .symbol")
    assert "Vikipedi'de oku" in kart and "Birinci cümle" in kart and "İkinci cümle" in kart and "Üçüncü" not in kart, kart
    return s, "Vikipedi kartı geldi ve sadece ilk 2 cümle gösterildi (sahte yanıtla)", False

def t13(b):
    s = yeni(b, mock=False); s.route("**/tr.wikipedia.org/**", lambda r: r.abort())
    s.goto(URL + "#masal-2"); s.wait_for_timeout(1500)
    assert "alınamadı" in s.inner_text("#masal-2 .symbol")
    s.unroute("**/tr.wikipedia.org/**"); s.route("**/tr.wikipedia.org/**", vikipedi_sahte)
    s.click("#masal-2 .symbol button"); s.wait_for_timeout(1000)
    assert "Vikipedi'de oku" in s.inner_text("#masal-2 .symbol")
    return s, "Bağlantı kesilince hata mesajı çıktı, 'Tekrar dene' ile kart geldi", False

def t14(b):
    s = yeni(b); s.goto(URL + "#analiz"); s.wait_for_timeout(1200)
    assert s.locator("#statCards li").count() == 4
    assert s.locator("#topBars .bar-row").count() == 15
    ilk = s.inner_text("#metricBars .bar-label >> nth=0")
    s.select_option("#metricSelect", "mis_orani"); s.wait_for_timeout(300)
    yeni_ilk = s.inner_text("#metricBars .bar-label >> nth=0")
    assert ilk != yeni_ilk, (ilk, yeni_ilk)
    return s, f"4 özet kutusu, 15 çubuk var. Sıralama değişince ilk masal '{ilk}' -> '{yeni_ilk}' oldu", True

def t15(b):
    s = yeni(b); s.goto(URL + "#analiz"); s.wait_for_timeout(1000)
    assert s.locator(".hm-cell").count() == 144
    s.locator(".hm-cell:not(.self)").nth(3).click(); s.wait_for_timeout(500)
    assert s.evaluate("location.hash").startswith("#karsilastir/")
    assert "ortak kelime" in s.inner_text("#cmpResult")
    return s, "144 hücrelik harita var, bir hücre tıklanınca karşılaştırma sayfası açıldı: " + s.evaluate("location.hash"), True

def t16(b):
    s = yeni(b); s.goto(URL + "#atlas"); s.wait_for_timeout(1200)
    onceki = s.evaluate("morph.spanlar[0].style.transform")
    gorunen0 = s.evaluate("morph.spanlar.filter(x => getComputedStyle(x).opacity > 0.3).length")
    s.click("#morphCloud"); s.wait_for_timeout(2200)
    assert s.evaluate("morph.acik") is True
    sonra = s.evaluate("morph.spanlar[0].style.transform")
    gorunen1 = s.evaluate("morph.spanlar.filter(x => getComputedStyle(x).opacity > 0.3).length")
    assert onceki != sonra and gorunen1 > gorunen0, (gorunen0, gorunen1)
    s.screenshot(path="/tmp/x.png")
    ekran = s
    s.locator("#morphCloud").scroll_into_view_if_needed(); s.wait_for_timeout(300)
    s.click("#morphCloud"); s.wait_for_timeout(1500)
    assert s.evaluate("morph.acik") is False
    s.click("#morphCloud"); s.wait_for_timeout(2200)
    return s, f"Tıklayınca kelimeler yer değiştirdi ({gorunen0} -> {gorunen1} görünür kelime), tekrar tıklayınca bulut geri döndü", False

def t17(b):
    s = yeni(b); s.goto(URL + "#atlas"); s.wait_for_timeout(1000)
    s.add_style_tag(content=".bob { animation: none !important; }")   # Playwright hareket eden öğeye tıklamıyor, o yüzden testte hareketi durduruyorum
    s.locator("#charRing .char").nth(2).click(); s.wait_for_timeout(500)
    assert s.inner_text("#charInfo h3") == "Köylü Kızı", s.inner_text("#charInfo h3")
    assert s.locator("#constellation .star").count() == 8
    s.locator("#netSvg .net-node").nth(2).hover(); s.wait_for_timeout(200)
    assert s.inner_text("#netInfo").startswith("Köylü Kızı"), s.inner_text("#netInfo")
    s.locator("#charRing").scroll_into_view_if_needed(); s.wait_for_timeout(300)
    return s, "3. karakter seçilince 'Köylü Kızı' ve 8 yıldız göründü, ağda üzerine gelince bağlantıları yazdı", False

def t18(b):
    s = yeni(b, 390, 844); s.goto(URL); s.wait_for_timeout(700)
    tasma = s.evaluate("document.documentElement.scrollWidth > window.innerWidth")
    assert not tasma, "yatay taşma var"
    assert s.is_visible(".views") and s.is_visible("#taleList")
    s.goto(URL + "#atlas"); s.wait_for_timeout(800)
    assert not s.evaluate("document.documentElement.scrollWidth > window.innerWidth"), "atlas sayfasında taşma"
    s.goto(URL); s.wait_for_timeout(500)
    return s, "390x844 ekranda yatay kaydırma yok (masallar ve atlas), menü ve liste görünüyor", False

def t19(b):
    s = yeni(b); s.goto("file://" + KOK + "/masalino.html"); s.wait_for_timeout(1000)
    assert "Masalino" in s.title()
    assert s.locator("table").count() >= 4
    for y in range(0, 12000, 600):          # sayfa aşağı kaydırılınca geç yüklenen görseller de yüklensin
        s.evaluate(f"window.scrollTo(0, {y})"); s.wait_for_timeout(120)
    s.wait_for_timeout(600); s.evaluate("window.scrollTo(0, 0)")
    kirik = s.evaluate("[...document.images].filter(i => !i.complete || i.naturalWidth === 0).length")
    assert kirik == 0, f"{kirik} görsel yüklenmedi"
    link = s.locator("a[href='index.html#masal-1']").count()
    assert link >= 1
    return s, "Masalino sayfası açıldı, tablolar ve görseller yüklendi, siteye dönüş linki var", False

with sync_playwright() as p:
    b = p.chromium.launch()
    for ad, f in [
        ("Ana sayfa açılıyor", t1), ("Özet sayıları doğru", t2), ("Masal listesi 12 masal içeriyor", t3),
        ("Listeden masal seçince masal değişiyor", t4), ("Arama: masal başlığı", t5), ("Arama: masal metninin içi", t6),
        ("Tür filtresi", t7), ("Ok tuşlarıyla masal değiştirme", t8), ("Aydınlık/karanlık tema ve hatırlama", t9),
        ("Yazı boyutu ve hatırlama", t10), ("Selamlama formu", t11), ("Vikipedi simge kartı (sahte yanıtla)", t12),
        ("Vikipedi hata durumu ve tekrar deneme", t13), ("Analiz sayfası: grafikler ve sıralama", t14),
        ("Isı haritasından karşılaştırmaya geçiş", t15), ("Atlas: kelime bulutu figüre dönüşüyor", t16),
        ("Atlas: karakter seçimi ve karakter ağı", t17), ("Mobil görünüm: yatay taşma yok", t18),
        ("Masalino rapor sayfası açılıyor", t19)]:
        test(ad, f, b)
    b.close()

hata_say = [h for h in hatalar if "Failed to load resource" not in h and "ERR_FAILED" not in h]
json.dump({"testler": sonuclar, "konsol_hatalari": hata_say}, open(os.path.join(KOK, "testler/e2e_sonuc.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
for s in sonuclar: print(s["no"], "GEÇTİ" if s["gecti"] else "KALDI", s["ad"], "|", s["ayrinti"])
print(len(sonuclar), "test,", sum(s["gecti"] for s in sonuclar), "geçti. Konsol hataları:", hata_say)
