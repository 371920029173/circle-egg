/** 调试：把 #fx 画布的像素直接导出来看烟花（截图抓不到 canvas 帧） */
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const PORT = 9335;
const url = process.argv[2] ?? 'http://127.0.0.1:4173/?open=1';

const chrome = spawn(
  CHROME,
  [
    `--remote-debugging-port=${PORT}`,
    '--headless=new',
    '--disable-gpu',
    '--hide-scrollbars',
    '--no-first-run',
    '--no-default-browser-check',
    `--window-size=${(process.env.WIN ?? '1440,900').split(',')[0]},${(process.env.WIN ?? '1440,900').split(',')[1]}`,
    'about:blank',
  ],
  { stdio: 'ignore' },
);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let id = 0;
const pending = new Map();
function send(ws, method, params = {}) {
  const msgId = ++id;
  ws.send(JSON.stringify({ id: msgId, method, params }));
  return new Promise((resolve) => pending.set(msgId, resolve));
}

const statsExpr = `(() => {
  const c = document.querySelector('#fx');
  const ctx = c.getContext('2d');
  const d = ctx.getImageData(0, 0, c.width, c.height).data;
  let n = 0, maxA = 0;
  for (let i = 3; i < d.length; i += 4 * 16) { if (d[i] > 8) n++; if (d[i] > maxA) maxA = d[i]; }
  return JSON.stringify({ lit: n, maxA });
})()`;

async function snapshot(ws, name) {
  const r = await send(ws, 'Runtime.evaluate', {
    expression: "document.querySelector('#fx').toDataURL('image/png')",
    returnByValue: true,
  });
  const dataUrl = r?.result?.value ?? '';
  if (dataUrl.startsWith('data:image/png;base64,')) {
    writeFileSync(name, Buffer.from(dataUrl.split(',')[1], 'base64'));
    console.log('saved', name);
  } else {
    console.log('no data url', JSON.stringify(r).slice(0, 200));
  }
}

try {
  let target;
  for (let i = 0; i < 60 && !target; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
      target = list.find((t) => t.type === 'page');
    } catch {}
    if (!target) await sleep(250);
  }

  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => {
    ws.onopen = res;
    ws.onerror = rej;
  });
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) {
      pending.get(m.id)(m.result ?? m.error);
      pending.delete(m.id);
    }
  };

  await send(ws, 'Page.enable');
  await send(ws, 'Runtime.enable');
  await send(ws, 'Page.navigate', { url });
  await sleep(4500);

  console.log('before:', (await send(ws, 'Runtime.evaluate', { expression: statsExpr, returnByValue: true })).result.value);
  await snapshot(ws, '.she/captures/fw-canvas-0.png');

  await send(ws, 'Runtime.evaluate', {
    expression:
      "document.body.dispatchEvent(new MouseEvent('click', { clientX: Math.round(innerWidth/2), clientY: Math.round(innerHeight/2), bubbles: true }))",
  });
  await sleep(180);
  console.log('t+180ms:', (await send(ws, 'Runtime.evaluate', { expression: statsExpr, returnByValue: true })).result.value);
  await snapshot(ws, '.she/captures/fw-canvas-1.png');

  await sleep(300);
  console.log('t+480ms:', (await send(ws, 'Runtime.evaluate', { expression: statsExpr, returnByValue: true })).result.value);
  await snapshot(ws, '.she/captures/fw-canvas-2.png');

  await sleep(400);
  console.log('t+880ms:', (await send(ws, 'Runtime.evaluate', { expression: statsExpr, returnByValue: true })).result.value);
} catch (e) {
  console.error('ERR', e);
} finally {
  chrome.kill();
  await sleep(200);
  process.exit(0);
}
