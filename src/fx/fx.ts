/**
 * Canvas 特效层
 * - 星尘：随指针有轻微视差，缓慢上浮、呼吸闪烁
 * - 点击：在落点处炸开一簇细碎的光点 + 一圈扩散的环
 * - 尊重 prefers-reduced-motion：只画一帧静态星尘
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

export interface Fx {
  /** 开始渲染循环（幂等） */
  start(): void;
  /** 暂停渲染循环 */
  stop(): void;
  /** 视口变化时重新计算尺寸并重播星点 */
  resize(): void;
  /** 在 (x, y) 处炸开一朵光 */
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
      ctx!.globalAlpha = (1 - k) * 0.55;
      ctx!.strokeStyle = ring.color;
      ctx!.lineWidth = 1.2;
      ctx!.beginPath();
      ctx!.arc(ring.x, ring.y, ring.from + (ring.to - ring.from) * ease, 0, TAU);
      ctx!.stroke();
    }

    // ---- 火花 ----
    const t = dt / 1000;
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i];
      p.age += dt;
      if (p.age >= p.life) {
        sparks.splice(i, 1);
        continue;
      }
      p.vy += 190 * t;
      p.vx *= 1 - 1.15 * t;
      p.vy *= 1 - 0.85 * t;
      p.x += p.vx * t;
      p.y += p.vy * t;

      const k = 1 - p.age / p.life;
      ctx!.globalAlpha = k * k;
      ctx!.fillStyle = p.color;
      ctx!.beginPath();
      ctx!.arc(p.x, p.y, p.size * (0.35 + k * 0.65), 0, TAU);
      ctx!.fill();
    }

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

  function burst(x: number, y: number, power = 1) {
    if (reduced) return;
    const count = Math.round(38 * Math.min(1.8, Math.max(0.4, power)));
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * TAU + rand(-0.14, 0.14);
      const speed = rand(70, 300) * power;
      sparks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        age: 0,
        life: rand(700, 1500),
        size: rand(0.9, 2.6),
        color: pick(SPARK_COLORS),
      });
    }
    rings.push({
      x,
      y,
      age: 0,
      life: 620,
      from: 6,
      to: 92 * power,
      color: 'rgba(255, 240, 205, 0.55)',
    });
    // 上限保护
    if (sparks.length > 900) sparks.splice(0, sparks.length - 900);
  }

  function pointer(x: number, y: number) {
    targetX = (x / width - 0.5) * 2;
    targetY = (y / height - 0.5) * 2;
  }

  resize();
  window.addEventListener('resize', resize, { passive: true });

  return { start, stop, resize, burst, pointer };
}
