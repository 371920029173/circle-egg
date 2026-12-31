import '@fontsource-variable/space-grotesk';
import './style.css';
import { createFx } from './fx/fx';
import { createSound } from './fx/sound';

type Phase = 'sealed' | 'opening' | 'open';

/* ------------------------------------------------------------------ */
/* 1. 搭 DOM                                                           */
/* ------------------------------------------------------------------ */

const root = document.querySelector<HTMLDivElement>('#app');
if (!root) throw new Error('#app 找不到');

root.innerHTML = /* html */ `
  <div class="app" data-phase="sealed">
    <div class="stage" id="stage">
      <section class="hero" id="hero">
        <div class="hero__bg" aria-hidden="true"></div>
        <div class="aurora aurora--a" aria-hidden="true"></div>
        <div class="aurora aurora--b" aria-hidden="true"></div>
        <div class="hero__grain" aria-hidden="true"></div>

        <div class="hero__inner" id="hero-inner">
          <p class="hero__eyebrow"><span>2027</span><b></b><span>New Year</span></p>
          <h1 class="hero__title" aria-label="元旦快乐">
            <span class="ch" style="--i:0"><span aria-hidden="true">元</span></span>
            <span class="ch" style="--i:1"><span aria-hidden="true">旦</span></span>
            <span class="ch" style="--i:2"><span aria-hidden="true">快</span></span>
            <span class="ch" style="--i:3"><span aria-hidden="true">乐</span></span>
          </h1>
          <p class="hero__sub">愿新一年的你 —— 如愿，如常，如新。</p>
        </div>

        <div class="hero__cue" aria-hidden="true"><span>向下</span><i></i></div>
      </section>

      <section class="blessing" id="blessing">
        <div class="blessing__mark" aria-hidden="true">2027</div>

        <div class="blessing__inner">
          <p class="b-eyebrow" data-reveal>2027 · 元旦</p>

          <h2 class="b-title" aria-label="新的一年">
            <span data-reveal style="--d:0">新</span><span data-reveal style="--d:1">的</span><span data-reveal style="--d:2">一</span><span data-reveal style="--d:3">年</span>
          </h2>

          <div class="verse">
            <p data-reveal style="--d:0">愿你的每一天</p>
            <p data-reveal style="--d:1">都有值得期待的清晨</p>
            <p data-reveal style="--d:2">和可以安睡的夜晚</p>
          </div>

          <div class="ornament" data-reveal aria-hidden="true"></div>

          <div class="verse">
            <p data-reveal style="--d:0">愿你所念皆如愿</p>
            <p data-reveal style="--d:1">所行皆坦途</p>
            <p data-reveal style="--d:2">所遇皆善意</p>
          </div>

          <div class="ornament" data-reveal aria-hidden="true"></div>

          <div class="verse">
            <p data-reveal style="--d:0">愿你眼里有光，心中有火</p>
            <p data-reveal style="--d:1">脚下有路，身边有人</p>
          </div>

          <div class="sign" data-reveal>
            <span class="sign__main">元旦快乐</span>
            <span class="sign__sub">2027 · 01 · 01</span>
          </div>
        </div>

        <button class="bloom" id="bloom" type="button">点一下 —— 替你放一朵花</button>
      </section>
    </div>

    <canvas class="fx" id="fx" aria-hidden="true"></canvas>

    <div class="lid" id="lid" aria-hidden="true">
      <div class="lid__panel lid__panel--l"></div>
      <div class="lid__panel lid__panel--r"></div>
      <div class="lid__seam"></div>
    </div>

    <div
      class="cover"
      id="cover"
      role="button"
      tabindex="0"
      aria-label="轻触任意处，打开这份元旦祝福"
    >
      <div class="cover__glow" aria-hidden="true"></div>
      <div class="cover__content">
        <div class="cover__box" id="box" aria-hidden="true">
          <span class="cover__num">2027</span>
          <span class="cover__cap">A New Year</span>
        </div>
      </div>
      <p class="cover__hint"><i></i>轻触任意处 · 打开</p>
    </div>

    <div class="hud" id="hud">
      <button class="hud__btn" id="btn-sound" type="button" aria-label="音效开关" aria-pressed="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M4 9.6h3.4L12 5.8v12.4l-4.6-3.8H4z" />
          <path class="wave" d="M15.6 9.2a3.9 3.9 0 0 1 0 5.6" />
          <path class="wave" d="M18.2 6.6a7.6 7.6 0 0 1 0 10.8" />
          <path class="slash" d="M4.5 4.5l15 15" />
        </svg>
      </button>
      <button class="hud__btn" id="btn-share" type="button" aria-label="复制链接">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="18" cy="5.5" r="2.4" />
          <circle cx="6" cy="12" r="2.4" />
          <circle cx="18" cy="18.5" r="2.4" />
          <path d="M8.2 10.9l7.6-4.1M8.2 13.1l7.6 4.1" />
        </svg>
      </button>
    </div>

    <div class="toast" id="toast" role="status" aria-live="polite"></div>
  </div>
`;

/* ------------------------------------------------------------------ */
/* 2. 取元素                                                           */
/* ------------------------------------------------------------------ */

function must<T extends Element>(selector: string): T {
  const el = document.querySelector<T>(selector);
  if (!el) throw new Error(`找不到元素：${selector}`);
  return el;
}

const app = must<HTMLDivElement>('.app');
const cover = must<HTMLDivElement>('#cover');
const box = must<HTMLDivElement>('#box');
const heroInner = must<HTMLDivElement>('#hero-inner');
const heroTitle = must<HTMLHeadingElement>('.hero__title');
const canvas = must<HTMLCanvasElement>('#fx');
const bloomBtn = must<HTMLButtonElement>('#bloom');
const btnSound = must<HTMLButtonElement>('#btn-sound');
const btnShare = must<HTMLButtonElement>('#btn-share');
const toastEl = must<HTMLDivElement>('#toast');

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

const fx = createFx(canvas, reduced);
const sound = createSound();

let phase: Phase = 'sealed';

/* ------------------------------------------------------------------ */
/* 3. 逐行入场（第二页）                                               */
/* ------------------------------------------------------------------ */

const revealObserver = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('in');
      revealObserver.unobserve(entry.target);
    }
  },
  { threshold: 0.2, rootMargin: '0px 0px -6% 0px' },
);

document.querySelectorAll('[data-reveal]').forEach((el) => revealObserver.observe(el));

/* ------------------------------------------------------------------ */
/* 4. 封面：指针光影 / 盒子微倾                                        */
/* ------------------------------------------------------------------ */

if (finePointer && !reduced) {
  window.addEventListener(
    'pointermove',
    (e) => {
      if (phase === 'sealed') {
        cover.style.setProperty('--mx', `${e.clientX}px`);
        cover.style.setProperty('--my', `${e.clientY}px`);

        const rx = (0.5 - e.clientY / window.innerHeight) * 5;
        const ry = (e.clientX / window.innerWidth - 0.5) * 6;
        box.style.transform = `perspective(1000px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
      }
      fx.pointer(e.clientX, e.clientY);
    },
    { passive: true },
  );
}

/* ------------------------------------------------------------------ */
/* 5. 打开盒子                                                         */
/* ------------------------------------------------------------------ */

function spawnRipple(x: number, y: number) {
  const ripple = document.createElement('div');
  ripple.className = 'ripple';
  ripple.style.left = `${x}px`;
  ripple.style.top = `${y}px`;
  document.body.appendChild(ripple);
  window.setTimeout(() => ripple.remove(), 900);

  const flash = document.createElement('div');
  flash.className = 'flash';
  flash.style.left = `${x}px`;
  flash.style.top = `${y}px`;
  document.body.appendChild(flash);
  window.setTimeout(() => flash.remove(), 1000);
}

function openBox(x: number, y: number) {
  if (phase !== 'sealed') return;
  phase = 'opening';
  app.dataset.phase = 'opening';

  spawnRipple(x, y);
  sound.chord();
  box.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg)';

  // ① 接缝亮起，封面内容先淡出
  window.setTimeout(() => app.classList.add('is-lifting'), 80);

  // ② 两片盒盖向两侧滑开，同时主视觉开始入场
  window.setTimeout(() => {
    app.classList.add('is-open');
    app.dataset.phase = 'open';
    phase = 'open';
    document.body.classList.remove('is-locked');
    window.scrollTo(0, 0);
    fx.start();
  }, 520);

  // ③ 盒子刚开完，正中间替你先放一朵
  window.setTimeout(() => {
    fx.burst(window.innerWidth / 2, window.innerHeight * 0.4, 1.25);
  }, 980);

  window.setTimeout(() => {
    heroTitle.setAttribute('tabindex', '-1');
    heroTitle.focus({ preventScroll: true });
  }, 700);
}

cover.addEventListener('click', (e) => openBox(e.clientX, e.clientY));
cover.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    openBox(window.innerWidth / 2, window.innerHeight * 0.45);
  }
});

/* ------------------------------------------------------------------ */
/* 6. 滚动：主视觉随滚动淡出                                           */
/* ------------------------------------------------------------------ */

let scrollTicking = false;
window.addEventListener(
  'scroll',
  () => {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(() => {
      scrollTicking = false;
      if (phase !== 'open' || reduced) return;
      const y = window.scrollY;
      const vh = window.innerHeight || 1;
      heroInner.style.transform = `translate3d(0, ${(y * 0.18).toFixed(1)}px, 0)`;
      heroInner.style.opacity = String(Math.max(0, 1 - (y / vh) * 1.25));
    });
  },
  { passive: true },
);

/* ------------------------------------------------------------------ */
/* 7. 点击即开花                                                       */
/* ------------------------------------------------------------------ */

document.addEventListener('click', (e) => {
  if (phase !== 'open') return;
  const target = e.target;
  if (target instanceof Element && (target.closest('.hud') || target.closest('.bloom'))) return;
  fx.burst(e.clientX, e.clientY, 1);
  sound.pop();
});

bloomBtn.addEventListener('click', (e) => {
  const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  fx.burst(cx, cy, 1.3);
  sound.pop();

  const w = window.innerWidth;
  const h = window.innerHeight;
  for (let i = 0; i < 3; i++) {
    window.setTimeout(() => {
      fx.burst(w * (0.2 + Math.random() * 0.6), h * (0.18 + Math.random() * 0.4), 1.1);
      sound.pop();
    }, 180 * (i + 1));
  }
});

/* ------------------------------------------------------------------ */
/* 8. HUD                                                              */
/* ------------------------------------------------------------------ */

function syncSoundUi() {
  const muted = sound.muted();
  btnSound.classList.toggle('is-off', muted);
  btnSound.setAttribute('aria-pressed', String(!muted));
  btnSound.setAttribute('aria-label', muted ? '音效已关闭，点击打开' : '音效已打开，点击关闭');
}
syncSoundUi();

btnSound.addEventListener('click', () => {
  sound.toggle();
  syncSoundUi();
});

let toastTimer = 0;
function toast(message: string) {
  toastEl.textContent = message;
  toastEl.classList.add('show');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toastEl.classList.remove('show'), 2200);
}

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* 继续走降级方案 */
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

btnShare.addEventListener('click', async () => {
  const ok = await copyText(window.location.href);
  toast(ok ? '链接已复制，发给朋友吧' : '复制失败，手动复制地址栏吧');
});

/* ------------------------------------------------------------------ */
/* 9. 杂项                                                             */
/* ------------------------------------------------------------------ */

// 页面被切到后台时暂停渲染，回来再接上
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    fx.stop();
  } else if (phase === 'open') {
    fx.start();
  }
});

// 一开始锁住滚动，直到盒子打开
document.body.classList.add('is-locked');

// 调试入口：控制台里 __newYear.open() 可以不用点也能开盒
declare global {
  interface Window {
    __newYear?: { open: () => void };
  }
}
window.__newYear = { open: () => openBox(window.innerWidth / 2, window.innerHeight * 0.45) };

/* ------------------------------------------------------------------ */
/* 10. 调试 / 分享直达：?open=1 自动开盒，?open=1&scroll=1 直接看第二页    */
/* ------------------------------------------------------------------ */

const params = new URLSearchParams(window.location.search);
if (params.has('open')) {
  window.setTimeout(() => {
    openBox(window.innerWidth / 2, window.innerHeight * 0.45);
  }, 60);
  if (params.has('scroll')) {
    window.setTimeout(() => {
      document.getElementById('blessing')?.scrollIntoView({ behavior: 'auto' });
    }, 1900);
  }
}

