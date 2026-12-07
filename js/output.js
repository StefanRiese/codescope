import { $ } from './dom.js';
import { state } from './state.js';
import { t } from './i18n.js';
import { status } from './status.js';
/* globals: dark (recreate.js) */

/* ---------- render / export ---------- */
const activeMatrix = () => ($('optPhotoModules').checked || !state.current.clean ? state.current.sampled : state.current.clean);
const quiet = () => Math.max(+$('optQuiet').value, state.current && state.current.linear ? 10 : 0); // linear codes need a wide quiet zone
export function drawCanvas(canvas, m, scale, q) {
  canvas.width = (m.w + 2 * q) * scale; canvas.height = (m.h + 2 * q) * scale;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#000';
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (dark(m, x, y)) ctx.fillRect((x + q) * scale, (y + q) * scale, scale, scale);
}
function toSVG(m, q) {
  let path = '';
  for (let y = 0; y < m.h; y++) {
    for (let x = 0; x < m.w;) {
      if (!dark(m, x, y)) { x++; continue; }
      let n = 1; while (x + n < m.w && dark(m, x + n, y)) n++;
      path += `M${x + q} ${y + q}h${n}v1h-${n}z`; x += n;
    }
  }
  const W = m.w + 2 * q, H = m.h + 2 * q;
  return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W * 10}" height="${H * 10}" shape-rendering="crispEdges">` +
    `<rect width="${W}" height="${H}" fill="#fff"/><path d="${path}" fill="#000"/></svg>`;
}
export function renderPreview() { if (state.current) drawCanvas($('preview'), activeMatrix(), 8, quiet()); }
$('optQuiet').addEventListener('change', renderPreview);
$('optPhotoModules').addEventListener('change', renderPreview);

async function exportAs(fmt) {
  const m = activeMatrix(), q = quiet(), name = `${state.current.fmt.replace(/\s+/g, '-').toLowerCase()}.${fmt === 'jpeg' ? 'jpg' : fmt}`;
  let blob;
  if (fmt === 'svg') blob = new Blob([toSVG(m, q)], { type: 'image/svg+xml' });
  else {
    const c = document.createElement('canvas'); drawCanvas(c, m, +$('optScale').value, q);
    blob = await new Promise((res) => c.toBlob(res, 'image/' + fmt, 1));
  }
  const file = new File([blob], name, { type: blob.type });
  if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}
document.querySelectorAll('[data-fmt]').forEach((b) => b.addEventListener('click', () => exportAs(b.dataset.fmt)));
$('btnCopy').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(state.current.text); status(() => t('copied'), 'ok'); }
  catch { $('content').select(); status(() => t('copyManual')); }
});

/* ---------- save captured photo ---------- */
$('btnSavePhoto').addEventListener('click', async () => {
  if (!state.capturedBlob) return;
  const type = state.capturedBlob.type || 'image/jpeg', ext = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/heic': 'heic', 'image/heif': 'heif', 'image/webp': 'webp' }[type] || 'jpg';
  const d = new Date(), p2 = (n) => String(n).padStart(2, '0');
  const name = `code-photo-${d.getFullYear()}${p2(d.getMonth() + 1)}${p2(d.getDate())}-${p2(d.getHours())}${p2(d.getMinutes())}${p2(d.getSeconds())}.${ext}`;
  const file = new File([state.capturedBlob], name, { type });
  // iOS: the share sheet offers "Save Image" which stores the picture in the Photos app
  if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
});
