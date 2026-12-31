import { readFileSync, writeFileSync } from 'node:fs';

const p = 'scripts/cdp-shot.mjs';
let s = readFileSync(p, 'utf8');

const from = `      bodyOverflow: getComputedStyle(document.body).overflow,`;
const to = `      bodyOverflow: getComputedStyle(document.body).overflow,
      userSelect: getComputedStyle(document.body).userSelect,
      canSelect: (() => { const r = document.createRange(); r.selectNodeContents(document.querySelector('.hero__sub')); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); const t = String(sel); sel.removeAllRanges(); return t.length > 0; })(),`;

if (s.includes('userSelect:')) {
  console.log('probe already patched');
} else if (s.includes(from)) {
  writeFileSync(p, s.replace(from, to));
  console.log('probe patched');
} else {
  console.log('probe anchor not found');
}
