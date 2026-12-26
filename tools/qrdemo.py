"""QR menü demo yardımcısı.

Çalıştırma: python tools/qrdemo.py <komut> ...

Komutlar:
  kisa-ad "<İşletme Adı>"          -> url için kısa ad (kumru-kahve)
  dogrula <menu.json>              -> şema kontrolü; HATA varsa çıkış kodu 1; kontrol listesi yazar
  qr <kisa-ad>                     -> qr/<kisa-ad>.png üretir, yolu yazar
  kayit-ekle <kisa-ad> "<Ad>" <kafe|yemek>  -> demolar.json'a ekler (bitiş = bugün + 10 gün)
  kayit-liste [--suresi-dolan]     -> demoları listeler
  kayit-sil <kisa-ad>              -> kaydı siler
"""
import datetime
import json
import pathlib
import re
import sys
import unicodedata

KOK = pathlib.Path(__file__).resolve().parent.parent
KAYIT = KOK / 'demolar.json'
KUTUPHANE = KOK / 'gorsel-kaynaklari.json'
TABAN_URL = 'https://menu.mustafaayverdi.com/'
DEMO_GUN = 10
DUZENLER = {'kafe', 'restoran'}
HEX = re.compile(r'^#[0-9a-fA-F]{6}$')
KISA = re.compile(r'^[a-z0-9-]{2,60}$')
AYRILMIS = {'_app', '_veri', '_gorsel'}

TR = str.maketrans({'ç': 'c', 'Ç': 'c', 'ğ': 'g', 'Ğ': 'g', 'ı': 'i', 'İ': 'i', 'ö': 'o', 'Ö': 'o',
                    'ş': 's', 'Ş': 's', 'ü': 'u', 'Ü': 'u', 'â': 'a', 'î': 'i', 'û': 'u', '&': ' ve '})


def yaz(metin=''):
    sys.stdout.buffer.write((metin + '\n').encode('utf-8'))


def kisa_ad(ad):
    s = ad.translate(TR)
    s = unicodedata.normalize('NFKD', s).encode('ascii', 'ignore').decode('ascii').lower()
    s = re.sub(r'[^a-z0-9]+', '-', s).strip('-')
    s = re.sub(r'-{2,}', '-', s)[:60].strip('-')
    return s


def metin_mi(deger):
    if isinstance(deger, str):
        return bool(deger.strip())
    if isinstance(deger, dict):
        return isinstance(deger.get('tr'), str) and bool(deger['tr'].strip())
    return False


def tr(deger):
    return deger if isinstance(deger, str) else (deger or {}).get('tr', '')


def kutuphane_anahtarlari():
    try:
        return set(json.loads(KUTUPHANE.read_text(encoding='utf-8'))['gorseller'])
    except (OSError, ValueError, KeyError):
        return set()


def dogrula(yol):
    try:
        d = json.loads(pathlib.Path(yol).read_text(encoding='utf-8'))
    except (OSError, ValueError) as e:
        yaz(f'HATA: dosya okunamadı ya da JSON bozuk: {e}')
        return 1
    hatalar, uyarilar, kontrol = [], [], []
    anahtarlar = kutuphane_anahtarlari()

    if not metin_mi(d.get('ad')):
        hatalar.append('ad boş')
    if d.get('duzen') not in DUZENLER:
        hatalar.append(f"duzen '{d.get('duzen')}' geçersiz (kafe | restoran)")
    if '_sablon' in d:
        hatalar.append('_sablon alanı silinmemiş')
    tema = d.get('tema') or {}
    for alan in ('zemin', 'yazi'):
        if not HEX.match(str(tema.get(alan, ''))):
            hatalar.append(f'tema.{alan} #rrggbb olmalı')
    for alan in ('yuzey', 'soluk', 'vurgu', 'vurguYazi'):
        if alan in tema and not HEX.match(str(tema[alan])):
            hatalar.append(f'tema.{alan} #rrggbb olmalı')
    if 'fontUrl' in tema and not str(tema['fontUrl']).startswith('https://fonts.googleapis.com/'):
        hatalar.append('tema.fontUrl yalnız Google Fonts olabilir')
    if 'guncelleme' in d and not re.match(r'^\d{4}-\d{2}-\d{2}$', str(d['guncelleme'])):
        hatalar.append('guncelleme YYYY-AA-GG olmalı')

    bilgi = d.get('bilgi') or {}
    for alan, deger in bilgi.items():
        if deger in ('', None, {}, []):
            hatalar.append(f'bilgi.{alan} boş: bilinmiyorsa alanı sil')
    for alan in ('googleYorum', 'harita'):
        if alan in bilgi and not str(bilgi[alan]).startswith('https://'):
            hatalar.append(f'bilgi.{alan} https:// ile başlamalı')

    kategoriler = d.get('kategoriler') or []
    if not kategoriler:
        hatalar.append('kategori yok')
    urun_sayisi = gorselli = 0
    idler = set()
    for ki, k in enumerate(kategoriler):
        kad = tr(k.get('ad')) or f'#{ki + 1}'
        if not metin_mi(k.get('ad')):
            hatalar.append(f'kategori {kad}: ad boş')
        if k.get('id'):
            if not re.match(r'^[a-z0-9-]+$', k['id']) or k['id'] in idler:
                hatalar.append(f"kategori {kad}: id '{k['id']}' geçersiz ya da tekrar")
            idler.add(k['id'])
        urunler = k.get('urunler') or []
        if not urunler:
            hatalar.append(f'kategori {kad}: ürün yok')
        for u in urunler:
            urun_sayisi += 1
            uad = tr(u.get('ad')) or '(adsız)'
            yer = f'{kad} / {uad}'
            if not metin_mi(u.get('ad')):
                hatalar.append(f'{yer}: ad boş')
            fiyat = u.get('fiyat')
            secenek = u.get('secenekler')
            if fiyat is None and not secenek:
                hatalar.append(f'{yer}: fiyat da seçenek de yok')
            if fiyat is not None and (not isinstance(fiyat, (int, float)) or isinstance(fiyat, bool) or fiyat <= 0):
                hatalar.append(f'{yer}: fiyat pozitif sayı olmalı')
            for s in secenek or []:
                if not metin_mi(s.get('ad')) or not isinstance(s.get('fiyat'), (int, float)) or s.get('fiyat', 0) <= 0:
                    hatalar.append(f'{yer}: seçenek adı/fiyatı hatalı')
            if isinstance(u.get('ad'), dict) and not u['ad'].get('en'):
                uyarilar.append(f'{yer}: İngilizce ad yok')
            g = u.get('gorsel')
            if g:
                if re.match(r'^[a-z0-9-]+$', g):
                    if anahtarlar and g not in anahtarlar:
                        hatalar.append(f"{yer}: görsel '{g}' kütüphanede yok")
                    gorselli += 1
                elif g.startswith('https://') or g.startswith('/'):
                    gorselli += 1
                else:
                    hatalar.append(f"{yer}: görsel '{g}' geçersiz")
            if u.get('kontrol'):
                kontrol.append(f'{yer}: {u["kontrol"] if isinstance(u["kontrol"], str) else "okunması belirsiz"}')

    yaz(f'Özet: {len(kategoriler)} kategori, {urun_sayisi} ürün, {gorselli} görselli')
    for h in hatalar:
        yaz(f'HATA: {h}')
    for w in uyarilar:
        yaz(f'UYARI: {w}')
    if kontrol:
        yaz('KONTROL LİSTESİ (sahibine göstermeden bak):')
        for c in kontrol:
            yaz(f'  ⚠️ {c}')
    yaz('SONUÇ: ' + ('BAŞARISIZ' if hatalar else 'GEÇTİ'))
    return 1 if hatalar else 0


def qr(kisa):
    if not KISA.match(kisa):
        yaz('HATA: kısa ad geçersiz')
        return 1
    import segno  # .venv içinde kurulu
    hedef = KOK / 'qr' / f'{kisa}.png'
    hedef.parent.mkdir(exist_ok=True)
    segno.make(TABAN_URL + kisa + '/', error='m').save(str(hedef), scale=16, border=3, dark='#111111', light='#ffffff')
    yaz(str(hedef))
    return 0


def kayit_oku():
    if KAYIT.exists():
        return json.loads(KAYIT.read_text(encoding='utf-8'))
    return {'demolar': {}}


def kayit_yaz(k):
    KAYIT.write_bytes((json.dumps(k, ensure_ascii=False, indent=2) + '\n').encode('utf-8'))


def kayit_ekle(kisa, ad, sektor):
    if not KISA.match(kisa) or kisa in AYRILMIS:
        yaz('HATA: kısa ad geçersiz')
        return 1
    bugun = datetime.date.today()
    k = kayit_oku()
    k['demolar'][kisa] = {'ad': ad, 'sektor': sektor, 'kurulus': bugun.isoformat(),
                          'bitis': (bugun + datetime.timedelta(days=DEMO_GUN)).isoformat(),
                          'adres': TABAN_URL + kisa + '/', 'durum': 'demo'}
    kayit_yaz(k)
    yaz(f"Kaydedildi: {kisa} (bitiş {k['demolar'][kisa]['bitis']})")
    return 0


def kayit_liste(sadece_dolan):
    bugun = datetime.date.today().isoformat()
    demolar = kayit_oku()['demolar']
    say = 0
    for kisa, v in sorted(demolar.items(), key=lambda x: x[1]['bitis']):
        dolmus = v['durum'] == 'demo' and v['bitis'] < bugun
        if sadece_dolan and not dolmus:
            continue
        say += 1
        yaz(f"{kisa}\t{v['ad']}\t{v['sektor']}\t{v['durum']}\tkuruluş {v['kurulus']}\tbitiş {v['bitis']}" + ('\tSÜRESİ DOLDU' if dolmus else ''))
    if not say:
        yaz('(kayıt yok)')
    return 0


def kayit_sil(kisa):
    k = kayit_oku()
    if k['demolar'].pop(kisa, None) is None:
        yaz('HATA: kayıt yok')
        return 1
    kayit_yaz(k)
    yaz(f'Silindi: {kisa}')
    return 0


def ana(argv):
    if not argv:
        yaz(__doc__)
        return 1
    komut, arg = argv[0], argv[1:]
    if komut == 'kisa-ad' and len(arg) == 1:
        s = kisa_ad(arg[0])
        if not KISA.match(s) or s in AYRILMIS:
            yaz('HATA: bu addan kısa ad üretilemedi')
            return 1
        yaz(s)
        return 0
    if komut == 'dogrula' and len(arg) == 1:
        return dogrula(arg[0])
    if komut == 'qr' and len(arg) == 1:
        return qr(arg[0])
    if komut == 'kayit-ekle' and len(arg) == 3:
        return kayit_ekle(*arg)
    if komut == 'kayit-liste':
        return kayit_liste('--suresi-dolan' in arg)
    if komut == 'kayit-sil' and len(arg) == 1:
        return kayit_sil(arg[0])
    yaz(__doc__)
    return 1


if __name__ == '__main__':
    sys.exit(ana(sys.argv[1:]))
