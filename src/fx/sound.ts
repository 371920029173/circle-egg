/**
 * 音效：全部用 WebAudio 现场合成，不下载任何音频文件。
 * - chord()：打开盒子时的一串上行五声音阶
 * - pop()  ：每朵花一点很轻的小音符
 * 静音状态存在 localStorage，刷新后记得。
 */

const STORAGE_KEY = 'ny2027:sound';

export interface Sound {
  /** 打开盒子时的和弦 */
  chord(): void;
  /** 点击爆花时的小音符 */
  pop(): void;
  /** 切换静音，返回切换后的状态（true = 已静音） */
  toggle(): boolean;
  /** 当前是否静音 */
  muted(): boolean;
}

function readMuted(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'off';
  } catch {
    return false;
  }
}

function writeMuted(muted: boolean) {
  try {
    window.localStorage.setItem(STORAGE_KEY, muted ? 'off' : 'on');
  } catch {
    /* 隐私模式下 localStorage 可能不可用，忽略即可 */
  }
}

export function createSound(): Sound {
  let ctx: AudioContext | null = null;
  let master: GainNode | null = null;
  let bus: BiquadFilterNode | null = null;
  let isMuted = readMuted();

  function ensure(): AudioContext | null {
    if (!ctx) {
      const Ctor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      ctx = new Ctor();
      master = ctx.createGain();
      master.gain.value = isMuted ? 0 : 1;
      bus = ctx.createBiquadFilter();
      bus.type = 'lowpass';
      bus.frequency.value = 3400;
      bus.Q.value = 0.3;
      bus.connect(master);
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  }

  function note(freq: number, offset: number, duration: number, volume: number) {
    const c = ensure();
    if (!c || !bus) return;

    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;

    const t0 = c.currentTime + offset;
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(volume, t0 + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

    osc.connect(gain);
    gain.connect(bus);
    osc.start(t0);
    osc.stop(t0 + duration + 0.06);
  }

  function chord() {
    ensure();
    if (isMuted) return;
    // C 大调五声音阶，一颗一颗往上走
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((f, i) => note(f, i * 0.085, 1.8, 0.05));
    note(261.63, 0, 2.6, 0.045);
  }

  function pop() {
    if (isMuted) return;
    const scale = [783.99, 880.0, 1046.5, 1174.66, 1318.51, 1567.98];
    const f = scale[(Math.random() * scale.length) | 0];
    note(f, 0, 0.55, 0.032);
  }

  function toggle() {
    isMuted = !isMuted;
    writeMuted(isMuted);
    const c = ensure();
    if (c && master) {
      master.gain.setTargetAtTime(isMuted ? 0 : 1, c.currentTime, 0.04);
    }
    return isMuted;
  }

  return {
    chord,
    pop,
    toggle,
    muted: () => isMuted,
  };
}
