import { store } from './dom.js';

/* Code types the user can switch on / off in Settings (default: all). pass 1 = 2D matrix codes (tried first). */
export const CODE_GROUPS = [
  { id: 'qr', name: 'QR Code', formats: ['QRCode'], pass: 1 }, { id: 'microqr', name: 'Micro QR', formats: ['MicroQRCode'], pass: 1 },
  { id: 'dm', name: 'DataMatrix', formats: ['DataMatrix'], pass: 1 }, { id: 'aztec', name: 'Aztec', formats: ['Aztec'], pass: 2 },
  { id: 'pdf417', name: 'PDF417', formats: ['PDF417'], pass: 2 }, { id: 'eanupc', name: 'EAN / UPC', formats: ['EAN13', 'EAN8', 'UPCA', 'UPCE'], pass: 2 },
  { id: 'c128', name: 'Code 128 / GS1-128', formats: ['Code128'], pass: 2 }, { id: 'c39', name: 'Code 39', formats: ['Code39'], pass: 2 },
  { id: 'c93', name: 'Code 93', formats: ['Code93'], pass: 2 }, { id: 'itf', name: 'ITF', formats: ['ITF'], pass: 2 },
  { id: 'codabar', name: 'Codabar', formats: ['Codabar'], pass: 2 }, { id: 'databar', name: 'GS1 DataBar', formats: ['DataBar', 'DataBarLimited', 'DataBarExpanded'], pass: 2 },
];
export const codesOff = new Set((() => { try { return JSON.parse(store.get('codesOff') || '[]'); } catch { return []; } })()); // stores the disabled ones: new types default to on
export const enabledFormats = (pass) => CODE_GROUPS.filter((g) => g.pass === pass && !codesOff.has(g.id)).flatMap((g) => g.formats);

export const KIND = { QRCode: 'QR Code', MicroQRCode: 'Micro QR', DataMatrix: 'DataMatrix', Aztec: 'Aztec', PDF417: 'PDF417', EAN13: 'EAN-13', EAN8: 'EAN-8', UPCA: 'UPC-A', UPCE: 'UPC-E', Code128: 'Code 128', Code39: 'Code 39', Code93: 'Code 93', ITF: 'ITF', Codabar: 'Codabar', DataBar: 'GS1 DataBar', DataBarOmni: 'GS1 DataBar', DataBarLimited: 'GS1 DataBar Limited', DataBarLtd: 'GS1 DataBar Limited', DataBarExpanded: 'GS1 DataBar Expanded', DataBarExp: 'GS1 DataBar Expanded' };
