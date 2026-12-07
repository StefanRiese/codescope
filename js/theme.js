import { state } from './state.js';

export function applyTheme() {
  const root = document.documentElement;
  state.themePref === 'auto' ? delete root.dataset.theme : (root.dataset.theme = state.themePref);
  const dark = state.themePref === 'dark' || (state.themePref === 'auto' && !matchMedia('(prefers-color-scheme:light)').matches);
  document.querySelector('meta[name=theme-color]').content = dark ? '#050505' : '#f1f5f9';
}
matchMedia('(prefers-color-scheme:light)').addEventListener?.('change', applyTheme);
