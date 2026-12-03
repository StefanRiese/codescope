import test from 'node:test';
import assert from 'node:assert/strict';
import { loadZXing, loadApp, toImage } from './helpers/load.mjs';

const Z = await loadZXing();
const app = loadApp(Z);
const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);

/* write -> rasterise -> decode -> re-encode; the recreated modules must be identical to the original */
async function roundtrip(format, text, writerOptions = {}, { image = (s) => toImage(s), expectText = text } = {}) {
  const w = await Z.writeBarcode(text, { format, withQuietZones: false, ...writerOptions });
  assert.ok(!w.error, w.error);
  const [r] = await Z.readBarcodes(image(w.symbol), { formats: [format], tryHarder: true });
  assert.ok(r, 'symbol not decoded');
  assert.equal(r.text, expectText);
  assert.equal(r.symbol.width, w.symbol.width);
  const m = await app.reencode(Z, r);
  assert.ok(m, 're-encode found no symbol of the same size');
  assert.ok(same(m.d, w.symbol.data), 're-encoded modules differ from the original');
  return r;
}

test('QR: every EC level and mask pattern is reproduced exactly', async () => {
  for (const ec of ['L', 'M', 'Q', 'H']) for (let mask = 0; mask < 8; mask++)
    await roundtrip('QRCode', 'https://example.com/path?x=1&y=ü', { options: `ecLevel=${ec},dataMask=${mask}` });
});

test('QR: numeric, alphanumeric, unicode and long content', async () => {
  for (const text of ['0123456789012345678901234567890', 'HELLO WORLD 12345 $%*+-./:', 'Grüße 日本 Привет', 'x'.repeat(400)])
    await roundtrip('QRCode', text, { options: 'ecLevel=M' });
});

test('QR: the decoder reports version and EC level', async () => {
  const r = await roundtrip('QRCode', 'hello', { options: 'ecLevel=H' });
  assert.equal(r.ecLevel, 'H'); assert.equal(r.version, '1');
});

test('DataMatrix: square and rectangular sizes are reproduced', async () => {
  const sizes = new Set();
  for (const text of ['A', '0123456789', 'SN:12345-ABCDE/2026', 'The quick brown fox jumps over the lazy dog 0123456789', 'x'.repeat(200)]) {
    const r = await roundtrip('DataMatrix', text);
    sizes.add(r.version);
  }
  assert.ok(sizes.size >= 4, 'expected several symbol sizes, got ' + [...sizes]);
  assert.ok([...sizes].some((s) => { const [a, b] = s.split('x'); return a !== b; }), 'expected at least one rectangular symbol');
  await roundtrip('DataMatrix', '01234567890', { options: 'forceSquare' });
});

test('GS1 DataMatrix and GS1 QR are reproduced as GS1', async () => {
  const hri = '(01)09501101530003(17)271231(10)AB-123(21)SN9999(3103)000750';
  for (const [format, options] of [['DataMatrix', 'gs1'], ['QRCode', 'gs1,ecLevel=M']]) {
    const r = await roundtrip(format, hri, { options });
    assert.equal(r.contentType, 'GS1');
    assert.equal(app.parseGS1(r.text).filter((i) => i.ok).length, 5);
  }
});

test('Russian marking code layout (GTIN, serial, key, 88-char signature)', async () => {
  const sig = 'dGVzdHNpZ25hdHVyZS9BQkNERUZHSElKS0xNTk9QUVJTVFVWV1hZWmFiY2RlZmdoaWprbG1ub3BxcnN0dXZ3eHl6'.slice(0, 88);
  const hri = `(01)09501101530003(21)Xy7_k9Qa!B2cD(91)EE06(92)${sig}`;
  const flagged = await roundtrip('DataMatrix', hri, { options: 'gs1' });
  assert.equal(flagged.contentType, 'GS1');
  const items = app.parseGS1(flagged.text);
  assert.equal(items.marking, 'ru'); assert.ok(items.every((i) => i.ok));
  // the same data without the GS1 flag, group separators as plain characters
  const raw = `0109501101530003${'21Xy7_k9Qa!B2cD'}\x1d91EE06\x1d92${sig}`;
  const w = await Z.writeBarcode(raw, { format: 'DataMatrix', withQuietZones: false });
  const [r] = await Z.readBarcodes(toImage(w.symbol), { formats: ['DataMatrix'] });
  assert.notEqual(r.contentType, 'GS1');
  const pairs = app.gs1DetectRaw(new TextDecoder().decode(r.bytes));
  assert.ok(pairs, 'unflagged element string not detected');
  assert.equal(app.gs1Hri(pairs), hri);
  const m = await app.reencode(Z, r);
  assert.ok(m && same(m.d, w.symbol.data), 'unflagged symbol not reproduced exactly');
});

test('decoding survives a low-resolution, noisy image', async () => {
  let seed = 12345; const rnd = () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;
  const noisy = (s) => { const img = toImage(s, 4, 4); for (let i = 0; i < img.data.length; i += 4) { const v = Math.max(0, Math.min(255, img.data[i] * 0.8 + 25 + (rnd() - 0.5) * 70)); img.data[i] = img.data[i + 1] = img.data[i + 2] = v; } return img; };
  await roundtrip('QRCode', 'https://github.com/StefanRiese/code-recreator', { options: 'ecLevel=M' }, { image: noisy });
  await roundtrip('DataMatrix', 'SN:12345-ABCDE/2026', {}, { image: noisy });
});

test('inverted (light on dark) codes are decoded', async () => {
  const inverted = (s) => { const img = toImage(s); for (let i = 0; i < img.data.length; i += 4) { img.data[i] = img.data[i + 1] = img.data[i + 2] = 255 - img.data[i]; } return img; };
  await roundtrip('QRCode', 'inverted', { options: 'ecLevel=M' }, { image: inverted });
});

test('GS1 Digital Link QR is reproduced as plain URL text', async () => {
  const url = 'https://id.gs1.org/01/09501101530003/10/LOT42/21/SN9?17=271231';
  for (const ec of ['L', 'M', 'Q']) await roundtrip('QRCode', url, { options: `ecLevel=${ec}` });
  const r = await roundtrip('DataMatrix', url);
  assert.equal(r.contentType, 'Text');
  assert.equal(app.gs1DigitalLinkItems(r.text).length, 4);
});

/* ---------- other symbologies ---------- */
async function readBack(format, text, writerOptions = {}, scale = 4, quiet = 10) {
  const w = await Z.writeBarcode(text, { format, withQuietZones: false, ...writerOptions });
  assert.ok(!w.error, w.error);
  const [r] = await Z.readBarcodes(toImage(w.symbol, scale, quiet), { formats: [format], tryHarder: true });
  assert.ok(r, format + ' not decoded');
  return { w, r, m: await app.reencode(Z, r) };
}

test('linear barcodes: content is read and re-encoded to the same bars', async () => {
  const cases = [['EAN13', '5901234123457'], ['EAN8', '96385074'], ['UPCA', '036000291452'], ['UPCE', '01234565'], ['Code128', 'Hello-128'], ['Code39', 'CODE39'], ['Code93', 'CODE93'], ['ITF', '12345678'], ['Codabar', 'A12345B'], ['DataBar', '0950110153000'], ['DataBarLimited', '0950110153000'], ['DataBarExpanded', '(01)09501101530003(3103)000750']];
  for (const [format, text] of cases) {
    const { w, m } = await readBack(format, text, format === 'DataBarExpanded' ? { options: 'gs1' } : {});
    assert.ok(m, format + ': no re-encode');
    assert.ok(m.w === w.symbol.width && same(m.d, w.symbol.data), format + ': bars differ');
  }
});

test('GS1-128 is re-encoded as GS1 and keeps its application identifiers', async () => {
  const { w, r, m } = await readBack('Code128', '(01)09501101530003(10)AB-1(21)SN7', { options: 'gs1' });
  assert.equal(r.contentType, 'GS1');
  assert.ok(same(m.d, w.symbol.data));
  assert.ok(app.parseGS1(r.text).every((i) => i.ok));
});

test('PDF417: content is read and re-encoded', async () => {
  const { w, m } = await readBack('PDF417', 'PDF417 sample text 0123456789', {}, 3, 4);
  assert.ok(m && m.w === w.symbol.width && same(m.d, w.symbol.data));
});

test('Aztec: every compact and full size is reproduced module for module', async () => {
  for (const [v, text] of [[1, 'A'], [2, 'Aztec text 123'], [4, 'x'.repeat(40)], [8, 'y'.repeat(80)]]) {
    const w0 = await Z.writeBarcode(text, { format: 'Aztec', withQuietZones: false, options: `version=${v}` });
    assert.ok(!w0.error, w0.error);
    const [r] = await Z.readBarcodes(toImage(w0.symbol, 8, 4), { formats: ['Aztec'], tryHarder: true });
    assert.ok(r, 'Aztec v' + v + ' not decoded');
    const m = await app.reencode(Z, r);
    assert.ok(m && m.w === w0.symbol.width && same(m.d, w0.symbol.data), 'Aztec v' + v + ' differs');
  }
});
