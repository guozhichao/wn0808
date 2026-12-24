import test from 'node:test';
import assert from 'node:assert/strict';
import { heartPoint, zoomPulse, letteringScale } from '../src/story/cinema.js';

test('心形星轨首尾闭合，两翼对称，尖端朝下',()=>{
  const [x,y]=heartPoint(.25);
  assert.ok(x>.9);
  assert.ok(Math.abs(heartPoint(.75)[0]+x)<1e-6);
  assert.ok(heartPoint(.5)[1]>y);
  assert.ok(Math.hypot(...heartPoint(1).map((v,i)=>v-heartPoint(0)[i]))<1e-6);
});
test('冲出星河后回到稳定构图，静态镜头没有冲刺',()=>{
  assert.equal(zoomPulse('minute',1),0);
  assert.equal(zoomPulse('five',0),0);
  assert.ok(zoomPulse('five',1)>.9);
  assert.equal(zoomPulse('five',2.6),0);
});
test('烟花字幕在宽屏占据舞台中央，竖屏两侧留边',()=>{
  for(const [w,h] of [[1440,810],[390,844],[1920,1080],[844,390]]) {
    const width=300*letteringScale(w,h);
    assert.ok(width<=w*.9 && width>=w*.45);
  }
});
