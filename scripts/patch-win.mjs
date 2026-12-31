import { readFileSync, writeFileSync } from 'node:fs';

const p = 'scripts/cdp-fw-canvas.mjs';
let s = readFileSync(p, 'utf8');

if (!s.includes('process.env.WIN')) {
  s = s.replace(
    `    '--window-size=1440,900',`,
    `    \`--window-size=\${(process.env.WIN ?? '1440,900').split(',')[0]},\${(process.env.WIN ?? '1440,900').split(',')[1]}\`,`,
  );
  writeFileSync(p, s);
  console.log('patched WIN support');
} else {
  console.log('already has WIN');
}
