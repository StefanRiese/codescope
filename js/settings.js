import { $, store } from './dom.js';
import { state } from './state.js';
import { Z } from './zxing.js';
import { CODE_GROUPS, codesOff } from './codes.js';
import { applyLang } from './i18n.js';
import { applyTheme } from './theme.js';
import { drawCanvas } from './output.js';
import { ensureUpdateCheck } from './update.js';
/* globals: mat (recreate.js) */
const APP_URL = 'https://stefanriese.github.io/codescope/';

const sheet = $('settings');
let appCodeDrawn = false;
async function drawAppCode() {
  if (appCodeDrawn) return;
  const w = await Z.writeBarcode(APP_URL, { format: 'DataMatrix', withQuietZones: false, options: 'forceSquare' });
  if (w.error || !w.symbol) return;
  drawCanvas($('appCode'), mat(w.symbol), 12, 4);
  appCodeDrawn = true;
}
/* settings: code types */
function renderCodeTypes() {
  $('codeTypes').replaceChildren(...CODE_GROUPS.map((g) => {
    const l = document.createElement('label'), c = document.createElement('input'), sp = document.createElement('span');
    l.className = 'check'; c.type = 'checkbox'; c.id = 'ct-' + g.id; c.checked = !codesOff.has(g.id); sp.textContent = g.name;
    c.addEventListener('change', () => { c.checked ? codesOff.delete(g.id) : codesOff.add(g.id); store.set('codesOff', codesOff.size ? JSON.stringify([...codesOff]) : null); });
    l.append(c, ' ', sp); return l;
  }));
}
renderCodeTypes();
$('btnAllCodes').addEventListener('click', () => { codesOff.clear(); store.set('codesOff', null); renderCodeTypes(); });

function openSettings() { sheet.hidden = false; document.body.classList.add('modal'); $('settingsBody').scrollTop = 0; $('btnSetClose').focus(); drawAppCode(); ensureUpdateCheck(); }
function closeSettings() { sheet.hidden = true; document.body.classList.remove('modal'); $('btnSettings').focus(); }
$('btnSettings').addEventListener('click', openSettings);
$('btnSetClose').addEventListener('click', closeSettings);
sheet.addEventListener('click', (e) => { if (e.target === sheet) closeSettings(); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !sheet.hidden) closeSettings(); });

$('setLang').value = state.langPref;
$('setLang').addEventListener('change', (e) => { state.langPref = e.target.value; store.set('lang', state.langPref === 'auto' ? null : state.langPref); applyLang(); });
$('setTheme').value = state.themePref;
$('setTheme').addEventListener('change', (e) => { state.themePref = e.target.value; store.set('theme', state.themePref === 'auto' ? null : state.themePref); applyTheme(); });
