import { $ } from './dom.js';
import { state } from './state.js';
import { t } from './i18n.js';

let version = '';
export function initUpdate(v) { version = v; }
let updState = null; // null | 'checking' | 'latest' | 'available' | 'failed'
let latestVersion = null;
const newer = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); } return false; };
function renderUpdate() {
  const msg = { checking: t('checking'), latest: t('upToDate'), available: latestVersion ? t('updateAvail', latestVersion) : '', failed: t('updateFail') }[updState] || '';
  $('updMsg').textContent = msg;
  $('btnUpdNow').hidden = updState !== 'available';
  $('updDot').hidden = updState !== 'available';
  $('btnUpdCheck').disabled = updState === 'checking';
}
state.rerender.push(renderUpdate);
export async function checkUpdate() {
  updState = 'checking'; renderUpdate();
  try {
    const res = await fetch('app.js?_=' + Date.now(), { cache: 'no-store' });
    const m = (await res.text()).match(/const VERSION = '([\d.]+)'/);
    if (!res.ok || !m) throw new Error('bad response');
    latestVersion = m[1];
    updState = newer(latestVersion, version) ? 'available' : 'latest';
  } catch { updState = 'failed'; }
  renderUpdate();
}
$('btnUpdCheck').addEventListener('click', checkUpdate);
$('btnUpdNow').addEventListener('click', async () => {
  try {
    const reg = await navigator.serviceWorker?.getRegistration();
    await reg?.update();
    if (window.caches) await Promise.all((await caches.keys()).map((k) => caches.delete(k)));
  } catch {}
  location.reload();
});
export function ensureUpdateCheck() { if (!updState) checkUpdate(); }
