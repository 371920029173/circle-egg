import { readFileSync, writeFileSync } from 'node:fs';

const p = 'src/style.css';
let s = readFileSync(p, 'utf8');

const anchor = `  -webkit-text-size-adjust: 100%;
}`;

const add = `  -webkit-text-size-adjust: 100%;

  /* 文字不可选中：误拖选会毁掉观感 */
  -webkit-user-select: none;
  user-select: none;
  -webkit-touch-callout: none;
  -webkit-tap-highlight-color: transparent;
}`;

if (s.includes('文字不可选中')) {
  console.log('already patched');
} else if (s.includes(anchor)) {
  writeFileSync(p, s.replace(anchor, add));
  console.log('patched html block with user-select: none');
} else {
  console.log('anchor not found');
}
