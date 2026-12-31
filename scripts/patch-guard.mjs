import { readFileSync, writeFileSync } from 'node:fs';

const p = 'src/main.ts';
const s = readFileSync(p, 'utf8');

const from = `  const target = e.target as Element | null;
  if (target?.closest('.hud') || target?.closest('.bloom')) return;`;

const to = `  const target = e.target;
  if (target instanceof Element && (target.closest('.hud') || target.closest('.bloom'))) return;`;

if (!s.includes(from)) {
  console.log('NOT FOUND — already patched?');
  process.exit(1);
}
writeFileSync(p, s.replace(from, to));
console.log('patched main.ts click guard');
