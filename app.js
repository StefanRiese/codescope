'use strict';
const VERSION = '0.1.0';
const $ = (id) => document.getElementById(id);
const Z = ZXingWASM;
Z.prepareZXingModule({
  overrides: { locateFile: (p, prefix) => (p.endsWith('.wasm') ? 'vendor/zxing_full.wasm' : prefix + p) },
  fireImmediately: true,
});
$('ver').textContent = VERSION;

let current = null; // { fmt, text, sampled, clean, info }

function status(msg, cls = '') { const s = $('status'); s.textContent = msg; s.className = cls; }

/* ---------- input ---------- */
for (const id of ['inCapture', 'inPhoto', 'inFile']) {
  $(id).addEventListener('change', (e) => { const f = e.target.files[0]; e.target.value = ''; if (f) processBlob(f); });
}
addEventListener('dragover', (e) => { e.preventDefault(); document.body.classList.add('drag'); });
addEventListener('dragleave', () => document.body.classList.remove('drag'));
addEventListener('drop', (e) => {
  e.preventDefault(); document.body.classList.remove('drag');
  const f = e.dataTransfer.files[0]; if (f) processBlob(f);
});

let stream = null;
$('btnLive').addEventListener('click', async () => {
  if (!navigator.mediaDevices?.getUserMedia) { status('Live camera not available here – use “Take photo”.', 'err'); return; }
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false,
    });
    $('video').srcObject = stream; $('live').hidden = false;
  } catch (err) { status('Camera access failed: ' + err.message, 'err'); }
});
function closeLive() { stream?.getTracks().forEach((t) => t.stop()); stream = null; $('video').srcObject = null; $('live').hidden = true; }
$('btnClose').addEventListener('click', closeLive);
$('btnSnap').addEventListener('click', () => {
  const v = $('video'); const c = document.createElement('canvas');
  c.width = v.videoWidth; c.height = v.videoHeight; c.getContext('2d').drawImage(v, 0, 0);
  closeLive();
  c.toBlob((b) => processBlob(b), 'image/jpeg', 0.95);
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
  for (const dim of [2400, 1400, 800]) {
    const img = await toImageData(blob, dim);
    for (const binarizer of ['LocalAverage', 'GlobalHistogram']) {
      const res = (await Z.readBarcodes(img, { ...opts, binarizer })).filter((r) => r.isValid);
      if (res.length) return res;
    }
  }
  return [];
}

async function processBlob(blob) {
  $('result').hidden = true;
  status('Reading code…');
  try {
    const results = await decode(blob);
    if (!results.length) { status('No QR / DataMatrix code found. Try a sharper, closer photo with the whole code and some white margin.', 'err'); return; }
    await show(results[0], results.length);
  } catch (err) { console.error(err); status('Error: ' + err.message, 'err'); }
}

/* ---------- re-encode ---------- */
const mat = (sym) => ({ w: sym.width, h: sym.height, d: sym.data }); // data: 0 = dark
const dark = (m, x, y) => m.d[y * m.w + x] === 0;

async function reencode(r) {
  const base = { withQuietZones: false };
  const same = (w) => w.symbol && w.symbol.width === r.symbol.width && w.symbol.height === r.symbol.height;
  const inputs = [r.text, r.bytes];
  if (r.format === 'QRCode') {
    let ext = {}; try { ext = JSON.parse(r.extra || '{}'); } catch {}
    const o = `ecLevel=${r.ecLevel},version=${r.version}` + (ext.DataMask !== undefined ? `,dataMask=${ext.DataMask}` : '');
    for (const inp of inputs) {
      const w = await Z.writeBarcode(inp, { ...base, format: 'QRCode', options: o });
      if (!w.error && same(w)) return mat(w.symbol);
    }
  } else if (r.format === 'DataMatrix') {
    for (const inp of inputs) {
      for (let v = 1; v <= 48; v++) {
        const w = await Z.writeBarcode(inp, { ...base, format: 'DataMatrix', options: 'version=' + v });
        if (!w.error && same(w)) return mat(w.symbol);
      }
    }
  }
  return null;
}

async function show(r, count) {
  const sampled = mat(r.symbol);
  const clean = await reencode(r);
  const kind = r.format === 'DataMatrix' ? 'DataMatrix' : r.format === 'MicroQRCode' ? 'Micro QR' : 'QR Code';
  let cmp = 'Clean re-encode not possible for this symbol – using modules sampled from the photo.';
  if (clean) {
    let diff = 0; for (let i = 0; i < clean.d.length; i++) if ((clean.d[i] === 0) !== (sampled.d[i] === 0)) diff++;
    cmp = diff === 0 ? 'Identical to the photo' : `${diff} of ${clean.d.length} modules differ from the photo (damage/blur or different encoder choice)`;
  }
  current = { fmt: kind, text: r.text, sampled, clean, bytes: r.bytes };
  $('optPhotoModules').checked = !clean;
  $('optPhotoModules').disabled = !clean;

  const rows = [['Type', kind], ['Size', `${sampled.w} × ${sampled.h} modules`]];
  if (r.format === 'QRCode') rows.push(['Version / EC', `${r.version} / ${r.ecLevel}`]);
  if (r.format === 'DataMatrix') rows.push(['Symbol', r.version]);
  rows.push(['Modules', cmp]);
  if (count > 1) rows.push(['Note', `${count} codes found, showing the first`]);
  $('info').replaceChildren(...rows.flatMap(([k, v]) => { const a = document.createElement('dt'), b = document.createElement('dd'); a.textContent = k; b.textContent = v; return [a, b]; }));
  $('content').value = r.text;
  $('result').hidden = false;
  status('Code recreated ✔', 'ok');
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
  try { await navigator.clipboard.writeText(current.text); status('Content copied', 'ok'); }
  catch { $('content').select(); status('Select & copy manually', ''); }
});

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
