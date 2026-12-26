// QR menü iskeleti: adresteki işletme kısa adından veriyi okur, temayı uygular, menüyü çizer.
// Tüm metinler textContent ile basılır; veriden HTML yorumlanmaz.

const METIN = {
  tr: {
    demo: 'Demo', wifi: 'Wi-Fi şifresi', kopyalandi: 'Wi-Fi şifresi kopyalandı',
    kopyalanamadi: 'Şifre: ', instagram: 'Instagram', whatsapp: 'WhatsApp', yol: 'Yol tarifi',
    yorum: 'Bizi değerlendirin', guncel: 'Son güncelleme: ', imza: 'Bu dijital menüyü kim hazırladı?',
    yok_baslik: 'Menü bulunamadı', yok_metin: 'Bu adreste bir menü yok. QR kodunu yeniden okutmayı deneyin.',
    hata_baslik: 'Menü şu an açılamıyor', hata_metin: 'Bağlantınızı kontrol edip sayfayı yenileyin.',
    kategoriler: 'Kategoriler', bilgi: 'İşletme bilgileri', dil: 'Dil', menuye: 'Menüye geç'
  },
  en: {
    demo: 'Demo', wifi: 'Wi-Fi password', kopyalandi: 'Wi-Fi password copied',
    kopyalanamadi: 'Password: ', instagram: 'Instagram', whatsapp: 'WhatsApp', yol: 'Directions',
    yorum: 'Rate us on Google', guncel: 'Last updated: ', imza: 'Who made this digital menu?',
    yok_baslik: 'Menu not found', yok_metin: 'There is no menu at this address. Try scanning the QR code again.',
    hata_baslik: 'The menu can’t open right now', hata_metin: 'Check your connection and refresh the page.',
    kategoriler: 'Categories', bilgi: 'Venue information', dil: 'Language', menuye: 'Skip to menu'
  }
};

const IKON = {
  wifi: 'M2 8.8a15 15 0 0 1 20 0M5.2 12.2a10.5 10.5 0 0 1 13.6 0M8.5 15.6a6 6 0 0 1 7 0M12 19h.01',
  instagram: 'M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zm5 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm5.5-1.5h.01',
  whatsapp: 'M20.5 11.6a8.4 8.4 0 0 1-12.4 7.4L3.5 20.5l1.6-4.4a8.4 8.4 0 1 1 15.4-4.5zM9 8.6c.4 2.8 2.6 5 5.4 5.4l1.2-1.3-1.9-.9-.8.8a4.6 4.6 0 0 1-2.5-2.5l.8-.8-.9-1.9z',
  yol: 'M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21zm0-9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  yorum: 'M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z'
};

const durum = { veri: null, dil: 'tr' };

function kisaAd() {
  const parca = location.pathname.split('/').filter(Boolean)[0] || '';
  return /^[a-z0-9-]{2,60}$/.test(parca) ? parca : null;
}

function sec(t) { return METIN[durum.dil][t]; }

function yazi(deger) {
  if (deger == null) return '';
  if (typeof deger === 'string') return deger;
  return deger[durum.dil] || deger.tr || '';
}

function fiyat(sayi) {
  if (typeof sayi !== 'number') return '';
  return '₺' + sayi.toLocaleString('tr-TR', Number.isInteger(sayi) ? { maximumFractionDigits: 0 } : { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function el(etiket, sinif, metin) {
  const e = document.createElement(etiket);
  if (sinif) e.className = sinif;
  if (metin != null) e.textContent = metin;
  return e;
}

function ikon(ad) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.8');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  const p = document.createElementNS(ns, 'path');
  p.setAttribute('d', IKON[ad]);
  svg.append(p);
  return svg;
}

// ---------- Okunabilirlik koruması (WCAG kontrastı) ----------
function parlaklik(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex || '');
  if (!m) return null;
  const n = parseInt(m[1], 16);
  const kanal = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * kanal[0] + 0.7152 * kanal[1] + 0.0722 * kanal[2];
}

function kontrast(a, b) {
  const la = parlaklik(a);
  const lb = parlaklik(b);
  if (la == null || lb == null) return 21;
  const [ac, ko] = la > lb ? [la, lb] : [lb, la];
  return (ac + 0.05) / (ko + 0.05);
}

function okunur(on, arka, esik) {
  if (kontrast(on, arka) >= esik) return on;
  return kontrast('#111111', arka) >= kontrast('#ffffff', arka) ? '#111111' : '#ffffff';
}

function temaUygula(tema = {}) {
  const kok = document.documentElement.style;
  const zemin = tema.zemin || '#f6f6f2';
  const yuzey = tema.yuzey || zemin;
  kok.setProperty('--zemin', zemin);
  kok.setProperty('--yuzey', yuzey);
  kok.setProperty('--yazi', okunur(tema.yazi || '#1c1c1a', zemin, 7));
  kok.setProperty('--soluk', okunur(tema.soluk || tema.yazi || '#5b5b55', zemin, 4.5));
  if (tema.vurgu) {
    kok.setProperty('--vurgu', tema.vurgu);
    kok.setProperty('--vurgu-yazi', okunur(tema.vurguYazi || '#ffffff', tema.vurgu, 4.5));
  }
  if (tema.fontBaslik) kok.setProperty('--font-baslik', tema.fontBaslik);
  if (tema.fontGovde) kok.setProperty('--font-govde', tema.fontGovde);
  if (tema.baslikAgirlik) kok.setProperty('--baslik-agirlik', String(tema.baslikAgirlik));
  if (tema.baslikIz) kok.setProperty('--baslik-iz', tema.baslikIz);
  if (tema.yaricap) kok.setProperty('--yaricap', tema.yaricap);
  if (tema.fontUrl && /^https:\/\/fonts\.googleapis\.com\//.test(tema.fontUrl)) {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = tema.fontUrl;
    document.head.append(link);
  }
  const meta = document.createElement('meta');
  meta.name = 'theme-color';
  meta.content = zemin;
  document.head.append(meta);
}

// ---------- Çizim ----------
function tabelaCiz(v) {
  document.title = yazi(v.ad) + ' · ' + (durum.dil === 'en' ? 'Menu' : 'Menü');
  document.querySelector('.tabela__ad').textContent = yazi(v.ad);
  document.querySelector('.tabela__slogan').textContent = yazi(v.slogan);
  document.querySelector('.tabela__slogan').hidden = !yazi(v.slogan);
  const logo = document.querySelector('.tabela__logo');
  if (v.logo) { logo.src = v.logo; logo.alt = yazi(v.ad); logo.hidden = false; }
  const rozet = document.querySelector('.demo-rozet');
  rozet.hidden = !v.demo;
  rozet.textContent = sec('demo');
}

function bilgiCiz(v) {
  const kap = document.querySelector('.bilgi');
  kap.setAttribute('aria-label', sec('bilgi'));
  kap.replaceChildren();
  const b = v.bilgi || {};
  const ekle = (oge, ad, metin) => { oge.className = 'bilgi__oge' + (ad === 'yorum' ? ' bilgi__oge--vurgu' : ''); oge.append(ikon(ad), el('span', null, metin)); kap.append(oge); };
  const baglanti = (href, ad, metin) => {
    const a = document.createElement('a');
    a.href = href; a.target = '_blank'; a.rel = 'noopener noreferrer';
    ekle(a, ad, metin);
  };
  if (b.wifi && b.wifi.sifre) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.addEventListener('click', () => wifiKopyala(b.wifi.sifre));
    ekle(btn, 'wifi', sec('wifi'));
  }
  if (b.googleYorum) baglanti(b.googleYorum, 'yorum', sec('yorum'));
  if (b.instagram) baglanti('https://instagram.com/' + encodeURIComponent(b.instagram.replace(/^@/, '')), 'instagram', sec('instagram'));
  if (b.whatsapp) baglanti('https://wa.me/' + b.whatsapp.replace(/\D/g, ''), 'whatsapp', sec('whatsapp'));
  if (b.harita) baglanti(b.harita, 'yol', b.adres ? yazi(b.adres) : sec('yol'));
  kap.hidden = kap.children.length === 0;
}

async function wifiKopyala(sifre) {
  try {
    await navigator.clipboard.writeText(sifre);
    bildir(sec('kopyalandi'));
  } catch {
    bildir(sec('kopyalanamadi') + sifre, 6000);
  }
}

let bildirimZaman;
function bildir(metin, sure = 2600) {
  const b = document.querySelector('.bildirim');
  b.textContent = metin;
  b.classList.add('bildirim--acik');
  clearTimeout(bildirimZaman);
  bildirimZaman = setTimeout(() => b.classList.remove('bildirim--acik'), sure);
}

// Görsel: ortak kütüphane anahtarı ("cay") ya da tam yol ("/_gorsel/cay.webp", "https://...").
function gorselYolu(g) {
  if (!g) return null;
  if (/^(https:\/\/|\/)/.test(g)) return g;
  return /^[a-z0-9-]+$/.test(g) ? '/_gorsel/' + g + '.webp' : null;
}

function urunCiz(u, restoran, ilkKategori) {
  const li = el('li', 'urun');
  const yol = gorselYolu(u.gorsel);
  if (yol) {
    const img = el('img', 'urun__gorsel');
    img.src = yol; img.alt = yazi(u.ad); img.width = 640; img.height = 480; img.decoding = 'async';
    img.loading = ilkKategori ? 'eager' : 'lazy';
    img.addEventListener('error', () => img.remove(), { once: true });
    li.append(img);
  }
  const govde = el('div', 'urun__govde');
  const satir = el('div', 'urun__satir');
  satir.append(el('h3', 'urun__ad', yazi(u.ad)));
  if (typeof u.fiyat === 'number') {
    if (restoran) satir.append(el('span', 'urun__nokta'));
    satir.append(el('p', 'urun__fiyat', fiyat(u.fiyat)));
  }
  govde.append(satir);
  if (yazi(u.aciklama)) govde.append(el('p', 'urun__aciklama', yazi(u.aciklama)));
  if (Array.isArray(u.secenekler) && u.secenekler.length) {
    const ul = el('ul', 'secenekler');
    u.secenekler.forEach((s) => {
      const s1 = el('li', 'secenek');
      s1.append(el('span', null, yazi(s.ad)), el('span', 'secenek__fiyat', fiyat(s.fiyat)));
      ul.append(s1);
    });
    govde.append(ul);
  }
  li.append(govde);
  return li;
}

function menuCiz(v) {
  const restoran = v.duzen === 'restoran';
  document.body.dataset.duzen = v.duzen || 'kafe';
  const ana = document.querySelector('.menu');
  const sekmeler = document.querySelector('.sekmeler__liste');
  document.querySelector('.sekmeler').setAttribute('aria-label', sec('kategoriler'));
  ana.replaceChildren();
  sekmeler.replaceChildren();
  (v.kategoriler || []).forEach((k, i) => {
    const id = 'k-' + (k.id || i);
    const bolum = el('section', 'kategori');
    bolum.id = id;
    bolum.setAttribute('aria-labelledby', id + '-b');
    const baslik = el('h2', 'kategori__baslik', yazi(k.ad));
    baslik.id = id + '-b';
    bolum.append(baslik);
    if (yazi(k.aciklama)) bolum.append(el('p', 'kategori__aciklama', yazi(k.aciklama)));
    const ul = el('ul', 'urunler');
    (k.urunler || []).forEach((u) => ul.append(urunCiz(u, restoran, i === 0)));
    bolum.append(ul);
    ana.append(bolum);

    const sli = document.createElement('li');
    const a = el('a', 'sekme', yazi(k.ad));
    a.href = '#' + id;
    sli.append(a);
    sekmeler.append(sli);
  });
  sekmeTakibi();
}

// Etkin sekme: ekranın üst üçte birini geçen son kategori; sayfanın sonunda son kategori.
let etkinId = null;
let bekleyenKare = false;
function etkinSekmeyiBul() {
  bekleyenKare = false;
  const bolumler = [...document.querySelectorAll('.kategori')];
  if (!bolumler.length) return;
  const sinir = window.innerHeight * 0.33;
  let secilen = bolumler[0];
  bolumler.forEach((b) => { if (b.getBoundingClientRect().top <= sinir) secilen = b; });
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) secilen = bolumler[bolumler.length - 1];
  if (secilen.id === etkinId) return;
  etkinId = secilen.id;
  document.querySelectorAll('.sekme').forEach((s) => s.removeAttribute('aria-current'));
  const s = document.querySelector('.sekme[href="#' + etkinId + '"]');
  if (!s) return;
  s.setAttribute('aria-current', 'true');
  const liste = s.closest('.sekmeler__liste');
  liste.scrollTo({ left: s.offsetLeft - (liste.clientWidth - s.offsetWidth) / 2, behavior: 'smooth' });
}

let kaydirmaDinleniyor = false;
function sekmeTakibi() {
  etkinId = null;
  etkinSekmeyiBul();
  if (kaydirmaDinleniyor) return;
  kaydirmaDinleniyor = true;
  window.addEventListener('scroll', () => {
    if (bekleyenKare) return;
    bekleyenKare = true;
    requestAnimationFrame(etkinSekmeyiBul);
  }, { passive: true });
}

function altCiz(v) {
  const g = document.querySelector('.alt__guncel');
  if (v.guncelleme) {
    const t = new Date(v.guncelleme + 'T12:00:00');
    g.textContent = sec('guncel') + t.toLocaleDateString(durum.dil === 'en' ? 'en-GB' : 'tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
  }
  const imza = document.querySelector('.alt__imza');
  if (v.imza !== false) {
    imza.href = 'https://mustafaayverdi.com/kart?k=menu';
    imza.textContent = sec('imza');
    imza.hidden = false;
  } else {
    imza.hidden = true;
  }
}

function dilDugmeleri() {
  document.querySelector('.dil').setAttribute('aria-label', sec('dil'));
  document.querySelector('.atla').textContent = sec('menuye');
  document.querySelectorAll('.dil__btn').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.dil === durum.dil)));
}

function ciz() {
  const v = durum.veri;
  document.documentElement.lang = durum.dil;
  tabelaCiz(v);
  bilgiCiz(v);
  menuCiz(v);
  altCiz(v);
  dilDugmeleri();
}

function dilSec(dil) {
  if (!METIN[dil] || dil === durum.dil) return;
  durum.dil = dil;
  try { localStorage.setItem('menu-dil', dil); } catch { /* gizli sekme */ }
  const y = window.scrollY;
  ciz();
  window.scrollTo(0, y);
}

function durumGoster(tur) {
  document.querySelectorAll('.tabela, .bilgi, .sekmeler, .menu, .alt').forEach((e) => { e.hidden = true; });
  const parca = document.getElementById('tpl-durum').content.cloneNode(true);
  parca.querySelector('.durum__baslik').textContent = sec(tur + '_baslik');
  parca.querySelector('.durum__metin').textContent = sec(tur + '_metin');
  document.body.prepend(parca);
}

function ilkDil() {
  try {
    const kayit = localStorage.getItem('menu-dil');
    if (METIN[kayit]) return kayit;
  } catch { /* gizli sekme */ }
  return (navigator.language || 'tr').toLowerCase().startsWith('tr') ? 'tr' : 'en';
}

async function basla() {
  durum.dil = ilkDil();
  document.querySelectorAll('.dil__btn').forEach((b) => b.addEventListener('click', () => dilSec(b.dataset.dil)));
  const ad = kisaAd();
  if (!ad) { durumGoster('yok'); return; }
  let yanit;
  try {
    yanit = await fetch('/_veri/' + ad + '.json', { cache: 'no-cache' });
  } catch {
    durumGoster('hata');
    return;
  }
  if (yanit.status === 404) { durumGoster('yok'); return; }
  if (!yanit.ok) { durumGoster('hata'); return; }
  try {
    durum.veri = await yanit.json();
  } catch {
    durumGoster('hata');
    return;
  }
  temaUygula(durum.veri.tema);
  ciz();
}

basla();
