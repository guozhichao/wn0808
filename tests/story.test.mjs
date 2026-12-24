import test from 'node:test';
import assert from 'node:assert/strict';
import { pages, isClassic, restoreIndex } from '../src/story/content.js';
import { Experience } from '../src/scene/Experience.js';

test('默认放映，原版和历史分享保持可访问', () => {
  assert.equal(isClassic('?from=timeline'), false);
  for (const s of ['?classic', '?s=abc', '?s=']) assert.ok(isClassic(s));
});
test('只有拆信、许愿、抬头和自由互动停留，时长 3～4 分钟', () => {
  assert.deepEqual(pages.filter(p => !p.seconds).map(p => p.id), ['letter','wish','end','free']);
  const duration = pages.reduce((n,p) => n+p.seconds,0);
  assert.ok(duration>=180 && duration<=240, String(duration));
  assert.equal(new Set(pages.map(p=>p.id)).size,pages.length);
});
test('叙事顺序与第五次见面的悬念', () => {
  const story = pages.map(p=>p.text).join('');
  assert.match(story,/跟你说过.*朋友圈.*一个多月.*四次见面.*两场电影.*冰淇淋.*牵起了你的手.*舍不得走.*待一会儿.*圣诞树.*愿望.*第五次见面.*抬头看看我吧/s);
  assert.doesNotMatch(story,/邀请函|一直没有告诉你|认识一个月了/);
  assert.equal(pages.find(p=>p.text.includes('第五次见面')).id,'five');
  assert.equal(pages[restoreIndex('five')-1].art,'4');
  assert.equal(pages[restoreIndex('five')].art,'5');
});
test('快进或续播到许愿页时立即展示完整树形',()=>{
  const view=Object.create(Experience.prototype);
  view.introDuration=8;
  view.finishIntro();
  assert.equal(view.introProgress,1);
  assert.equal(view.introElapsed,8);
  assert.equal(view.introCompleted,true);
});
test('断点使用稳定的章节标识，未知值回到信封',()=>{
  assert.equal(pages[restoreIndex('wish')].id,'wish');
  for(const v of [null,'','missing','-1']) assert.equal(restoreIndex(v),0);
});
