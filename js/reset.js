import { $ } from './dom.js';
import { state } from './state.js';
import { updateReset } from './status.js';
import { stopLive } from './live.js';

function resetAll() {
  stopLive();
  state.job++; // cancels a decode that is still running
  state.statusFn = null; $('status').textContent = ''; $('status').className = '';
  const p = $('photo'); p.hidden = true; p.width = p.height = 0; $('photoCap').hidden = true; $('btnSavePhoto').hidden = true; state.capturedBlob = null;
  $('result').hidden = true; $('info').replaceChildren(); $('gs1').hidden = true; $('content').value = ''; $('content').classList.remove('bad');
  $('optPhotoModules').checked = false; $('optPhotoModules').disabled = false;
  state.rerender = state.rerender.filter((f) => !f.isInfo);
  state.current = null;
  scrollTo({ top: 0, behavior: 'smooth' });
  updateReset();
}
$('btnReset').addEventListener('click', resetAll);
