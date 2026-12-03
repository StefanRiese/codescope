'use strict';
/* GS1 application identifier (AI) table and parser.
   Entry: AI -> [name, kind]  kind: 'd' date YYMMDD, 'dt' date+time, 'cd' value with GS1 check digit (length = digits). */
const GS1_AI = {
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
for (let i = 91; i <= 99; i++) GS1_AI[String(i)] = ['Company internal information'];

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
  390: ['Amount payable (local currency)', ''], 391: ['Amount payable with ISO currency code', 'iso'],
  392: ['Price per item (local currency)', ''], 393: ['Price per item with ISO currency code', 'iso'],
};

function gs1CheckDigitOk(digits) {
  if (!/^\d+$/.test(digits)) return null;
  let sum = 0;
  for (let i = digits.length - 2, w = 3; i >= 0; i--, w = 4 - w) sum += +digits[i] * w;
  return (10 - (sum % 10)) % 10 === +digits[digits.length - 1];
}

function gs1Year(yy) { // GS1 rule: window of 49 years back .. 50 years ahead of the current year
  const now = new Date().getFullYear(); let y = Math.floor(now / 100) * 100 + yy;
  if (y - now > 50) y -= 100; else if (now - y >= 50) y += 100;
  return y;
}
function gs1Date(v) {
  const p = (s) => s.padStart(2, '0');
  if (!/^\d{6}/.test(v)) return null;
  const y = gs1Year(+v.slice(0, 2)), m = v.slice(2, 4), d = v.slice(4, 6);
  let s = d === '00' ? `${y}-${m}` : `${y}-${m}-${d}`;
  const t = v.slice(6);
  if (t.length >= 2) s += ` ${t.slice(0, 2)}:${t.slice(2, 4) || '00'}` + (t.length >= 6 ? ':' + t.slice(4, 6) : '');
  return s;
}

/* Parse human readable text like "(01)09501101530003(17)271231(10)ABC" */
function parseGS1(text) {
  const re = /\((\d{2,4})\)/g, marks = []; let m;
  while ((m = re.exec(text))) marks.push({ ai: m[1], start: m.index, end: re.lastIndex });
  if (!marks.length) return null;
  return marks.map((mk, i) => {
    const value = text.slice(mk.end, i + 1 < marks.length ? marks[i + 1].start : text.length);
    let name, kind, unit, decimals;
    if (GS1_AI[mk.ai]) [name, kind] = GS1_AI[mk.ai];
    else if (mk.ai.length === 4 && GS1_FAM[mk.ai.slice(0, 3)]) { [name, unit] = GS1_FAM[mk.ai.slice(0, 3)]; decimals = +mk.ai[3]; kind = 'm'; }
    const item = { ai: mk.ai, name: name || null, value, pretty: null, note: null };
    if (kind === 'd' || kind === 'dt') item.pretty = gs1Date(value);
    else if (kind === 'm' && /^\d+$/.test(value)) {
      let v = value, iso = '';
      if (unit === 'iso') { iso = value.slice(0, 3); v = value.slice(3); unit = ''; }
      const num = decimals ? (+v / 10 ** decimals).toFixed(decimals) : String(+v);
      item.pretty = num + (unit ? ' ' + unit : '') + (iso ? ` (ISO ${iso})` : '');
    } else if (kind === 'cd') item.note = gs1CheckDigitOk(value) === false ? 'badcd' : gs1CheckDigitOk(value) ? 'okcd' : null;
    return item;
  });
}
