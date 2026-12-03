'use strict';
/* Module matrix helpers and clean re-encoding of a decoded symbol (shared by the app and the tests). */
const mat = (sym) => ({ w: sym.width, h: sym.height, d: sym.data }); // data: 0 = dark
const dark = (m, x, y) => m.d[y * m.w + x] === 0;

/* Re-encodes decoded symbol `r` (a zxing-wasm ReadResult) with the same symbol size / version / EC level / mask.
   Returns a module matrix or null if no encoding with identical dimensions could be found. */
async function reencode(Z, r) {
  const base = { withQuietZones: false };
  const same = (w) => w.symbol && w.symbol.width === r.symbol.width && w.symbol.height === r.symbol.height;
  const gs1 = r.contentType === 'GS1';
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
    let ext = {}; try { ext = JSON.parse(r.extra || '{}'); } catch {}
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
  }
  return null;
}
