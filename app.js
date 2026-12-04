'use strict';
const VERSION = '1.2.4';
const $ = (id) => document.getElementById(id);
const Z = ZXingWASM;
Z.prepareZXingModule({
  overrides: { locateFile: (p, prefix) => (p.endsWith('.wasm') ? 'vendor/zxing_full.wasm' : prefix + p) },
  fireImmediately: true,
});
$('ver').textContent = VERSION; $('ver2').textContent = VERSION;
const APP_URL = 'https://stefanriese.github.io/codescope/';


/* ---------- i18n ---------- */
const STR = {
  en: {
    tagline: 'Inspect, verify and recreate QR codes and barcodes', settings: 'Settings', back: 'Back', reset: 'Reset',
    takePhoto: 'Take photo', library: 'Photo library', live: 'Live scan', close: 'Close', liveHint: 'Hold the code in view – it is read automatically.', liveDenied: 'No access to the camera. Allow it in the browser / iOS settings.',
    hint: 'Tip: you can also drop an image anywhere on this page.', photoCap: 'Original photo (detected code outlined)', savePhoto: 'Save photo to Photos',
    result: 'Result', content: 'Content', gs1Title: 'GS1 application identifiers', gs1Unknown: 'Unknown application identifier', okcd: 'check digit OK',
    ruKey: 'Verification key (crypto tail)', ruSig: 'Verification code / crypto signature (crypto tail)', ruShort: 'Verification code (short crypto tail)',
    gs1Dl: (n) => `GS1 Digital Link (${n} application identifiers)`, iDlOther: 'Other parameters', eDlQual: (a, k) => `AI ${a} is not a valid qualifier of key ${k}`, eDlOrder: (a) => `Qualifier ${a} is in the wrong order in the path`, eDlKeyQuery: (a) => `Key AI ${a} does not belong in the query string`, eDlQualQuery: (a) => `Qualifier ${a} must be in the path, not in the query string`, eDlDup: (a) => `AI ${a} appears more than once`,
    reOnly: 'Re-encoded from the content (this symbology gives no module data to compare with the photo)', noRecreate: 'The content was read but this symbol cannot be recreated.', iEC: 'Error correction',
    codeTypes: 'Code types', codeTypesHint: 'Only the selected types are looked for in a photo. Everything is on by default.', allCodes: 'Select all', noneEnabled: 'No code type is selected. Turn some on in Settings.', notFoundHint: 'Some code types are turned off in Settings.',
    ruInfo: 'Russian marking code (Честный ЗНАК) – signature is not verified', iMarking: 'Marking', gs1FmtNoFlag: (n) => `GS1 element string without GS1 flag (${n} application identifiers)`,
    gs1Bad: (n, t) => `${n} of ${t} application identifiers do not conform to the GS1 syntax`, gs1Good: (t) => `All ${t} application identifiers conform to the GS1 syntax`, empty: '(empty)', gs1BadInfo: (n) => `${n} invalid`,
    eUnknown: 'Unknown application identifier (not in the GS1 syntax dictionary)', eLen: (f, e) => `Length ${f}, expected ${e}`, eChars: (c) => `Illegal characters: ${c}`,
    eCsum: (x) => `Check digit incorrect (expected ${x})`, eCsumAlpha: 'Check characters incorrect', eDate: 'Not a valid date', eTime: 'Not a valid time',
    eCountry: 'Not a valid ISO 3166 country code', eCountryA2: 'Not a valid ISO 3166 alpha-2 country code', eCurrency: 'Not a valid ISO 4217 currency code', eZero: 'Must be zero', eNonZero: 'Must not be zero',
    ePiece: 'Invalid piece-of-total (piece must be 1…total)', eWinding: 'Invalid winding direction (0, 1 or 9)', eYesNo: 'Must be 0 or 1', eSex: 'Must be 0, 1, 2 or 9',
    eNoZeroPrefix: 'Must not start with 0', eNeedNonDigit: 'Must contain at least one non-digit character', eIban: 'IBAN check failed', eEncoding: 'Invalid percent-encoding',
    ePrefix: 'Data before the first application identifier', eNoAI: 'No GS1 application identifiers found in the content',
    iFormat: 'Format', gs1Fmt: (n) => `GS1 (${n} application identifiers)`, copy: 'Copy content', export: 'Export', moduleSize: 'Module size', quietZone: 'Quiet zone',
    qNone: 'none', q1: '1 module', q2: '2 modules', q4: '4 modules',
    usePhoto: 'Use modules exactly as sampled from the photo (instead of clean re-encoding)',
    language: 'Language', auto: 'Automatic', appearance: 'Appearance', light: 'Light', dark: 'Dark',
    updates: 'Updates', version: 'Version', checkUpdates: 'Check for updates', updateNow: 'Update now',
    about: 'About', shareApp: 'Share this app',
    shareHint: 'DataMatrix code with the link to this web app. Note: the iPhone camera app does not read DataMatrix – scan it with this app.',
    footer: 'everything runs on your device, nothing is uploaded',
    checking: 'Checking…', upToDate: 'You have the latest version.', updateAvail: (v) => `Version ${v} is available.`, updateFail: 'Could not check (offline?).',
    reading: 'Reading code…', notFound: 'No supported code found. Try a sharper, closer photo with the whole code and some white margin.',
    created: 'Code recreated ✓', copied: 'Content copied', copyManual: 'Select & copy manually',
    error: (m) => 'Error: ' + m,
    iType: 'Type', iSize: 'Size', iVerEC: 'Version / EC', iSymbol: 'Symbol', iModules: 'Modules', iNote: 'Note',
    modUnit: 'modules', identical: 'Identical to the photo',
    differs: (n, t) => `${n} of ${t} modules differ from the photo (damage/blur or different encoder choice)`,
    cleanNA: 'Clean re-encode not possible for this symbol – using modules sampled from the photo.',
    multi: (n) => `${n} codes found, showing the first`,
  },
  de: {
    tagline: 'QR-Codes und Barcodes prüfen und neu erzeugen', settings: 'Einstellungen', back: 'Zurück', reset: 'Zurücksetzen',
    takePhoto: 'Foto aufnehmen', library: 'Fotomediathek', live: 'Live-Scan', close: 'Schließen', liveHint: 'Code ins Bild halten – er wird automatisch gelesen.', liveDenied: 'Kein Zugriff auf die Kamera. Erlaube ihn in den Browser-/iOS-Einstellungen.',
    hint: 'Tipp: Du kannst ein Bild auch per Drag & Drop auf diese Seite ziehen.', photoCap: 'Originalfoto (erkannter Code umrandet)', savePhoto: 'Foto in Fotos sichern',
    result: 'Ergebnis', content: 'Inhalt', gs1Title: 'GS1-Datenbezeichner (AI)', gs1Unknown: 'Unbekannter Datenbezeichner', okcd: 'Prüfziffer korrekt',
    ruKey: 'Prüfschlüssel (Krypto-Teil)', ruSig: 'Prüfcode / kryptografische Signatur (Krypto-Teil)', ruShort: 'Prüfcode (kurzer Krypto-Teil)',
    gs1Dl: (n) => `GS1 Digital Link (${n} Datenbezeichner)`, iDlOther: 'Weitere Parameter', eDlQual: (a, k) => `AI ${a} ist kein gültiges Qualifier-Merkmal von Schlüssel ${k}`, eDlOrder: (a) => `Qualifier ${a} steht im Pfad in der falschen Reihenfolge`, eDlKeyQuery: (a) => `Schlüssel-AI ${a} gehört nicht in den Query-String`, eDlQualQuery: (a) => `Qualifier ${a} muss im Pfad stehen, nicht im Query-String`, eDlDup: (a) => `AI ${a} kommt mehrfach vor`,
    reOnly: 'Aus dem Inhalt neu erzeugt (diese Codeart liefert keine Moduldaten zum Vergleich mit dem Foto)', noRecreate: 'Der Inhalt wurde gelesen, der Code kann aber nicht nachgebaut werden.', iEC: 'Fehlerkorrektur',
    codeTypes: 'Codearten', codeTypesHint: 'Im Foto wird nur nach den ausgewählten Arten gesucht. Standardmäßig ist alles aktiv.', allCodes: 'Alle auswählen', noneEnabled: 'Keine Codeart ausgewählt. Aktiviere welche in den Einstellungen.', notFoundHint: 'Einige Codearten sind in den Einstellungen ausgeschaltet.',
    ruInfo: 'Russischer Kennzeichnungscode (Честный ЗНАК) – Signatur wird nicht geprüft', iMarking: 'Kennzeichnung', gs1FmtNoFlag: (n) => `GS1-Elementstring ohne GS1-Kennung (${n} Datenbezeichner)`,
    gs1Bad: (n, t) => `${n} von ${t} Datenbezeichnern entsprechen nicht der GS1-Syntax`, gs1Good: (t) => `Alle ${t} Datenbezeichner entsprechen der GS1-Syntax`, empty: '(leer)', gs1BadInfo: (n) => `${n} ungültig`,
    eUnknown: 'Unbekannter Datenbezeichner (nicht im GS1-Syntaxverzeichnis)', eLen: (f, e) => `Länge ${f}, erwartet ${e}`, eChars: (c) => `Ungültige Zeichen: ${c}`,
    eCsum: (x) => `Prüfziffer falsch (erwartet ${x})`, eCsumAlpha: 'Prüfzeichen falsch', eDate: 'Kein gültiges Datum', eTime: 'Keine gültige Uhrzeit',
    eCountry: 'Kein gültiger ISO-3166-Ländercode', eCountryA2: 'Kein gültiger ISO-3166-Alpha-2-Ländercode', eCurrency: 'Kein gültiger ISO-4217-Währungscode', eZero: 'Muss 0 sein', eNonZero: 'Darf nicht 0 sein',
    ePiece: 'Ungültige Stück-von-Gesamt-Angabe (Stück muss 1…Gesamt sein)', eWinding: 'Ungültige Wickelrichtung (0, 1 oder 9)', eYesNo: 'Muss 0 oder 1 sein', eSex: 'Muss 0, 1, 2 oder 9 sein',
    eNoZeroPrefix: 'Darf nicht mit 0 beginnen', eNeedNonDigit: 'Muss mindestens ein Nicht-Ziffernzeichen enthalten', eIban: 'IBAN-Prüfsumme falsch', eEncoding: 'Ungültige Prozentkodierung',
    ePrefix: 'Daten vor dem ersten Datenbezeichner', eNoAI: 'Keine GS1-Datenbezeichner im Inhalt gefunden',
    iFormat: 'Format', gs1Fmt: (n) => `GS1 (${n} Datenbezeichner)`, copy: 'Inhalt kopieren', export: 'Exportieren', moduleSize: 'Modulgröße', quietZone: 'Ruhezone',
    qNone: 'keine', q1: '1 Modul', q2: '2 Module', q4: '4 Module',
    usePhoto: 'Module exakt wie im Foto erkannt verwenden (statt sauber neu zu kodieren)',
    language: 'Sprache', auto: 'Automatisch', appearance: 'Darstellung', light: 'Hell', dark: 'Dunkel',
    updates: 'Updates', version: 'Version', checkUpdates: 'Nach Updates suchen', updateNow: 'Jetzt aktualisieren',
    about: 'Info', shareApp: 'App teilen',
    shareHint: 'DataMatrix-Code mit dem Link zu dieser Web-App. Hinweis: Die iPhone-Kamera liest keine DataMatrix-Codes – scanne ihn mit dieser App.',
    footer: 'alles läuft auf deinem Gerät, nichts wird hochgeladen',
    checking: 'Prüfe…', upToDate: 'Du hast die neueste Version.', updateAvail: (v) => `Version ${v} ist verfügbar.`, updateFail: 'Prüfung nicht möglich (offline?).',
    reading: 'Code wird gelesen…', notFound: 'Kein unterstützter Code gefunden. Versuche ein schärferes, näheres Foto mit dem ganzen Code und etwas weißem Rand.',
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
  $(id).addEventListener('change', (e) => { const f = e.target.files[0]; e.target.value = ''; if (f) processBlob(f, id === 'inCapture'); });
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

/* Code types the user can switch on / off in Settings (default: all). pass 1 = 2D matrix codes (tried first). */
const CODE_GROUPS = [
  { id: 'qr', name: 'QR Code', formats: ['QRCode'], pass: 1 }, { id: 'microqr', name: 'Micro QR', formats: ['MicroQRCode'], pass: 1 },
  { id: 'dm', name: 'DataMatrix', formats: ['DataMatrix'], pass: 1 }, { id: 'aztec', name: 'Aztec', formats: ['Aztec'], pass: 2 },
  { id: 'pdf417', name: 'PDF417', formats: ['PDF417'], pass: 2 }, { id: 'eanupc', name: 'EAN / UPC', formats: ['EAN13', 'EAN8', 'UPCA', 'UPCE'], pass: 2 },
  { id: 'c128', name: 'Code 128 / GS1-128', formats: ['Code128'], pass: 2 }, { id: 'c39', name: 'Code 39', formats: ['Code39'], pass: 2 },
  { id: 'c93', name: 'Code 93', formats: ['Code93'], pass: 2 }, { id: 'itf', name: 'ITF', formats: ['ITF'], pass: 2 },
  { id: 'codabar', name: 'Codabar', formats: ['Codabar'], pass: 2 }, { id: 'databar', name: 'GS1 DataBar', formats: ['DataBar', 'DataBarLimited', 'DataBarExpanded'], pass: 2 },
];
let codesOff = new Set((() => { try { return JSON.parse(store.get('codesOff') || '[]'); } catch { return []; } })()); // stores the disabled ones: new types default to on
const enabledFormats = (pass) => CODE_GROUPS.filter((g) => g.pass === pass && !codesOff.has(g.id)).flatMap((g) => g.formats);

async function decode(blob) {
  const base = { tryHarder: true, tryRotate: true, tryInvert: true, tryDownscale: true, maxNumberOfSymbols: 4 };
  // 2D matrix codes first; the other symbologies only when none is found (avoids false hits of linear readers in noise)
  const passes = [enabledFormats(1), enabledFormats(2)].filter((f) => f.length);
  let first = null;
  if (!passes.length) return { res: [], img: await toImageData(blob, 800), none: true };
  for (const formats of passes) for (const dim of [2400, 1400, 800]) {
    const img = await toImageData(blob, dim);
    first ??= img;
    for (const binarizer of ['LocalAverage', 'GlobalHistogram']) {
      const res = (await Z.readBarcodes(img, { ...base, formats, binarizer })).filter((r) => r.isValid);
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
  c.hidden = false; $('photoCap').hidden = false; $('btnSavePhoto').hidden = !capturedBlob; updateReset();
}

let job = 0;
let capturedBlob = null; // original photo taken with the camera (offered for saving to Photos)
async function processBlob(blob, fromCamera = false) {
  const my = ++job;
  capturedBlob = fromCamera ? blob : null;
  $('result').hidden = true; $('photo').hidden = true; $('photoCap').hidden = true; $('btnSavePhoto').hidden = true;
  status(() => t('reading'));
  try {
    const { res: results, img, none } = await decode(blob);
    if (my !== job) return; // reset or newer image in the meantime
    if (img) showPhoto(img, results[0]?.position);
    if (!results.length) { status(() => none ? t('noneEnabled') : t('notFound') + (codesOff.size ? ' ' + t('notFoundHint') : ''), 'err'); return; }
    await show(results[0], results.length, my);
  } catch (err) { console.error(err); status(() => t('error', err.message), 'err'); }
}

/* ---------- re-encode ---------- */
async function show(r, count, my) {
  const sampled = r.symbol && r.symbol.width ? mat(r.symbol) : null; // linear codes and PDF417: no module matrix from the decoder
  const clean = await reencode(Z, r);
  if (my !== job) return;
  if (!sampled && !clean) { status(() => t('noRecreate'), 'err'); return; }
  const kind = KIND[r.format] || r.format;
  let diff = null;
  if (clean && sampled) { diff = 0; for (let i = 0; i < clean.d.length; i++) if ((clean.d[i] === 0) !== (sampled.d[i] === 0)) diff++; }
  current = { fmt: kind, text: r.text, sampled, clean, bytes: r.bytes, linear: isLinear(r.format) };
  $('optPhotoModules').checked = !clean;
  $('optPhotoModules').disabled = !clean || !sampled;
  let gs1 = null, gs1Flag = true, displayText = r.text;
  if (r.contentType === 'GS1') gs1 = parseGS1(r.text);
  else if ((gs1 = gs1DigitalLinkItems(r.text))) { /* GS1 Digital Link: the URL stays the content */ }
  else { // GS1 element string without the GS1 flag (FNC1)? decode raw bytes so that group separators are real characters
    let raw; try { raw = r.bytes && r.bytes.length ? new TextDecoder().decode(r.bytes) : r.text; } catch { raw = r.text; }
    const pairs = gs1DetectRaw(raw);
    if (pairs) { gs1 = gs1Items(pairs, ''); gs1Flag = false; displayText = gs1Hri(pairs); }
  }
  current.text = displayText;
  const gs1Bad = gs1 ? gs1.filter((it) => !it.ok).length : 0;
  const renderInfo = () => {
    const cmp = !sampled ? t('reOnly') : !clean ? t('cleanNA') : diff === 0 ? t('identical') : t('differs', diff, clean.d.length);
    const rows = [[t('iType'), kind], [t('iSize'), current.linear ? `${(sampled || clean).w} ${t('modUnit')}` : `${(sampled || clean).w} × ${(sampled || clean).h} ${t('modUnit')}`]];
    if (r.format === 'QRCode') rows.push([t('iVerEC'), `${r.version} / ${r.ecLevel}`]);
    if (r.format === 'DataMatrix') rows.push([t('iSymbol'), r.version]);
    if (r.format === 'Aztec') rows.push([t('iVerEC'), `${r.version} / ${r.ecLevel}`]);
    if (r.format === 'PDF417') rows.push([t('iEC'), r.ecLevel]);
    if (gs1 && gs1.dl) rows.push([t('iFormat'), t('gs1Dl', gs1.length) + (gs1Bad ? ' – ' + t('gs1BadInfo', gs1Bad) : '')]);
    else if (gs1) rows.push([t('iFormat'), (gs1Flag ? t('gs1Fmt', gs1.length) : t('gs1FmtNoFlag', gs1.length)) + (gs1Bad ? ' – ' + t('gs1BadInfo', gs1Bad) : '')]);
    if (gs1 && gs1.dl && gs1.dl.other.length) rows.push([t('iDlOther'), gs1.dl.other.map(([k, v]) => k + '=' + v).join(' · ')]);
    if (gs1 && gs1.marking === 'ru') rows.push([t('iMarking'), t('ruInfo')]);
    rows.push([t('iModules'), cmp]);
    if (count > 1) rows.push([t('iNote'), t('multi', count)]);
    $('info').replaceChildren(...rows.flatMap(([k, v]) => { const a = document.createElement('dt'), b = document.createElement('dd'); a.textContent = k; b.textContent = v; return [a, b]; }));
  };
  const renderGS1 = () => {
    $('gs1').hidden = !gs1;
    $('content').classList.toggle('bad', !!gs1Bad);
    if (!gs1) { $('gs1List').replaceChildren(); return; }
    const mk = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };
    const banner = mk('div', 'gs1-banner ' + (gs1Bad ? 'bad' : 'good'), gs1Bad ? t('gs1Bad', gs1Bad, gs1.length) : t('gs1Good', gs1.length));
    $('gs1List').replaceChildren(banner, ...gs1.map((it) => {
      const row = mk('div', 'ai' + (it.ok ? '' : ' invalid'));
      const head = mk('div', 'ai-h' + (it.name ? '' : ' bad'));
      if (it.ai) head.append(mk('code', '', it.ai), ' ');
      head.append(it.nameKey ? t(it.nameKey) : it.name || (it.ai ? t('gs1Unknown') : ''));
      // value with the offending characters marked
      const val = mk('div', 'ai-v'); const marks = new Array(it.value.length).fill(false);
      it.errors.forEach((e) => { if (e.pos !== undefined) for (let k = e.pos; k < e.pos + (e.len || 1) && k < marks.length; k++) marks[k] = true; });
      if (!it.value) val.textContent = t('empty');
      else { let k = 0; while (k < it.value.length) { let n = k; while (n < it.value.length && marks[n] === marks[k]) n++; const s = it.value.slice(k, n); val.append(marks[k] ? mk('mark', 'badchar', s) : s); k = n; } }
      row.append(head, val);
      // messages (illegal characters are grouped into one line)
      const chars = it.errors.filter((e) => e.k === 'eChars').map((e) => e.a[0]);
      const msgs = it.errors.filter((e) => e.k !== 'eChars').map((e) => t(e.k, ...e.a));
      if (chars.length) msgs.unshift(t('eChars', [...new Set(chars)].map((c) => `“${c}”`).join(' ')));
      msgs.forEach((m) => row.append(mk('div', 'ai-err', '✗ ' + m)));
      const extra = [it.pretty, it.csumOk && t('okcd')].filter(Boolean).join(' · ');
      if (extra) row.append(mk('div', 'ai-p', extra));
      return row;
    }));
  };
  const renderAll = () => { renderInfo(); renderGS1(); };
  rerender = rerender.filter((f) => !f.isInfo); renderAll.isInfo = true; rerender.push(renderAll); renderAll();
  $('content').value = displayText;
  $('result').hidden = false;
  status(() => t('created'), 'ok');
  renderPreview();
  $('result').scrollIntoView({ behavior: 'smooth' });
}

/* ---------- render / export ---------- */
const activeMatrix = () => ($('optPhotoModules').checked || !current.clean ? current.sampled : current.clean);
const quiet = () => Math.max(+$('optQuiet').value, current && current.linear ? 10 : 0); // linear codes need a wide quiet zone
const KIND = { QRCode: 'QR Code', MicroQRCode: 'Micro QR', DataMatrix: 'DataMatrix', Aztec: 'Aztec', PDF417: 'PDF417', EAN13: 'EAN-13', EAN8: 'EAN-8', UPCA: 'UPC-A', UPCE: 'UPC-E', Code128: 'Code 128', Code39: 'Code 39', Code93: 'Code 93', ITF: 'ITF', Codabar: 'Codabar', DataBar: 'GS1 DataBar', DataBarOmni: 'GS1 DataBar', DataBarLimited: 'GS1 DataBar Limited', DataBarLtd: 'GS1 DataBar Limited', DataBarExpanded: 'GS1 DataBar Expanded', DataBarExp: 'GS1 DataBar Expanded' };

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




/* ---------- save captured photo ---------- */
$('btnSavePhoto').addEventListener('click', async () => {
  if (!capturedBlob) return;
  const type = capturedBlob.type || 'image/jpeg', ext = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/heic': 'heic', 'image/heif': 'heif', 'image/webp': 'webp' }[type] || 'jpg';
  const d = new Date(), p2 = (n) => String(n).padStart(2, '0');
  const name = `code-photo-${d.getFullYear()}${p2(d.getMonth() + 1)}${p2(d.getDate())}-${p2(d.getHours())}${p2(d.getMinutes())}${p2(d.getSeconds())}.${ext}`;
  const file = new File([capturedBlob], name, { type });
  // iOS: the share sheet offers "Save Image" which stores the picture in the Photos app
  if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
});

/* ---------- reset ---------- */
function updateReset() {
  $('btnReset').disabled = !($('status').textContent || !$('photo').hidden || !$('result').hidden);
}
function resetAll() {
  stopLive();
  job++; // cancels a decode that is still running
  statusFn = null; $('status').textContent = ''; $('status').className = '';
  const p = $('photo'); p.hidden = true; p.width = p.height = 0; $('photoCap').hidden = true; $('btnSavePhoto').hidden = true; capturedBlob = null;
  $('result').hidden = true; $('info').replaceChildren(); $('gs1').hidden = true; $('content').value = ''; $('content').classList.remove('bad');
  $('optPhotoModules').checked = false; $('optPhotoModules').disabled = false;
  rerender = rerender.filter((f) => !f.isInfo);
  current = null;
  scrollTo({ top: 0, behavior: 'smooth' });
  updateReset();
}
$('btnReset').addEventListener('click', resetAll);

/* ---------- live scan: decode camera frames until a code is read, then hand the frame to the normal pipeline ---------- */
let live = null; // { stream, raf, busy, last, n, seen }
const LIVE_DIM = 1200, LIVE_GAP = 130; // frame size for decoding, min ms between decodes
const liveCanvas = document.createElement('canvas'), liveCtx = liveCanvas.getContext('2d', { willReadFrequently: true });
if (navigator.mediaDevices?.getUserMedia) $('btnLive').hidden = false;

/* The camera picture is painted by us onto a canvas (cover-fit, with the detected outline) instead of showing the <video> element:
   iOS Safari keeps the video's own layer at a stale size on re-open (small picture, black border). The hidden video only feeds frames. */
function livePaint(L, v) {
  const c = $('liveView'), dpr = devicePixelRatio || 1, W = Math.round(c.clientWidth * dpr), H = Math.round(c.clientHeight * dpr);
  if (!W || !H || !v.videoWidth) return;
  if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
  const s = Math.max(W / v.videoWidth, H / v.videoHeight), dx = (W - v.videoWidth * s) / 2, dy = (H - v.videoHeight * s) / 2, ctx = c.getContext('2d');
  ctx.drawImage(v, dx, dy, v.videoWidth * s, v.videoHeight * s);
  if (L.poly) {
    ctx.lineWidth = 4 * dpr; ctx.strokeStyle = '#38bdf8'; ctx.lineJoin = 'round'; ctx.beginPath();
    L.poly.forEach(([x, y], i) => (i ? ctx.lineTo(x * s + dx, y * s + dy) : ctx.moveTo(x * s + dx, y * s + dy))); ctx.closePath(); ctx.stroke();
  }
}

async function liveFrame(L) {
  const v = $('liveVideo'), k = Math.min(1, LIVE_DIM / Math.max(v.videoWidth, v.videoHeight));
  liveCanvas.width = Math.round(v.videoWidth * k); liveCanvas.height = Math.round(v.videoHeight * k);
  liveCtx.drawImage(v, 0, 0, liveCanvas.width, liveCanvas.height);
  const img = liveCtx.getImageData(0, 0, liveCanvas.width, liveCanvas.height);
  // 2D codes every frame; the other symbologies every 3rd frame (or always when no 2D type is on); alternate the binarizer
  const f1 = enabledFormats(1), f2 = enabledFormats(2), n = L.n++;
  const formats = !f1.length ? f2 : n % 3 === 2 && f2.length ? f2 : f1;
  const res = (await Z.readBarcodes(img, { formats, binarizer: n % 2 ? 'GlobalHistogram' : 'LocalAverage', tryHarder: false, tryRotate: true, tryInvert: true, tryDownscale: true, maxNumberOfSymbols: 1 })).filter((r) => r.isValid);
  if (live !== L) return;
  const r = res[0];
  if (!r) { L.seen = null; L.poly = null; return; }
  const p = r.position; // outline in video coordinates, drawn by livePaint on every frame
  L.poly = [p.topLeft, p.topRight, p.bottomRight, p.bottomLeft].map((q) => [q.x / k, q.y / k]);
  const key = r.format + '\0' + r.text;
  if (L.seen !== key) { L.seen = key; return; } // accept only when two consecutive frames agree (rejects motion-blur misreads)
  // first confirmed read: freeze on a full-resolution frame, close the camera, continue as with a photo
  const full = document.createElement('canvas'); full.width = v.videoWidth; full.height = v.videoHeight;
  full.getContext('2d').drawImage(v, 0, 0);
  const blob = await new Promise((res_) => full.toBlob(res_, 'image/jpeg', 0.92));
  if (live !== L) return;
  stopLive();
  processBlob(blob, true);
}

async function startLive() {
  if (live) return;
  if (!enabledFormats(1).length && !enabledFormats(2).length) { status(() => t('noneEnabled'), 'err'); return; }
  let stream;
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } } }); }
  catch (err) { console.warn(err); status(() => t('liveDenied'), 'err'); return; }
  const L = live = { stream, raf: 0, busy: false, last: 0, n: 0, seen: null, poly: null };
  // show the view first: Safari lays out a video wrongly when it starts playing inside a display:none parent
  $('live').hidden = false; document.body.classList.add('modal'); $('btnLiveClose').focus();
  // a fresh (hidden) <video> per start, no stale state
  const v = document.createElement('video');
  v.id = 'liveVideo'; v.muted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('muted', ''); v.disablePictureInPicture = true;
  $('liveVideo').replaceWith(v);
  v.srcObject = stream;
  try { await v.play(); } catch {}
  if (live !== L) return; // closed while starting
  const tick = async (ts) => {
    if (live !== L) return;
    livePaint(L, v);
    if (!L.busy && v.videoWidth && ts - L.last >= LIVE_GAP) {
      L.busy = true; L.last = ts;
      try { await liveFrame(L); } catch (err) { console.error(err); }
      L.busy = false;
    }
    if (live === L) L.raf = requestAnimationFrame(tick);
  };
  L.raf = requestAnimationFrame(tick);
}
function stopLive() {
  const L = live; if (!L) return;
  live = null; cancelAnimationFrame(L.raf);
  L.stream.getTracks().forEach((tr) => tr.stop());
  const v = $('liveVideo'); v.pause(); v.srcObject = null; v.removeAttribute('src'); v.load(); // fully reset, so the next open starts from a clean element
  $('liveView').width = $('liveView').height = 0;
  $('live').hidden = true; document.body.classList.remove('modal');
}
$('btnLive').addEventListener('click', startLive);
$('btnLiveClose').addEventListener('click', stopLive);
addEventListener('keydown', (e) => { if (e.key === 'Escape') stopLive(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) stopLive(); });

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
/* settings: code types */
function renderCodeTypes() {
  $('codeTypes').replaceChildren(...CODE_GROUPS.map((g) => {
    const l = document.createElement('label'), c = document.createElement('input'), sp = document.createElement('span');
    l.className = 'check'; c.type = 'checkbox'; c.id = 'ct-' + g.id; c.checked = !codesOff.has(g.id); sp.textContent = g.name;
    c.addEventListener('change', () => { c.checked ? codesOff.delete(g.id) : codesOff.add(g.id); store.set('codesOff', codesOff.size ? JSON.stringify([...codesOff]) : null); });
    l.append(c, ' ', sp); return l;
  }));
}
renderCodeTypes();
$('btnAllCodes').addEventListener('click', () => { codesOff.clear(); store.set('codesOff', null); renderCodeTypes(); });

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
