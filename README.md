# QR Menu

A fast, mobile-first QR menu for cafes and restaurants. One JSON file per business is all it takes: the same HTML, CSS and JavaScript render every menu, with its own colours, typefaces and layout. No build step, no framework, no backend.

![Three phone screens: a cafe menu in Turkish, the same menu in English and a restaurant menu](docs/screenshots/overview.jpg)

**Live demos** (both businesses are fictional):

- Cafe layout: [menu.mustafaayverdi.com/kumru-kahve](https://menu.mustafaayverdi.com/kumru-kahve/)
- Restaurant layout: [menu.mustafaayverdi.com/sofra-ocakbasi](https://menu.mustafaayverdi.com/sofra-ocakbasi/)

*Menus are bilingual (Turkish / English). Code comments, field names and tool output are in Turkish.*

## Features

- **One JSON per business.** Prices, products, theme and contact details live in `site/_veri/<slug>.json`.
- **Two layouts.** `kafe` shows full-width photo cards; `restoran` is a classic list with dotted price leaders.
- **Per-business theme.** Colours, Google Fonts, heading weight and corner radius come from the JSON.
- **Turkish / English switch** for names, descriptions and interface text.
- **Useful at the table:** sticky category tabs, copy the Wi-Fi password, leave a Google review, open Instagram, WhatsApp or the map.
- **Product options** such as single / double or small / large, each with its own price.
- **Validated data.** A dependency-free Python check catches missing prices, bad colours, unknown images and out-of-date pages, and runs on every push.
- **QR code generator** for print-ready PNG files.

## How it works

```mermaid
flowchart LR
    QR[QR code on the table] --> P["/&lt;slug&gt;/index.html<br/>same shell for everyone"]
    P --> J[menu.js]
    D[("_veri/&lt;slug&gt;.json")] --> J
    I[("_gorsel/*.webp<br/>shared photo library")] --> J
    J --> M[Themed, bilingual menu]
```

## Menu data

```json
{
  "ad": "Kumru Kahve",
  "slogan": { "tr": "Köşedeki küçük kahveci.", "en": "A small corner coffee shop." },
  "duzen": "kafe",
  "tema": { "zemin": "#e9eedf", "yazi": "#1f2b1c", "vurgu": "#2e4a2a" },
  "bilgi": { "wifi": { "ag": "Guest", "sifre": "..." }, "instagram": "kumrukahve" },
  "kategoriler": [
    {
      "id": "sicak",
      "ad": { "tr": "Sıcak kahveler", "en": "Hot coffee" },
      "urunler": [
        { "ad": { "tr": "Türk kahvesi", "en": "Turkish coffee" }, "fiyat": 85, "gorsel": "turk-kahvesi-cezve" },
        { "ad": "Latte", "secenekler": [
          { "ad": { "tr": "Küçük", "en": "Small" }, "fiyat": 115 },
          { "ad": { "tr": "Büyük", "en": "Large" }, "fiyat": 135 }
        ] }
      ]
    }
  ]
}
```

| Field | Meaning |
| --- | --- |
| `ad`, `slogan` | name and tagline; a string, or `{ "tr", "en" }` |
| `duzen` | layout: `kafe` or `restoran` |
| `tema` | background, text and accent colours, fonts, radius |
| `bilgi` | Wi-Fi, Instagram, WhatsApp, Google review, address, map |
| `kategoriler[].urunler[]` | products with `fiyat` (price) or `secenekler` (options) and an optional `gorsel` (image key) |

Complete starting points are in [`sablonlar/`](sablonlar/).

## Run it locally

```bash
cd site
python -m http.server 8000
# http://localhost:8000/kumru-kahve/
```

## Add a menu

1. Copy `sablonlar/kafe.json` or `sablonlar/yemek.json` to `site/_veri/<slug>.json`, remove the `_sablon` field and fill it in.
2. Copy `site/_app/sablon.html` to `site/<slug>/index.html`.
3. Validate: `python tools/ci_kontrol.py`
4. Optional: `pip install segno`, then `python tools/qrdemo.py qr <slug>` to create the QR code. Set `TABAN_URL` in `tools/qrdemo.py` to your own domain first.

When you change the shared CSS or JavaScript, bump `?v=N` in `sablon.html` and in every copied `index.html`.

## Project structure

```
site/
  _app/        shared shell: sablon.html, menu.css, menu.js
  _veri/       menu data, one JSON per business
  _gorsel/     134 product photos (WebP)
  <slug>/      one page per business
sablonlar/     cafe and restaurant templates
tools/         ci_kontrol.py (checks), qrdemo.py (validation, QR codes, demo records)
nginx-default.conf, docker-compose.yml   static hosting behind Traefik
```

## Tech stack

Vanilla HTML, CSS and ES modules · Python standard library for the checks (`segno` only for QR codes) · Nginx and Docker Compose behind Traefik · GitHub Actions.

## Photos and license

Product photos come from Unsplash under the [Unsplash License](https://unsplash.com/license); the source of every file is listed in [`gorsel-kaynaklari.json`](gorsel-kaynaklari.json).

The code is published for viewing as a portfolio project. All rights reserved; [get in touch](https://mustafaayverdi.com/iletisim) if you would like to use it.
