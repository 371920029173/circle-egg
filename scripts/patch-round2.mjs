import { readFileSync, writeFileSync } from 'node:fs';

/* ---------- 1. fx.ts：烟花尺寸按视口缩放 ---------- */
{
  const p = 'src/fx/fx.ts';
  let s = readFileSync(p, 'utf8');

  const a1 = `  function explode(x: number, y: number, power: number, withFlash: boolean) {
    const count = Math.round(74 * Math.min(2, Math.max(0.4, power)));
`;
  const b1 = `  function explode(x: number, y: number, power: number, withFlash: boolean) {
    const count = Math.round(74 * Math.min(2, Math.max(0.4, power)));
    // 小屏按比例收一点，不然一朵花能盖满整个手机屏
    const viewScale = Math.max(0.42, Math.min(1, Math.min(width, height) / 820));
`;
  if (s.includes(a1)) {
    s = s.replace(a1, b1);
    s = s.replace('const speed = spread * 560 * power;', 'const speed = spread * 560 * power * viewScale;');
    s = s.replace('to: 175 * power,', 'to: 175 * power * viewScale,');
    s = s.replace('radius: 105 * power });', 'radius: 105 * power * viewScale });');
    s = s.replace('const dist = rand(70, 190) * power;', 'const dist = rand(70, 190) * power * Math.max(0.42, Math.min(1, Math.min(width, height) / 820));');
    writeFileSync(p, s);
    console.log('fx.ts patched');
  } else {
    console.log('fx.ts: anchor not found (maybe already patched)');
  }
}

/* ---------- 2. style.css：文字不可选中 ---------- */
{
  const p = 'src/style.css';
  let s = readFileSync(p, 'utf8');

  const a = `  -webkit-font-smoothing: antialiased;`;
  if (s.includes('user-select: none') && !s.includes('/* 文字不可选中 */')) {
    console.log('css: user-select already present');
  } else if (s.includes(a)) {
    s = s.replace(
      a,
      `  -webkit-font-smoothing: antialiased;
  /* 文字不可选中：误拖选会毁掉观感 */
  -webkit-user-select: none;
  user-select: none;
  -webkit-touch-callout: none;`,
    );
    writeFileSync(p, s);
    console.log('style.css patched (user-select none)');
  } else {
    console.log('css: anchor not found');
  }
}
