/**
 * 用 Chrome DevTools Protocol 真跑一遍页面：
 *   node scripts/cdp-shot.mjs <url> <out.png> [width] [height] [waitMs] [mobile]
 * 等动画真的跑完之后截图，并把页面里的关键测量值打出来。
 */
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const PORT = 9333;

const url = process.argv[2] ?? 'http://127.0.0.1:4173/';
const out = process.argv[3] ?? '.she/captures/cdp.png';
const width = Number(process.argv[4] ?? 1440);
const height = Number(process.argv[5] ?? 900);
const waitMs = Number(process.argv[6] ?? 4000);
const mobile = process.argv[7] === 'mobile';

const args = [
  `--remote-debugging-port=${PORT}`,
  '--headless=new',
  '--disable-gpu',
  '--hide-scrollbars',
  '--no-first-run',
  '--no-default-browser-check',
  '--disable-extensions',
  `--window-size=${width},${height}`,
  'about:blank',
];

const chrome = spawn(CHROME, args, { stdio: 'ignore' });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getTarget() {
  for (let i = 0; i < 60; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json/list`);
      const list = await res.json();
      const page = list.find((t) => t.type === 'page');
      if (page) return page;
    } catch {
      /* 还没起来 */
    }
    await sleep(250);
  }
  throw new Error('CDP target 没起来');
}

let id = 0;
const pending = new Map();
const logs = [];

function send(ws, method, params = {}) {
  const msgId = ++id;
  ws.send(JSON.stringify({ id: msgId, method, params }));
  return new Promise((resolve, reject) => {
    pending.set(msgId, { resolve, reject });
  });
}

try {
  const target = await getTarget();
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => {
    ws.onopen = res;
    ws.onerror = rej;
  });

  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve } = pending.get(msg.id);
      pending.delete(msg.id);
      resolve(msg.result ?? msg.error);
    } else if (msg.method === 'Runtime.exceptionThrown') {
      logs.push('EXCEPTION: ' + JSON.stringify(msg.params.exceptionDetails?.text ?? '').slice(0, 400));
    } else if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
      logs.push('CONSOLE.ERROR: ' + JSON.stringify(msg.params.args?.map((a) => a.value ?? a.description)).slice(0, 400));
    } else if (msg.method === 'Log.entryAdded' && msg.params.entry.level === 'error') {
      logs.push('LOG.ERROR: ' + msg.params.entry.text.slice(0, 300));
    }
  };

  await send(ws, 'Page.enable');
  await send(ws, 'Runtime.enable');
  await send(ws, 'Log.enable');

  if (mobile) {
    await send(ws, 'Emulation.setDeviceMetricsOverride', {
      width,
      height,
      deviceScaleFactor: 2,
      mobile: true,
    });
  }

  await send(ws, 'Page.navigate', { url });
  await sleep(waitMs);

  // 第 8 个参数写 click：在屏幕正中间补一次点击，再等 240ms 让烟花炸开
  if (process.argv[8] === 'click') {
    await send(ws, 'Runtime.evaluate', {
      expression:
        "document.body.dispatchEvent(new MouseEvent('click', { clientX: Math.round(innerWidth / 2), clientY: Math.round(innerHeight / 2), bubbles: true }))",
    });
    await sleep(240);
  }

  const probe = `(() => {
    const q = (s) => document.querySelector(s);
    const r = (s) => { const e = q(s); if (!e) return null; const b = e.getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) }; };
    const cs = (s, p) => { const e = q(s); return e ? getComputedStyle(e)[p] : null; };
    return JSON.stringify({
      phase: document.querySelector('.app').dataset.phase,
      cls: document.querySelector('.app').className,
      title: r('.hero__title'),
      titleFont: cs('.hero__title', 'fontSize'),
      titleOpacity: cs('.hero__title', 'opacity'),
      charTransform: cs('.ch > span', 'transform'),
      lidPanelL: cs('.lid__panel--l', 'transform'),
      lidVisibility: cs('.lid', 'visibility'),
      coverOpacity: cs('.cover', 'opacity'),
      heroSubOpacity: cs('.hero__sub', 'opacity'),
      blessingRevealed: document.querySelectorAll('[data-reveal].in').length,
      docHeight: document.documentElement.scrollHeight,
      scrollY: Math.round(window.scrollY),
      canvasSize: (() => { const c = q('#fx'); return c ? c.width + 'x' + c.height : null; })(),
      bodyOverflow: getComputedStyle(document.body).overflow,
      userSelect: getComputedStyle(document.body).userSelect,
      canSelect: (() => { const r = document.createRange(); r.selectNodeContents(document.querySelector('.hero__sub')); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); const t = String(sel); sel.removeAllRanges(); return t.length > 0; })(),
    });
  })()`;

  const res = await send(ws, 'Runtime.evaluate', { expression: probe, returnByValue: true });
  console.log('PROBE:', res?.result?.value ?? JSON.stringify(res));

  const shot = await send(ws, 'Page.captureScreenshot', { format: 'png' });
  if (shot?.data) {
    writeFileSync(out, Buffer.from(shot.data, 'base64'));
    console.log('saved', out);
  } else {
    console.log('screenshot failed', JSON.stringify(shot).slice(0, 300));
  }
  console.log('LOGS:', logs.length ? logs.join(' | ') : '(none)');
} catch (err) {
  console.error('ERR', err);
  process.exitCode = 1;
} finally {
  chrome.kill();
  await sleep(200);
  process.exit(process.exitCode ?? 0);
}
