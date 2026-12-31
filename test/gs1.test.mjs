import test from 'node:test';
import assert from 'node:assert/strict';
import { loadZXing, loadApp } from './helpers/load.mjs';

const app = loadApp(await loadZXing());
const plain = (x) => JSON.parse(JSON.stringify(x)); // objects from the vm context have foreign prototypes
const gtin = (d13) => { let s = 0; for (let i = d13.length - 1, w = 3; i >= 0; i--, w = 4 - w) s += +d13[i] * w; return d13 + ((10 - (s % 10)) % 10); };
const G = gtin('0950110153000'); // 09501101530003

test('dictionary covers all 541 official AIs', () => {
  assert.equal(Object.keys(app.GS1_AIS).length, 541);
  for (const ai of ['00', '01', '10', '17', '21', '253', '3103', '3955', '4300', '7011', '7250', '8013', '8200', '99']) assert.ok(app.GS1_AIS[ai], ai);
  assert.equal(app.GS1_AIS['3106'], undefined, 'measurement AIs only accept the decimals GS1 defines');
});

test('valid GS1 element string: all conform, with interpretation', () => {
  const items = plain(app.parseGS1(`(01)${G}(17)271231(10)AB-123(21)SN9999(3103)000750`));
  assert.equal(items.length, 5);
  assert.ok(items.every((i) => i.ok), JSON.stringify(items.filter((i) => !i.ok)));
  assert.equal(items[0].csumOk, true);
  assert.equal(items[1].pretty, '2027-12-31');
  assert.equal(items[4].pretty, '0.750 kg');
});

test('delivery date/time (4324, 4325): 9999 means no time specified', () => {
  for (const ai of ['4324', '4325']) {
    const one = (v) => plain(app.parseGS1(`(${ai})${v}`))[0];
    assert.match(one('2712311430').name, /delivery date and time$/);
    assert.deepEqual([one('2712311430').ok, one('2712311430').pretty], [true, '2027-12-31 14:30']);
    assert.deepEqual([one('2712319999').ok, one('2712319999').pretty], [true, '2027-12-31']);
    for (const [v, pos] of [['2712319930', 6], ['2712312400', 6], ['2712311299', 8]]) assert.deepEqual(one(v).errors.map((e) => [e.k, e.pos]), [['eTime', pos]], v);
  }
});

test('defects are reported with position and reason', () => {
  const [gt, date, lot, serial, unknown, weight] = plain(app.parseGS1('(01)09501101530004(17)271331(10)AB~123(21)(3106)000750(3103)75'));
  assert.deepEqual(gt.errors.map((e) => [e.k, e.pos]), [['eCsum', 13]]);
  assert.equal(gt.errors[0].a[0], 3, 'expected check digit');
  assert.deepEqual(date.errors.map((e) => [e.k, e.pos]), [['eDate', 2]]);
  assert.deepEqual(lot.errors.map((e) => [e.k, e.pos, e.a[0]]), [['eChars', 2, '~']]);
  assert.deepEqual(serial.errors.map((e) => e.k), ['eLen']);
  assert.deepEqual(unknown.errors.map((e) => e.k), ['eUnknown']);
  assert.equal(unknown.name, null, 'unknown AI gets no name');
  assert.deepEqual(weight.errors.map((e) => e.k), ['eLen']);
});

test('prefix before the first AI and content without AIs are errors', () => {
  const a = plain(app.parseGS1(`garbage(01)${G}`));
  assert.equal(a[0].errors[0].k, 'ePrefix'); assert.ok(a[1].ok);
  assert.equal(plain(app.parseGS1('nothing'))[0].errors[0].k, 'eNoAI');
});

test('measurements, prices and dates are interpreted', () => {
  const p = (t) => plain(app.parseGS1(t))[0];
  assert.equal(p('(3922)12345').pretty, '123.45');
  assert.equal(p('(3103)000750').pretty, '0.750 kg');
  assert.equal(p('(3200)000100').pretty, '100 lb');
  assert.equal(p('(3913)978001').pretty, '0.001 (ISO 978)');
  assert.equal(p('(7007)250101250105').pretty, '2025-01-01 – 2025-01-05');
  assert.equal(p('(7003)2512311230').pretty, '2025-12-31 12:30');
  assert.equal(p('(8008)251231123045').pretty, '2025-12-31 12:30:45');
  assert.equal(p('(7250)19991231').pretty, '1999-12-31');
});

test('validators: dates, leap years, codes', () => {
  const ok = (ai, v) => plain(app.parseGS1(`(${ai})${v}`))[0].ok;
  assert.ok(ok('17', '240229') && !ok('17', '230229'), 'leap year');
  assert.ok(ok('17', '271200') && !ok('7006', '271200'), 'day 00 allowed for yymmd0 only');
  assert.ok(ok('422', '276') && !ok('422', '000'), 'ISO 3166 numeric');
  assert.ok(ok('3911', '978100') && !ok('3911', '000100'), 'ISO 4217 numeric');
  assert.ok(ok('8007', 'GB82WEST12345698765432') && !ok('8007', 'GB83WEST12345698765432'), 'IBAN');
  assert.ok(ok('8006', '095011015300030102') && !ok('8006', '095011015300030002'), 'piece of total');
  assert.ok(ok('8013', '1987654Ad4X4bL5ttr2310c2K') && !ok('8013', '1987654Ad4X4bL5ttr2310c2X'), 'GMN check characters (official test vector)');
});

test('GS1 element string without GS1 flag is detected (Russian marking code layout)', () => {
  const sig = 'dGVzdHNpZ25hdHVyZS9BQkNERUZHSElKS0xNTk9QUVJTVFVWV1hZWmFiY2RlZmdoaWprbG1ub3BxcnN0dXZ3eHl6'.slice(0, 88);
  const raw = `01${G}21Xy7_k9Qa!B2cD\x1d91EE06\x1d92${sig}`;
  const pairs = plain(app.gs1DetectRaw(raw));
  assert.deepEqual(pairs.map((p) => p.ai), ['01', '21', '91', '92']);
  assert.equal(pairs[3].value, sig);
  assert.deepEqual(plain(app.gs1DetectRaw(raw.replace(/\x1d/g, '<GS>'))), pairs, 'zxing writes group separators as <GS>');
  const items = app.gs1Items(app.gs1DetectRaw(raw), '');
  assert.equal(items.marking, 'ru');
  assert.deepEqual(plain(items.filter((i) => i.nameKey).map((i) => [i.ai, i.nameKey])), [['91', 'ruKey'], ['92', 'ruSig']]);
  assert.ok(items.every((i) => i.ok));
  assert.equal(app.gs1Hri(app.gs1DetectRaw(raw)), `(01)${G}(21)Xy7_k9Qa!B2cD(91)EE06(92)${sig}`);
});

test('ordinary content is not mistaken for GS1', () => {
  for (const text of ['SN:12345-ABCDE/2026', '0104650000000011', '4006381333931', 'https://example.com/01/04650000000011/21/abc', 'Hello 01 world', '0123456789', '9501101530003'])
    assert.equal(app.gs1DetectRaw(text), null, text);
});

test('no Russian marking label without GTIN + serial', () => {
  assert.equal(app.gs1Items([{ ai: '91', value: 'EE06' }], '').marking, undefined);
  assert.equal(app.gs1Items([{ ai: '01', value: G }, { ai: '91', value: 'EE06' }], '').marking, undefined);
});

/* ---------- GS1 Digital Link ---------- */
const dl = (u) => { const i = app.gs1DigitalLinkItems(u); return i && Object.assign(plain(i), { dl: plain(i.dl) }); };

test('Digital Link: key, qualifiers and data attributes are split into AIs', () => {
  const i = dl(`https://id.gs1.org/01/${G}/10/LOT%2F42/21/SN9?17=271231&3103=000750&linkType=gs1:pip`);
  assert.deepEqual(i.map((x) => x.ai), ['01', '10', '21', '17', '3103']);
  assert.equal(i[1].value, 'LOT/42', 'percent-decoding');
  assert.ok(i.every((x) => x.ok), JSON.stringify(i.filter((x) => !x.ok)));
  assert.equal(i[3].pretty, '2027-12-31');
  assert.deepEqual(i.dl.other, [['linkType', 'gs1:pip']]);
});

test('Digital Link: path prefix, other keys (SSCC, GLN extension) and trailing slash', () => {
  assert.deepEqual(dl('https://example.com/brand/products/00/340123450000000018/')?.map((x) => x.ai), ['00']);
  assert.equal(dl('https://example.com/brand/products/00/340123450000000018').dl.prefix, 'https://example.com/brand/products');
  assert.deepEqual(dl('https://example.com/414/9501101020917/254/EXT1').map((x) => x.ai), ['414', '254']);
});

test('Digital Link: invalid values are flagged like any GS1 element', () => {
  const i = dl('https://id.gs1.org/01/09501101530004/10/AB~C?17=271331');
  assert.deepEqual(i.map((x) => x.ok), [false, false, false]);
  assert.equal(i[0].errors[0].k, 'eCsum');
});

test('Digital Link: structural errors', () => {
  const k = (u) => dl(u).flatMap((x) => x.errors.map((e) => x.ai + ':' + e.k));
  assert.ok(k(`https://x.org/01/${G}/17/271231`).includes('17:eDlQual'));
  assert.ok(k(`https://x.org/01/${G}/21/A/10/B`).includes('10:eDlOrder'));
  assert.ok(k(`https://x.org/01/${G}?10=LOT`).includes('10:eDlQualQuery'));
  assert.ok(k(`https://x.org/01/${G}?01=${G}`).includes('01:eDlDup'));
  assert.ok(k(`https://x.org/01/${G}?00=340123450000000018`).includes('00:eDlKeyQuery'));
  assert.ok(k(`https://x.org/01/${G}/10/A%ZZ`).includes('01:eEncoding') || k(`https://x.org/01/${G}/10/A%ZZ`).includes('10:eEncoding'));
});

test('Digital Link: ordinary URLs and compressed links are not treated as GS1', () => {
  for (const u of ['https://example.com/', 'https://example.com/products/42', 'https://example.com/?01=1', 'https://example.com/01/abc/extra', 'ftp://x.org/01/' + G, 'not a url', 'https://id.gs1.org/gtin/abcdEFGH12-_', 'https://example.com/a b/01/' + G])
    assert.equal(app.gs1DigitalLinkItems(u), null, u);
});
