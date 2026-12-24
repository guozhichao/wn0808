import { build } from 'vite';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';

// 单独构建，双击即可播放，不把私人演示副本打进 Pages 产物。
const samples={};
for(const file of await readdir('public/audio/fireworks')) {
  if(!file.endsWith('.mp3')) continue;
  const bytes=await readFile(`public/audio/fireworks/${file}`);
  samples[file]=`data:audio/mpeg;base64,${bytes.toString('base64')}`;
}
const [{ output }] = await build({
  configFile:false,
  define:{ __OFFLINE_SAMPLES__:JSON.stringify(samples) },
  build: {
    write:false,
    lib:{ entry:'src/entry.js', name:'ChristmasStory', formats:['iife'] },
  },
});
const css=output.find(f=>f.fileName.endsWith('.css')).source;
const js=output.find(f=>f.type==='chunk').code.replace(/<\/script/gi,'<\\/script');
await mkdir('dist-offline',{recursive:true});
const template=await readFile('index.html','utf8');
await writeFile('dist-offline/圣诞礼物.html',template.replace(
  '<script type="module" src="/src/entry.js"></script>',()=>`<style>${css}</style><script>${js}</script>`));
