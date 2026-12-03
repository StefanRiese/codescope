#!/usr/bin/env node
// Verifies gs1.js / gs1-data.js against the official GS1 sources:
//   1. every AI of the official GS1 Barcode Syntax Dictionary is known, with an identical format specification
//   2. every validator (linter) is run against the official pass/fail test vectors of the GS1 Syntax Engine
// Usage: node tools/verify-gs1.mjs        (needs network access to raw.githubusercontent.com)
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const root = new URL('../', import.meta.url);
const ctx = vm.createContext({});
vm.runInContext(readFileSync(new URL('gs1-data.js', root), 'utf8') + readFileSync(new URL('gs1.js', root), 'utf8') +
  ';this.GS1_AIS=GS1_AIS;this.LINT=LINT;', ctx);
const { GS1_AIS, LINT } = ctx;
const RAW = 'https://raw.githubusercontent.com/gs1/';
const get = async (p) => { const r = await fetch(RAW + p); if (!r.ok) throw new Error(p + ' ' + r.status); return r.text(); };
let failed = 0;

// 1. dictionary
const off = {};
for (const line of (await get('gs1-syntax-dictionary/main/gs1-syntax-dictionary.txt')).split('\n')) {
  if (!line || line[0] === '#') continue;
  const tok = line.split(/\s+#\s*/)[0].trim().split(/\s+/); let i = 1;
  if (/^[*!?"$%&'()+,\-./:;<=>@\[\]\\^_`{|}~]+$/.test(tok[i] || '')) i++;
  const spec = []; while (i < tok.length && /^\[?[NXYZ]/.test(tok[i])) spec.push(tok[i++]);
  const [a, b] = tok[0].split('-');
  for (let n = +a; n <= +(b ?? a); n++) off[String(n).padStart(a.length, '0')] = spec.join(' ');
}
const recon = (c) => c.map((x) => (x.opt ? '[' : '') + x.type + (x.min === x.max ? x.min : '..' + x.max) + (x.lint.length ? (x.opt ? '],' : ',') + x.lint.join(',') : x.opt ? ']' : '')).join(' ');
const missing = Object.keys(off).filter((k) => !GS1_AIS[k]), extra = Object.keys(GS1_AIS).filter((k) => !off[k]);
const specDiff = Object.keys(off).filter((k) => GS1_AIS[k] && recon(GS1_AIS[k].comps).replace(/[\]]/g, '') !== off[k].replace(/[\]]/g, ''));
console.log(`dictionary: ${Object.keys(off).length} official AIs, ${missing.length} missing, ${extra.length} extra, ${specDiff.length} spec differences`);
failed += missing.length + extra.length + specDiff.length;

// 2. linter test vectors
const lit = (s) => new Function('return ' + s)();
let total = 0;
for (const name of Object.keys(LINT).filter((n) => !n.startsWith('_'))) {
  const src = await get(`gs1-syntax-engine/main/src/c-lib/syntax/lint_${name}.c`);
  let n = 0, bad = 0;
  // the data argument may be several adjacent C string literals ("..." "...") which concatenate
  for (const m of src.matchAll(/UNIT_TEST_(PASS|FAIL)\(gs1_lint_(\w+),\s*((?:"(?:[^"\\]|\\.)*"\s*)+)/g)) {
    if (m[2] !== name) continue;
    let data; try { data = [...m[3].matchAll(/"(?:[^"\\]|\\.)*"/g)].map((x) => lit(x[0])).join(''); } catch { continue; }
    n++; if ((LINT[name](data, {}) === null) !== (m[1] === 'PASS')) { bad++; console.log(`  MISMATCH ${name} ${m[1]} ${JSON.stringify(data)}`); }
  }
  total += n; failed += bad;
  console.log(`${name.padEnd(14)} ${String(n).padStart(5)} vectors ${bad ? bad + ' DIFFER' : 'ok'}`);
}
console.log(`\n${total} official test vectors checked, ${failed ? failed + ' PROBLEMS' : 'all agree'}`);
process.exit(failed ? 1 : 0);
