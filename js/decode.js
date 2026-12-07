import { Z } from './zxing.js';
import { enabledFormats } from './codes.js';

async function toImageData(blob, maxDim) {
  let bmp;
  try { bmp = await createImageBitmap(blob, { imageOrientation: 'from-image' }); }
  catch { bmp = await createImageBitmap(blob); }
  const k = Math.min(1, maxDim / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(bmp, 0, 0, c.width, c.height);
  bmp.close?.();
  return ctx.getImageData(0, 0, c.width, c.height);
}

export async function decode(blob) {
  const base = { tryHarder: true, tryRotate: true, tryInvert: true, tryDownscale: true, maxNumberOfSymbols: 4 };
  // 2D matrix codes first; the other symbologies only when none is found (avoids false hits of linear readers in noise)
  const passes = [enabledFormats(1), enabledFormats(2)].filter((f) => f.length);
  let first = null;
  if (!passes.length) return { res: [], img: await toImageData(blob, 800), none: true };
  for (const formats of passes) for (const dim of [2400, 1400, 800]) {
    const img = await toImageData(blob, dim);
    first ??= img;
    for (const binarizer of ['LocalAverage', 'GlobalHistogram']) {
      const res = (await Z.readBarcodes(img, { ...base, formats, binarizer })).filter((r) => r.isValid);
      if (res.length) return { res, img };
    }
  }
  return { res: [], img: first };
}
