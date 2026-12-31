import { defineConfig } from 'vite';

// base: './' —— 产物用相对路径，扔到任何子目录 / GitHub Pages 都能直接跑。
export default defineConfig({
  base: './',
  build: {
    target: 'es2020',
    cssMinify: true,
  },
  server: {
    host: true,
    port: 5173,
  },
  preview: {
    host: true,
    port: 4173,
  },
});
