import './story.css';
import { Experience } from '../scene/Experience.js';
import { pages, memories, dedication, restoreIndex } from './content.js';
import { Sky } from './sky.js';
import { Music } from './music.js';
import { ticketImage } from './ticket.js';

document.title = '我们的故事，才刚刚开始';
document.body.className = 'story';
document.body.innerHTML = `
  <canvas id="scene" aria-label="可以拖动和缩放的圣诞树"></canvas>
  <canvas id="sky" aria-hidden="true"></canvas>
  <main id="stage" aria-live="polite"></main>
  <nav><button id="pause" aria-label="暂停">Ⅱ</button>
    <button id="music" aria-label="音乐">♫</button>
    <button id="full" aria-label="切换全屏">⛶</button></nav>
  <dialog><div id="detail"></div><button id="close">返回圣诞树</button></dialog>`;
const $ = s => document.querySelector(s);
const stage = $('#stage'), canvas = $('#scene'), dialog = $('dialog');
const sky = new Sky($('#sky')), music = new Music();
const storageKey = 'wn0808.story.page';
let index = 0, elapsed = 0, paused = false, tree, previous = 0, opening = false;
let resumeAt = 0;
try { resumeAt = restoreIndex(localStorage.getItem(storageKey)); } catch {}

function syncSound() {
  const id = pages[index].id;
  music.volume(paused || document.hidden ? 0 : id==='end' ? .21 : id==='minute' ? .32 : .8);
}

function prepareTree(page) {
  if (page.art !== 'tree') {
    tree?.dispose();
    tree = null;
    return;
  }
  if (tree) {
    tree.paused=false;
    if(page.id==='grow') tree.replayIntro();
    else tree.finishIntro();
    return;
  }
  try {
    if (!canvas.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'})) return;
    tree = new Experience(canvas, {
      theme:'pinkGold',
      quality: navigator.hardwareConcurrency<=4 || matchMedia('(pointer: coarse)').matches ? 'low' : 'medium',
      onError: () => {
        tree?.dispose();
        tree = null;
        sky.set(pages[index],true);
        document.body.classList.remove('gl');
        const crown=$('#crown');
        if(crown) {
          crown.textContent='✦';
          crown.style.removeProperty('top');
        }
      },
    });
    tree.introDuration = 8;
    if(page.id!=='grow') tree.finishIntro();
  } catch (e) {
    console.warn('使用二维星光树',e);
    tree?.dispose();
    tree = null;
  }
}

function textElement(tag,text) {
  const el = document.createElement(tag);
  el.textContent = text;
  return el;
}

function showTicket() {
  const img = new Image();
  img.src = ticketImage();
  img.alt = '第五次见面 · 双人纪念票';
  const save = textElement('a','保存纪念票 · 也可长按图片');
  save.download = '我们的第五次见面.png';
  save.href = img.src;
  $('#detail').replaceChildren(img,save);
  dialog.showModal();
}

function ornaments(free) {
  const box = document.createElement('div');
  box.className='ornaments';
  memories.forEach(([icon,label,words],i)=>{
    const b = textElement('button',icon);
    b.setAttribute('aria-label', label);
    b.style.setProperty('--i',i);
    b.onclick=()=>{
      $('#detail').replaceChildren(textElement('strong',`${icon}  ${label}`),textElement('p',words));
      dialog.showModal();
    };
    box.append(b);
  });
  stage.append(box);
  if(free) {
    const gift = textElement('button','🎁  拆开纪念礼物');
    gift.id='gift'; gift.onclick=showTicket;
    const replay = textElement('button','重新播放');
    replay.onclick=()=>{ resumeAt=0; show(0); };
    const classic = textElement('a','原版圣诞树');
    classic.href='?classic';
    const tools = document.createElement('aside');
    tools.append(gift,replay);
    if(location.protocol!=='file:') tools.append(classic);
    stage.append(tools);
  } else {
    const crown=textElement('button',tree ? '' : '✦');
    crown.id='crown'; crown.setAttribute('aria-label','点亮树顶的星星许愿');
    crown.onclick=()=>{
      if(opening) return;
      opening=true;
      document.body.classList.add('opening');
      music.chime();
      setTimeout(()=>show(restoreIndex('dream')),950);
    };
    stage.append(crown);
  }
}

function show(i) {
  index=i; elapsed=0; paused=false; opening=false;
  const page=pages[i];
  const {id,art,text,seconds}=page;
  if(i || !resumeAt) {
    try { localStorage.setItem(storageKey,id); } catch {}
  }
  prepareTree(page);
  sky.set(page,!tree);
  document.body.dataset.page=id;
  document.body.dataset.art=art;
  document.body.classList.toggle('gl',!!tree);
  document.body.classList.remove('opening','paused');
  $('#pause').hidden=!seconds;
  $('#pause').textContent='Ⅱ';
  $('#pause').setAttribute('aria-label','暂停');
  stage.replaceChildren();
  syncSound();
  if(id==='letter') {
    stage.innerHTML = `<div class="cover">
      <small>${dedication.date}</small>
      <h1>Merry Christmas</h1>
      <p>${text}</p>
      <button id="open" aria-label="拆开礼物"><span class="envelope"><span class="seal">♥</span></span></button>
      <small>轻触拆开</small>
      <footer>来自一个很喜欢你的人</footer></div>`;
    if(resumeAt) {
      const resume = textElement('button','接着上次看');
      resume.id='resume';
      resume.onclick=()=>{ music.unlock(); show(resumeAt); };
      stage.append(resume);
    }
    return;
  }
  if(art==='ticket') {
    const pair=document.createElement('div');
    pair.className='tickets';
    for(const film of dedication.movies) pair.append(textElement('div',film));
    stage.append(pair);
  }
  const words = textElement('p',text);
  words.className='words';
  stage.append(words);
  if(id==='wish'||id==='free') ornaments(id==='free');
  if(id==='end') {
    const star=textElement('button','✦');
    star.id='secret'; star.setAttribute('aria-label','回到圣诞树');
    star.onclick=next; stage.append(star);
  }
  if(seconds) stage.append(textElement('footer','轻触继续'));
}

function next() {
  if(dialog.open || opening || paused) return;
  if(!index) {
    music.unlock();
    syncSound();
    music.chime();
    opening=true;
    document.body.classList.add('opening');
    setTimeout(()=>show(1),880);
  } else if(index<pages.length-1) show(index+1);
}
stage.onclick=e=>{
  if(!index && (!e.target.closest('button') || e.target.closest('#open'))) next();
  else if(pages[index].seconds && !e.target.closest('button')) next();
};
$('#close').onclick=()=>dialog.close();
dialog.onclick=e=>{ if(e.target===dialog) dialog.close(); };
$('#pause').onclick=()=>{
  paused=!paused;
  if(tree) tree.paused=paused;
  document.body.classList.toggle('paused',paused);
  $('#pause').textContent=paused?'▶':'Ⅱ';
  $('#pause').setAttribute('aria-label',paused?'继续':'暂停');
  syncSound();
};
$('#music').onclick=()=>{
  music.muted=!music.muted;
  if(!music.muted) music.unlock();
  $('#music').classList.toggle('mute',music.muted);
  $('#music').setAttribute('aria-pressed',String(!music.muted));
  syncSound();
};
$('#full').hidden=!document.fullscreenEnabled;
$('#full').onclick=()=> (document.fullscreenElement ?
  document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(()=>{});
document.addEventListener('keydown',e=>{
  if(opening || dialog.open || e.repeat) return;
  if(e.key==='ArrowLeft' && index) show(index-1);
  if(e.key===' ' && e.target.closest('button,a')) return;
  if((e.key===' ' || e.key==='ArrowRight') && (pages[index].seconds || index===0)) next();
});
document.addEventListener('visibilitychange',()=>{ previous=0; syncSound(); });
function tick(now) {
  const dt = !previous || document.hidden || paused ? 0 : Math.min(.25,(now-previous)/1000);
  previous=now;
  const last=elapsed;
  elapsed+=dt;
  const page=pages[index];
  if(page.art==='fire' && last<.45 && elapsed>=.45) music.burst();
  if(page.id==='five' && last<2.6 && elapsed>=2.6) music.chime();
  if(dt && (index || opening)) music.play(dt,page);
  if(!paused || sky.needsPaint) sky.draw(page,elapsed,dt);
  if(page.id==='wish' && tree) {
    $('#crown').style.top=`${Math.max(6,tree.crownScreenY()*100)}%`;
  }
  if(page.seconds && elapsed>=page.seconds) next();
  requestAnimationFrame(tick);
}
show(0);
requestAnimationFrame(tick);
