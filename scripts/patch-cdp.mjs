import { readFileSync, writeFileSync } from 'node:fs';

const p = 'scripts/cdp-shot.mjs';
let s = readFileSync(p, 'utf8');

const anchor = `  await send(ws, 'Page.navigate', { url });
  await sleep(waitMs);
`;

const insert = `  await send(ws, 'Page.navigate', { url });
  await sleep(waitMs);

  // 第 8 个参数写 click：在屏幕正中间补一次点击，再等 240ms 让烟花炸开
  if (process.argv[8] === 'click') {
    await send(ws, 'Runtime.evaluate', {
      expression:
        "document.body.dispatchEvent(new MouseEvent('click', { clientX: Math.round(innerWidth / 2), clientY: Math.round(innerHeight / 2), bubbles: true }))",
    });
    await sleep(240);
  }
`;

if (!s.includes(anchor)) {
  console.log('anchor not found');
  process.exit(1);
}
if (s.includes('第 8 个参数写 click')) {
  console.log('already patched');
  process.exit(0);
}
s = s.replace(anchor, insert);
writeFileSync(p, s);
console.log('patched cdp-shot.mjs');
