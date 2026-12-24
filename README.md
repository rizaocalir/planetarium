# Gezegenevi

Seçtiğiniz gecenin ve konumun gerçek gökyüzünü çizen, rehberli turlu etkileşimli gezegenevi. Derleme adımı yoktur; düz HTML, CSS ve JavaScript.

## Çalıştırma

Veri dosyaları `fetch` ile yüklendiği için bir web sunucusu gerekir:

```bash
python3 -m http.server 8000
```

Ardından `http://localhost:8000` adresini açın. Yayın için klasörü olduğu gibi herhangi bir statik sunucuya (ör. GitHub Pages) koymak yeterlidir.

## Neler var

- **Rehberli tur:** o gece o konumdan görünen Ay, gezegenler, takımyıldızlar ve etkin meteor yağmurlarından otomatik kurulur; her durak görünür olduğu saate gider.
- **Her gece, her yer:** tarih (1800–2200), hazır şehirler ya da enlem/boylam.
- **Serbest gezinme:** sürükleme, yakınlaştırma, arama, cisim kartları (doğuş, batış, parlaklık), saat çubuğu ve hızlı oynatma.
- **Katmanlar:** takımyıldız çizgileri, adlar, Samanyolu, ızgara, ufuk, gün ışığı, kırmızı gece ışığı.

## Telefonda uygulama olarak

Site yüklenebilir bir uygulamadır (PWA) ve ilk açılıştan sonra internetsiz çalışır. Android Chrome’da Katmanlar menüsündeki **Uygulamayı yükle** düğmesi ya da tarayıcı menüsü; iPhone’da Safari’de **Paylaş › Ana Ekrana Ekle**. `data/`, `vendor/`, `fonts/` ya da `icons/` içeriği değişirse `sw.js` içindeki `V` sürümünü artırın; diğer dosyalar kendiliğinden güncellenir.

## Dosyalar

| Yol | İçerik |
|---|---|
| `js/data.js` | Tur metinleri, takımyıldız adları, derin gök cisimleri, meteor yağmurları, şehirler |
| `js/sky.js` | Konum hesabı, gece penceresi, tur planı |
| `js/render.js` | WebGL gök zemini ve 2B yıldız çizimi |
| `js/app.js` | Arayüz ve tur akışı |
| `tools/dene.js` | Farklı yer ve tarihler için tur planını yazdırır (`node tools/dene.js`) |
| `tools/veri-hazirla.py` | `data/` dosyalarını d3-celestial verisinden üretir |

Yeni bir tur durağı eklemek için `js/data.js` içindeki `STOPS` listesine kayıt ekleyin.

## Sınırlar

Hava durumu, dağ ve bina gibi engeller hesaba katılmaz. Koordinat elle girildiğinde saat dilimi en yakın şehirden, yakında şehir yoksa boylamdan tahmin edilir. Meteor yağmuru dorukları yıldan yıla bir gün kadar kayabilir.

## Kaynaklar

- Alegreya ve Alegreya Sans yazı tipleri, SIL OFL (`fonts/LISANS.txt`)
- [Astronomy Engine](https://github.com/cosinekitty/astronomy) 2.1.19, MIT (`vendor/`)
- [d3-celestial](https://github.com/ofrohn/d3-celestial) yıldız, takımyıldız ve Samanyolu verisi, © 2015 Olaf Frohn, BSD (`data/LISANS-d3-celestial.txt`)
