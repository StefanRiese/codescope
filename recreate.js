'use strict';
/* Module matrix helpers and clean re-encoding of a decoded symbol (shared by the app and the tests). */
const mat = (sym) => ({ w: sym.width, h: sym.height, d: sym.data }); // data: 0 = dark
const dark = (m, x, y) => m.d[y * m.w + x] === 0;

/* Re-encodes decoded symbol `r` (a zxing-wasm ReadResult) with the same symbol size / version / EC level / mask.
   Returns a module matrix or null if no encoding with identical dimensions could be found. */
const LINEAR = ['EAN13', 'EAN8', 'UPCA', 'UPCE', 'Code128', 'Code39', 'Code93', 'ITF', 'Codabar', 'DataBar', 'DataBarOmni', 'DataBarLimited', 'DataBarLtd', 'DataBarExpanded', 'DataBarExp']  // the decoder reports 'DataBarLtd' / 'DataBarExp';
const isLinear = (format) => LINEAR.includes(format);

/* Symbols whose module matrix the decoder does not return (linear barcodes, PDF417) are re-encoded from the content
   only; there is nothing from the photo to compare. Aztec returns its matrix and is matched like DataMatrix. */
async function reencode(Z, r) {
  const base = { withQuietZones: false };
  const same = (w) => w.symbol && w.symbol.width === r.symbol.width && w.symbol.height === r.symbol.height;
  let gs1 = r.contentType === 'GS1';
  const noGs1Mode = ['DataBar', 'DataBarOmni', 'DataBarLimited', 'DataBarLtd'].includes(r.format); // GS1 only, but the writer takes (01)... as plain text
  let ext = {}; try { ext = JSON.parse(r.extra || '{}'); } catch {}
  if (r.format === 'UPCE' && ext.UPCE) return writeFirst(Z, r.format, [ext.UPCE], '', base);
  if (isLinear(r.format) || r.format === 'PDF417') return writeFirst(Z, r.format, [r.text], gs1 && !noGs1Mode ? 'gs1' : '', base);
  let inputs;
  if (gs1) inputs = [r.text];
  else {
    inputs = [r.text];
    // text with real control characters (e.g. group separators) instead of zxing's "<GS>" notation
    try { const s = new TextDecoder().decode(r.bytes); if (s && !inputs.includes(s)) inputs.push(s); } catch {}
    inputs.push(r.bytes);
  }
  const g = gs1 ? 'gs1,' : '';
  if (r.format === 'QRCode') {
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
  } else if (r.format === 'Aztec') {
    const pct = parseInt(r.ecLevel, 10);
    for (const inp of inputs) for (const ec of Number.isNaN(pct) ? [''] : [`ecLevel=${pct},`, ''])
      for (let v = 1; v <= 32; v++) {
        const w = await Z.writeBarcode(inp, { ...base, format: 'Aztec', options: g + ec + 'version=' + v });
        if (!w.error && same(w)) return mat(w.symbol);
      }
  }
  return null;
}

async function writeFirst(Z, format, inputs, options, base) {
  for (const inp of inputs) {
    const w = await Z.writeBarcode(inp, { ...base, format, options });
    if (!w.error && w.symbol) return mat(w.symbol);
  }
  return null;
}
