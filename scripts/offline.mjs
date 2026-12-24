import { build } from 'vite';
import { mkdir, writeFile } from 'node:fs/promises';

// 单独构建，双击即可播放，不把私人演示副本打进 Pages 产物。
const [{ output }] = await build({
  configFile:false,
  build: {
    write:false,
    lib:{ entry:'src/story/story.js', name:'ChristmasStory', formats:['iife'] },
  },
});
const css=output.find(f=>f.fileName.endsWith('.css')).source;
const js=output.find(f=>f.type==='chunk').code.replace(/<\/script/gi,'<\\/script');
await mkdir('dist-offline',{recursive:true});
await writeFile('dist-offline/圣诞礼物.html',`<!doctype html><html lang="zh-CN">
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<style>${css}</style><body><script>${js}</script></body></html>`);
