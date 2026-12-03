// Loads the app's own browser scripts (classic scripts, no modules) into a Node vm context,
// so the tests exercise exactly the files that are shipped.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { Blob } from 'node:buffer';
const root = new URL('../../', import.meta.url);
const read = (f) => readFileSync(new URL(f, root), 'utf8');

export async function loadZXing() {
  const ctx = vm.createContext({ TextDecoder, TextEncoder, URL, Blob, console, setTimeout, clearTimeout, performance, fetch: undefined });
  ctx.self = ctx; ctx.globalThis = ctx;
  vm.runInContext(read('vendor/zxing-full.iife.js') + ';this.Z = ZXingWASM;', ctx, { filename: 'zxing-full.iife.js' });
  ctx.Z.prepareZXingModule({ overrides: { wasmBinary: readFileSync(new URL('vendor/zxing_full.wasm', root)) } });
  return ctx.Z;
}

export function loadApp(Z) {
  const ctx = vm.createContext({ TextDecoder, TextEncoder, URL, Z });
  const files = ['gs1-data.js', 'gs1.js', 'recreate.js'];
  vm.runInContext(files.map(read).join('\n') + ';this.api={gs1DigitalLink,gs1DigitalLinkItems,parseGS1,gs1DetectRaw,gs1Hri,gs1Items,gs1Validate,LINT,GS1_AIS,reencode,mat};', ctx);
  return ctx.api;
}

// Rasterises a zxing symbol (data: 0 = dark) to an ImageData-like object for decoding.
export function toImage(sym, scale = 8, quiet = 4) {
  const W = (sym.width + 2 * quiet) * scale, H = (sym.height + 2 * quiet) * scale, d = new Uint8ClampedArray(W * H * 4).fill(255);
  for (let y = 0; y < sym.height; y++) for (let x = 0; x < sym.width; x++) if (sym.data[y * sym.width + x] === 0)
    for (let j = 0; j < scale; j++) for (let i = 0; i < scale; i++) { const p = (((y + quiet) * scale + j) * W + (x + quiet) * scale + i) * 4; d[p] = d[p + 1] = d[p + 2] = 0; }
  return { data: d, width: W, height: H, colorSpace: 'srgb' };
}
