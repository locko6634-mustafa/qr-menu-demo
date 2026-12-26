"""QR menü CI ve yayın öncesi doğrulama betiği."""
import json
import pathlib
import sys

import qrdemo

KOK = pathlib.Path(__file__).resolve().parent.parent
SITE = KOK / 'site'


def kontrol_et():
    hatalar = []

    zorunlu_dosyalar = [
        SITE / 'index.html',
        SITE / '404.html',
        SITE / '_app' / 'sablon.html',
        SITE / '_app' / 'menu.css',
        SITE / '_app' / 'menu.js',
    ]
    for dosya in zorunlu_dosyalar:
        if not dosya.is_file():
            hatalar.append(f'Zorunlu dosya eksik: {dosya.relative_to(KOK)}')

    sablon_metin = ''
    sablon_yol = SITE / '_app' / 'sablon.html'
    if sablon_yol.is_file():
        sablon_metin = sablon_yol.read_text(encoding='utf-8')

    veri_dosyalari = sorted((SITE / '_veri').glob('*.json'))
    if not veri_dosyalari:
        hatalar.append('site/_veri/ altında hiç menü JSON dosyası yok')

    for veri_yol in veri_dosyalari:
        slug = veri_yol.stem
        if qrdemo.dogrula(veri_yol) != 0:
            hatalar.append(f'Menü doğrulaması başarısız: {veri_yol.relative_to(KOK)}')

        sayfa_yol = SITE / slug / 'index.html'
        if not sayfa_yol.is_file():
            hatalar.append(f'İşletme sayfası eksik: {sayfa_yol.relative_to(KOK)}')
        elif sablon_metin and sayfa_yol.read_text(encoding='utf-8') != sablon_metin:
            hatalar.append(f'İşletme sayfası sablon.html ile güncel değil: {sayfa_yol.relative_to(KOK)}')

        try:
            veri = json.loads(veri_yol.read_text(encoding='utf-8'))
        except (OSError, ValueError) as err:
            hatalar.append(f'JSON okunamadı ({veri_yol.relative_to(KOK)}): {err}')
            continue

        for kat in veri.get('kategoriler', []):
            for urun in kat.get('urunler', []):
                gorsel = urun.get('gorsel')
                if gorsel and not (SITE / '_gorsel' / f'{gorsel}.webp').is_file():
                    hatalar.append(f'{slug}: görsel dosyası eksik -> site/_gorsel/{gorsel}.webp')

    demolar_yol = KOK / 'demolar.json'
    if not demolar_yol.is_file():
        hatalar.append('demolar.json eksik')
    else:
        try:
            demolar = json.loads(demolar_yol.read_text(encoding='utf-8')).get('demolar', {})
            for slug in demolar:
                if not (SITE / '_veri' / f'{slug}.json').is_file():
                    hatalar.append(f'demolar.json içindeki "{slug}" için site/_veri/{slug}.json yok')
        except (OSError, ValueError) as err:
            hatalar.append(f'demolar.json okunamadı: {err}')

    if hatalar:
        for h in hatalar:
            qrdemo.yaz(f'CI HATA: {h}')
        return 1

    qrdemo.yaz(f'CI GECTI ({len(veri_dosyalari)} menu dogrulandi)')
    return 0


if __name__ == '__main__':
    raise SystemExit(kontrol_et())
