# 第五次见面实现计划

目标：保留原版分享和交互，首页播放全屏故事。使用 Vite、Three.js、
Canvas 和 Web Audio。约束见 `文档/apex/specs/fifth-date.md`。

1. 在 `tests/story.test.mjs` 先用 `node --test tests/story.test.mjs` 验证
   入口、章节顺序、等待点和时长；在 `src/story/content.js` 实现 `pages`、
   `isClassic`、`restoreIndex` 后复测。
2. 在 `src/entry.js` 分流，`src/story/story.js` 处理互动与原版场景，
   `sky.js` 和 `music.js` 根据当前页与播放时间绘制和发声。
3. `npm test`、`npm run build` 验证回归。在实际浏览器验证横竖屏、
   断点、许愿、数字、结尾、票面保存、重播和独立离线文件。
