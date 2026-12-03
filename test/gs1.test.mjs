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
