'use strict';
/* GS1 application identifier (AI) names (descriptive, hand-written) and measurement families.
   Structure, lengths and validation come from the official dictionary in gs1-data.js. */
const GS1_NAME_SRC = {
  '00': ['SSCC (serial shipping container code)', 'cd'], '01': ['GTIN (global trade item number)', 'cd'],
  '02': ['GTIN of contained trade items', 'cd'], '10': ['Batch / lot number'],
  '11': ['Production date', 'd'], '12': ['Due date', 'd'], '13': ['Packaging date', 'd'],
  '15': ['Best before date', 'd'], '16': ['Sell by date', 'd'], '17': ['Use by / expiry date', 'd'],
  '20': ['Internal product variant'], '21': ['Serial number'], '22': ['Consumer product variant'],
  '240': ['Additional product identification'], '241': ['Customer part number'], '242': ['Made-to-order variation number'],
  '243': ['Packaging component number'], '250': ['Secondary serial number'], '251': ['Reference to source entity'],
  '253': ['Global document type identifier (GDTI)'], '254': ['GLN extension component'], '255': ['Global coupon number (GCN)'],
  '30': ['Variable count of items'], '37': ['Count of trade items'],
  '400': ['Customer purchase order number'], '401': ['Global identification number for consignment (GINC)'],
  '402': ['Global shipment identification number (GSIN)'], '403': ['Routing code'],
  '410': ['Ship to / deliver to GLN', 'cd'], '411': ['Bill to / invoice to GLN', 'cd'], '412': ['Purchased from GLN', 'cd'],
  '413': ['Ship for / deliver for GLN', 'cd'], '414': ['Physical location GLN', 'cd'], '415': ['GLN of the invoicing party', 'cd'],
  '416': ['GLN of production or service location', 'cd'], '417': ['Party GLN', 'cd'],
  '420': ['Ship to / deliver to postal code'], '421': ['Ship to / deliver to postal code with ISO country code'],
  '422': ['Country of origin (ISO 3166 numeric)'], '423': ['Country of initial processing'], '424': ['Country of processing'],
  '425': ['Country of disassembly'], '426': ['Country covering full process chain'], '427': ['Origin subdivision'],
  '4324': ['Not before delivery date and time'], '4325': ['Not after delivery date and time'],
  '7001': ['NATO stock number (NSN)'], '7002': ['UNECE meat carcass cut classification'], '7003': ['Expiration date and time', 'dt'],
  '7004': ['Active potency'], '7005': ['Catch area'], '7006': ['First freeze date', 'd'], '7007': ['Harvest date'],
  '7008': ['Species for fishery purposes'], '7009': ['Fishing gear type'], '7010': ['Production method'],
  '7020': ['Refurbishment lot ID'], '7021': ['Functional status'], '7022': ['Revision status'], '7023': ['GIAI of assembly'],
  '710': ['National healthcare reimbursement number – Germany (PZN)'], '711': ['National healthcare reimbursement number – France (CIP)'],
  '712': ['National healthcare reimbursement number – Spain (CN)'], '713': ['National healthcare reimbursement number – Brazil (DRN)'],
  '714': ['National healthcare reimbursement number – Portugal (AIM)'], '715': ['National healthcare reimbursement number – USA (NDC)'],
  '7240': ['Protocol'], '8001': ['Roll products (width, length, core diameter, direction, splices)'],
  '8002': ['Cellular mobile telephone identifier'], '8003': ['Global returnable asset identifier (GRAI)'],
  '8004': ['Global individual asset identifier (GIAI)'], '8005': ['Price per unit of measure'],
  '8006': ['Identification of an individual trade item piece (ITIP)'], '8007': ['International bank account number (IBAN)'],
  '8008': ['Date and time of production', 'dt'], '8010': ['Component / part identifier (CPID)'],
  '8011': ['CPID serial number'], '8012': ['Software version'], '8013': ['Global model number (GMN)'],
  '8017': ['GSRN – provider'], '8018': ['GSRN – recipient'], '8019': ['Service relation instance number (SRIN)'],
  '8020': ['Payment slip reference number'], '8026': ['ITIP of contained trade items'], '8030': ['Digital signature'],
  '8110': ['Coupon code identification (North America)'], '8111': ['Loyalty points of coupon'],
  '8112': ['Paperless coupon code identification'], '8200': ['Extended packaging URL'],
  '90': ['Information mutually agreed between trading partners'],
};
for (let i = 91; i <= 99; i++) GS1_NAME_SRC[String(i)] = ['Company internal information'];

/* Measurement families: first 3 digits -> [name, unit]; 4th digit = number of decimals */
const GS1_FAM = {
  310: ['Net weight', 'kg'], 311: ['Length (first dimension)', 'm'], 312: ['Width (second dimension)', 'm'], 313: ['Height / depth / thickness', 'm'],
  314: ['Area', 'm²'], 315: ['Net volume', 'l'], 316: ['Net volume', 'm³'],
  320: ['Net weight', 'lb'], 321: ['Length', 'in'], 322: ['Length', 'ft'], 323: ['Length', 'yd'], 324: ['Width', 'in'], 325: ['Width', 'ft'],
  326: ['Width', 'yd'], 327: ['Height', 'in'], 328: ['Height', 'ft'], 329: ['Height', 'yd'],
  330: ['Gross weight', 'kg'], 331: ['Length (logistic)', 'm'], 332: ['Width (logistic)', 'm'], 333: ['Height (logistic)', 'm'],
  334: ['Area (logistic)', 'm²'], 335: ['Gross volume', 'l'], 336: ['Gross volume', 'm³'], 337: ['Weight per area', 'kg/m²'],
  340: ['Gross weight', 'lb'], 341: ['Length (logistic)', 'in'], 342: ['Length (logistic)', 'ft'], 343: ['Length (logistic)', 'yd'],
  344: ['Width (logistic)', 'in'], 345: ['Width (logistic)', 'ft'], 346: ['Width (logistic)', 'yd'],
  347: ['Height (logistic)', 'in'], 348: ['Height (logistic)', 'ft'], 349: ['Height (logistic)', 'yd'],
  350: ['Area', 'in²'], 351: ['Area', 'ft²'], 352: ['Area', 'yd²'], 353: ['Area (logistic)', 'in²'], 354: ['Area (logistic)', 'ft²'],
  355: ['Area (logistic)', 'yd²'], 356: ['Net weight', 'troy oz'], 357: ['Net weight', 'oz'],
  360: ['Net volume', 'qt'], 361: ['Net volume', 'gal'], 362: ['Gross volume', 'qt'], 363: ['Gross volume', 'gal'],
  364: ['Net volume', 'in³'], 365: ['Net volume', 'ft³'], 366: ['Net volume', 'yd³'],
  367: ['Gross volume', 'in³'], 368: ['Gross volume', 'ft³'], 369: ['Gross volume', 'yd³'],
  394: ['Percentage discount of a coupon', '%'], 395: ['Price per unit of measure (local currency)', ''],
  390: ['Amount payable (local currency)', ''], 391: ['Amount payable with ISO currency code', 'iso'],
  392: ['Price per item (local currency)', ''], 393: ['Price per item with ISO currency code', 'iso'],
};


/* ---------- dictionary ---------- */
const GS1_NAMES = Object.fromEntries(Object.entries(GS1_NAME_SRC).map(([k, v]) => [k, v[0]]));
const GS1_AIS = (() => { // AI -> { title, comps:[{opt,type,min,max,lint[]}] }
  const map = {};
  const parseComp = (tok) => {
    const m = /^(\[)?([NXYZ])(\d+)?(?:\.\.(\d+))?\]?(?:,(.*))?$/.exec(tok);
    const fixed = m[3] !== undefined;
    return { opt: !!m[1], type: m[2], min: fixed ? +m[3] : 1, max: fixed ? +m[3] : +m[4], lint: m[5] ? m[5].split(',') : [] };
  };
  for (const line of GS1_DICT.split('\n')) {
    const [ais, spec, title] = line.split('|');
    const [a, b] = ais.split('-'), w = a.length, comps = spec.split(' ').map(parseComp);
    for (let n = +a; n <= +(b ?? a); n++) map[String(n).padStart(w, '0')] = { title, comps };
  }
  return map;
})();
const gs1Title = (s) => s.toLowerCase().replace(/(^|[\s/(+-])([a-z])/g, (m, p, c) => p + c.toUpperCase()).replace(/\bGtin\b|\bSscc\b|\bGln\b|\bUic\b|\bImei\b|\bEsim\b|\bPsim\b|\bDob\b|\bNhrn\b|\bPzn\b|\bGmn\b|\bTpx\b|\bCpid\b|\bMto\b|\bGs1\b/g, (x) => x.toUpperCase());
function gs1Name(ai) {
  if (!GS1_AIS[ai]) return null; // not in the official dictionary -> unknown
  if (GS1_NAMES[ai]) return GS1_NAMES[ai];
  const f = ai.length === 4 && GS1_FAM[ai.slice(0, 3)];
  if (f) return f[0];
  return GS1_AIS[ai] ? gs1Title(GS1_AIS[ai].title) : null;
}

/* ---------- validators (ported from the official GS1 Syntax Engine linters) ---------- */
const CSET82 = /^[!"%&'()*+,\-./0-9:;<=>?A-Z_a-z]*$/, CSET39 = /^[#\-/0-9A-Z]*$/, CSET64 = /^[A-Za-z0-9\-_=]*$/;
const CSET_RE = { N: /^\d*$/, X: CSET82, Y: CSET39, Z: CSET64 };
const gs1Year = (yy) => { // official horizon: YY-now >= 51 -> past century, now-YY >= 50 -> next century
  const now = new Date().getFullYear() % 100, cent = Math.floor(new Date().getFullYear() / 100) * 100;
  return yy - now >= 51 ? cent - 100 + yy : now - yy >= 50 ? cent + 100 + yy : cent + yy;
};
const dim = (y, m) => [31, (y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0)) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1];
const csumDigit = (d) => { let s = 0; for (let i = d.length - 2, w = 3; i >= 0; i--, w = 4 - w) s += +d[i] * w; return (10 - (s % 10)) % 10; };
const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97, 101, 103, 107, 109, 113, 127, 131, 137, 139, 149, 151, 157, 163, 167, 173, 179, 181, 191, 193, 197, 199, 211, 223, 227, 229, 233, 239, 241, 251, 257, 263, 269, 271, 277, 281, 283, 293, 307, 311, 313, 317, 331, 337, 347, 349, 353, 359, 367, 373, 379, 383, 389, 397, 401, 409, 419, 421, 431, 433, 439, 443, 449, 457, 461, 463, 467, 479, 487, 491, 499, 503, 509];
const CS82 = '!"%&\'()*+,-./0123456789:;<=>?ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz', CS32 = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

/* Each validator returns null (ok) or { k: messageKey, a: [args], pos, len } relative to the component. */
const LINT = {
  csum(d) {
    if (d.length < 2) return { k: 'eLen', a: [d.length, '≥2'] };
    if (!/^\d+$/.test(d)) return { k: 'eChars', a: [d.replace(/\d/g, '')[0]], pos: d.search(/\D/), len: 1 };
    const x = csumDigit(d); return x === +d[d.length - 1] ? null : { k: 'eCsum', a: [x], pos: d.length - 1, len: 1 };
  },
  csumalpha(d) {
    if (d.length < 2 || d.length > PRIMES.length + 2) return { k: 'eLen', a: [d.length, `2–${PRIMES.length + 2}`] };
    if (d.length === 2) return d === '22' ? null : { k: 'eCsumAlpha', a: [], pos: 0, len: 2 };
    let sum = 0;
    for (let p = 0; p < d.length - 2; p++) { const w = CS82.indexOf(d[p]) + 1; if (!w) return { k: 'eChars', a: [d[p]], pos: p, len: 1 }; sum += (w - 1) * PRIMES[d.length - 3 - p]; }
    sum %= 1021;
    return d.slice(-2) === CS32[sum >> 5] + CS32[sum & 31] ? null : { k: 'eCsumAlpha', a: [], pos: d.length - 2, len: 2 };
  },
  yymmdd(d, o) { return LINT._date(d, o, false); },
  yymmd0(d, o) { return LINT._date(d, o, true); },
  _date(d, o, zeroDay) {
    if (!/^\d{6}$/.test(d)) return { k: 'eDate', a: [], pos: 0, len: d.length };
    const y = gs1Year(+d.slice(0, 2)), m = +d.slice(2, 4), dd = +d.slice(4, 6);
    if (m < 1 || m > 12) return { k: 'eDate', a: [], pos: 2, len: 2 };
    if (dd === 0 ? !zeroDay : dd > dim(y, m)) return { k: 'eDate', a: [], pos: 4, len: 2 };
    return null;
  },
  yyyymmdd(d) {
    if (!/^\d{8}$/.test(d)) return { k: 'eDate', a: [], pos: 0, len: d.length };
    const y = +d.slice(0, 4), m = +d.slice(4, 6), dd = +d.slice(6, 8);
    if (m < 1 || m > 12) return { k: 'eDate', a: [], pos: 4, len: 2 };
    return dd < 1 || dd > dim(y, m) ? { k: 'eDate', a: [], pos: 6, len: 2 } : null;
  },
  hh(d) { return !/^\d\d$/.test(d) || +d > 23 ? { k: 'eTime', a: [], pos: 0, len: 2 } : null; },
  mi(d) { return !/^\d\d$/.test(d) || +d > 59 ? { k: 'eTime', a: [], pos: 0, len: 2 } : null; },
  ss(d) { return !/^\d\d$/.test(d) || +d > 59 ? { k: 'eTime', a: [], pos: 0, len: 2 } : null; },
  hhmi(d) {
    if (!/^\d{4}$/.test(d)) return { k: 'eTime', a: [], pos: 0, len: d.length };
    return +d.slice(0, 2) > 23 ? { k: 'eTime', a: [], pos: 0, len: 2 } : +d.slice(2) > 59 ? { k: 'eTime', a: [], pos: 2, len: 2 } : null;
  },
  hhmi9999(d) { return d === '9999' ? null : LINT.hhmi(d); }, // 9999 = no time specified
  iso3166(d) { return !GS1_ISO3166.has(d) ? { k: 'eCountry', a: [], pos: 0, len: 3 } : null; },
  iso3166999(d) { return d !== '999' && !GS1_ISO3166.has(d) ? { k: 'eCountry', a: [], pos: 0, len: 3 } : null; },
  iso3166alpha2(d) { return GS1_ISO3166A2.has(d) ? null : { k: 'eCountryA2', a: [], pos: 0, len: d.length }; },
  iso4217(d) { return !GS1_ISO4217.has(d) ? { k: 'eCurrency', a: [], pos: 0, len: 3 } : null; },
  zero(d) { return /^0+$/.test(d) ? null : { k: 'eZero', a: [], pos: 0, len: d.length }; },
  nonzero(d) { return !/^\d*[1-9]\d*$/.test(d) ? { k: 'eNonZero', a: [], pos: 0, len: d.length } : null; },
  winding(d) { return /^[019]$/.test(d) ? null : { k: 'eWinding', a: [], pos: 0, len: d.length }; },
  yesno(d) { return /^[01]$/.test(d) ? null : { k: 'eYesNo', a: [], pos: 0, len: d.length }; },
  iso5218(d) { return /^[0129]$/.test(d) ? null : { k: 'eSex', a: [], pos: 0, len: d.length }; },
  nozeroprefix(d) { return d[0] === '0' ? { k: 'eNoZeroPrefix', a: [], pos: 0, len: 1 } : /\D/.test(d) ? { k: 'eChars', a: [d.replace(/\d/g, '')[0]], pos: d.search(/\D/), len: 1 } : null; },
  hasnondigit(d) { return /\D/.test(d) ? null : { k: 'eNeedNonDigit', a: [], pos: 0, len: d.length }; },
  pcenc(d) { const m = /%(?![0-9A-Fa-f]{2})/.exec(d); return m ? { k: 'eEncoding', a: [], pos: m.index, len: 1 } : null; },
  pieceoftotal(d) {
    if (!/^\d+$/.test(d) || d.length % 2) return { k: 'ePiece', a: [], pos: 0, len: d.length };
    const h = d.length / 2, p = +d.slice(0, h), t = +d.slice(h);
    return p === 0 ? { k: 'ePiece', a: [], pos: 0, len: h } : t === 0 ? { k: 'ePiece', a: [], pos: h, len: h } : p > t ? { k: 'ePiece', a: [], pos: 0, len: d.length } : null;
  },
  iban(d) {
    if (d.length < 5 || d.length > 34 || !/^[A-Z]{2}[0-9A-Z]+$/.test(d)) return { k: 'eIban', a: [], pos: 0, len: d.length };
    if (!GS1_ISO3166A2.has(d.slice(0, 2))) return { k: 'eCountryA2', a: [], pos: 0, len: 2 };
    let c = 0;
    for (const ch of d.slice(4) + d.slice(0, 4)) { const v = parseInt(ch, 36); c = (c * (v > 9 ? 100 : 10) + v) % 97; }
    return c === 1 ? null : { k: 'eIban', a: [], pos: 2, len: 2 };
  },
}; // Other linters of the dictionary (gcppos, latitude, longitude, importeridx, packagetype, mediatype, posinseqslash, coupon*, hyphen) are not checked.

const gs1Expected = (comps) => {
  const min = comps.reduce((s, c) => s + (c.opt ? 0 : c.min), 0), max = comps.reduce((s, c) => s + c.max, 0);
  return min === max ? String(min) : `${min}–${max}`;
};

/* Validate one AI value; returns { errors:[{k,a,pos,len}], comps:[{text,comp}], ok:boolean } */
function gs1Validate(ai, value) {
  const def = GS1_AIS[ai];
  if (!def) return { errors: [{ k: 'eUnknown', a: [] }], parts: [] };
  const errors = [], parts = [];
  let pos = 0;
  for (const comp of def.comps) {
    const rest = value.length - pos;
    if (comp.opt && rest === 0) break;
    const take = comp.min === comp.max ? Math.min(comp.max, rest) : Math.min(comp.max, rest);
    const text = value.substr(pos, take);
    parts.push({ text, comp, at: pos });
    pos += take;
  }
  const total = gs1Expected(def.comps);
  const [tmin, tmax] = [def.comps.reduce((s, c) => s + (c.opt ? 0 : c.min), 0), def.comps.reduce((s, c) => s + c.max, 0)];
  if (value.length < tmin || value.length > tmax) {
    errors.push({ k: 'eLen', a: [value.length, total], pos: value.length > tmax ? tmax : undefined, len: value.length > tmax ? value.length - tmax : undefined });
  }
  for (const { text, comp, at } of parts) {
    const bad = []; // illegal characters
    for (let i = 0; i < text.length; i++) if (!CSET_RE[comp.type].test(text[i])) bad.push(i);
    if (bad.length) { for (const i of bad) errors.push({ k: 'eChars', a: [text[i]], pos: at + i, len: 1, single: true }); continue; }
    if (text.length < comp.min) continue; // length error already reported
    for (const name of comp.lint) {
      const err = LINT[name] && LINT[name](text, comp);
      if (err) { errors.push({ ...err, pos: err.pos === undefined ? undefined : at + err.pos }); break; }
    }
  }
  return { errors, parts };
}

/* Human readable interpretation of dates/times (from the validators attached to the components) */
function gs1Pretty(ai, parts, value) {
  const dates = [], times = [];
  for (const { text, comp } of parts) {
    for (const l of comp.lint) {
      if ((l === 'yymmdd' || l === 'yymmd0') && /^\d{6}$/.test(text)) { const y = gs1Year(+text.slice(0, 2)); dates.push(text.slice(4) === '00' ? `${y}-${text.slice(2, 4)}` : `${y}-${text.slice(2, 4)}-${text.slice(4)}`); }
      else if (l === 'yyyymmdd' && /^\d{8}$/.test(text)) dates.push(`${text.slice(0, 4)}-${text.slice(4, 6)}-${text.slice(6)}`);
      else if ((l === 'hhmi' || (l === 'hhmi9999' && text !== '9999')) && /^\d{4}$/.test(text)) times.push(text.slice(0, 2), text.slice(2));
      else if (l === 'hh' || l === 'mi' || l === 'ss') times.push(text);
    }
  }
  if (dates.length || times.length) return (dates.length === 2 ? dates.join(' – ') : dates.join(' ')) + (times.length ? ` ${times.join(':')}` : '');
  const fam = ai.length === 4 && GS1_FAM[ai.slice(0, 3)];
  if (fam && /^\d+$/.test(value)) {
    const dec = +ai[3]; let [, unit] = fam, v = value, iso = '';
    if (unit === 'iso') { iso = value.slice(0, 3); v = value.slice(3); unit = ''; }
    if (!v) return null;
    const num = dec ? (+v / 10 ** dec).toFixed(dec) : String(+v);
    return num + (unit ? ' ' + unit : '') + (iso ? ` (ISO ${iso})` : '');
  }
  return null;
}

/* Validated items from [{ai, value}] pairs */
function gs1Items(pairs, prefix) {
  const items = [];
  if (prefix) items.push({ ai: '', name: null, value: prefix, pretty: null, ok: false, errors: [{ k: 'ePrefix', a: [] }] });
  for (const { ai, value } of pairs) {
    const { errors, parts } = gs1Validate(ai, value);
    const hasCsum = parts.some((p) => p.comp.lint.includes('csum') || p.comp.lint.includes('csumalpha'));
    items.push({ ai, name: gs1Name(ai), value, pretty: errors.length ? null : gs1Pretty(ai, parts, value), ok: !errors.length, errors, csumOk: hasCsum && !errors.length });
  }
  // Russian marking codes (Честный ЗНАК): GTIN (01) + serial (21) + crypto tail in company-internal AIs 91 / 92 / 93
  const has = new Set(pairs.map((p) => p.ai));
  if (has.has('01') && has.has('21') && (has.has('91') || has.has('92') || has.has('93'))) {
    items.marking = 'ru';
    for (const it of items) { const k = { 91: 'ruKey', 92: 'ruSig', 93: 'ruShort' }[it.ai]; if (k) it.nameKey = k; }
  }
  return items;
}

/* Parse human readable text like "(01)09501101530003(17)271231(10)ABC" into validated items */
function parseGS1(text) {
  const re = /\((\d{2,4})\)/g, marks = []; let m;
  while ((m = re.exec(text))) marks.push({ ai: m[1], start: m.index, end: re.lastIndex });
  if (!marks.length) return [{ ai: '', name: null, value: text, pretty: null, ok: false, errors: [{ k: 'eNoAI', a: [] }] }];
  const pairs = marks.map((mk, i) => ({ ai: mk.ai, value: text.slice(mk.end, i + 1 < marks.length ? marks[i + 1].start : text.length) }));
  return gs1Items(pairs, marks[0].start > 0 ? text.slice(0, marks[0].start) : '');
}

/* Detect a GS1 element string WITHOUT the GS1 (FNC1) flag, e.g. "010465000000001121abc<GS>91EE06<GS>92...".
   Returns [{ai,value}] or null. Conservative: must start with 00/01/02/03, consist only of known AIs, and
   contain either a group separator or at least two AIs. */
function gs1DetectRaw(raw) {
  const GS = '\x1d';
  raw = raw.replace(/<GS>/g, GS);
  const pairs = []; let pos = 0;
  while (pos < raw.length) {
    if (raw[pos] === GS) { pos++; continue; }
    let ai = null;
    for (const n of [2, 3, 4]) { const c = raw.substr(pos, n); if (c.length === n && /^\d+$/.test(c) && GS1_AIS[c]) { ai = c; break; } }
    if (!ai) return null;
    pos += ai.length;
    const comps = GS1_AIS[ai].comps;
    const variable = comps.some((c) => c.opt || c.min !== c.max);
    let end;
    if (variable) { end = raw.indexOf(GS, pos); if (end < 0) end = raw.length; }
    else end = Math.min(pos + comps.reduce((s, c) => s + c.max, 0), raw.length);
    pairs.push({ ai, value: raw.slice(pos, end) }); pos = end;
  }
  if (!pairs.length || !['00', '01', '02', '03'].includes(pairs[0].ai)) return null;
  if (pairs.length < 2 && !raw.includes(GS)) return null;
  return pairs;
}
const gs1Hri = (pairs) => pairs.map((p) => `(${p.ai})${p.value}`).join('');

/* ---------- GS1 Digital Link (URL form; compressed links are not decoded) ----------
   Hand-coded from the GS1 Digital Link standard (not generated from the syntax dictionary):
   key AI -> qualifier AIs in their required path order. */
const DL_KEYS = {
  '00': [], '01': ['22', '10', '21'], '253': [], '255': [], '401': [], '402': [], '414': ['254'], '417': [],
  '8003': [], '8004': [], '8006': ['22', '10', '21'], '8010': ['8011'], '8013': [], '8017': ['8019'], '8018': ['8019'],
};
/* Returns { pairs, other:[[k,v]], prefix, errors:[{ai,k,a}] } or null when the text is not a Digital Link. */
function gs1DigitalLink(text) {
  let u; try { u = new URL(text.trim()); } catch { return null; }
  if (!/^https?:$/.test(u.protocol) || /\s/.test(text.trim())) return null;
  const segs = u.pathname.split('/').slice(1); if (segs[segs.length - 1] === '') segs.pop();
  let at = -1;
  for (let i = 0; i + 1 < segs.length; i++) if (DL_KEYS[segs[i]] && (segs.length - i) % 2 === 0) { at = i; break; }
  if (at < 0) return null;
  const errors = [], pairs = [];
  let bad = false;
  const dec = (s) => { try { return decodeURIComponent(s); } catch { bad = true; return s; } };
  for (let i = at; i < segs.length; i += 2) pairs.push({ ai: segs[i], value: dec(segs[i + 1]), path: true });
  const key = pairs[0].ai, allowed = DL_KEYS[key];
  let last = -1;
  for (const p of pairs.slice(1)) {
    const idx = allowed.indexOf(p.ai);
    if (idx < 0) errors.push({ ai: p.ai, k: 'eDlQual', a: [p.ai, key] });
    else if (idx < last) errors.push({ ai: p.ai, k: 'eDlOrder', a: [p.ai] });
    else last = idx;
  }
  const other = [];
  for (const [k, v] of u.searchParams) {
    if (/^\d{2,4}$/.test(k) && GS1_AIS[k]) {
      if (DL_KEYS[k] && !allowed.includes(k)) errors.push({ ai: k, k: 'eDlKeyQuery', a: [k] });
      else if (allowed.includes(k)) errors.push({ ai: k, k: 'eDlQualQuery', a: [k] });
      pairs.push({ ai: k, value: v });
    } else other.push([k, v]);
  }
  const seen = new Set();
  for (const p of pairs) { if (seen.has(p.ai)) errors.push({ ai: p.ai, k: 'eDlDup', a: [p.ai] }); seen.add(p.ai); }
  if (bad) errors.push({ ai: key, k: 'eEncoding', a: [] });
  return { pairs, other, prefix: u.origin + (at ? '/' + segs.slice(0, at).join('/') : ''), errors };
}
function gs1DigitalLinkItems(text) {
  const dl = gs1DigitalLink(text); if (!dl) return null;
  const items = gs1Items(dl.pairs, '');
  const used = new Set();
  for (const e of dl.errors) {
    const it = items.find((x) => x.ai === e.ai && !used.has(x.ai + e.k));
    if (it) { used.add(it.ai + e.k); it.errors.push({ k: e.k, a: e.a }); it.ok = false; it.csumOk = false; it.pretty = it.errors.length ? null : it.pretty; }
  }
  items.dl = { prefix: dl.prefix, other: dl.other };
  return items;
}
