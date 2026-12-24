import { heartPoint } from './cinema.js';

function colour(c,x1,y1,x2,y2,...stops) {
  const gradient=c.createLinearGradient(x1,y1,x2,y2);
  stops.forEach((value,i)=>gradient.addColorStop(i/(stops.length-1),value));
  return gradient;
}

function shape(c,path,fill,edge='#ffd4a498',width=.5) {
  const p=new Path2D(path);
  if(fill) { c.fillStyle=fill; c.fill(p); }
  if(edge) { c.strokeStyle=edge; c.lineWidth=width; c.stroke(p); }
}

// 以唇部为旋转中心，身高不同的两个人分别低头、抬头。
function portrait(c,longHair,pose) {
  const {kiss,distance,stride}=pose;
  const height=longHair?-62:-78;
  c.save();
  c.translate(11+(distance-10.4)*kiss,height+(-69-height)*kiss);
  c.rotate((longHair?-1:1)*(.05+.23*kiss));
  c.translate(-11,0);
  const hair=colour(c,-14,-15,8,1,'#805349','#281b28','#120e1c','#533038');
  const skin=colour(c,-8,2,11,-3,'#693845','#be7361','#f5b28b','#ffdbac');
  if(longHair) {
    shape(c,`M5 -16 Q-10 -24 -14 -9 C-18 4 -11 14 ${-26+stride*3} 31 Q-20 31 -16 26 L-19 32 Q-4 28 -2 14 L4 -3Z`,hair);
  }
  shape(c,'M-7 14 Q-4 6 -8 1 C-18 -15 1 -23 8 -13 Q9 -11 8.5 -8 Q8.1 -6 10.95 -3.7 Q11.4 -3 9.4 -2.7 L9.4 -1.4 L11 0 L10 .5 Q10.8 1.4 9.4 1.8 L9.2 3 Q9.2 5 6 4.6 L3 4 Q1 7 5 15Z',skin,'#ffe0b8',.45);
  shape(c,'M-3 0 Q1 5 6 4.6 Q1 5 3 10 L-4 9Z','#652e405e',null);
  shape(c,'M3 -8 Q5 -9 7.8 -8.3',null,'#562b33',.62);
  shape(c,kiss>.45?'M3.8 -6.6 Q6 -4.9 8 -6.3':'M4 -6.1 Q6 -7.6 7 -6.4 Q6 -5.2 4 -6.1','#38202d','#46232e',.54);
  shape(c,kiss>.45?'M7.2 .25 Q9 -.9 11 0 Q9 1.4 7.2 .25':'M5 -1.6 Q7 .3 10 -.4 Q7 1.8 5 -1.6','#ad4e55',null);
  shape(c,longHair
    ? 'M8 -13 C2 -22 -12 -20 -14 -8 Q-15 6 -20 16 Q-7 13 -5 2 Q-5 10 -9 14 Q1 8 -1 -5 Q2 -14 5 -14Z'
    : 'M-6 5 Q-14 -1 -12 -11 L-14 -9 Q-13 -17 -5 -18 L-8 -20 Q-1 -19 4 -19 Q12 -18 10 -11 L8 -13 L7 -10 L4 -13 Q5 -10 1 -8 L-2 -4 L-3 -6 L-6 -3Z',hair,'#ffce9fbd');
  shape(c,'M-3 -3 C-7 -8 -8 -1 -4 .3 Q-2 0 -3 -3',skin,'#834747',.38);
  shape(c,'M-10 -8 Q-7 -17 2 -16 M-12 -6 Q-11 -14 -6 -16',null,'#e49f7d66',.46);
  if(longHair) {
    shape(c,'M1 -14 C-10 -4 4 5 -9 15 M-8 -8 Q-15 7 -13 17',null,'#cf896e96',.38);
    shape(c,'M-4 0 v2',null,'#ffe2a6',1);
  }
  c.restore();
}

function figure(c,longHair,pose) {
  const {stride,kiss,distance}=pose;
  const shoulder=(longHair?-49:-65)+(longHair?-5:8)*kiss;
  const lean=kiss*5;
  const wool=colour(c,-18,0,17,0,...(longHair
    ? ['#754252','#ac6c69','#d49b82','#efc49e']
    : ['#16172b','#363044','#24263a','#665060']));
  const trim=longHair?'#ffbfa0':'#ffc68c';
  c.save();
  c.scale(longHair?-1:1,1);
  c.translate(-distance,0);
  c.lineCap='round';
  c.lineJoin='round';
  // 前后脚交替抬起，膝盖在向前迈步时略弯。
  for(const sign of [-1,1]) {
    const foot=sign*(5+stride*15);
    const lift=Math.max(0,sign*stride)*6;
    const knee=foot*.5+lift;
    const hem=longHair?58:78;
    shape(c,`M-9 -1 L${knee-6} 40 L${foot-5} ${hem-lift} h10 L${knee+6} 39 L8 -1Z`,
      sign===1?'#292536':'#171726','#b78572',.4);
    shape(c,`M${foot-5} ${hem-lift-3} h10 L${foot+4} ${77-lift} q3 4 9 5 q2 1 1 3 h-19Z`,'#181322',trim,.45);
  }
  c.translate(0,-Math.abs(stride)*1.6);
  c.save();
  c.transform(1,0,lean/shoulder,1,0,0);
  shape(c,longHair
    ? `M-6 ${shoulder} Q-18 ${shoulder+3} -11 -20 Q-9 -6 ${-39+stride*4} 51 Q-16 59 15 47 L10 -18 Q17 -36 5 ${shoulder}Z`
    : `M-6 ${shoulder} Q-18 ${shoulder+4} -15 -37 L-18 20 Q-4 23 13 20 L14 -38 L7 ${shoulder}Z`,wool,trim,.7);
  shape(c,`M3 ${shoulder+4} L12 ${shoulder+17} L7 ${shoulder+18} L11 -17 L10 20 M-11 2 L-4 -5`,null,'#ffdbb579',.62);
  if(longHair) shape(c,'M-12 -13 L11 -14 L11 -11 L-12 -10Z','#774553',null);
  c.restore();
  portrait(c,longHair,pose);
  c.save();
  c.translate(lean,shoulder);
  shape(c,'M-11 -4 Q-3 -1 9 -4 L13 4 Q-2 10 -14 4Z',longHair?'#983f50':'#635264',trim);
  shape(c,'M-10 0 Q1 5 10 0',null,'#ffcca780',.7);
  c.restore();
  c.restore();
}

// 两条手臂绘制在大衣前方，分别绕到对方肩背和腰间。
function arm(c,longHair,pose) {
  const {stride,kiss,distance,hands,hug}=pose;
  const shoulder=(longHair?-49:-65)+(longHair?-5:8)*kiss;
  const lean=kiss*5;
  const trim=longHair?'#ffbfa0':'#ffc68c';
  const wool=colour(c,0,shoulder,0,0,...(longHair?['#e0ab91','#8a4d58']:['#3c384c','#16172b']));
  c.save();
  c.scale(longHair?-1:1,1);
  c.translate(-distance,-Math.abs(stride)*1.6);
  c.lineJoin='round';
  const x=(1-hands)*(stride*15-2)+hands*distance+hug*(distance+10);
  const low=shoulder+(longHair?53:60)+(longHair?-15:-6)*hands;
  const y=low*(1-hug)+(longHair?-52:-20)*hug;
  const elbow=(shoulder+y)*.5+hands*10;
  const bend=(1-hands)*stride*7;
  const reach=hug*20;
  shape(c,`M${x-7} ${y-3} q5 -2 9 2 q3 2 -1 4 l-8 -1Z`,'#e6a182','#ffd198');
  shape(c,`M${lean-11} ${shoulder+7} Q${lean-17} ${shoulder+11} ${bend-12+reach} ${elbow} Q${bend-12+reach} ${elbow+5} ${x-6} ${y+8*hands-4} l${10-8*hands} ${-9*hands} L${bend+1+reach} ${elbow-4} Q${lean+6} ${shoulder} ${lean-11} ${shoulder+7}Z`,wool,trim);
  c.restore();
}

// 离屏轮廓只负责定位。让粒子跟随人物局部坐标，移动时保持各自的亮度和位置。
function particleMask() {
  const mask=document.createElement('canvas');
  mask.width=112; mask.height=200;
  return mask.getContext('2d',{willReadFrequently:true});
}

function sampleFigure(mask,pose,right) {
  const {width,height}=mask.canvas;
  const direction=right?1:-1;
  mask.clearRect(0,0,width,height);
  mask.save();
  mask.translate(56-direction*pose.distance,105);
  figure(mask,right,pose);
  arm(mask,right,pose);
  mask.restore();
  const data=mask.getImageData(0,0,width,height).data;
  const dust=[];
  for(let i=width;i<width*(height-1);i++) {
    const p=i*4+3;
    if(data[p]<90) continue;
    const edge=data[p-4]<90 || data[p+4]<90 || data[p-width*4]<90 || data[p+width*4]<90;
    let seed=Math.imul(i+17,0x9e3779b1);
    seed=Math.imul(seed^(seed>>>16),0x85ebca6b);
    seed=(seed^(seed>>>13))>>>0;
    if(!edge && (seed&255)>105) continue;
    const x=i%width-56+((seed>>>8)&255)/256;
    const y=Math.floor(i/width)-105+((seed>>>16)&255)/256;
    const power=(seed>>>24)/255;
    dust.push({x,y,power,edge,phase:i*1.63});
  }
  return dust;
}

function drawFigures(sky,pose,distance) {
  const {c,time,lights}=sky;
  sky.pairMask ??= particleMask();
  // 静止拥吻时复用同一组星点，避免重复读取画布。
  const key=[pose.stride,pose.hands,pose.hug,pose.kiss].map(n=>Math.round(n*100)).join(',');
  if(key!==sky.pairKey) {
    sky.pairKey=key;
    sky.pairDust=[false,true].map(right=>sampleFigure(sky.pairMask,pose,right));
  }
  c.save();
  c.globalCompositeOperation='lighter';
  for(let side=0;side<2;side++) {
    const offset=side?distance:-distance;
    for(const dot of sky.pairDust[side]) {
      const wave=Math.sin(time*2.5+dot.phase);
      const x=offset+dot.x+.24*wave;
      const y=dot.y+.26*Math.cos(time*1.8+dot.phase);
      const r=(dot.edge?.72:.36)+.57*dot.power;
      c.globalAlpha=(1-pose.dissolve)*(.73+.26*wave);
      c.fillStyle=dot.edge||dot.power>.85?'#fff7df':side?'#ff95b7':'#ffc264';
      c.fillRect(x-r/2,y-r/2,r,r);
      if(dot.power>.9 || (dot.edge && dot.power>.67)) {
        const s=dot.power>.985?4.8:2.3;
        c.drawImage(lights[side],x-s,y-s,s*2,s*2);
      }
    }
  }
  c.restore();
}

function kissLight(sky,pose,size) {
  const {c,w,h,stars,lights,reducedMotion}=sky;
  const {bloom,burstTime:t}=pose;
  const radius=Math.min(w*.415,h*.34)/size;
  const vertical=Math.min(138,h*.38/size);
  const open=reducedMotion?1:1-Math.exp(-t*3);
  c.save();
  c.globalCompositeOperation='lighter';
  const flare=24+100*Math.exp(-t*3);
  c.globalAlpha=bloom*(.18+.65*Math.exp(-t*3));
  c.drawImage(lights[0],-flare,-69-flare,flare*2,flare*2);
  for(let i=0;i<stars.length;i++) {
    const [u,v,z]=stars[i];
    const [hx,hy]=heartPoint(u);
    const r=open*(1+(v-.5)*(.035+z*.19)+.02*Math.sin(t*4));
    const x=hx*r*radius, y=-69+open*23+hy*r*vertical;
    const s=1.5+z*5;
    c.globalAlpha=bloom*open*(.48+.35*Math.sin(i+t*3));
    c.drawImage(lights[i%2],x-s,y-s,s*2,s*2);
    if(reducedMotion || i%3) continue;
    const age=t-v*.5;
    if(age<0 || age>2.6) continue;
    const a=u*Math.PI*2;
    const reach=radius*(1.1+z*1.35)*(1-Math.exp(-age*2));
    const dx=Math.cos(a)*reach,dy=Math.sin(a)*reach-69+age*age*16;
    c.globalAlpha=bloom*(1-age/2.6)**2;
    c.drawImage(lights[i%3],dx-4,dy-4,8,8);
    c.fillStyle='#fff2ce';
    c.fillRect(dx,dy,1.1,1.1);
  }
  c.restore();
}

export function drawCouple(sky,pose,crownY) {
  const {c,w,h,lights,stars}=sky;
  const {zoom,scatter,gather,dissolve}=pose;
  const base=Math.min(w/310,h/500);
  const size=base+(Math.min(w/180,h/308)-base)*zoom;
  const cy=h*(.735-.19*zoom);
  // 宽屏加大起步间隔，人物身高由可用高度决定。
  const distance=pose.distance+Math.max(0,w*.33/base-112)*(1-pose.progress);
  c.save();
  c.translate(w*.5,cy);
  c.scale(size,size);
  c.globalAlpha=1-dissolve;
  if(dissolve<1) {
    if(pose.bloom) kissLight(sky,pose,size);
    for(const x of [-distance,distance]) {
      c.globalAlpha=.23*(1-dissolve);
      c.drawImage(lights[x<0?0:1],x-64,-105,128,128);
      c.drawImage(lights[0],x-70,76,140,18);
    }
    drawFigures(sky,pose,distance);
  }
  c.restore();
  if(!dissolve) return;
  if(!sky.pairDust) return;
  const top=h*Math.max(.1,Math.min(.3,crownY));
  const height=h-2*top;
  const width=Math.min(w*.39,height*.42);
  c.save();
  c.globalCompositeOperation='lighter';
  for(let i=0;i<stars.length*2;i++) {
    const points=sky.pairDust[i%2];
    const point=points[(Math.floor(i/2)*7919)%points.length];
    const sx=point.x+(i%2?distance:-distance),sy=point.y;
    const [u,v,z]=stars[i%stars.length];
    const a=i<stars.length?u:1-u;
    const b=i<stars.length?v:1-v;
    const arc=Math.sin(scatter*Math.PI)*Math.min(w,h)*.18;
    const x=(w/2+sx*size)*(1-scatter)+a*w*scatter+arc*Math.cos(i);
    const y=(cy+sy*size)*(1-scatter)+b*h*scatter+arc*Math.sin(i);
    const depth=Math.sqrt((i+.5)/(stars.length*2));
    const angle=depth*Math.PI*24+u*1.4+sky.time*.6;
    const radius=width*depth*(.56+.44*v);
    const tx=w/2+Math.cos(angle)*radius;
    const ty=top+height*(.05+.88*depth)+Math.sin(angle)*radius*.13;
    const swirl=Math.sin(gather*Math.PI)*width*.6;
    const px=x+(tx-x)*gather+swirl*Math.cos(angle);
    const py=y+(ty-y)*gather+swirl*Math.sin(angle);
    c.globalAlpha=dissolve*(.6+.4*Math.sin(i+sky.time*3));
    c.fillStyle=i%3?'#ffe8bc':'#ffafd2';
    c.fillRect(px,py,1+z*2,1+z*2);
    if(i%4===0) c.drawImage(lights[i%3],px-6,py-6,12,12);
  }
  c.globalAlpha=gather;
  sky.star(w/2,top,Math.min(w,h)*.035,'#ffdc99');
  c.restore();
}
