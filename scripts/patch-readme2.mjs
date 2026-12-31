import { readFileSync, writeFileSync } from 'node:fs';

const p = 'README.md';
let s = readFileSync(p, 'utf8');

const from =
  '5. **随手可玩的** —— 任意位置点一下就在那儿绽开一朵光；底部「点一下 —— 替你放一朵花」会连放四朵。';
const to =
  '5. **随手可玩的** —— 任意位置点一下就在那儿炸开一朵大烟花：亮核 + 扩散的环 + 带拖尾的火星 + 两三朵稍后炸开的余爆（小屏按比例缩放）；底部「点一下 —— 替你放一朵花」会连放四朵。';

if (!s.includes(from)) {
  console.log('not found');
  process.exit(1);
}
writeFileSync(p, s.replace(from, to));
console.log('README bullet updated');
