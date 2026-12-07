import { state } from './state.js';
import { STR } from './strings.js';

export const lang = () => (state.langPref === 'auto' ? (navigator.language || 'en').toLowerCase().startsWith('de') ? 'de' : 'en' : state.langPref);
export const t = (k, ...a) => { const v = STR[lang()][k] ?? STR.en[k] ?? k; return typeof v === 'function' ? v(...a) : v; };
export function applyLang() {
  document.documentElement.lang = lang();
  document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-aria]').forEach((el) => el.setAttribute('aria-label', t(el.dataset.i18nAria)));
  state.rerender.forEach((f) => f());
}
