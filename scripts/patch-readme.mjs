import { readFileSync, writeFileSync } from 'node:fs';

const p = 'README.md';
let s = readFileSync(p, 'utf8');

const edits = [
  [
    '🔗 **在线地址：<https://371920029173.github.io/circle-egg/>**',
    '🔗 **在线地址：<https://circle-egg.pages.dev/>** （Cloudflare Pages）\n备用：<https://371920029173.github.io/circle-egg/> （GitHub Pages）',
  ],
  [
    '5. **随手可玩的** —— 任意位置点一下就在那儿炸开一朵光；底部「点一下 —— 替你放一朵花」会连放四朵。',
    '5. **随手可玩的** —— 任意位置点一下就在那儿炸开一朵大烟花：亮核 + 扩散的环 + 带拖尾的火星 + 两三朵稍后炸开的余爆（小屏按比例缩放）；底部「点一下 —— 替你放一朵花」会连放四朵。',
  ],
  [
    '- `prefers-reduced-motion: reduce` 时关掉全部动效，星尘只画一帧。',
    '- `prefers-reduced-motion: reduce` 时关掉全部动效，星尘只画一帧，不炸花。\n- 全文 `user-select: none`（含 `-webkit-touch-callout`），手机上长按也不会弹出选字/菜单，误拖选不会破坏观感。',
  ],
  [
    '- **Cloudflare Pages**（还没挂上：本机 wrangler 的 OAuth token 2026-07-24 就过期了，刷新也失败）：\n\n  ```bash\n  npx wrangler login                                        # 交互式登录一次\n  npx wrangler pages deploy dist --project-name=circle-egg\n  ```\n\n  登录后上面两条跑完就是 `https://circle-egg.pages.dev`。',
    '- **Cloudflare Pages（已上线）**：<https://circle-egg.pages.dev/>\n\n  ```bash\n  npx wrangler pages deploy dist --project-name=circle-egg --branch=main --commit-dirty=true\n  ```\n\n  项目名 `circle-egg`（首次用 `wrangler pages project create circle-egg --production-branch=main` 建过）。',
  ],
];

let applied = 0;
for (const [from, to] of edits) {
  if (s.includes(from)) {
    s = s.replace(from, to);
    applied++;
  } else {
    console.log('NOT FOUND:', JSON.stringify(from.slice(0, 50)));
  }
}
writeFileSync(p, s);
console.log('applied', applied, '/', edits.length);
