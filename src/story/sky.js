import { restoreIndex } from './content.js';
import { halo, heartPoint, letteringScale, nebula, spiral, streams, warpField, zoomPulse } from './cinema.js';

const gold = '#ffdc99', pink = '#ffacc6';
const clamp = n => Math.max(0,Math.min(n,1));
const paths = {
  ice: 'M-37 -3L0 94 37 -3ZM-30 15L13 56M-17 46L5 73M-6 -2L23 31M30 15L-13 56M17 46L-5 73M6 -2L-23 31M-40 -3Q-57 -22 -38 -35Q-46 -54 -23 -62Q-23 -80 0 -94Q-1 -75 28 -63Q45 -54 37 -38Q56 -22 40 -3ZM-38 -35Q3 -30 38 -52M-23 -62Q-7 -57 18 -68M-40 -3Q16 -3 40 -36',
  hands: 'M-145 -11L-98 -28Q-59 -49 -42 -40L15 -14Q31 -6 19 5Q13 10 -9 1L-25 -4M-9 1L23 30Q28 46 12 42L-23 18M12 42Q8 56 -5 50L-40 28M-5 50Q-12 65 -27 55L-67 34L-97 22L-145 35M145 -24L92 -33L57 -44Q37 -53 21 -41L-4 -23M145 25L99 15Q70 28 49 27L24 34M43 26L16 8M-97 -28L-97 22M92 -33L99 15M0 -71C-24 -98 -34 -68 0 -49C34 -68 24 -98 0 -71',
  phone: 'M-33 -92H33Q48 -92 48 -77V77Q48 92 33 92H-33Q-48 92 -48 77V-77Q-48 -92 -33 -92M-12 -81H12M-12 81H12',
  fallback: 'M0 -97L-51 -26L-30 -29L-75 22L-46 17L-96 73Q0 97 96 73L46 17L75 22L30 -29L51 -26ZM-55 7Q-7 26 42 -12M-62 35Q12 68 68 34',
};

// 将文字和线稿采样成点，共用一套粒子做跨镜头形变。
function sample(art) {
  if (!art) return [];
  const mask = document.createElement('canvas');
  mask.width = 640; mask.height = 400;
  const c = mask.getContext('2d',{willReadFrequently:true});
  c.translate(320,200); c.scale(2,2);
  if (paths[art]) {
    c.lineWidth = 2.4;
    c.stroke(new Path2D(paths[art]));
  } else {
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = `bold ${art.length === 1 ? 174 : 74}px Georgia,serif`;
    c.fillText(art,0,6,300);
  }
  const pixels = c.getImageData(0,0,640,400).data;
  const result = [];
  const step=art.length>1 && !paths[art]?2:3;
  for (let y=0;y<400;y+=step) for(let x=0;x<640;x+=step) {
    if(pixels[(y*640+x)*4+3]>80) result.push([x/2-160+Math.random()*.55,y/2-100+Math.random()*.55]);
  }
  for(let i=result.length-1;i>0;i--) {
    const j=Math.floor(Math.random()*(i+1));
    [result[i],result[j]]=[result[j],result[i]];
  }
  return result.slice(0,4800);
}

export class Sky {
  constructor(canvas) {
    this.c = canvas.getContext('2d');
    this.stars = Array.from({length:1600},()=>[Math.random(),Math.random(),Math.random()**4]);
    this.points = [];
    this.clouds = nebula();
    this.lights = ['#ff9f47','#ff5d9f','#8dbaff'].map(halo);
    this.disc = spiral(this.lights);
    this.reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.time = 0;
    this.resize();
    window.addEventListener('resize',()=>this.resize());
  }

  resize() {
    const { canvas } = this.c;
    const dpr = Math.min(devicePixelRatio, 1.8);
    this.w = canvas.clientWidth;
    this.h = canvas.clientHeight;
    canvas.width = this.w*dpr;
    canvas.height = this.h*dpr;
    this.c.setTransform(dpr,0,0,dpr,0,0);
    this.needsPaint=true;
    // 把星河的细密星尘预绘到离屏画布，逐帧只做平移和呼吸。
    const dust = this.dust = document.createElement('canvas');
    dust.width = Math.min(2000,this.w*1.2);
    dust.height = Math.min(1400,this.h*1.2);
    const c=dust.getContext('2d');
    for(let i=0;i<18500;i++) {
      const x=Math.random();
      const y=.52+.32*Math.sin(5*x+1)+(Math.random()+Math.random()-1)*.23;
      c.fillStyle=i%3?'#fac6cd':'#ffd39a';
      c.globalAlpha=Math.random()**3*.52;
      const r=.4+Math.random()**6*1.6;
      c.fillRect(x*dust.width,y*dust.height,r,r);
    }
  }

  set(page, fallback) {
    const art = page.art === 'tree' ? (fallback ? 'fallback' : '') :
      page.art === 'fire' ? page.text : page.art === 'ticket' ? '' : page.art;
    this.before = this.points;
    if (this.art !== art) this.points = sample(art);
    this.art = art;
    this.index = restoreIndex(page.id);
  }

  star(x,y,r,color) {
    const c=this.c;
    c.save();
    c.translate(x,y);
    c.shadowBlur=18; c.fillStyle=c.shadowColor=color;
    c.beginPath();
    c.moveTo(0,-r);
    for(let k=0;k<4;k++){
      c.quadraticCurveTo(r*.12,-r*.12,r,0);
      c.rotate(Math.PI/2);
    }
    c.fill(); c.fill(); c.restore();
  }

  draw(page,elapsed,dt) {
    this.needsPaint=false;
    const {c,w,h,stars,index} = this;
    const t = this.time += dt;
    c.clearRect(0,0,w,h);
    const tree = page.art==='tree';
    const fire = page.art==='fire', five=page.id==='five';
    const peak = five || fire || page.id==='letter';
    const pulse = this.reducedMotion ? 0 : zoomPulse(page.id,elapsed);
    const baseTime = this.reducedMotion ? 0 : t;
    c.save();
    c.globalCompositeOperation='screen';
    c.globalAlpha=tree?.18:peak?.84:page.art?.54:.38;
    const magnify=1.1+.12*pulse;
    c.drawImage(this.clouds,w*((1-magnify)/2+Math.sin(baseTime*.12)*.042),
      h*((1-magnify)/2+Math.cos(baseTime*.18)*.039),w*magnify,h*magnify);
    c.restore();
    if(!page.art && !['letter','minute','say'].includes(page.id)) {
      c.save();
      c.globalCompositeOperation='lighter';
      c.globalAlpha=.68;
      c.translate(w*.5,h*.805);
      c.scale(w*.00068,h*.00019);
      c.rotate(baseTime*.095);
      c.drawImage(this.disc,-640,-640);
      c.restore();
    }
    if(page.id==='letter'||tree||five||page.id==='gift') {
      streams(c,w,h,baseTime,stars,this.lights,tree?.42:five?.23:page.id==='gift'?.25:.91);
    }
    if(!tree) {
      c.globalAlpha=.53+.2*Math.sin(t*.4);
      c.drawImage(this.dust,w*(-.1+.065*Math.sin(t*.12)),-h*.08,w*1.2,h*1.2);
      c.globalAlpha=1;
      const u=t%6;
      if(u<1.45) {
        const x=w*(1-u*.65), y=h*(.08+u*.39);
        const streak=c.createLinearGradient(x,y,x+155,y-65);
        streak.addColorStop(0,gold); streak.addColorStop(1,'transparent');
        c.strokeStyle=streak; c.beginPath(); c.moveTo(x,y); c.lineTo(x+155,y-65); c.stroke();
        this.star(x,y,4,gold);
      }
    }
    c.fillStyle='#fff4e4';
    const n=Math.min(stars.length,Math.max(440,w*h/850));
    for(let i=0;i<n;i++) {
      const [x,y,z]=stars[i],r=.7+z*2.1;
      c.globalAlpha=(.46+.36*Math.sin(i+t))*(tree?.45:1);
      const sx=(x*w+Math.sin(t*.44+i)*9+w)%w,sy=(y*h+t*(1+z*19))%h;
      c.fillRect(sx,sy,r,r);
      if(z>.7 && i%2===0) c.drawImage(this.lights[i%3],sx-9,sy-9,18,18);
    }
    c.globalAlpha=1;
    const center=w/2, upper=h*.13;
    const gap=Math.min(w*.21,230)*(1-.91*clamp((index-2)/16));
    const drift=Math.sin(t*.8)*Math.min(9,gap*.5);
    warpField(c,w,h,stars,elapsed,pulse);
    if(!tree && !peak) {
      if(index>=restoreIndex('hands')) {
        c.strokeStyle='#ffdaaa77'; c.beginPath(); c.moveTo(center-gap,upper+drift);
        c.quadraticCurveTo(center,upper+gap*.55,center+gap,upper-drift); c.stroke();
      }
      this.star(center-gap,upper+drift,15+2*Math.sin(t),gold);
      if(index>2) this.star(center+gap,upper-drift,15-2*Math.sin(t),pink);
    }
    if(page.id==='letter') {
      for(let i=0;i<95;i++){
        const a=i*2.4+t*.16, r=Math.min(w*.43,h*.38)*(1+.05*Math.sin(i*4+t));
        const x=center+Math.cos(a)*r, y=h*.525+Math.sin(a)*r*.72;
        if(i%18===0) this.star(x,y,7+Math.sin(t+i)*2,i%4?gold:pink);
        else { c.fillStyle=i%3?'#ffdda08c':'#ffceeb80'; c.fillRect(x,y,1.5,1.5); }
      }
    }
    if(fire) this.fireworks(elapsed+Number(page.id.slice(-1))*3.5);
    if(five) this.constellation(elapsed);
    const {points,before}=this;
    if(!points.length && (!before.length || elapsed>1)) return;
    c.save();
    c.translate(center,h*(tree?.5:page.art==='fire'?.49:.365));
    const size=fire ? letteringScale(w,h) : five || page.id==='check'
      ? Math.min(w/235,h/505) : Math.min(w/340,h/(tree?320:625),2.7);
    c.scale(size,size);
    const p=before===points ? 1 : clamp(elapsed/(page.id==='five'?2.2:1));
    const blast=Math.sin(p*Math.PI)*(five ? Math.hypot(w,h)*.52/size : 95);
    if(fire) {
      const shade=c.createRadialGradient(0,0,16,0,0,180);
      shade.addColorStop(0,'#0c031cea');shade.addColorStop(1,'#12072700');
      c.save(); c.scale(1.24,.52); c.fillStyle=shade;c.fillRect(-180,-180,360,360);c.restore();
    }
    const count=p===1?points.length:Math.max(points.length,before.length);
    if(!points.length) c.globalAlpha=1-p;
    if(fire) c.beginPath();
    for(let i=0;i<count;i++) {
      const [a,b]=before[i%before.length] || [Math.sin(i)*360,Math.cos(i*13)*300];
      const [x,y]=points[i%points.length] || [Math.cos(i)*360,Math.sin(i*13)*300];
      if(!fire) c.fillStyle=i%5===0?'#fff4d7':(i%3===0 || this.art==='♡'?pink:gold);
      const r=(peak?1.42:1.2)+.65*Math.sin(t*2+i);
      const angle=i+1.45*p, distance=blast*(.15+.85*stars[i%stars.length][0]);
      const px=a+(x-a)*p+distance*Math.cos(angle),py=b+(y-b)*p+distance*Math.sin(angle);
      if(fire) {
        c.moveTo(px+r*.4,py);c.arc(px,py,r*.4,0,Math.PI*2);
        if(i%19===0) c.drawImage(this.lights[i%2],px-r*2,py-r*2,r*4,r*4);
      } else {
        c.fillRect(px,py,r,r);
        if(i%9===0) c.drawImage(this.lights[i%2],px-r*3,py-r*3,r*6,r*6);
      }
    }
    if(fire){
      const shine=c.createLinearGradient(-160,-30,160,30);
      shine.addColorStop(0,'#ffb7ca');shine.addColorStop(.55,'#fff6d8');shine.addColorStop(1,'#ffcf93');
      c.fillStyle=shine;c.fill();
    }
    if(this.art==='phone') this.feed(t,p);
    c.restore();
  }

  feed(t,p) {
    const c=this.c;
    c.save(); c.globalAlpha=p;
    c.beginPath(); c.rect(-39,-70,78,140); c.clip();
    for(let i=0;i<4;i++) {
      const y=((i*72-t*14)%288+288)%288-143;
      c.fillStyle=['#634261','#524b73','#845466','#424e71'][i];
      c.fillRect(-35,y,70,47);
      c.fillStyle=gold; c.beginPath(); c.arc(14,y+13,6,0,7); c.fill();
      c.fillStyle='#242340'; c.beginPath(); c.moveTo(-35,y+47);
      c.lineTo(-12,y+19); c.lineTo(9,y+39); c.lineTo(35,y+23); c.lineTo(35,y+47); c.fill();
      c.fillStyle='#fcdcc9'; c.fillRect(-35,y+54,54,1); c.fillRect(-35,y+59,32,1);
    }
    c.restore();
  }

  fireworks(t) {
    const {c,w,h}=this;
    const short=Math.min(w,h);
    const colors=['#ffd77b','#ff81c4','#95caff','#ffc999'];
    // 连续四轮齐射，前一轮余烬落下时后一轮已经升空。
    for(let k=0;k<42;k++) {
      const age=(t-.45-k/3)/2.05;
      if(age<-.28||age>1) continue;
      c.save();
      const x=w*[.19,.81,.46,.1,.67,.31,.93,.56][k%8];
      const y=h*[.33,.26,.14,.67,.76,.79,.58,.29][k%8];
      const color=colors[k%4],radius=short*(k%3===0?.56:.34)*(t>10.5?1.16:1);
      c.translate(x,y);
      c.globalCompositeOperation='lighter';
      if(age<0) {
        const tail=-age/.28*(h-y);
        const line=c.createLinearGradient(0,tail,0,tail+120);
        line.addColorStop(0,gold); line.addColorStop(1,'transparent');
        c.fillStyle=line; c.fillRect(-1,tail,2,120);
        this.star(0,tail,8,gold);
        c.restore(); continue;
      }
      const glow=c.createRadialGradient(0,0,0,0,0,radius);
      glow.addColorStop(0,'#fff5c9');glow.addColorStop(.22,color);glow.addColorStop(1,color+'00');
      c.fillStyle=glow;c.globalAlpha=.82*Math.exp(-age*4);
      c.fillRect(-radius,-radius,radius*2,radius*2);
      const travel=1-(1-age)**3.6;
      const fall=age*age*h*.26;
      // 同一朵烟花按深度分层，外层光丝更长，内层留白金色火芯。
      for(let layer=0;layer<3;layer++){
        c.beginPath();
        const reach=radius*travel*(1-layer*.28);
        const tail=.04+.55*(1-age)**4;
        for(let i=0;i<84;i++) {
          const [u,v]=this.stars[(i+layer*100+k*211)%1600];
          const angle=(i+u)*Math.PI/42;
          const dx=Math.cos(angle)*reach*(.76+.24*v),dy=Math.sin(angle)*reach*(.76+.24*v);
          c.moveTo(dx*(1-tail),dy*(1-tail)+fall*(1-tail)**2);
          c.quadraticCurveTo(dx*(1-tail*.5),dy*(1-tail*.5)+fall*(1-tail),dx,dy+fall);
        }
        c.globalAlpha=(1-age)**2*.72;
        c.strokeStyle=layer===2?'#fff9d6':color;
        c.lineWidth=layer===0?1.45:.8;c.stroke();
      }
      for(let i=0;i<240;i++){
        const [u,v,z]=this.stars[(i+k*120)%1600];
        const a=u*Math.PI*2;
        const r=radius*travel*(.35+v*.65);
        const dx=Math.cos(a)*r,dy=Math.sin(a)*r;
        c.fillStyle=i%4===0?'#fff7da':color;
        const fade=(1-age**1.6)*(.55+z*.45);
        c.globalAlpha=fade;
        const size=1.35+z*2;
        c.fillRect(dx,dy+fall,size,size);
        if(i%3===0) c.drawImage(this.lights[k%3],dx-9,dy+fall-9,18,18);
      }
      c.restore();
    }
  }

  constellation(t) {
    const {c,w,h}=this;
    c.save(); c.translate(w*.5,h*.365);
    const s=Math.min(w*.415,h*.296)*(1+.034*Math.sin(t*4.5));
    const progress=clamp((t-1.05)/1.65);
    c.globalCompositeOperation='lighter';
    for(let i=0;i<this.stars.length;i++){
      const [u,v,z]=this.stars[i];
      if(Math.min(u,1-u)*2>progress) continue;
      const [x,y]=heartPoint(u);
      const r=s*(1+(v-.5)*(.038+z*.32)+.018*Math.sin(u*52+t*3));
      const size=3+v*9;
      c.globalAlpha=.55+.45*Math.sin(t*3+i);
      c.drawImage(this.lights[i%2],x*r-size*.5,y*r-size*.5,size,size);
    }
    c.globalAlpha=1;
    for(const u of [.132,.868,.29,.71,.5]) {
      if(Math.min(u,1-u)*2>progress) continue;
      const [x,y]=heartPoint(u);
      this.star(x*s,y*s,Math.min(22,s*.12),u===.5?pink:gold);
    }
    if(t>2.7 && t<3.8) {
      c.globalAlpha=(3.8-t)/1.1;
      const r=s*(1+(t-2.7)*4);
      c.drawImage(this.lights[1],-r,-r,2*r,2*r);
    }
    c.restore();
  }
}
