# 个人摄影高端作品集官网

基于 React + Vite + Tailwind CSS 构建的高端摄影作品集网站。

## 项目结构

```
photo-portfolio/
├── dist/                  # 生产构建产物
├── public/gallery/        # 图片资源（自动从素材库抽取）
│   ├── hero/              # 首屏 Card Spread 图片
│   └── about/             # 关于页肖像与签名
├── scripts/
│   └── prepare-hero.mjs   # 从素材库随机抽取 6-8 张首屏图片
├── src/
│   ├── components/        # React 组件
│   ├── data/gallery.json  # 站点文案与系列配置
│   ├── hooks/             # 自定义 Hooks
│   ├── types/             # TypeScript 类型
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── index.html
├── package.json
└── README.md
```

## 本地预览

```bash
npm install
npm run dev
```

浏览器访问 `http://localhost:5173/`。

## 生产构建

```bash
npm run build
```

构建产物输出到 `dist/` 目录。

## 如何替换图片

1. 把摄影作品放入 `D:\paly test\photo album\图片、视频存放库`。
2. 运行 `npm run build` 或 `npm run dev`，脚本会自动从中随机抽取 6–8 张作为首屏 Card Spread。
3. 在 `src/data/gallery.json` 中修改系列封面、系列内图片路径、EXIF、文案等。
4. 将 `about` 所需的 `portrait.jpg` / `signature.png` 放入 `public/gallery/about/`。

## 主要特性

- Card Spread 首屏卡片展开效果
- Aero Shards 动态碎片背景（位于背景之上、作品系列之下）
- 作品系列筛选、排序、悬停/点击动效
- 瀑布流 / 横向画廊 + Lightbox（EXIF、键盘/手势切换）
- 响应式布局、图片懒加载、减少动效适配
