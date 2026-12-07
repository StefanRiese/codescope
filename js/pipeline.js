import { $ } from './dom.js';
import { state } from './state.js';
import { t } from './i18n.js';
import { status, updateReset } from './status.js';
import { codesOff } from './codes.js';
import { decode } from './decode.js';
import { show } from './result.js';

/* ---------- input ---------- */
for (const id of ['inCapture', 'inPhoto']) {
  $(id).addEventListener('change', (e) => { const f = e.target.files[0]; e.target.value = ''; if (f) processBlob(f, id === 'inCapture'); });
}
addEventListener('dragover', (e) => { e.preventDefault(); document.body.classList.add('drag'); });
addEventListener('dragleave', () => document.body.classList.remove('drag'));
addEventListener('drop', (e) => {
  e.preventDefault(); document.body.classList.remove('drag');
  const f = e.dataTransfer.files[0]; if (f) processBlob(f);
});

function showPhoto(img, pos) {
  const c = $('photo'), ctx = c.getContext('2d');
  c.width = img.width; c.height = img.height; ctx.putImageData(img, 0, 0);
  if (pos) {
    ctx.lineWidth = Math.max(4, img.width / 140); ctx.strokeStyle = '#38bdf8'; ctx.lineJoin = 'round';
    ctx.beginPath();
    [pos.topLeft, pos.topRight, pos.bottomRight, pos.bottomLeft].forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
    ctx.closePath(); ctx.stroke();
  }
  c.hidden = false; $('photoCap').hidden = false; $('btnSavePhoto').hidden = !state.capturedBlob; updateReset();
}

export async function processBlob(blob, fromCamera = false) {
  const my = ++state.job;
  state.capturedBlob = fromCamera ? blob : null;
  $('result').hidden = true; $('photo').hidden = true; $('photoCap').hidden = true; $('btnSavePhoto').hidden = true;
  status(() => t('reading'));
  try {
    const { res: results, img, none } = await decode(blob);
    if (my !== state.job) return; // reset or newer image in the meantime
    if (img) showPhoto(img, results[0]?.position);
    if (!results.length) { status(() => none ? t('noneEnabled') : t('notFound') + (codesOff.size ? ' ' + t('notFoundHint') : ''), 'err'); return; }
    await show(results[0], results.length, my);
  } catch (err) { console.error(err); status(() => t('error', err.message), 'err'); }
}
