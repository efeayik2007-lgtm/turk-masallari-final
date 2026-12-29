# Türk Masalları Seçkisi (Final Projesi)

**Ders:** Programlamaya Giriş, Meral Şentürk  
**Hazırlayan:** Efe Ayık, 86250106  
**Proje adı:** Türk Masalları Seçkisi: Web Tasarımı, Metin Analizi, Görselleştirme ve API Entegrasyonu

- **GitHub repo:** https://github.com/efeayik2007-lgtm/turk-masallari-final
- **Canlı site:** https://efeayik2007-lgtm.github.io/turk-masallari-final/
- **Colab notebook:** https://colab.research.google.com/github/efeayik2007-lgtm/turk-masallari-final/blob/main/masal_analizi.ipynb

## Proje nedir?
Vizede 12 Türk masalını tek sayfada toplamıştım. Finalde aynı siteyi geliştirdim:
1. Masalları Python ile analiz ettim (Google Colab).
2. Analiz sonuçlarını sitede gösterdim.
3. Vikipedi API'si ile her masalın simgesini siteye bağladım.

## Dosyalar
| Dosya | Ne işe yarıyor |
|---|---|
| `index.html` | Sayfanın yapısı ve 12 masalın metni |
| `style.css` | Tasarım (siyah zemin, neon mavi vurgu, açık/koyu tema, mobil görünüm) |
| `script.js` | Sayfalar arası geçiş, arama ve tür filtresi, grafikler, karşılaştırma aracı, Vikipedi API |
| `sahneler.js` | 12 masalın başındaki çizimler (SVG, kodla çizilmiş, hareketli) |
| `turk_masallari_efe_ayik.md` | 12 masalın metni (düz yazı hali) |
| `atlas.js` | Atlas sayfası: hayvanlar, figüre dönüşen kelime bulutu, 8 karakter, takımyıldızı, karakter ağı, yüzler |
| `masalino.html` | Analiz özeti ve test raporları (W3C, WCAG, cihaz, 14 veri testi, 19 uçtan uca test, görsel kanıtlar) |
| `testler/` | Test kodları ve sonuç dosyaları |
| `data/temiz_metinler/` | Colab'da temizlenen metinler (txt) ve stop word listesi |
| `masal_analizi.ipynb` | Colab notebook: bütün metin analizi ve grafikler |
| `data/analiz.js`, `data/analiz.json` | Notebook'un ürettiği sonuçlar, site bunları okuyor |
| `img/` | Notebook'ta üretilen grafikler ve test ekran görüntüleri |

## Colab'da yaptığım analiz
Kütüphaneler: pandas, NLTK, zeyrek, scikit-learn, matplotlib, seaborn, WordCloud, Plotly.
1. Masal metinlerini yükledim.
2. Tokenization (NLTK RegexpTokenizer), Türkçe'ye uygun küçük harfe çevirme.
3. Stop word temizliği: NLTK Türkçe listesi + kendi eklediğim kelimeler.
4. Kök bulma (zeyrek): `saraya` → `saray`. Stemming ile lemmatization'ı karşılaştırdım ve sözcük türü etiketleme (POS tagging) yaptım.
5. Kelime sıklığı, temizlikten önce ve sonra karşılaştırma.
6. Anahtar kelime çıkarımı (TF-IDF).
7. Masal karşılaştırması: uzunluk, çeşitlilik, -mış ekinin oranı, kosinüs benzerliği, ısı haritası.
8. Kelime bulutu, çubuk grafikler ve Plotly grafiği, hepsinin altında yorum.
9. Sonuçları `analiz.js` dosyasına kaydettim, site bunu kullanıyor.

## API: Vikipedi (Türkçe)
- **Adres:** `https://tr.wikipedia.org/api/rest_v1/page/summary/{başlık}`
- **Ne yapıyor:** Bir Vikipedi maddesinin kısa özetini, açıklamasını, görselini ve linkini JSON olarak veriyor.
- **Neden seçtim:** Ücretsiz, anahtar istemiyor, Türkçe içerik var ve masallardaki simgelerle (Şahmeran, nazar, çınar, keklik vb.) doğrudan ilgili.
- **Nasıl kullandım:** Her masal açıldığında `fetch` ile madde özetini çekiyorum, ilk iki cümleyi ve görseli alıp "Masalın simgesi" kartında gösteriyorum. Sayfa bulunamazsa Vikipedi arama API'si deneniyor. İnternet yoksa hata mesajı ve "Tekrar dene" düğmesi çıkıyor. Aynı masal tekrar açılınca veri önbellekten geliyor.

## Eklediğim özellikler ve nedenleri
| Özellik | Neden |
|---|---|
| Masallar / Analiz / Karşılaştır sayfaları | Okuma ile analizi ayırmak için |
| Her masalda istatistik şeridi | Colab sonuçlarını okurken göstermek için |
| "Bu masalda öne çıkanlar" kutusu | Sık geçen ve anahtar kelimeleri masalın içinde görmek için |
| Metin içinde arama | 12 masalda bir kelimeyi bulmak için |
| Analiz sayfası (kelime bulutu, grafikler, ısı haritası) | Notebook'un görsellerini ve yorumlarını sitede toplamak için |
| İki masalı karşılaştırma aracı | Ortak ve ayrı kelimeleri görmek için |
| Vikipedi simge kartı | API entegrasyonu |
| Her masalın metnine göre çizilmiş sahne | Masalların başındaki görselleri tek üsluba getirmek için |
| Açılış gökyüzü, "Bugünün masalı", rastgele masal, okundu sayacı | Siteye girince ne yapacağını göstermek, okumayı takip etmek |
| Sesli oku, anahtar kelimeleri işaretle | Notebook'taki TF-IDF sonucunu masalın içinde görmek |
| Tür filtresi | Masalları türe göre ayırmak için |
| Atlas sayfası (hayvanlar, figüre dönüşen bulut, karakterler, ağ, yüzler, topografik harita) | Colab sonuçlarını görsel anlatmak için |
| Masalino raporu | Test ve analiz sonuçlarını tek yerde göstermek için |
| Tema, yazı boyutu, ad bilgisi hatırlama | Okuma rahatlığı |
| Ok tuşlarıyla geçiş, okuma çubuğu, mobil görünüm | Kullanım kolaylığı |

## Testler
- **W3C:** Nu Html Checker ile `index.html` ve `masalino.html`: 0 hata, 0 uyarı.
- **WCAG 2.1 A/AA:** axe-core ile 5 sayfa, koyu ve aydınlık tema: ihlal yok. Otomatik araç sorunların bir kısmını yakalar, elle ekran okuyucu testi yapılmadı.
- **Cihaz:** 360, 390, 768, 1280 ve 1920 piksel genişlikte yatay taşma yok (sadece Chromium).
- **14 veri testi** ve **19 uçtan uca test** geçti. Vikipedi testlerinde sahte yanıt kullanıldı. Ayrıntılar `masalino.html` sayfasında.
- Firefox ve Safari denenmedi, gerçek Vikipedi yanıtı test ortamından denenemedi.

## Görseller
Masal başındaki çizimlerin hepsi `sahneler.js` içinde kodla (SVG) çizildi.

## Çalıştırma
`index.html` dosyasını tarayıcıda açmak yeterli. Vikipedi kartı için internet gerekir.
