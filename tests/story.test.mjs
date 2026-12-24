import test from 'node:test';
import assert from 'node:assert/strict';
import { pages, isClassic, restoreIndex } from '../src/story/content.js';
import { Experience } from '../src/scene/Experience.js';
import * as cinema from '../src/story/cinema.js';

test('默认放映，原版和历史分享保持可访问', () => {
  assert.equal(isClassic('?from=timeline'), false);
  for (const s of ['?classic', '?s=abc', '?s=']) assert.ok(isClassic(s));
});
test('点击星星后从深夜自动播放，不重复展示圣诞树或等待', () => {
  assert.equal(pages[0].id,'night');
  assert.ok(pages.every(p=>p.seconds>0 && p.art!=='tree'));
  assert.equal(new Set(pages.map(p=>p.id)).size,pages.length);
});
test('感谢遇见你是最后一句，紧接无字幕的拥吻', () => {
  const story = pages.map(p=>p.text).join('');
  assert.match(story,/跟你说过.*朋友圈.*一个多月.*两场电影.*冰淇淋.*牵起了你的手.*舍不得走.*待一会儿.*圣诞树.*愿望.*感谢遇见你$/s);
  assert.doesNotMatch(story,/次见面，每次|四次见面|分享生活|有趣的小事/);
  assert.equal(pages.find(p=>p.id==='movie').art,'');
  assert.doesNotMatch(story,/邀请函|一直没有告诉你|认识一个月了/);
  assert.deepEqual(pages.slice(-2).map(p=>[p.art,p.text]),[['fire','感谢遇见你'],['couple','']]);
});
test('长歌不拉长字幕，72 秒后进入互动树，跳转时间可逆',()=>{
  const total=pages.reduce((sum,p)=>sum+p.seconds,0);
  for(const duration of [248,60,total]){
    assert.equal(cinema.storyTime(0,duration),0);
    assert.equal(cinema.storyTime(duration,duration),total);
    assert.equal(cinema.storyTime(Math.min(total,duration)-17,duration),total-17);
    if(duration>=total) {
      assert.equal(cinema.songTime(pages[1],duration),7);
      assert.equal(cinema.storyTime(total,duration),total);
    }
    let offset=0;
    for(const page of pages) {
      const position=cinema.songTime(page,duration);
      assert.ok(Math.abs(cinema.storyTime(position,duration)-offset)<1e-6);
      offset+=page.seconds;
    }
  }
});
test('星河从开场到拥吻一直可见，人物化成星光后淡出',()=>{
  for(const page of pages) assert.equal(cinema.couplePose(page,0).discOpacity,.68);
  assert.equal(cinema.couplePose(pages.at(-1),8).discOpacity,.68);
  assert.equal(cinema.couplePose(pages.at(-1),11).discOpacity,0);
});
test('朋友圈只在开头以纯文字出现，表白不预设对方的回答',()=>{
  const story=pages.map(p=>p.text).join('\n');
  assert.deepEqual(pages.filter(p=>p.text.includes('朋友圈')), [pages[0]]);
  assert.equal(pages[0].art,'');
  assert.ok(!pages.some(p=>p.art==='phone'));
  assert.doesNotMatch(story,/女朋友|男朋友|我们在一起|愿望.*实现/);
  assert.ok(pages.reduce((duration,p)=>duration+p.seconds,0)<=120);
});
test('快进或续播到许愿页时立即展示完整树形',()=>{
  const view=Object.create(Experience.prototype);
  view.introDuration=8;
  view.finishIntro();
  assert.equal(view.introProgress,1);
  assert.equal(view.introElapsed,8);
  assert.equal(view.introCompleted,true);
});
test('故事各阶段连续走近，拥抱亲吻停留后化作星光聚成树',()=>{
  assert.equal(pages.at(-1).id,'kiss');
  const poses=pages.map(p=>cinema.couplePose(p,0));
  for(let i=1;i<pages.length;i++){
    assert.ok(poses[i].distance<poses[i-1].distance);
    assert.equal(poses[i].distance,cinema.couplePose(pages[i-1],pages[i-1].seconds).distance);
  }
  const [hug,kiss,hold,sky,tree]=[3,5,8,11,15].map(t=>cinema.couplePose(pages.at(-1),t));
  assert.equal(hug.hug,1);
  assert.equal(hug.kiss,0);
  assert.equal(kiss.kiss,1);
  assert.equal(hold.kiss,1);
  assert.equal(hug.bloom,0);
  assert.equal(kiss.bloom,1);
  assert.ok(hold.bloom>0);
  assert.equal(sky.bloom,0);
  assert.equal(hold.scatter,0);
  assert.equal(sky.scatter,1);
  assert.equal(sky.gather,0);
  assert.equal(tree.gather,1);
  assert.ok(pages.at(-1).seconds>15);
  for(const v of [null,'','missing','-1']) assert.equal(restoreIndex(v),0);
});
