# circle-egg · 2027 元旦快乐

> 一只黑色的盒子。轻触，打开。

🔗 **在线地址：<https://371920029173.github.io/circle-egg/>**
（源码：<https://github.com/371920029173/circle-egg>）

一个用 **Vite + TypeScript** 打包的元旦祝福单页 —— 打开是一片纯黑，点一下才开始一层一层地展开。
手机 / 平板 / 电脑自适应。

## 它长什么样

1. **封面（纯黑）** —— 黑色礼盒，中央 `2027`。鼠标移动时有一束极淡的追光，盒子会跟着微微侧转。底部一行「轻触任意处 · 打开」。
2. **点下去** —— 落点扩散一圈涟漪 + 一闪；接着盒子中间那道接缝亮起一道光，两片盒盖向两侧滑开。
3. **主视觉** —— 深蓝夜空、缓慢漂移的极光、星尘（带指针视差）。「元旦快乐」四个字一个一个从遮罩里升起来，字距同时从宽收紧。
4. **第二页** —— 往下滚，逐行浮现的通用祝福（三组对句 + 落款 `2027 · 01 · 01`）。
5. **随手可玩的** —— 任意位置点一下就在那儿绽开一朵光；底部「点一下 —— 替你放一朵花」会连放四朵。
6. **右上角两个按钮** —— 音效开关（WebAudio 现场合成，不加载任何音频文件）、复制链接。

## 怎么跑

```bash
npm install
npm run dev        # 本地开发 http://localhost:5173
npm run build      # 产出到 dist/
npm run preview    # 本地预览 http://localhost:4173
npm run serve      # 预览 + 局域网可见（同一 WiFi 下手机可直接打开）
```

> `dist/` 不能直接双击 `index.html`，浏览器会拦 `type="module"`；用 `npm run preview` / `npm run serve` 或任何静态服务器。产物是相对路径（`base: './'`），扔到任何子目录都能跑。

### 调试用的小参数

| 地址 | 作用 |
| --- | --- |
| `/?open=1` | 跳过封面，自动开盒（截图 / 演示用） |
| `/?open=1&scroll=1` | 开盒并直接滚到第二页 |

## 目录结构

```
index.html            页面壳
src/main.ts           搭 DOM + 状态机（sealed → opening → open）+ 交互编排
src/style.css         全部样式（封面 / 盒盖 / 主视觉 / 祝福 / HUD / 响应式）
src/fx/fx.ts          Canvas：星尘 + 点击爆花
src/fx/sound.ts       WebAudio 合成音效 + 静音状态
docs/                 构建产物（GitHub Pages 就从这里发）
scripts/              本地验证脚本（Chrome DevTools Protocol 真跑页面 / Python 看图）
```

## 无障碍 / 性能

- `prefers-reduced-motion: reduce` 时关掉全部动效，星尘只画一帧。
- 封面是 `role="button"` + `tabindex="0"`，回车 / 空格也能开盒。
- 页面切到后台时暂停 canvas 渲染；粒子数按屏幕面积计算，上限 170 颗星 / 900 个火花。
- 中文字体走系统字体栈（苹方 / 微软雅黑 Light），只有拉丁数字和英文额外带了一份 30KB 的 Space Grotesk。

## 部署

- **GitHub Pages（已上线）**：`docs/` 就是构建产物，仓库 Settings → Pages 选了 `main` 分支的 `/docs`。
  重新发布：`npm run build && xcopy /E /Y dist docs && git add docs && git commit -m "rebuild" && git push`
- **Cloudflare Pages**（还没挂上：本机 wrangler 的 OAuth token 2026-07-24 就过期了，刷新也失败）：

  ```bash
  npx wrangler login                                        # 交互式登录一次
  npx wrangler pages deploy dist --project-name=circle-egg
  ```

  登录后上面两条跑完就是 `https://circle-egg.pages.dev`。

## 改内容

- 祝福语：`src/main.ts` 里 `<section class="blessing">` 那几行 `<p data-reveal>`，改字就行；`--d` 是这一行入场延迟的序号（0、1、2…）。
- 主标题 / 副标题：`hero__title` 与 `hero__sub`。
- 配色：`src/style.css` 顶部 `:root` 里的 `--gold`、`--ink` 等变量。
