import { $ } from './dom.js';
import { state } from './state.js';

export function status(msg, cls = '') { const s = $('status'); state.statusFn = typeof msg === 'function' ? msg : null; s.textContent = state.statusFn ? state.statusFn() : msg; s.className = cls; updateReset(); }
state.rerender.push(() => { if (state.statusFn) $('status').textContent = state.statusFn(); });
export function updateReset() {
  $('btnReset').disabled = !($('status').textContent || !$('photo').hidden || !$('result').hidden);
}
