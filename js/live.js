import { $ } from './dom.js';
import { state } from './state.js';
import { t } from './i18n.js';
import { status } from './status.js';
import { Z } from './zxing.js';
import { enabledFormats } from './codes.js';
import { processBlob } from './pipeline.js';

/* ---------- live scan: decode camera frames until a code is read, then hand the frame to the normal pipeline ---------- */
const LIVE_DIM = 1200, LIVE_GAP = 130; // frame size for decoding, min ms between decodes
const liveCanvas = document.createElement('canvas'), liveCtx = liveCanvas.getContext('2d', { willReadFrequently: true });
if (navigator.mediaDevices?.getUserMedia) $('btnLive').hidden = false;

/* The camera picture is painted by us onto a canvas (cover-fit, with the detected outline) instead of showing the <video> element:
   iOS Safari keeps the video's own layer at a stale size on re-open (small picture, black border). The hidden video only feeds frames. */
function livePaint(L, v) {
  const c = $('liveView'), dpr = devicePixelRatio || 1, W = Math.round(c.clientWidth * dpr), H = Math.round(c.clientHeight * dpr);
  if (!W || !H || !v.videoWidth) return;
  if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
  const s = Math.max(W / v.videoWidth, H / v.videoHeight), dx = (W - v.videoWidth * s) / 2, dy = (H - v.videoHeight * s) / 2, ctx = c.getContext('2d');
  ctx.drawImage(v, dx, dy, v.videoWidth * s, v.videoHeight * s);
  if (L.poly) {
    ctx.lineWidth = 4 * dpr; ctx.strokeStyle = '#38bdf8'; ctx.lineJoin = 'round'; ctx.beginPath();
    L.poly.forEach(([x, y], i) => (i ? ctx.lineTo(x * s + dx, y * s + dy) : ctx.moveTo(x * s + dx, y * s + dy))); ctx.closePath(); ctx.stroke();
  }
}

async function liveFrame(L) {
  const v = $('liveVideo'), k = Math.min(1, LIVE_DIM / Math.max(v.videoWidth, v.videoHeight));
  liveCanvas.width = Math.round(v.videoWidth * k); liveCanvas.height = Math.round(v.videoHeight * k);
  liveCtx.drawImage(v, 0, 0, liveCanvas.width, liveCanvas.height);
  const img = liveCtx.getImageData(0, 0, liveCanvas.width, liveCanvas.height);
  // 2D codes every frame; the other symbologies every 3rd frame (or always when no 2D type is on); alternate the binarizer
  const f1 = enabledFormats(1), f2 = enabledFormats(2), n = L.n++;
  const formats = !f1.length ? f2 : n % 3 === 2 && f2.length ? f2 : f1;
  const res = (await Z.readBarcodes(img, { formats, binarizer: n % 2 ? 'GlobalHistogram' : 'LocalAverage', tryHarder: false, tryRotate: true, tryInvert: true, tryDownscale: true, maxNumberOfSymbols: 1 })).filter((r) => r.isValid);
  if (state.live !== L) return;
  const r = res[0];
  if (!r) { L.poly = null; return; }
  const p = r.position; // outline in video coordinates, drawn by livePaint on every frame
  L.poly = [p.topLeft, p.topRight, p.bottomRight, p.bottomLeft].map((q) => [q.x / k, q.y / k]);
  // first valid read wins: freeze on a full-resolution frame, close the camera, continue as with a photo
  const full = document.createElement('canvas'); full.width = v.videoWidth; full.height = v.videoHeight;
  full.getContext('2d').drawImage(v, 0, 0);
  const blob = await new Promise((res_) => full.toBlob(res_, 'image/jpeg', 0.92));
  if (state.live !== L) return;
  stopLive();
  processBlob(blob, true);
}

async function startLive() {
  if (state.live) return;
  if (!enabledFormats(1).length && !enabledFormats(2).length) { status(() => t('noneEnabled'), 'err'); return; }
  let stream;
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } } }); }
  catch (err) { console.warn(err); status(() => t('liveDenied'), 'err'); return; }
  const L = state.live = { stream, raf: 0, busy: false, last: 0, n: 0, poly: null };
  // show the view first: Safari lays out a video wrongly when it starts playing inside a display:none parent
  $('live').hidden = false; document.body.classList.add('modal'); $('btnLiveClose').focus();
  // a fresh (hidden) <video> per start, no stale state
  const v = document.createElement('video');
  v.id = 'liveVideo'; v.muted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('muted', ''); v.disablePictureInPicture = true;
  $('liveVideo').replaceWith(v);
  v.srcObject = stream;
  try { await v.play(); } catch {}
  if (state.live !== L) return; // closed while starting
  const tick = async (ts) => {
    if (state.live !== L) return;
    livePaint(L, v);
    if (!L.busy && v.videoWidth && ts - L.last >= LIVE_GAP) {
      L.busy = true; L.last = ts;
      try { await liveFrame(L); } catch (err) { console.error(err); }
      L.busy = false;
    }
    if (state.live === L) L.raf = requestAnimationFrame(tick);
  };
  L.raf = requestAnimationFrame(tick);
}
export function stopLive() {
  const L = state.live; if (!L) return;
  state.live = null; cancelAnimationFrame(L.raf);
  L.stream.getTracks().forEach((tr) => tr.stop());
  const v = $('liveVideo'); v.pause(); v.srcObject = null; v.removeAttribute('src'); v.load(); // fully reset, so the next open starts from a clean element
  $('liveView').width = $('liveView').height = 0;
  $('live').hidden = true; document.body.classList.remove('modal');
}
$('btnLive').addEventListener('click', startLive);
$('btnLiveClose').addEventListener('click', stopLive);
addEventListener('keydown', (e) => { if (e.key === 'Escape') stopLive(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) stopLive(); });
