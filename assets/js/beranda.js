import {
  PORTAL
} from './koleksi.js?v=b7b0c040';

const $ = s => document.querySelector(s);
const all = s => Array.from(document.querySelectorAll(s));
const items = PORTAL.koleksi;
const esc = s => String(s).replace(/[&<>"']/g, c => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
} [c]));
const ico = name => '<svg aria-hidden="true"><use href="#' + name + '"/></svg>';
const pos = key => items.findIndex(x => x.id === key);
const wrap = i => ((i % items.length) + items.length) % items.length;
const search = term => {
  const tokens = term.toLocaleLowerCase('id').trim().split(/\s+/);
  return items.filter(x => tokens.every(t => [x.nama, x.kata, x.judul].join(' ').toLocaleLowerCase('id').includes(t)));
};

function url(value) {
  try {
    const u = new URL(value);
    if (u.protocol === 'https:' && !u.username && !u.password) return u;
  } catch {}
  return null;
}
const canonical = url(document.querySelector('link[rel="canonical"]').href);
const destinations = [];
for (const key of ['daftar', 'login']) {
  const dest = url(PORTAL[key]);
  if (dest) destinations.push(dest.hostname);
  all('[data-access="' + key + '"]').forEach(a => {
    if (dest) a.href = dest.href;
    else {
      a.removeAttribute('href');
      a.setAttribute('aria-disabled', 'true');
      a.title = 'Alamat belum tersedia'
    }
  });
}
$('#destination').textContent = destinations.length === 2 ? 'Akses akun dilanjutkan di ' + [...new Set(destinations)].join(' dan ') + '.' : 'Sebagian tautan akun belum tersedia.';
const storageKey = 'corak4d.koleksi.v1';
const saved = new Set(),
  notes = new Map();
try {
  const stored = JSON.parse(localStorage.getItem(storageKey) || '{}');
  if (Array.isArray(stored.saved)) stored.saved.filter(x => pos(x) >= 0).forEach(x => saved.add(x));
  items.forEach(({
    id
  }) => {
    const r = stored.notes?.[id];
    if (r && Number.isInteger(r.stars) && r.stars >= 1 && r.stars <= 5 && typeof r.text === 'string') notes.set(id, {
      stars: r.stars,
      text: r.text.slice(0, 600)
    });
  });
} catch {}
let current = 0,
  timer;

function tell(text) {
  clearTimeout(timer);
  $('#toast').textContent = text;
  timer = setTimeout(() => $('#toast').textContent = '', 3200);
}

function save(message) {
  try {
    localStorage.setItem(storageKey, JSON.stringify({
      saved: [...saved],
      notes: Object.fromEntries(notes)
    }));
    tell(message);
  } catch {
    tell('Penyimpanan tidak tersedia. Perubahan hanya berlaku selama halaman terbuka.')
  }
}
const sheet = $('#sheet'),
  viewer = $('#viewer'),
  hero = $('#hero'),
  large = $('#large'),
  box = $('#hasil'),
  query = $('#query');

function show(title, html) {
  box.hidden = true;
  $('#sheetTitle').textContent = title;
  $('#sheetBody').innerHTML = html;
  if (!sheet.open) sheet.showModal();
  sheet.scrollTop = 0;
}
const thumbnail = x => '<img loading="lazy" width="78" height="78" src="' + esc(x.gambar) + '" alt="">';
const results = arr => arr.map(x => '<button class="result" data-item="' + esc(x.id) + '">' + thumbnail(x) + esc(x.nama) + ico('right') + '</button>').join('');
const showList = () => show('Semua kategori', results(items));

function renderNav() {
  $('#kategori').innerHTML = items.map(x => '<button data-item="' + esc(x.id) + '">' + esc(x.nama) + '</button>').join('') + '<button id="toReview">Ulasan saya</button>';
  $('#thumbs').innerHTML = items.map(x => '<button class="thumb" data-item="' + esc(x.id) + '" aria-label="Tampilkan ' + esc(x.nama) + '">' + thumbnail(x) + '</button>').join('');
  $('#pilih').innerHTML = items.map(x => '<option value="' + esc(x.id) + '">' + esc(x.nama) + '</option>').join('');
  $('#toReview').onclick = () => $('#ulasan').scrollIntoView();
}

function renderSaved() {
  const on = saved.has(items[current].id);
  $('#favorite').setAttribute('aria-pressed', String(on));
  $('#favorite').setAttribute('aria-label', on ? 'Hapus dari favorit' : 'Simpan ke favorit');
  $('#savedCount').textContent = String(saved.size);
  $('#savedCount').hidden = !saved.size;
  $('#saved').setAttribute('aria-label', 'Buka favorit, ' + saved.size + ' tersimpan');
}

function review() {
  const x = items[current],
    n = notes.get(x.id);
  $('#reviewBox').innerHTML = '<div class="line"><strong>' + esc(x.nama) + '</strong><button id="write" class="soft">' + (n ? 'Edit ulasan' : 'Tulis ulasan') + '</button></div>' +
    (n ? '<div class="stars" aria-label="' + n.stars + ' dari 5 bintang">' + '★'.repeat(n.stars) + '☆'.repeat(5 - n.stars) + '</div><p>' + esc(n.text) + '</p><button id="removeNote" class="soft">Hapus ulasan</button>' : '<p>Belum ada ulasan pribadi untuk pilihan ini.</p>');
  $('#write').onclick = () => {
    show('Ulasan pribadi', '<form id="noteForm"><p>' + esc(x.nama) + '</p><label for="rating">Penilaian</label><select id="rating" required><option value="">Pilih jumlah bintang</option>' + [5, 4, 3, 2, 1].map(k => '<option value="' + k + '" ' + (n?.stars === k ? 'selected' : '') + '>' + k + ' bintang</option>').join('') +
      '</select><label for="message">Catatanmu</label><textarea id="message" required maxlength="600" placeholder="Apa yang kamu sukai dari tema ini?">' + esc(n?.text || '') + '</textarea><div class="actions"><button class="cta main">Simpan di perangkat ini</button></div></form>');
    $('#noteForm').onsubmit = e => {
      e.preventDefault();
      const t = $('#message');
      if (!t.value.trim()) {
        t.value = '';
        t.reportValidity();
        return
      }
      notes.set(x.id, {
        stars: Number($('#rating').value),
        text: t.value.trim()
      });
      sheet.close();
      review();
      save('Ulasan pribadi disimpan.');
    };
  };
  if (n) $('#removeNote').onclick = () => {
    if (confirm('Hapus ulasan pribadi untuk ' + x.nama + '?')) {
      notes.delete(x.id);
      review();
      save('Ulasan dihapus.')
    }
  };
}

function choose(i, update = true) {
  current = wrap(i);
  const x = items[current];
  hero.src = x.gambar;
  hero.alt = x.alt;
  if (viewer.open) {
    large.src = x.gambar;
    large.alt = x.alt
  }
  const judulTema = $('#judul-tema');
  judulTema.hidden = current === 0;
  judulTema.textContent = current === 0 ? '' : x.judul;
  $('#description').textContent = x.deskripsi;
  $('#current').textContent = current ? x.nama : 'CORAK4D Resmi';
  $('#index').textContent = (current + 1) + ' / ' + items.length;
  $('#pilih').value = x.id;
  all('#kategori [data-item],#thumbs [data-item]').forEach(b => {
    const active = b.dataset.item === x.id;
    b.classList.toggle('on', active);
    b.setAttribute('aria-pressed', String(active));
  });
  $('#cards').innerHTML = items.filter(y => y !== x).map(y => '<button class="tile" data-item="' + esc(y.id) + '"><span>' + thumbnail(y) + '</span><span class="line">' + esc(y.nama) + ico('right') + '</span></button>').join('');
  renderSaved();
  review();
  if (update) {
    try {
      history.replaceState(null, '', '#' + x.id)
    } catch {}
  }
}

function readHash() {
  const i = pos(location.hash.slice(1));
  if (i >= 0) choose(i, false);
}

function zoom() {
  large.src = items[current].gambar;
  large.alt = items[current].alt;
  if (!viewer.open) viewer.showModal();
}

function find() {
  const arr = search(query.value);
  box.innerHTML = arr.length ? results(arr) : '<p>Tema tidak ditemukan. Coba “naga”, “bola”, atau “arcade”.</p>';
  box.hidden = false;
  return arr;
}
query.oninput = find;
query.onfocus = find;
$('#cari').onsubmit = e => {
  e.preventDefault();
  const arr = find();
  if (!arr.length) return;
  if (!query.value.trim()) {
    showList();
    return
  }
  choose(pos(arr[0].id));
  box.hidden = true;
  query.value = '';
  query.blur();
  $('#isi').scrollIntoView();
};
$('#favorite').onclick = () => {
  const x = items[current];
  if (saved.has(x.id)) saved.delete(x.id);
  else saved.add(x.id);
  renderSaved();
  save(saved.has(x.id) ? 'Ditambahkan ke favorit.' : 'Dihapus dari favorit.');
};
$('#saved').onclick = () => show('Favorit saya', saved.size ? results(items.filter(x => saved.has(x.id))) : '<p>Belum ada favorit. Pilih ikon hati di pojok kanan gambar untuk menyimpan tema.</p>');
$('#openMenu').onclick = showList;
$('#seeAll').onclick = showList;
$('#enlarge').onclick = zoom;
$('#full').onclick = zoom;
$('#pilih').onchange = e => choose(pos(e.target.value));
$('#shareBtn').onclick = async () => {
  const x = items[current],
    u = canonical || url(location.href);
  const target = u ? new URL(u.href) : null;
  if (target) target.hash = x.id;
  const txt = target ? target.href : 'CORAK4D · ' + x.nama + ' — ' + x.judul;
  try {
    await navigator.clipboard.writeText(txt);
    tell(target ? 'Tautan kategori disalin.' : 'Judul disalin. Tautan publik belum diatur.')
  } catch {
    show('Bagikan koleksi', '<label for="copyValue">' + (target ? 'Salin tautan kategori' : 'Salin judul koleksi') + '</label><input id="copyValue" readonly value="' + esc(txt) + '">');
    $('#copyValue').select()
  }
};
document.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!e.target.closest('.finder')) box.hidden = true;
  if (e.target === viewer || e.target === sheet) {
    e.target.close();
    return
  }
  if (!b) return;
  if (b.hasAttribute('data-close')) {
    b.closest('dialog').close();
    return
  }
  if (b.dataset.dir) {
    choose(current + Number(b.dataset.dir));
    return
  }
  if (b.dataset.item) {
    const thumb = b.classList.contains('thumb');
    const i = pos(b.dataset.item);
    if (i < 0) return;
    if (sheet.open) sheet.close();
    query.value = '';
    box.hidden = true;
    choose(i);
    if (!thumb) $('#isi').scrollIntoView();
  }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') box.hidden = true;
  if (e.key === 'ArrowDown' && e.target === query && !box.hidden) {
    e.preventDefault();
    box.querySelector('button')?.focus();
    return
  }
  if (sheet.open || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
  if (viewer.open || e.target.closest('.gallery')) {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      choose(current + (e.key === 'ArrowLeft' ? -1 : 1))
    }
  }
});
for (const region of [$('#stage'), large]) {
  let start = null;
  region.addEventListener('touchstart', e => {
    start = e.touches.length === 1 ? e.touches[0] : null
  }, {
    passive: true
  });
  region.addEventListener('touchend', e => {
    if (!start || !e.changedTouches.length) return;
    const t = e.changedTouches[0],
      dx = t.clientX - start.clientX,
      dy = t.clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.5) choose(current + (dx < 0 ? 1 : -1));
  }, {
    passive: true
  });
}
window.addEventListener('hashchange', readHash);
renderNav();
choose(Math.max(0, pos(location.hash.slice(1))), false);
