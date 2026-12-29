# QR Menu

A mobile-first QR menu for cafes and restaurants, and a look at **Burada Menü**, the product that grew out of it: a business signs up, adds its own menu, sees it on a phone as it types and prints a QR code that keeps working when the menu changes.

![Landing page: the business name typed on the left appears on the phone menu on the right](docs/screenshots/landing.jpg)

> Every business, address and price in this repository is made up.

## What is in this repository

| | Where | Status |
| --- | --- | --- |
| **Demo menus** | here, in [`site/`](site/) | runs without a backend, one JSON file per business |
| **Burada Menü** | private repository, screenshots below | runs locally, not open to the public yet |

## The product

**Add the menu.** Paste a price list or add products one by one. Photos, sizes, "sold out" and English names live in the same place, and the phone preview follows every change.

![Menu editor with categories and prices on the left and a live phone preview on the right](docs/screenshots/editor.jpg)

**Print the code once.** The code points to a permanent short address, so prices, the menu address and even the business name can change without reprinting. The print page lays out one, four or eight table cards on A4.

![Print page with four table cards on one A4 sheet](docs/screenshots/print.jpg)

## The demo menus

![Three phone screens: a cafe, a restaurant and a bakery cafe](docs/screenshots/overview.jpg)

- **Kumru Kahve**, cafe layout with large photo cards: [open it live](https://menu.mustafaayverdi.com/kumru-kahve/)
- **Sofra Ocakbaşı**, restaurant layout with dotted price leaders: [open it live](https://menu.mustafaayverdi.com/sofra-ocakbasi/)
- **Mavi Fincan**, cafe layout with product sizes: [run it locally](#run-it-locally)

*Menus are bilingual (Turkish / English). Code comments, field names and tool output are in Turkish. The rest of this page describes the demo menus.*

## Features

- **One JSON per business.** Prices, products, theme and contact details live in `site/_veri/<slug>.json`.
- **Two layouts.** `kafe` shows full-width photo cards; `restoran` is a classic list with dotted price leaders.
- **Per-business theme.** Colours, Google Fonts, heading weight and corner radius come from the JSON.
- **Turkish / English switch** for names, descriptions and interface text.
- **Useful at the table:** sticky category tabs, copy the Wi-Fi password, leave a Google review, open Instagram, WhatsApp or the map (when the business fills them in).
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
  "bilgi": { "wifi": { "ag": "Guest", "sifre": "..." }, "adres": { "tr": "Örnek Sokak 1", "en": "1 Sample Street" } },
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
# http://localhost:8000/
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
  _app/        shared shell: sablon.html, menu.css, menu.js, vitrin.css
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
