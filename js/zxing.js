

export const Z = ZXingWASM;
Z.prepareZXingModule({
  overrides: { locateFile: (p, prefix) => (p.endsWith('.wasm') ? 'vendor/zxing_full.wasm' : prefix + p) },
  fireImmediately: true,
});
