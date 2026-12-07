// End-to-end tests: the real app in headless Chromium at phone size, fed with synthetic photos.
// Run: npm run test:e2e   (set CHROME=/path/to/chrome to use an existing Chromium instead of Playwright's)
import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { readFile, writeFile, mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { extname, join, normalize } from 'node:path';
import { chromium } from 'playwright';

const root = new URL('../', import.meta.url).pathname;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.wasm': 'application/wasm', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const server = http.createServer(async (q, s) => {
  const p = normalize(join(root, q.url.split('?')[0] === '/' ? 'index.html' : q.url.split('?')[0]));
  if (!p.startsWith(root)) { s.writeHead(403); return s.end(); }
  try { const b = await readFile(p); s.writeHead(200, { 'content-type': types[extname(p)] || 'application/octet-stream' }); s.end(b); } catch { s.writeHead(404); s.end(); }
});
await new Promise((r) => server.listen(0, r));
const URL_ = `http://localhost:${server.address().port}/`;
const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined });
test.after(async () => { await browser.close(); server.close(); });

async function open(opts = {}) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block', acceptDownloads: true, ...opts });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(URL_);
  return { page, context, errors };
}
const done = async ({ context, errors }) => { await context.close(); assert.deepEqual(errors, [], 'no JavaScript errors'); };

/* a synthetic "photo": the code skewed and rotated on grey paper, with noise, as JPEG */
async function photo(page, format, text, options = '', S = 10, tilt = 1) {
  const b64 = await page.evaluate(async ({ format, text, options, S, tilt }) => {
    const w = await ZXingWASM.writeBarcode(text, { format, withQuietZones: false, options });
    const Q = /Code|EAN|UPC|ITF|Codabar|DataBar/.test(format) ? 12 : 4, W = (w.symbol.width + 2 * Q) * S, H = (w.symbol.height + 2 * Q) * S;
    const c = document.createElement('canvas'); c.width = 1400; c.height = 1000;
    const ctx = c.getContext('2d'); ctx.fillStyle = '#999'; ctx.fillRect(0, 0, 1400, 1000);
    ctx.translate(250, 120); ctx.transform(1, 0.12 * tilt, -0.08 * tilt, 1, 0, 0); ctx.rotate(0.05 * tilt);
    ctx.fillStyle = '#ececec'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#262626';
    for (let y = 0; y < w.symbol.height; y++) for (let x = 0; x < w.symbol.width; x++) if (w.symbol.data[y * w.symbol.width + x] === 0) ctx.fillRect((x + Q) * S, (y + Q) * S, S, S);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const id = ctx.getImageData(0, 0, 1400, 1000);
    let seed = 7; const rnd = () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;
    for (let i = 0; i < id.data.length; i += 4) { const n = (rnd() - 0.5) * 24; id.data[i] += n; id.data[i + 1] += n; id.data[i + 2] += n; }
    ctx.putImageData(id, 0, 0);
    return c.toDataURL('image/jpeg', 0.85).split(',')[1];
  }, { format, text, options, S, tilt });
  return { name: 'photo.jpg', mimeType: 'image/jpeg', buffer: Buffer.from(b64, 'base64') };
}
const load = async (page, file, input = '#inPhoto') => { await page.evaluate(() => { document.getElementById('status').className = ''; }); await page.setInputFiles(input, file); await page.waitForSelector('#status.ok, #status.err', { timeout: 30000 }); };
const text = (page, sel) => page.$eval(sel, (e) => e.innerText.replace(/\s+/g, ' ').trim());
const visible = (page, sel) => page.$eval(sel, (e) => !e.hidden);

test('starts clean; settings opens and closes', async () => {
  const s = await open(); const { page } = s;
  assert.equal(await page.$eval('#btnReset', (e) => e.disabled), true);
  assert.equal(await visible(page, '#result'), false);
  await page.click('#btnSettings'); assert.equal(await visible(page, '#settings'), true);
  assert.match(await text(page, '#settings'), /v\d+\.\d+\.\d+/);
  await page.click('#btnSetClose'); assert.equal(await visible(page, '#settings'), false);
  await done(s);
});

test('QR photo is recreated; photo shown; reset clears everything', async () => {
  const s = await open(); const { page } = s;
  await load(page, await photo(page, 'QRCode', 'https://github.com/StefanRiese/code-recreator', 'ecLevel=M'));
  assert.equal(await page.inputValue('#content'), 'https://github.com/StefanRiese/code-recreator');
  assert.match(await text(page, '#info'), /QR Code.*33 × 33.*Identical to the photo/);
  assert.equal(await visible(page, '#photo'), true);
  assert.equal(await visible(page, '#gs1'), false, 'plain content is not GS1');
  assert.equal(await visible(page, '#btnSavePhoto'), false, 'library photos have no save button');
  await page.click('#btnReset');
  assert.equal(await visible(page, '#result'), false); assert.equal(await visible(page, '#photo'), false);
  assert.equal(await page.$eval('#btnReset', (e) => e.disabled), true);
  await done(s);
});

test('photo taken with the camera input offers "Save photo to Photos"', async () => {
  const s = await open(); const { page } = s;
  const file = await photo(page, 'DataMatrix', 'SN:12345-ABCDE/2026');
  await load(page, file, '#inCapture');
  assert.equal(await visible(page, '#btnSavePhoto'), true);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#btnSavePhoto')]);
  assert.match(dl.suggestedFilename(), /^code-photo-\d{8}-\d{6}\.jpg$/);
  const saved = Buffer.from(await (await import('node:fs/promises')).readFile(await dl.path()));
  assert.ok(saved.equals(file.buffer), 'the original file is saved unchanged');
  await done(s);
});

test('export as PNG, JPEG and SVG', async () => {
  const s = await open(); const { page } = s;
  await load(page, await photo(page, 'QRCode', 'export me', 'ecLevel=M'));
  const get = async (fmt) => { const [dl] = await Promise.all([page.waitForEvent('download'), page.click(`[data-fmt=${fmt}]`)]); return { name: dl.suggestedFilename(), buf: await (await import('node:fs/promises')).readFile(await dl.path()) }; };
  const png = await get('png'), jpg = await get('jpeg'), svg = await get('svg');
  assert.ok(png.name.endsWith('.png') && png.buf.subarray(1, 4).toString() === 'PNG');
  assert.ok(jpg.name.endsWith('.jpg') && jpg.buf[0] === 0xff && jpg.buf[1] === 0xd8);
  assert.ok(svg.name.endsWith('.svg') && /<svg[\s\S]*<path/.test(svg.buf.toString()));
  await done(s);
});

test('GS1 DataMatrix: application identifiers listed, all conform', async () => {
  const s = await open(); const { page } = s;
  await load(page, await photo(page, 'DataMatrix', '(01)09501101530003(17)271231(10)AB-123(21)SN9999(3103)000750', 'gs1'));
  assert.equal(await page.$$eval('#gs1List .ai', (a) => a.length), 5);
  assert.equal(await page.$$eval('#gs1List .ai.invalid', (a) => a.length), 0);
  assert.match(await text(page, '.gs1-banner'), /All 5 application identifiers conform/);
  const t = await text(page, '#gs1List');
  assert.match(t, /2027-12-31/); assert.match(t, /0\.750 kg/); assert.match(t, /check digit OK/);
  assert.match(await text(page, '#info'), /GS1 \(5 application identifiers\).*Identical to the photo/);
  await done(s);
});

test('barcodes: EAN-13, Code 128 and PDF417 are read and recreated', async () => {
  for (const [fmt, content, re, S] of [['EAN13', '5901234123457', /EAN-13.*95 modules.*Re-encoded from the content/, 6], ['Code128', 'Codescope-128', /Code 128/, 5], ['PDF417', 'PDF417 sample for Codescope', /PDF417/, 5]]) {
    const s = await open(); const { page } = s;
    await load(page, await photo(page, fmt, content, '', S, 0.2)); // linear codes: gentle tilt only
    assert.equal(await page.inputValue('#content'), content, fmt);
    assert.match(await text(page, '#info'), re, fmt);
    assert.equal(await page.$eval('#optPhotoModules', (e) => e.disabled), true, 'no photo modules to compare');
    const [dl] = await Promise.all([page.waitForEvent('download'), page.click('[data-fmt=svg]')]);
    assert.match(dl.suggestedFilename(), /\.svg$/);
    await done(s);
  }
});

test('more linear types: EAN-8, UPC-A, UPC-E, Code 39, Code 93, ITF, Codabar and GS1 DataBar are read and recreated', async () => {
  const cases = [
    ['EAN8', '96385074', /EAN-8/], ['UPCA', '036000291452', /EAN-13/, '0036000291452'], ['UPCE', '01234565', /UPC-E/, '0012345000065'],
    ['Code39', 'CODESCOPE-39', /Code 39/], ['Code93', 'CODESCOPE93', /Code 93/], ['ITF', '1234567890', /ITF/],
    ['Codabar', 'A123456B', /Codabar/],
    ['DataBar', '(01)09501101530003', /GS1 DataBar/], ['DataBarLimited', '(01)09501101530003', /GS1 DataBar Limited/],
    ['DataBarExpanded', '(01)09501101530003(3103)000750', /GS1 DataBar Expanded/],
  ];
  for (const [fmt, content, re, expected = content] of cases) {
    const s = await open(); const { page } = s;
    await load(page, await photo(page, fmt, content, fmt === 'DataBarExpanded' ? 'gs1' : '', 5, 0.2));
    assert.match(await text(page, '#info'), re, fmt);
    assert.match(await text(page, '#info'), /Re-encoded from the content/, fmt);
    assert.equal(await page.$eval('#optPhotoModules', (e) => e.disabled), true, fmt);
    if (/DataBar/.test(fmt)) assert.equal(await visible(page, '#gs1'), true, `${fmt}: GS1 identifiers are checked`);
    else assert.equal(await page.inputValue('#content'), expected, fmt);
    const [dl] = await Promise.all([page.waitForEvent('download'), page.click('[data-fmt=svg]')]);
    assert.match(dl.suggestedFilename(), /\.svg$/, fmt);
    await done(s);
  }
});

test('GS1-128: application identifiers are checked', async () => {
  const s = await open(); const { page } = s;
  await load(page, await photo(page, 'Code128', '(01)09501101530003(17)271231(10)A1', 'gs1', 3, 0.2));
  assert.equal(await visible(page, '#gs1'), true);
  assert.equal(await page.$$eval('#gs1List .ai', (a) => a.length), 3);
  assert.equal(await page.$$eval('#gs1List .ai.invalid', (a) => a.length), 0);
  assert.match(await text(page, '#info'), /GS1-128|GS1 \(3 application identifiers\)/);
  await done(s);
});

test('real phone photo: DataMatrix on a device label (ISO/IEC 15434 envelope) is read and recreated', async () => {
  const s = await open(); const { page } = s;
  const buffer = await readFile(join(root, 'test/fixtures/label-datamatrix.jpg'));
  await load(page, { name: 'IMG_3189.JPEG', mimeType: 'image/jpeg', buffer });
  const content = await page.inputValue('#content');
  assert.match(content, /S23080000327/); assert.match(content, /25PLEREA90053543/);
  assert.match(await text(page, '#info'), /DataMatrix.*32 × 32/);
  assert.equal(await visible(page, '#photo'), true);
  assert.match(await text(page, '#status'), /recreated/);
  await done(s);
});

test('Aztec: read and matched module for module', async () => {
  const s = await open(); const { page } = s;
  await load(page, await photo(page, 'Aztec', 'Aztec code from a photo', '', 12));
  assert.equal(await page.inputValue('#content'), 'Aztec code from a photo');
  assert.match(await text(page, '#info'), /Aztec.*Identical to the photo/);
  await done(s);
});

test('settings: code types can be switched off, are remembered, and default to all on', async () => {
  const s = await open(); const { page } = s;
  await page.click('#btnSettings');
  assert.equal(await page.$$eval('#codeTypes input:checked', (a) => a.length), await page.$$eval('#codeTypes input', (a) => a.length), 'all on by default');
  assert.ok((await page.$$('#codeTypes input')).length >= 12);
  await page.uncheck('#ct-qr'); await page.click('#btnSetClose');
  await load(page, await photo(page, 'QRCode', 'switched off', 'ecLevel=M'));
  assert.equal(await page.$eval('#status', (e) => e.className), 'err');
  assert.match(await text(page, '#status'), /turned off in Settings/);
  assert.equal(await visible(page, '#result'), false);
  await page.reload();                       // remembered
  await page.click('#btnSettings');
  assert.equal(await page.isChecked('#ct-qr'), false); assert.equal(await page.isChecked('#ct-dm'), true);
  await load(page, await photo(page, 'DataMatrix', 'still on'));   // other types keep working
  assert.equal(await page.inputValue('#content'), 'still on');
  await page.click('#btnAllCodes');
  assert.equal(await page.$$eval('#codeTypes input:checked', (a) => a.length), await page.$$eval('#codeTypes input', (a) => a.length));
  await page.click('#btnSetClose');
  await load(page, await photo(page, 'QRCode', 'back on', 'ecLevel=M'));
  assert.equal(await page.inputValue('#content'), 'back on');
  await done(s);
});

test('settings: with every code type off, a clear message is shown', async () => {
  const s = await open(); const { page } = s;
  await page.click('#btnSettings');
  for (const id of await page.$$eval('#codeTypes input', (a) => a.map((e) => e.id))) await page.uncheck('#' + id);
  await page.click('#btnSetClose');
  await load(page, await photo(page, 'QRCode', 'x', 'ecLevel=M'));
  assert.match(await text(page, '#status'), /No code type is selected/);
  await done(s);
});

test('GS1 Digital Link QR: URL stays the content, AIs are listed', async () => {
  const s = await open(); const { page } = s;
  const url = 'https://id.gs1.org/01/09501101530003/10/LOT42?17=271231&utm=x';
  await load(page, await photo(page, 'QRCode', url, 'ecLevel=M'));
  assert.equal(await page.inputValue('#content'), url);
  assert.match(await text(page, '#info'), /GS1 Digital Link \(3 application identifiers\).*utm=x.*Identical to the photo/);
  assert.equal(await page.$$eval('#gs1List .ai', (a) => a.length), 3);
  assert.match(await text(page, '.gs1-banner.good'), /All 3/);
  await done(s);
});

test('GS1 Digital Link with a wrong check digit is highlighted in red', async () => {
  const s = await open(); const { page } = s;
  await load(page, await photo(page, 'QRCode', 'https://id.gs1.org/01/09501101530004/10/LOT42', 'ecLevel=M'));
  assert.equal(await page.$$eval('#gs1List .ai.invalid', (a) => a.length), 1);
  assert.match(await text(page, '#gs1List .ai.invalid'), /Check digit incorrect/);
  assert.equal(await page.$eval('#content', (e) => e.classList.contains('bad')), true);
  await done(s);
});

test('Russian marking code without GS1 flag: detected and labelled', async () => {
  const s = await open(); const { page } = s;
  const sig = 'dGVzdHNpZ25hdHVyZS9BQkNERUZHSElKS0xNTk9QUVJTVFVWV1hZWmFiY2RlZmdoaWprbG1ub3BxcnN0dXZ3eHl6'.slice(0, 88);
  await load(page, await photo(page, 'DataMatrix', `0109501101530003${'21Xy7_k9Qa!B2cD'}\x1d91EE06\x1d92${sig}`));
  assert.match(await text(page, '#info'), /without GS1 flag \(4 application identifiers\)/);
  assert.match(await text(page, '#info'), /Identical to the photo/);
  const t = await text(page, '#gs1List');
  assert.match(t, /Verification key \(crypto tail\)/); assert.match(t, /Verification code \/ crypto signature/);
  assert.match(await text(page, '#info'), /signature is not verified/);
  assert.equal(await page.inputValue('#content'), `(01)09501101530003(21)Xy7_k9Qa!B2cD(91)EE06(92)${sig}`);
  await done(s);
});

test('non-conforming GS1 content is highlighted in red', async () => {
  const s = await open(); const { page } = s;
  await page.evaluate(async () => {
    const { show } = await import('./js/result.js'), { state } = await import('./js/state.js');
    const sym = { width: 12, height: 12, data: new Uint8ClampedArray(144).fill(255) };
    await show({ contentType: 'GS1', text: '(01)09501101530004(17)271331(10)AB~123(3106)000750', format: 'DataMatrix', version: '12x12', ecLevel: '', extra: '{}', symbol: sym, bytes: new Uint8Array() }, 1, state.job);
  });
  assert.equal(await page.$$eval('#gs1List .ai.invalid', (a) => a.length), 4);
  assert.match(await text(page, '.gs1-banner.bad'), /4 of 4 application identifiers do not conform/);
  assert.equal(await page.$eval('#content', (e) => e.classList.contains('bad')), true);
  assert.equal(await page.$$eval('#gs1List mark.badchar', (a) => a.map((e) => e.textContent).join('|')), '4|13|~');
  const t = await text(page, '#gs1List');
  assert.match(t, /Check digit incorrect \(expected 3\)/); assert.match(t, /Not a valid date/); assert.match(t, /Illegal characters/); assert.match(t, /Unknown application identifier/);
  const red = await page.$eval('#gs1List .ai.invalid .ai-err', (e) => getComputedStyle(e).color);
  assert.equal(red, 'rgb(239, 68, 68)');
  await done(s);
});

test('blank image: photo and an error are shown', async () => {
  const s = await open(); const { page } = s;
  const buffer = Buffer.from(await page.evaluate(() => { const c = document.createElement('canvas'); c.width = 600; c.height = 400; const x = c.getContext('2d'); x.fillStyle = '#bbb'; x.fillRect(0, 0, 600, 400); return c.toDataURL('image/png').split(',')[1]; }), 'base64');
  await load(page, { name: 'blank.png', mimeType: 'image/png', buffer });
  assert.equal(await page.$eval('#status', (e) => e.className), 'err');
  assert.equal(await visible(page, '#photo'), true); assert.equal(await visible(page, '#result'), false);
  await done(s);
});

test('language and theme are remembered', async () => {
  const s = await open({ colorScheme: 'light' }); const { page } = s;
  await page.click('#btnSettings');
  await page.selectOption('#setLang', 'de'); await page.selectOption('#setTheme', 'dark');
  assert.equal(await page.evaluate(() => document.documentElement.lang), 'de');
  assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), 'dark');
  assert.equal(await page.evaluate(() => getComputedStyle(document.body).backgroundColor), 'rgb(5, 5, 5)');
  await page.reload();
  assert.match(await text(page, '.title p'), /QR-Codes und Barcodes prüfen/);
  assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), 'dark');
  await done(s);
});

test('update check: up to date, then a newer version is offered', async () => {
  const s = await open(); const { page } = s;
  await page.click('#btnSettings');
  await page.waitForFunction(() => document.getElementById('updMsg').textContent.length > 0);
  assert.match(await text(page, '#updMsg'), /latest version/);
  await page.route(/app\.js\?_=/, (r) => r.fulfill({ status: 200, contentType: 'text/javascript', body: "const VERSION = '99.0.0';" }));
  await page.click('#btnUpdCheck');
  await page.waitForFunction(() => /99\.0\.0/.test(document.getElementById('updMsg').textContent));
  assert.equal(await visible(page, '#btnUpdNow'), true); assert.equal(await visible(page, '#updDot'), true);
  await done(s);
});

test('settings: the DataMatrix links to the web app and is readable', async () => {
  const s = await open(); const { page } = s;
  await page.click('#btnSettings');
  await page.waitForFunction(() => document.getElementById('appCode').width > 0);
  const decoded = await page.evaluate(async () => { const c = document.getElementById('appCode'); const [r] = await ZXingWASM.readBarcodes(c.getContext('2d').getImageData(0, 0, c.width, c.height), { formats: ['DataMatrix'] }); return r && r.text; });
  assert.equal(decoded, 'https://stefanriese.github.io/codescope/');
  await done(s);
});

/* ---------- live scan: Chromium's fake camera plays a motion-JPEG file made from a synthetic photo ---------- */
async function liveBrowser(file) {
  const dir = await mkdtemp(join(tmpdir(), 'codescope-cam-'));
  const path = join(dir, 'cam.mjpeg');
  await writeFile(path, Buffer.concat(Array(40).fill(file.buffer)));
  return chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', `--use-file-for-fake-video-capture=${path}`] });
}
async function liveOpen(b, opts = {}) {
  const context = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block', permissions: ['camera'], ...opts });
  const page = await context.newPage(); const errors = [];
  page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(URL_);
  return { page, context, errors };
}
const camLive = (page) => page.evaluate(() => { const v = document.getElementById('liveVideo'); const st = v.srcObject; return { shown: !document.getElementById('live').hidden, tracks: st ? st.getTracks().map((t) => t.readyState) : [] }; });

test('live scan: reads the code from the camera, freezes the frame, closes the camera', async () => {
  const s0 = await open(); const file = await photo(s0.page, 'QRCode', 'https://example.com/live', 'ecLevel=M'); await done(s0);
  const b = await liveBrowser(file);
  try {
    const s = await liveOpen(b); const { page } = s;
    assert.equal(await visible(page, '#btnLive'), true);
    await page.click('#btnLive');
    await page.waitForSelector('#status.ok', { timeout: 30000 });
    assert.equal(await page.inputValue('#content'), 'https://example.com/live');
    assert.match(await text(page, '#info'), /QR Code/);
    assert.deepEqual(await camLive(page), { shown: false, tracks: [] }, 'camera view closed and stream released');
    assert.equal(await visible(page, '#photo'), true, 'the frozen frame is shown');
    assert.equal(await visible(page, '#btnSavePhoto'), true);
    await done(s);
  } finally { await b.close(); }
});

test('live scan: the camera picture is painted full-screen every time it is opened', async () => {
  const s0 = await open(); const file = await photo(s0.page, 'QRCode', 'fill', 'ecLevel=M'); await done(s0);
  const b = await liveBrowser(file);
  try {
    const s = await liveOpen(b); const { page } = s;
    await page.evaluate(() => localStorage.setItem('codesOff', JSON.stringify(['qr'])));
    await page.reload();
    for (let i = 0; i < 3; i++) {
      await page.click('#btnLive'); await page.waitForFunction(() => document.getElementById('liveVideo').videoWidth > 0);
      // the canvas covers the whole screen, is sized to it, and every corner of it is painted with camera pixels (no black border)
      await page.waitForFunction(() => { const c = document.getElementById('liveView'); return c.width > 0 && c.getContext('2d').getImageData(0, 0, 1, 1).data[3] > 0; });
      const g = await page.evaluate(() => {
        const c = document.getElementById('liveView'), r = c.getBoundingClientRect(), x = c.getContext('2d'), d = devicePixelRatio || 1;
        const lum = (px, py) => { const p = x.getImageData(px, py, 1, 1).data; return p[0] + p[1] + p[2]; };
        const corners = [[2, 2], [c.width - 3, 2], [2, c.height - 3], [c.width - 3, c.height - 3]].map(([px, py]) => lum(px, py));
        const v = document.getElementById('liveVideo'), vr = v.getBoundingClientRect();
        return { w: Math.round(r.width), h: Math.round(r.height), W: innerWidth, H: innerHeight, cw: c.width, ch: c.height, d, corners, videoVisible: getComputedStyle(v).opacity !== '0' || vr.width > 4 };
      });
      assert.equal(g.w, g.W, `canvas width, open #${i + 1}`); assert.equal(g.h, g.H, `canvas height, open #${i + 1}`);
      assert.equal(g.cw, Math.round(g.W * g.d)); assert.equal(g.ch, Math.round(g.H * g.d));
      assert.ok(g.corners.every((l) => l > 60), `all four corners show the camera picture, open #${i + 1}: ${g.corners}`);
      assert.equal(g.videoVisible, false, 'the video element itself is never shown');
      const btn = await page.$eval('#btnLiveClose', (e) => { const r = e.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, H: innerHeight }; });
      assert.ok(btn.top >= 0 && btn.bottom <= btn.H, `the Close button is fully on screen (bottom ${btn.bottom} of ${btn.H}), open #${i + 1}`);
      await page.click('#btnLiveClose');
    }
    await done(s);
  } finally { await b.close(); }
});

test('live scan: only code types switched on in Settings are scanned', async () => {
  const s0 = await open(); const file = await photo(s0.page, 'QRCode', 'only when QR is on', 'ecLevel=M'); await done(s0);
  const b = await liveBrowser(file);
  try {
    const s = await liveOpen(b); const { page } = s;
    await page.evaluate(() => localStorage.setItem('codesOff', JSON.stringify(['qr'])));
    await page.reload();
    await page.click('#btnLive');
    await page.waitForTimeout(3500); // plenty of frames to have read it, were QR enabled
    assert.equal((await camLive(page)).shown, true, 'still scanning');
    assert.equal(await page.inputValue('#content'), '', 'QR was not read while off');
    await page.click('#btnLiveClose');
    assert.deepEqual(await camLive(page), { shown: false, tracks: [] }, 'Close releases the camera');
    await done(s);
  } finally { await b.close(); }
});

test('live scan: with every code type off the camera is not started', async () => {
  const s = await open(); const { page } = s;
  await page.evaluate(() => localStorage.setItem('codesOff', JSON.stringify(['qr','microqr','dm','aztec','pdf417','eanupc','c128','c39','c93','itf','codabar','databar'])));
  await page.reload();
  await page.click('#btnLive');
  assert.match(await text(page, '#status'), /No code type is selected/);
  assert.equal((await camLive(page)).shown, false);
  await done(s);
});

test('live scan: a refused camera gives a clear message', async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--use-fake-device-for-media-stream', '--deny-permission-prompts'] });
  try {
    const s = await liveOpen(b, { permissions: [] }); const { page } = s;
    await page.click('#btnLive');
    await page.waitForSelector('#status.err');
    assert.match(await text(page, '#status'), /No access to the camera/);
    assert.equal((await camLive(page)).shown, false);
    await s.context.close();
  } finally { await b.close(); }
});
