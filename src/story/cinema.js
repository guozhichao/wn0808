import { pages } from './content.js';

const tau = Math.PI * 2;
const clamp = x => Math.min(1, Math.max(0, x));

// 全片共享一条时间轴，换字幕、暂停和跳转都不会让人物走回起点。
let duration=0;
const starts=new Map();
for(const page of pages) {
  starts.set(page.id,duration);
  duration+=page.seconds;
}

// 较短的音乐压缩前段；长歌按原速续播到互动树，不拉长镜头。
const finaleStart=starts.get('kiss');
const songFinale=seconds=>seconds>duration-finaleStart
  ? seconds-(duration-finaleStart) : seconds*finaleStart/duration;

export function storyTime(position,seconds) {
  if(seconds>=duration) return Math.min(position,duration);
  const split=songFinale(seconds);
  if(position<split) return position/split*finaleStart;
  return finaleStart+(position-split)/(seconds-split)*(duration-finaleStart);
}

export function songTime(page,seconds) {
  if(seconds>=duration) return starts.get(page.id);
  return starts.get(page.id)/finaleStart*songFinale(seconds);
}

export function pageTime(page,position,seconds) {
  return Math.max(0,storyTime(position,seconds)-starts.get(page.id));
}

export function couplePose(page,elapsed) {
  const time=starts.get(page.id)+elapsed;
  const finale=starts.get('kiss');
  const t=Math.max(0,time-finale);
  const ease = (from,to) => {
    const u=clamp((t-from)/(to-from));
    return u*u*(3-2*u);
  };
  const progress=clamp(time/finale);
  const hug=ease(1,3), kiss=ease(3,5);
  const step=progress*18+ease(0,2)*2;
  return {
    progress, distance:112-76*progress-19*ease(0,2.8),
    stride:Math.sin(step*Math.PI)*(.55+.25*ease(0,1))*(1-hug),
    hands:ease(0,1.4), hug, kiss,
    discOpacity:.68*(1-ease(8.5,11)),
    bloom:ease(4.35,5)*(1-ease(8,9.5)), burstTime:Math.max(0,t-4.85),
    zoom:ease(0,4), scatter:ease(8.5,11), gather:ease(11.5,15),
    dissolve:ease(8,9.6), reveal:ease(15,17),
  };
}

export function heartPoint(u) {
  const a = u * tau;
  return [Math.sin(a) ** 3, -(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a)+2.5)/16];
}

export function zoomPulse(id, t) {
  const duration = {night:1.45, grow:2.5, dream:1.6, five:2.1, fire0:1.2}[id];
  return !duration || t >= duration ? 0 : Math.sin(Math.PI*t/duration)**2;
}

export const letteringScale = (w,h) => Math.min(w*.88/300,h/250);

// 低频云气和高频尘埃共用一张纹理；只在初始化时生成。
export function nebula() {
  const canvas=document.createElement('canvas');
  const w=canvas.width=800, h=canvas.height=520;
  const c=canvas.getContext('2d');
  const img=c.createImageData(w,h);
  const grid=Float32Array.from({length:65536},()=>Math.random());
  const rand=(x,y)=>grid[(x&255)+((y&255)<<8)];
  function noise(x,y) {
    const i=Math.floor(x),j=Math.floor(y);
    const a=x-i,b=y-j,u=a*a*(3-2*a),v=b*b*(3-2*b);
    return (1-v)*((1-u)*rand(i,j)+u*rand(i+1,j))+v*((1-u)*rand(i,j+1)+u*rand(i+1,j+1));
  }
  for(let j=0;j<h;j++) for(let i=0;i<w;i++) {
    const u=i/w,v=j/h,offset=4*(j*w+i);
    let x=u*7,y=v*5,cloud=0;
    const warp=noise(x,y)-.5;
    for(let k=0;k<7;k++) {
      cloud+=Math.abs(noise(x+warp*2,y-warp)-.5)*(.67**k);
      x=x*2.07+17; y=y*2.04+2;
    }
    const d=v-.5-.35*Math.cos(u*Math.PI)-.25*warp-.14*(cloud-.6);
    const lane=Math.exp(-Math.abs(d)*8);
    const edge=clamp(Math.abs(u-.5)*2.7+.2);
    const haze=lane*edge*(.08+cloud**2*1.6);
    const core=Math.exp(-Math.abs(d)*36)*edge*cloud;
    img.data[offset]=haze*(193-120*u)+core*165;
    img.data[offset+1]=haze*(37+35*u)+core*90;
    img.data[offset+2]=haze*(99+116*u)+core*156;
    img.data[offset+3]=255;
  }
  c.putImageData(img,0,0);
  return canvas;
}

// 预制柔光精灵，避免对每颗粒子单独使用 shadowBlur。
export function halo(color) {
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=96;
  const c=canvas.getContext('2d');
  const g=c.createRadialGradient(48,48,0,48,48,48);
  g.addColorStop(0,'#fffce9');
  g.addColorStop(.09,color);
  g.addColorStop(.3,color+'68');
  g.addColorStop(1,color+'00');
  c.fillStyle=g; c.fillRect(0,0,96,96);
  return canvas;
}

// 四条旋臂，压低视角后像一片有纵深的星海。复用纹理做缓慢公转。
export function spiral(lights) {
  const disc=document.createElement('canvas');
  disc.width=disc.height=1280;
  const c=disc.getContext('2d');
  c.translate(640,640);
  c.globalCompositeOperation='lighter';
  for(let i=0;i<26000;i++) {
    const r=Math.random()**.82;
    const a=(i%4)*Math.PI/2+r*6+(Math.random()+Math.random()-1)*.65;
    const x=620*r*Math.cos(a),y=620*r*Math.sin(a);
    c.globalAlpha=(1-r**3)*(.16+Math.random()*.7);
    const size=.55+Math.random()**5*1.9;
    c.fillStyle=i%3===0?'#ffcd97':i%3===1?'#ffd5e6':'#acbaff';
    c.fillRect(x,y,size,size);
    if(i%6===0) c.drawImage(lights[i%5===0?2:Math.floor(r*2)],x-9,y-9,18,18);
  }
  return disc;
}

export function warpField(c,w,h,stars,t,power) {
  if(!power) return;
  c.save();
  c.translate(w/2,h*.41);
  c.globalCompositeOperation='lighter';
  for(let k=0;k<4;k++) {
    c.strokeStyle=['#ffbb83','#fff7cd','#ff82bd','#a9baff'][k];
    c.lineWidth=.65+k*.32;
    c.globalAlpha=power*(.3+k*.11);
    c.beginPath();
    for(let i=k;i<720;i+=4) {
      const [a,v,s]=stars[i], z=(v+t*(.52+s*.38))%1;
      const r=.025+z*z*.85;
      const x=Math.cos(a*tau)*w*r,y=Math.sin(a*tau)*h*r;
      const tail=1-(.13+.53*s)*power;
      c.moveTo(x*tail,y*tail);c.lineTo(x,y);
    }
    c.stroke();
  }
  c.restore();
}

// 两束沿曲线运动的彗星，从屏幕两侧托起中间的信封或圣诞树。
export function streams(c,w,h,time,stars,lights,power) {
  c.save();
  c.globalCompositeOperation='lighter';
  const compact=w<h;
  for(let side=0;side<2;side++) {
    c.save();
    if(side) {c.translate(w,0);c.scale(-1,1)}
    const light=lights[side], phase=time*.45+side*2.4;
    const y=u=>h*(.76+.13*Math.sin(u*7+phase)+.065*Math.cos(u*14-phase)-.39*Math.exp(-u*9));
    for(let j=0;j<11;j++) {
      c.beginPath();
      for(let i=0;i<=100;i++) {
        const u=i/86;
        c.lineTo(w*u*.86,y(u)+Math.sin(phase+u*11+j*.18)*h*(.005+j*.003));
      }
      c.globalAlpha=power*(j===0?.84:.14);
      c.lineWidth=j===0?1.5:.72;
      c.strokeStyle=side?'#ffa2ca':'#ffc684';c.stroke();
    }
    for(let i=0;i<stars.length;i++) {
      const [a,b,s]=stars[i];
      const u=((a+time*.038)%1)/.86;
      const x=u*w*.86,dy=(b-.5)*h*(.035+.34*s);
      const py=y(u)+dy+Math.sin(phase+u*10+i)*h*.016;
      const r=(compact?1:1.35)*(1+2*s);
      c.globalAlpha=power*(1-(u*.86)**2)*(.38+.59*b);
      if(i%8===0) c.drawImage(light,x-r*4,py-r*4,r*8,r*8);
      else { c.fillStyle=i%3===0?'#fff9e0':side?'#ff97bf':'#ffd294'; c.fillRect(x,py,r,r); }
    }
    c.restore();
  }
  c.restore();
}
