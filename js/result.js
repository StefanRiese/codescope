import { $ } from './dom.js';
import { state } from './state.js';
import { t } from './i18n.js';
import { status } from './status.js';
import { Z } from './zxing.js';
import { KIND } from './codes.js';
import { renderPreview } from './output.js';
/* globals: mat, isLinear, reencode (recreate.js); parseGS1, gs1DigitalLinkItems, gs1DetectRaw, gs1Items, gs1Hri (gs1.js) */

/* ---------- re-encode and show the result ---------- */
export async function show(r, count, my) {
  const sampled = r.symbol && r.symbol.width ? mat(r.symbol) : null; // linear codes and PDF417: no module matrix from the decoder
  const clean = await reencode(Z, r);
  if (my !== state.job) return;
  if (!sampled && !clean) { status(() => t('noRecreate'), 'err'); return; }
  const kind = KIND[r.format] || r.format;
  let diff = null;
  if (clean && sampled) { diff = 0; for (let i = 0; i < clean.d.length; i++) if ((clean.d[i] === 0) !== (sampled.d[i] === 0)) diff++; }
  state.current = { fmt: kind, text: r.text, sampled, clean, bytes: r.bytes, linear: isLinear(r.format) };
  $('optPhotoModules').checked = !clean;
  $('optPhotoModules').disabled = !clean || !sampled;
  let gs1 = null, gs1Flag = true, displayText = r.text;
  if (r.contentType === 'GS1') gs1 = parseGS1(r.text);
  else if ((gs1 = gs1DigitalLinkItems(r.text))) { /* GS1 Digital Link: the URL stays the content */ }
  else { // GS1 element string without the GS1 flag (FNC1)? decode raw bytes so that group separators are real characters
    let raw; try { raw = r.bytes && r.bytes.length ? new TextDecoder().decode(r.bytes) : r.text; } catch { raw = r.text; }
    const pairs = gs1DetectRaw(raw);
    if (pairs) { gs1 = gs1Items(pairs, ''); gs1Flag = false; displayText = gs1Hri(pairs); }
  }
  state.current.text = displayText;
  const gs1Bad = gs1 ? gs1.filter((it) => !it.ok).length : 0;
  const renderInfo = () => {
    const cmp = !sampled ? t('reOnly') : !clean ? t('cleanNA') : diff === 0 ? t('identical') : t('differs', diff, clean.d.length);
    const rows = [[t('iType'), kind], [t('iSize'), state.current.linear ? `${(sampled || clean).w} ${t('modUnit')}` : `${(sampled || clean).w} × ${(sampled || clean).h} ${t('modUnit')}`]];
    if (r.format === 'QRCode') rows.push([t('iVerEC'), `${r.version} / ${r.ecLevel}`]);
    if (r.format === 'DataMatrix') rows.push([t('iSymbol'), r.version]);
    if (r.format === 'Aztec') rows.push([t('iVerEC'), `${r.version} / ${r.ecLevel}`]);
    if (r.format === 'PDF417') rows.push([t('iEC'), r.ecLevel]);
    if (gs1 && gs1.dl) rows.push([t('iFormat'), t('gs1Dl', gs1.length) + (gs1Bad ? ' – ' + t('gs1BadInfo', gs1Bad) : '')]);
    else if (gs1) rows.push([t('iFormat'), (gs1Flag ? t('gs1Fmt', gs1.length) : t('gs1FmtNoFlag', gs1.length)) + (gs1Bad ? ' – ' + t('gs1BadInfo', gs1Bad) : '')]);
    if (gs1 && gs1.dl && gs1.dl.other.length) rows.push([t('iDlOther'), gs1.dl.other.map(([k, v]) => k + '=' + v).join(' · ')]);
    if (gs1 && gs1.marking === 'ru') rows.push([t('iMarking'), t('ruInfo')]);
    rows.push([t('iModules'), cmp]);
    if (count > 1) rows.push([t('iNote'), t('multi', count)]);
    $('info').replaceChildren(...rows.flatMap(([k, v]) => { const a = document.createElement('dt'), b = document.createElement('dd'); a.textContent = k; b.textContent = v; return [a, b]; }));
  };
  const renderGS1 = () => {
    $('gs1').hidden = !gs1;
    $('content').classList.toggle('bad', !!gs1Bad);
    if (!gs1) { $('gs1List').replaceChildren(); return; }
    const mk = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };
    const banner = mk('div', 'gs1-banner ' + (gs1Bad ? 'bad' : 'good'), gs1Bad ? t('gs1Bad', gs1Bad, gs1.length) : t('gs1Good', gs1.length));
    $('gs1List').replaceChildren(banner, ...gs1.map((it) => {
      const row = mk('div', 'ai' + (it.ok ? '' : ' invalid'));
      const head = mk('div', 'ai-h' + (it.name ? '' : ' bad'));
      if (it.ai) head.append(mk('code', '', it.ai), ' ');
      head.append(it.nameKey ? t(it.nameKey) : it.name || (it.ai ? t('gs1Unknown') : ''));
      // value with the offending characters marked
      const val = mk('div', 'ai-v'); const marks = new Array(it.value.length).fill(false);
      it.errors.forEach((e) => { if (e.pos !== undefined) for (let k = e.pos; k < e.pos + (e.len || 1) && k < marks.length; k++) marks[k] = true; });
      if (!it.value) val.textContent = t('empty');
      else { let k = 0; while (k < it.value.length) { let n = k; while (n < it.value.length && marks[n] === marks[k]) n++; const s = it.value.slice(k, n); val.append(marks[k] ? mk('mark', 'badchar', s) : s); k = n; } }
      row.append(head, val);
      // messages (illegal characters are grouped into one line)
      const chars = it.errors.filter((e) => e.k === 'eChars').map((e) => e.a[0]);
      const msgs = it.errors.filter((e) => e.k !== 'eChars').map((e) => t(e.k, ...e.a));
      if (chars.length) msgs.unshift(t('eChars', [...new Set(chars)].map((c) => `“${c}”`).join(' ')));
      msgs.forEach((m) => row.append(mk('div', 'ai-err', '✗ ' + m)));
      const extra = [it.pretty, it.csumOk && t('okcd')].filter(Boolean).join(' · ');
      if (extra) row.append(mk('div', 'ai-p', extra));
      return row;
    }));
  };
  const renderAll = () => { renderInfo(); renderGS1(); };
  state.rerender = state.rerender.filter((f) => !f.isInfo); renderAll.isInfo = true; state.rerender.push(renderAll); renderAll();
  $('content').value = displayText;
  $('result').hidden = false;
  status(() => t('created'), 'ok');
  renderPreview();
  $('result').scrollIntoView({ behavior: 'smooth' });
}
