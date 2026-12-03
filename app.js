'use strict';
const VERSION = '0.6.0';
const $ = (id) => document.getElementById(id);
const Z = ZXingWASM;
Z.prepareZXingModule({
  overrides: { locateFile: (p, prefix) => (p.endsWith('.wasm') ? 'vendor/zxing_full.wasm' : prefix + p) },
  fireImmediately: true,
});
$('ver').textContent = VERSION; $('ver2').textContent = VERSION;
const APP_URL = 'https://stefanriese.github.io/code-recreator/';


/* ---------- i18n ---------- */
const STR = {
  en: {
    tagline: 'Photo of a QR / DataMatrix code → clean digital copy', settings: 'Settings', back: 'Back', reset: 'Reset',
    takePhoto: 'Take photo', library: 'Photo library',
    hint: 'Tip: you can also drop an image anywhere on this page.', photoCap: 'Original photo (detected code outlined)',
    result: 'Result', content: 'Content', gs1Title: 'GS1 application identifiers', gs1Unknown: 'Unknown application identifier', okcd: 'check digit OK', badcd: 'check digit invalid', iFormat: 'Format', gs1Fmt: (n) => `GS1 (${n} application identifiers)`, copy: 'Copy content', export: 'Export', moduleSize: 'Module size', quietZone: 'Quiet zone',
    qNone: 'none', q1: '1 module', q2: '2 modules', q4: '4 modules',
    usePhoto: 'Use modules exactly as sampled from the photo (instead of clean re-encoding)',
    language: 'Language', auto: 'Automatic', appearance: 'Appearance', light: 'Light', dark: 'Dark',
    updates: 'Updates', version: 'Version', checkUpdates: 'Check for updates', updateNow: 'Update now',
    about: 'About', shareApp: 'Share this app',
    shareHint: 'DataMatrix code with the link to this web app. Note: the iPhone camera app does not read DataMatrix – scan it with this app.',
    footer: 'everything runs on your device, nothing is uploaded',
    checking: 'Checking…', upToDate: 'You have the latest version.', updateAvail: (v) => `Version ${v} is available.`, updateFail: 'Could not check (offline?).',
    reading: 'Reading code…', notFound: 'No QR / DataMatrix code found. Try a sharper, closer photo with the whole code and some white margin.',
    created: 'Code recreated ✓', copied: 'Content copied', copyManual: 'Select & copy manually',
    error: (m) => 'Error: ' + m,
    iType: 'Type', iSize: 'Size', iVerEC: 'Version / EC', iSymbol: 'Symbol', iModules: 'Modules', iNote: 'Note',
    modUnit: 'modules', identical: 'Identical to the photo',
    differs: (n, t) => `${n} of ${t} modules differ from the photo (damage/blur or different encoder choice)`,
    cleanNA: 'Clean re-encode not possible for this symbol – using modules sampled from the photo.',
    multi: (n) => `${n} codes found, showing the first`,
  },
  de: {
    tagline: 'Foto eines QR-/DataMatrix-Codes → saubere digitale Kopie', settings: 'Einstellungen', back: 'Zurück', reset: 'Zurücksetzen',
    takePhoto: 'Foto aufnehmen', library: 'Fotomediathek',
    hint: 'Tipp: Du kannst ein Bild auch per Drag & Drop auf diese Seite ziehen.', photoCap: 'Originalfoto (erkannter Code umrandet)',
    result: 'Ergebnis', content: 'Inhalt', gs1Title: 'GS1-Datenbezeichner (AI)', gs1Unknown: 'Unbekannter Datenbezeichner', okcd: 'Prüfziffer korrekt', badcd: 'Prüfziffer ungültig', iFormat: 'Format', gs1Fmt: (n) => `GS1 (${n} Datenbezeichner)`, copy: 'Inhalt kopieren', export: 'Exportieren', moduleSize: 'Modulgröße', quietZone: 'Ruhezone',
    qNone: 'keine', q1: '1 Modul', q2: '2 Module', q4: '4 Module',
    usePhoto: 'Module exakt wie im Foto erkannt verwenden (statt sauber neu zu kodieren)',
    language: 'Sprache', auto: 'Automatisch', appearance: 'Darstellung', light: 'Hell', dark: 'Dunkel',
    updates: 'Updates', version: 'Version', checkUpdates: 'Nach Updates suchen', updateNow: 'Jetzt aktualisieren',
    about: 'Info', shareApp: 'App teilen',
    shareHint: 'DataMatrix-Code mit dem Link zu dieser Web-App. Hinweis: Die iPhone-Kamera liest keine DataMatrix-Codes – scanne ihn mit dieser App.',
    footer: 'alles läuft auf deinem Gerät, nichts wird hochgeladen',
    checking: 'Prüfe…', upToDate: 'Du hast die neueste Version.', updateAvail: (v) => `Version ${v} ist verfügbar.`, updateFail: 'Prüfung nicht möglich (offline?).',
    reading: 'Code wird gelesen…', notFound: 'Kein QR-/DataMatrix-Code gefunden. Versuche ein schärferes, näheres Foto mit dem ganzen Code und etwas weißem Rand.',
    created: 'Code nachgebaut ✓', copied: 'Inhalt kopiert', copyManual: 'Bitte manuell markieren und kopieren',
    error: (m) => 'Fehler: ' + m,
    iType: 'Typ', iSize: 'Größe', iVerEC: 'Version / EC', iSymbol: 'Symbol', iModules: 'Module', iNote: 'Hinweis',
    modUnit: 'Module', identical: 'Identisch mit dem Foto',
    differs: (n, t) => `${n} von ${t} Modulen weichen vom Foto ab (Beschädigung/Unschärfe oder andere Encoder-Wahl)`,
    cleanNA: 'Sauberes Neukodieren für dieses Symbol nicht möglich – Module aus dem Foto werden verwendet.',
    multi: (n) => `${n} Codes gefunden, der erste wird angezeigt`,
  },
};
const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} } };
let langPref = store.get('lang') || 'auto';
const lang = () => (langPref === 'auto' ? (navigator.language || 'en').toLowerCase().startsWith('de') ? 'de' : 'en' : langPref);
const t = (k, ...a) => { const v = STR[lang()][k] ?? STR.en[k] ?? k; return typeof v === 'function' ? v(...a) : v; };
let rerender = [];
function applyLang() {
  document.documentElement.lang = lang();
  document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-aria]').forEach((el) => el.setAttribute('aria-label', t(el.dataset.i18nAria)));
  rerender.forEach((f) => f());
}

/* ---------- theme ---------- */
let themePref = store.get('theme') || 'auto';
function applyTheme() {
  const root = document.documentElement;
  themePref === 'auto' ? delete root.dataset.theme : (root.dataset.theme = themePref);
  const dark = themePref === 'dark' || (themePref === 'auto' && !matchMedia('(prefers-color-scheme:light)').matches);
  document.querySelector('meta[name=theme-color]').content = dark ? '#050505' : '#f1f5f9';
}
matchMedia('(prefers-color-scheme:light)').addEventListener?.('change', applyTheme);

let current = null; // { fmt, text, sampled, clean, info }

let statusFn = null;
function status(msg, cls = '') { const s = $('status'); statusFn = typeof msg === 'function' ? msg : null; s.textContent = statusFn ? statusFn() : msg; s.className = cls; updateReset(); }
rerender.push(() => { if (statusFn) $('status').textContent = statusFn(); });

/* ---------- input ---------- */
for (const id of ['inCapture', 'inPhoto']) {
  $(id).addEventListener('change', (e) => { const f = e.target.files[0]; e.target.value = ''; if (f) processBlob(f); });
}
addEventListener('dragover', (e) => { e.preventDefault(); document.body.classList.add('drag'); });
addEventListener('dragleave', () => document.body.classList.remove('drag'));
addEventListener('drop', (e) => {
  e.preventDefault(); document.body.classList.remove('drag');
  const f = e.dataTransfer.files[0]; if (f) processBlob(f);
});


/* ---------- decode ---------- */
async function toImageData(blob, maxDim) {
  let bmp;
  try { bmp = await createImageBitmap(blob, { imageOrientation: 'from-image' }); }
  catch { bmp = await createImageBitmap(blob); }
  const k = Math.min(1, maxDim / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(bmp, 0, 0, c.width, c.height);
  bmp.close?.();
  return ctx.getImageData(0, 0, c.width, c.height);
}

async function decode(blob) {
  const opts = { formats: ['QRCode', 'MicroQRCode', 'DataMatrix'], tryHarder: true, tryRotate: true, tryInvert: true, tryDownscale: true, maxNumberOfSymbols: 4 };
  let first = null;
  for (const dim of [2400, 1400, 800]) {
    const img = await toImageData(blob, dim);
    first ??= img;
    for (const binarizer of ['LocalAverage', 'GlobalHistogram']) {
      const res = (await Z.readBarcodes(img, { ...opts, binarizer })).filter((r) => r.isValid);
      if (res.length) return { res, img };
    }
  }
  return { res: [], img: first };
}

function showPhoto(img, pos) {
  const c = $('photo'), ctx = c.getContext('2d');
  c.width = img.width; c.height = img.height; ctx.putImageData(img, 0, 0);
  if (pos) {
    ctx.lineWidth = Math.max(4, img.width / 140); ctx.strokeStyle = '#38bdf8'; ctx.lineJoin = 'round';
    ctx.beginPath();
    [pos.topLeft, pos.topRight, pos.bottomRight, pos.bottomLeft].forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
    ctx.closePath(); ctx.stroke();
  }
  c.hidden = false; $('photoCap').hidden = false; updateReset();
}

let job = 0;
async function processBlob(blob) {
  const my = ++job;
  $('result').hidden = true; $('photo').hidden = true; $('photoCap').hidden = true;
  status(() => t('reading'));
  try {
    const { res: results, img } = await decode(blob);
    if (my !== job) return; // reset or newer image in the meantime
    if (img) showPhoto(img, results[0]?.position);
    if (!results.length) { status(() => t('notFound'), 'err'); return; }
    await show(results[0], results.length, my);
  } catch (err) { console.error(err); status(() => t('error', err.message), 'err'); }
}

/* ---------- re-encode ---------- */
const mat = (sym) => ({ w: sym.width, h: sym.height, d: sym.data }); // data: 0 = dark
const dark = (m, x, y) => m.d[y * m.w + x] === 0;

async function reencode(r) {
  const base = { withQuietZones: false };
  const same = (w) => w.symbol && w.symbol.width === r.symbol.width && w.symbol.height === r.symbol.height;
  const gs1 = r.contentType === 'GS1';
  const inputs = gs1 ? [r.text] : [r.text, r.bytes];
  const g = gs1 ? 'gs1,' : '';
  if (r.format === 'QRCode') {
    let ext = {}; try { ext = JSON.parse(r.extra || '{}'); } catch {}
    const o = `${g}ecLevel=${r.ecLevel},version=${r.version}` + (ext.DataMask !== undefined ? `,dataMask=${ext.DataMask}` : '');
    for (const inp of inputs) {
      const w = await Z.writeBarcode(inp, { ...base, format: 'QRCode', options: o });
      if (!w.error && same(w)) return mat(w.symbol);
    }
  } else if (r.format === 'DataMatrix') {
    for (const inp of inputs) {
      for (let v = 1; v <= 48; v++) {
        const w = await Z.writeBarcode(inp, { ...base, format: 'DataMatrix', options: g + 'version=' + v });
        if (!w.error && same(w)) return mat(w.symbol);
      }
    }
  }
  return null;
}

async function show(r, count, my) {
  const sampled = mat(r.symbol);
  const clean = await reencode(r);
  if (my !== job) return;
  const kind = r.format === 'DataMatrix' ? 'DataMatrix' : r.format === 'MicroQRCode' ? 'Micro QR' : 'QR Code';
  let diff = null;
  if (clean) { diff = 0; for (let i = 0; i < clean.d.length; i++) if ((clean.d[i] === 0) !== (sampled.d[i] === 0)) diff++; }
  current = { fmt: kind, text: r.text, sampled, clean, bytes: r.bytes };
  $('optPhotoModules').checked = !clean;
  $('optPhotoModules').disabled = !clean;
  const gs1 = r.contentType === 'GS1' ? parseGS1(r.text) : null;
  const renderInfo = () => {
    const cmp = !clean ? t('cleanNA') : diff === 0 ? t('identical') : t('differs', diff, clean.d.length);
    const rows = [[t('iType'), kind], [t('iSize'), `${sampled.w} × ${sampled.h} ${t('modUnit')}`]];
    if (r.format === 'QRCode') rows.push([t('iVerEC'), `${r.version} / ${r.ecLevel}`]);
    if (r.format === 'DataMatrix') rows.push([t('iSymbol'), r.version]);
    if (gs1) rows.push([t('iFormat'), t('gs1Fmt', gs1.length)]);
    rows.push([t('iModules'), cmp]);
    if (count > 1) rows.push([t('iNote'), t('multi', count)]);
    $('info').replaceChildren(...rows.flatMap(([k, v]) => { const a = document.createElement('dt'), b = document.createElement('dd'); a.textContent = k; b.textContent = v; return [a, b]; }));
  };
  const renderGS1 = () => {
    $('gs1').hidden = !gs1;
    if (!gs1) { $('gs1List').replaceChildren(); return; }
    $('gs1List').replaceChildren(...gs1.map((it) => {
      const row = document.createElement('div'); row.className = 'ai';
      const head = document.createElement('div'); head.className = 'ai-h';
      const code = document.createElement('code'); code.textContent = it.ai;
      head.append(code, ' ' + (it.name || t('gs1Unknown')));
      const val = document.createElement('div'); val.className = 'ai-v'; val.textContent = it.value;
      row.append(head, val);
      const extra = [it.pretty, it.note && t(it.note)].filter(Boolean).join(' · ');
      if (extra) { const p = document.createElement('div'); p.className = 'ai-p' + (it.note === 'badcd' ? ' bad' : ''); p.textContent = extra; row.append(p); }
      return row;
    }));
  };
  const renderAll = () => { renderInfo(); renderGS1(); };
  rerender = rerender.filter((f) => !f.isInfo); renderAll.isInfo = true; rerender.push(renderAll); renderAll();
  $('content').value = r.text;
  $('result').hidden = false;
  status(() => t('created'), 'ok');
  renderPreview();
  $('result').scrollIntoView({ behavior: 'smooth' });
}

/* ---------- render / export ---------- */
const activeMatrix = () => ($('optPhotoModules').checked || !current.clean ? current.sampled : current.clean);
const quiet = () => +$('optQuiet').value;

function drawCanvas(canvas, m, scale, q) {
  canvas.width = (m.w + 2 * q) * scale; canvas.height = (m.h + 2 * q) * scale;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#000';
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (dark(m, x, y)) ctx.fillRect((x + q) * scale, (y + q) * scale, scale, scale);
}
function toSVG(m, q) {
  let path = '';
  for (let y = 0; y < m.h; y++) {
    for (let x = 0; x < m.w;) {
      if (!dark(m, x, y)) { x++; continue; }
      let n = 1; while (x + n < m.w && dark(m, x + n, y)) n++;
      path += `M${x + q} ${y + q}h${n}v1h-${n}z`; x += n;
    }
  }
  const W = m.w + 2 * q, H = m.h + 2 * q;
  return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W * 10}" height="${H * 10}" shape-rendering="crispEdges">` +
    `<rect width="${W}" height="${H}" fill="#fff"/><path d="${path}" fill="#000"/></svg>`;
}
function renderPreview() { if (current) drawCanvas($('preview'), activeMatrix(), 8, quiet()); }
$('optQuiet').addEventListener('change', renderPreview);
$('optPhotoModules').addEventListener('change', renderPreview);

async function exportAs(fmt) {
  const m = activeMatrix(), q = quiet(), name = `${current.fmt.replace(/\s+/g, '-').toLowerCase()}.${fmt === 'jpeg' ? 'jpg' : fmt}`;
  let blob;
  if (fmt === 'svg') blob = new Blob([toSVG(m, q)], { type: 'image/svg+xml' });
  else {
    const c = document.createElement('canvas'); drawCanvas(c, m, +$('optScale').value, q);
    blob = await new Promise((res) => c.toBlob(res, 'image/' + fmt, 1));
  }
  const file = new File([blob], name, { type: blob.type });
  if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}
document.querySelectorAll('[data-fmt]').forEach((b) => b.addEventListener('click', () => exportAs(b.dataset.fmt)));
$('btnCopy').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(current.text); status(() => t('copied'), 'ok'); }
  catch { $('content').select(); status(() => t('copyManual')); }
});



/* ---------- reset ---------- */
function updateReset() {
  $('btnReset').disabled = !($('status').textContent || !$('photo').hidden || !$('result').hidden);
}
function resetAll() {
  job++; // cancels a decode that is still running
  statusFn = null; $('status').textContent = ''; $('status').className = '';
  const p = $('photo'); p.hidden = true; p.width = p.height = 0; $('photoCap').hidden = true;
  $('result').hidden = true; $('info').replaceChildren(); $('gs1').hidden = true; $('content').value = '';
  $('optPhotoModules').checked = false; $('optPhotoModules').disabled = false;
  rerender = rerender.filter((f) => !f.isInfo);
  current = null;
  scrollTo({ top: 0, behavior: 'smooth' });
  updateReset();
}
$('btnReset').addEventListener('click', resetAll);

/* ---------- settings ---------- */
const sheet = $('settings');
let appCodeDrawn = false;
async function drawAppCode() {
  if (appCodeDrawn) return;
  const w = await Z.writeBarcode(APP_URL, { format: 'DataMatrix', withQuietZones: false, options: 'forceSquare' });
  if (w.error || !w.symbol) return;
  drawCanvas($('appCode'), mat(w.symbol), 12, 4);
  appCodeDrawn = true;
}
function openSettings() { sheet.hidden = false; document.body.classList.add('modal'); $('settingsBody').scrollTop = 0; $('btnSetClose').focus(); drawAppCode(); if (!updState) checkUpdate(); }
function closeSettings() { sheet.hidden = true; document.body.classList.remove('modal'); $('btnSettings').focus(); }
$('btnSettings').addEventListener('click', openSettings);
$('btnSetClose').addEventListener('click', closeSettings);
sheet.addEventListener('click', (e) => { if (e.target === sheet) closeSettings(); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !sheet.hidden) closeSettings(); });

$('setLang').value = langPref;
$('setLang').addEventListener('change', (e) => { langPref = e.target.value; store.set('lang', langPref === 'auto' ? null : langPref); applyLang(); });
$('setTheme').value = themePref;
$('setTheme').addEventListener('change', (e) => { themePref = e.target.value; store.set('theme', themePref === 'auto' ? null : themePref); applyTheme(); });

/* ---------- updates ---------- */
let updState = null; // null | 'checking' | 'latest' | 'available' | 'failed'
let latestVersion = null;
const newer = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); } return false; };
function renderUpdate() {
  const msg = { checking: t('checking'), latest: t('upToDate'), available: latestVersion ? t('updateAvail', latestVersion) : '', failed: t('updateFail') }[updState] || '';
  $('updMsg').textContent = msg;
  $('btnUpdNow').hidden = updState !== 'available';
  $('updDot').hidden = updState !== 'available';
  $('btnUpdCheck').disabled = updState === 'checking';
}
rerender.push(renderUpdate);
async function checkUpdate() {
  updState = 'checking'; renderUpdate();
  try {
    const res = await fetch('app.js?_=' + Date.now(), { cache: 'no-store' });
    const m = (await res.text()).match(/const VERSION = '([\d.]+)'/);
    if (!res.ok || !m) throw new Error('bad response');
    latestVersion = m[1];
    updState = newer(latestVersion, VERSION) ? 'available' : 'latest';
  } catch { updState = 'failed'; }
  renderUpdate();
}
$('btnUpdCheck').addEventListener('click', checkUpdate);
$('btnUpdNow').addEventListener('click', async () => {
  try {
    const reg = await navigator.serviceWorker?.getRegistration();
    await reg?.update();
    if (window.caches) await Promise.all((await caches.keys()).map((k) => caches.delete(k)));
  } catch {}
  location.reload();
});

applyTheme();
applyLang();
checkUpdate(); // silent background check on start: shows a dot on the gear if an update exists

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
