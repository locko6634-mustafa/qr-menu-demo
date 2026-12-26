# QR menü şablonları

Sahada yeni demo kurarken başlangıç noktası. Her şablon, onaylanmış bir demonun menü verisidir: tema (renk, yazı tipi, köşe), düzen tipi ve veri yapısı.

| Şablon | Sektör | Düzen | Canlı örnek |
|---|---|---|---|
| `kafe.json` | Kafe, kahveci, pastane benzeri | `kafe`: ürünler alt alta, tam genişlik kart, üstte büyük fotoğraf (16:10), ad ve fiyat aynı satırda | https://menu.mustafaayverdi.com/kumru-kahve/ |
| `yemek.json` | Restoran, ocakbaşı, lokanta | `restoran`: klasik liste, ürünle fiyat arasında noktalı çizgi, sağda 124 px fotoğraf | https://menu.mustafaayverdi.com/sofra-ocakbasi/ |

## Yeni demo kurma

1. Sektöre göre şablonu kopyala, `_sablon` alanını sil.
2. `ad`, `slogan`, `bilgi` (Wi-Fi, Instagram, WhatsApp, Google yorum, adres, harita) ve `kategoriler`i menü fotoğrafından doldur. Bilinmeyen alanı boş bırakma, sil.
3. Temayı işletmeye göre değiştir: işletmenin kendi renkleri, yoksa menüdeki renkler. `duzen` şablondaki gibi kalır.
4. Ürün görseli: ortak kütüphanede varsa anahtarını yaz (`"gorsel": "latte"`). Yoksa Unsplash/Pexels/Pixabay'den ticari kullanımı ücretsiz bir görsel ekle, kaynağını `gorsel-kaynaklari.json`'a yaz. Rastgele internet görseli kullanma (telif).
5. Sunucuda: `site/_veri/<isletme>.json` + `site/<isletme>/index.html` (= `site/_app/sablon.html` kopyası).

## Kurallar

- İskelette (CSS/JS) değişiklik olursa `sablon.html` ve bütün `index.html` kopyalarında `?v=N` artırılır.
- Kütüphanede görsel değişirse yeni adla kaydedilir; sunucu görselleri 7 gün önbellekte tutar.
- Demo `"demo": true` ile yayınlanır; satış olursa kurulumda `false` yapılır.
