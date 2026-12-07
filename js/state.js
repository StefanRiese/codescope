import { store } from './dom.js';

/* Mutable state shared between the modules (imports are read-only bindings, so it lives in one object). */
export const state = {
  current: null, // { fmt, text, sampled, clean, bytes, linear } of the code being shown
  job: 0, // counts decodes; a changed value cancels a running one
  capturedBlob: null, // original photo taken with the camera (offered for saving to Photos)
  live: null, // live scan session { stream, raf, busy, last, n, poly }
  statusFn: null, // re-evaluated on language change
  rerender: [], // callbacks run when the language changes
  langPref: store.get('lang') || 'auto',
  themePref: store.get('theme') || 'auto',
};
