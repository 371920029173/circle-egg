/**
 * Canvas 特效层
 * - 星尘：随指针有轻微视差，缓慢上浮、呼吸闪烁
 * - 点击：在落点炸开一朵大烟花 —— 亮核 + 扩散的环 + 带拖尾的火花 + 余爆
 * - 尊重 prefers-reduced-motion：只画一帧静态星尘，不炸花
 */

const TAU = Math.PI * 2;

const STAR_COLORS = ['#fff8e8', '#eaf0ff', '#ffe9c2'];
const SPARK_COLORS = ['#ffe7b4', '#fff9ec', '#f3d69a', '#ffc7d3', '#a9dcff', '#ffdf9b'];

type Star = {
  x: number;
  y: number;
  r: number;
  alpha: number;
  phase: number;
  twinkle: number;
  drift: number;
  depth: number;
  color: string;
};

type Spark = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  size: number;
  color: string;
  /** 每秒的重力加速度 */
  gravity: number;
  /** 闪烁角速度，0 = 不闪 */
  flicker: number;
};

type Ring = {
  x: number;
  y: number;
  age: number;
  life: number;
  from: number;
  to: number;
  color: string;
};

/** 爆开瞬间的那团亮核 */
type Flash = {
  x: number;
  y: number;
  age: number;
  life: number;
  radius: number;
};

/** 延迟触发的余爆 */
type Pending = {
  delay: number;
  x: number;
  y: number;
  power: number;
  withFlash: boolean;
};

export interface Fx {
  /** 开始渲染循环（幂等） */
  start(): void;
  /** 暂停渲染循环 */
  stop(): void;
  /** 视口变化时重新计算尺寸并重播星点 */
  resize(): void;
  /** 在 (x, y) 处炸开一朵烟花 */
  burst(x: number, y: number, power?: number): void;
  /** 指针位置（屏幕坐标），给星尘做视差 */
  pointer(x: number, y: number): void;
}

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T,>(arr: T[]): T => arr[(Math.random() * arr.length) | 0];

export function createFx(canvas: HTMLCanvasElement, reduced: boolean): Fx {
  const ctx = canvas.getContext('2d');

  const noop: Fx = {
    start() {},
    stop() {},
    resize() {},
    burst() {},
    pointer() {},
  };
  if (!ctx) return noop;

  let width = window.innerWidth;
  let height = window.innerHeight;
  let dpr = 1;
  let raf = 0;
  let running = false;
  let last = 0;

  let stars: Star[] = [];
  const sparks: Spark[] = [];
  const rings: Ring[] = [];
  const flashes: Flash[] = [];
  const pending: Pending[] = [];

  let targetX = 0;
  let targetY = 0;
  let easedX = 0;
  let easedY = 0;

  function seedStars() {
    const count = Math.max(36, Math.min(170, Math.round((width * height) / 13000)));
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: rand(0.35, 1.5),
      alpha: rand(0.14, 0.6),
      phase: Math.random() * TAU,
      twinkle: rand(0.0005, 0.0022),
      drift: rand(-0.008, -0.0015),
      depth: rand(0.15, 1),
      color: pick(STAR_COLORS),
    }));
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    seedStars();
    render(0);
  }

  function render(dt: number) {
    ctx!.clearRect(0, 0, width, height);
    ctx!.lineCap = 'round';

    // 指针视差：缓动跟随
    easedX += (targetX - easedX) * 0.045;
    easedY += (targetY - easedY) * 0.045;

    // ---- 星尘 ----
    for (const s of stars) {
      s.phase += dt * s.twinkle;
      s.y += s.drift * dt;
      if (s.y < -6) s.y = height + 6;

      const twinkle = 0.62 + 0.38 * Math.sin(s.phase);
      ctx!.globalAlpha = s.alpha * twinkle;
      ctx!.fillStyle = s.color;
      ctx!.beginPath();
      ctx!.arc(s.x + easedX * 16 * s.depth, s.y + easedY * 11 * s.depth, s.r, 0, TAU);
      ctx!.fill();
    }

    // 烟花用叠加混合，叠在一起才有"发亮"的感觉
    ctx!.globalCompositeOperation = 'lighter';

    // ---- 延迟的余爆 ----
    for (let i = pending.length - 1; i >= 0; i--) {
      const item = pending[i];
      item.delay -= dt;
      if (item.delay > 0) continue;
      pending.splice(i, 1);
      explode(item.x, item.y, item.power, item.withFlash);
    }

    // ---- 爆开瞬间的亮核 ----
    for (let i = flashes.length - 1; i >= 0; i--) {
      const f = flashes[i];
      f.age += dt;
      const k = f.age / f.life;
      if (k >= 1) {
        flashes.splice(i, 1);
        continue;
      }
      const r = f.radius * (0.32 + 0.68 * (1 - Math.pow(1 - k, 2)));
      const g = ctx!.createRadialGradient(f.x, f.y, 0, f.x, f.y, r);
      g.addColorStop(0, 'rgba(255, 250, 236, 0.95)');
      g.addColorStop(0.35, 'rgba(255, 238, 196, 0.5)');
      g.addColorStop(1, 'rgba(255, 220, 150, 0)');
      ctx!.globalAlpha = Math.pow(1 - k, 2);
      ctx!.fillStyle = g;
      ctx!.beginPath();
      ctx!.arc(f.x, f.y, r, 0, TAU);
      ctx!.fill();
    }

    // ---- 扩散的环 ----
    for (let i = rings.length - 1; i >= 0; i--) {
      const ring = rings[i];
      ring.age += dt;
      const k = ring.age / ring.life;
      if (k >= 1) {
        rings.splice(i, 1);
        continue;
      }
      const ease = 1 - Math.pow(1 - k, 3);
      ctx!.globalAlpha = (1 - k) * 0.6;
      ctx!.strokeStyle = ring.color;
      ctx!.lineWidth = 1.4;
      ctx!.beginPath();
      ctx!.arc(ring.x, ring.y, ring.from + (ring.to - ring.from) * ease, 0, TAU);
      ctx!.stroke();
    }

    // ---- 火花（带拖尾）----
    const t = dt / 1000;
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i];
      p.age += dt;
      if (p.age >= p.life) {
        sparks.splice(i, 1);
        continue;
      }

      p.vy += p.gravity * t;
      p.vx *= 1 - 1.25 * t;
      p.vy *= 1 - 0.95 * t;
      p.x += p.vx * t;
      p.y += p.vy * t;

      const k = 1 - p.age / p.life;
      const fade = k * k;
      const flick = p.flicker ? 0.55 + 0.45 * Math.sin(p.age * p.flicker) : 1;
      const alpha = fade * flick;

      const speed = Math.hypot(p.vx, p.vy);
      if (speed > 1) {
        const tail = Math.min(70, speed * 0.06);
        ctx!.globalAlpha = alpha * 0.5;
        ctx!.strokeStyle = p.color;
        ctx!.lineWidth = Math.max(0.6, p.size * (0.3 + k * 0.55));
        ctx!.beginPath();
        ctx!.moveTo(p.x - (p.vx / speed) * tail, p.y - (p.vy / speed) * tail);
        ctx!.lineTo(p.x, p.y);
        ctx!.stroke();
      }

      ctx!.globalAlpha = alpha;
      ctx!.fillStyle = p.color;
      ctx!.beginPath();
      ctx!.arc(p.x, p.y, p.size * (0.35 + k * 0.65), 0, TAU);
      ctx!.fill();
    }

    ctx!.globalCompositeOperation = 'source-over';
    ctx!.globalAlpha = 1;
  }

  function frame(now: number) {
    const dt = Math.min(48, now - last);
    last = now;
    render(dt);
    raf = requestAnimationFrame(frame);
  }

  function start() {
    if (reduced) {
      render(0);
      return;
    }
    if (running) return;
    running = true;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }

  function stop() {
    running = false;
    cancelAnimationFrame(raf);
  }

  /** 真正往画布里撒火星 */
  function explode(x: number, y: number, power: number, withFlash: boolean) {
    const count = Math.round(74 * Math.min(2, Math.max(0.4, power)));
    // 小屏按比例收一点，不然一朵花能盖满整个手机屏
    const viewScale = Math.max(0.42, Math.min(1, Math.min(width, height) / 820));

    for (let i = 0; i < count; i++) {
      const angle = (i / count) * TAU + rand(-0.16, 0.16);
      // 偏向大半径：多数火星飞得远，少数留在一圈里
      const spread = 0.34 + Math.pow(Math.random(), 0.55) * 0.66;
      const speed = spread * 560 * power * viewScale;

      const isWillow = Math.random() < 0.18;
      sparks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        age: 0,
        life: isWillow ? rand(1500, 2600) : rand(850, 1900),
        size: isWillow ? rand(0.9, 1.8) : rand(1.3, 3.3),
        color: pick(SPARK_COLORS),
        gravity: isWillow ? rand(240, 340) : rand(140, 230),
        flicker: Math.random() < 0.45 ? rand(0.018, 0.05) : 0,
      });
    }

    rings.push({
      x,
      y,
      age: 0,
      life: 760,
      from: 8,
      to: 175 * power * viewScale,
      color: 'rgba(255, 240, 205, 0.55)',
    });

    if (withFlash) {
      flashes.push({ x, y, age: 0, life: 300, radius: 105 * power * viewScale });
    }

    if (sparks.length > 1400) sparks.splice(0, sparks.length - 1400);
  }

  function burst(x: number, y: number, power = 1) {
    if (reduced) return;

    // 主花
    explode(x, y, power, true);

    // 余爆：稍后在这朵花的周围再开两三朵小的
    const subs = power >= 1.1 ? 3 : 2;
    for (let i = 0; i < subs; i++) {
      const angle = rand(0, TAU);
      const dist = rand(70, 190) * power * Math.max(0.42, Math.min(1, Math.min(width, height) / 820));
      pending.push({
        delay: rand(180, 460),
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist * 0.7,
        power: power * rand(0.42, 0.62),
        withFlash: true,
      });
    }
  }

  function pointer(x: number, y: number) {
    targetX = (x / width - 0.5) * 2;
    targetY = (y / height - 0.5) * 2;
  }

  resize();
  window.addEventListener('resize', resize, { passive: true });

  return { start, stop, resize, burst, pointer };
}
