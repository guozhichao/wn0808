import './story.css';
import { pages } from './content.js';
import { Sky } from './sky.js';
import { Music } from './music.js';
import { couplePose, pageTime, songTime } from './cinema.js';
import { drawCouple } from './couple.js';
import { enterFullscreen, exitFullscreen, getFullscreenElement } from '../ui/MobileLandscape.js';

// Vite 网页版引用音频资源，单文件离线构建自动内嵌。
const tracks=import.meta.glob(['/1.mp3','./感激遇到你.{mp3,m4a,ogg,wav}'],{
  eager:true,query:'?url',import:'default',
});
const trackUrl=tracks['/1.mp3'] ?? Object.values(tracks)[0];

export function attachStory(tree, controls, sound) {
  const crown=document.createElement('button');
  crown.id='crown';
  crown.hidden=true;
  crown.title='重播我们的故事';
  crown.setAttribute('aria-label',crown.title);
  const dialog=document.createElement('dialog');
  dialog.className='story';
  dialog.setAttribute('aria-label','我们的故事');
  dialog.innerHTML=`
    <canvas aria-hidden="true"></canvas>
    <main aria-live="polite"></main>
    <nav>
      <button data-pause aria-label="暂停">Ⅱ</button>
      <button data-music aria-label="音乐">♫</button>
      <button data-fullscreen aria-label="全屏">
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path/></svg>
      </button>
      <button data-close aria-label="返回圣诞树">×</button>
    </nav>
    <button data-start-audio hidden>轻触开启音乐</button>
    <span role="status" hidden></span>`;
  document.body.append(crown,dialog);
  const stage=dialog.querySelector('main');
  const pause=dialog.querySelector('[data-pause]');
  const mute=dialog.querySelector('[data-music]');
  const startAudio=dialog.querySelector('[data-start-audio]');
  const full=dialog.querySelector('[data-fullscreen]');
  const notice=dialog.querySelector('[role=status]');
  let noticeTimer;
  function syncFullscreen() {
    const active=Boolean(getFullscreenElement());
    const label=active?'退出全屏':'全屏';
    full.title=`${label} (F)`;
    full.setAttribute('aria-label',label);
    full.querySelector('path').setAttribute('d',active
      ? 'M3 9H9V3M15 3V9H21M21 15H15V21M9 21V15H3'
      : 'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15');
    notice.hidden=true;
  }
  full.onclick=async()=>{
    enableAudio();
    const ok=await (getFullscreenElement()?exitFullscreen():enterFullscreen());
    if(!ok) {
      notice.textContent='当前浏览器无法切换全屏';
      notice.hidden=false;
      clearTimeout(noticeTimer);
      noticeTimer=setTimeout(()=>{ notice.hidden=true; },2500);
    }
  };
  document.addEventListener('fullscreenchange',syncFullscreen);
  document.addEventListener('webkitfullscreenchange',syncFullscreen);
  const music=new Music();
  let song=trackUrl ? new Audio(trackUrl) : null;
  let sky, index, elapsed, previous, paused, frame;
  let silentPosition=0;

  function fallback() {
    song?.pause();
    song=null;
    startAudio.hidden=true;
    if(dialog.open) {
      music.unlock();
      syncSound();
    }
  }
  if(song) song.onerror=fallback;

  function followCrown() {
    crown.hidden=!tree.introCompleted || tree.mode!=='TREE' || tree.photoFireworks.playing ||
      controls.plainFireworksActive || tree.fireworkCountdown || dialog.open;
    if(!crown.hidden) {
      const y=Math.max(.06,Math.min(.94,tree.crownScreenY()));
      crown.style.top=`${y*100}%`;
    }
    requestAnimationFrame(followCrown);
  }
  followCrown();

  function syncSound() {
    const playing=dialog.open && !paused && !document.hidden;
    music.volume(playing && !song ? .75 : 0);
    if(song) {
      song.muted=music.muted;
      if(!playing) song.pause();
      else if(startAudio.hidden && song.paused && !song.ended) {
        song.play().catch(error=>{
          if(error.name==='NotAllowedError' && song && dialog.open) {
            // 自动播放受限时让故事先走，首次轻触从当前进度接入歌曲。
            silentPosition=song.currentTime;
            startAudio.hidden=false;
            mute.setAttribute('aria-pressed','false');
          } else if(error.name!=='AbortError') fallback();
        });
      }
    }
    mute.setAttribute('aria-pressed',String(!music.muted && startAudio.hidden));
  }

  function enableAudio() {
    if(!song || startAudio.hidden) return;
    startAudio.hidden=true;
    song.currentTime=silentPosition;
    music.muted=false;
    syncSound();
  }
  startAudio.onclick=enableAudio;

  function show(i) {
    if(i>=pages.length) { dialog.close(); return; }
    index=i;
    elapsed=0;
    const page=pages[i];
    sky.set(page);
    dialog.dataset.page=page.id;
    dialog.dataset.art=page.art;
    dialog.style.removeProperty('opacity');
    stage.replaceChildren();
    if(page.text) {
      const words=document.createElement('p');
      words.textContent=page.text;
      stage.append(words);
    }
    draw(page,0);
  }

  function jump(i) {
    if(song && pages[i]) {
      if(!Number.isFinite(song.duration)) return;
      silentPosition=song.currentTime=songTime(pages[i],song.duration);
    }
    show(i);
  }

  function draw(page,dt) {
    const pose=couplePose(page,elapsed);
    // 在星光聚拢时预先绘制完整的树，避免淡入空白画布或再次播放生长动画。
    tree.paused=paused || pose.gather===0;
    sky.draw(page,elapsed,dt,pose);
    drawCouple(sky,pose,tree.crownScreenY());
    if(page.id==='kiss') {
      stage.style.opacity=String(1-pose.dissolve);
      if(pose.reveal) dialog.style.opacity=String(1-pose.reveal);
    } else {
      stage.style.removeProperty('opacity');
    }
  }

  function tick(now) {
    if(!dialog.open) return;
    const dt=previous && !paused && !document.hidden ? Math.min(.25,(now-previous)/1000) : 0;
    previous=now;
    const page=pages[index];
    const last=elapsed;
    if(song) {
      if(song.ended) { dialog.close(); return; }
      if(dt && Number.isFinite(song.duration) && song.duration>0) {
        if(!startAudio.hidden) {
          silentPosition+=dt;
          if(silentPosition>=song.duration) { dialog.close(); return; }
        }
        elapsed=pageTime(page,startAudio.hidden?song.currentTime:silentPosition,song.duration);
      }
    } else {
      elapsed+=dt;
      if(page.art==='fire' && last<.45 && elapsed>=.45) music.burst();
      if(page.id==='kiss' && [5,8.5,14.7].some(t=>last<t && elapsed>=t)) music.chime();
      if(dt) music.play(dt,page);
    }
    if(dt || sky.needsPaint) draw(page,dt);
    if(elapsed>=page.seconds) {
      if(index===pages.length-1 && song && startAudio.hidden && !song.ended) {
        sound.continueStorySong(song);
      }
      show(index+1);
    }
    if(dialog.open) frame=requestAnimationFrame(tick);
  }

  function setPaused(value) {
    paused=value;
    if(paused) tree.paused=true;
    dialog.classList.toggle('paused',value);
    pause.textContent=value?'▶':'Ⅱ';
    pause.setAttribute('aria-label',value?'继续':'暂停');
    syncSound();
  }

  function playStory() {
    sound.stopStorySong();
    controls.cancelIntroPoetry();
    tree.paused=true;
    sound.setPageHidden(true);
    startAudio.hidden=true;
    silentPosition=0;
    music.muted=!sound.enabled;
    if(song) song.currentTime=0;
    else music.unlock();
    syncFullscreen();
    dialog.showModal();
    if(!sky) sky=new Sky(dialog.querySelector('canvas'));
    else sky.resize();
    previous=0;
    paused=false;
    show(0);
    setPaused(false);
    if(!song) music.chime();
    frame=requestAnimationFrame(tick);
  }
  crown.onclick=playStory;
  dialog.onclose=()=>{
    cancelAnimationFrame(frame);
    if(!sound.storySong) syncSound();
    tree.paused=false;
    sound.setPageHidden(document.hidden);
    if(!document.hidden) sound.unlock({fromGesture:false});
  };
  dialog.querySelector('[data-close]').onclick=()=>dialog.close();
  pause.onclick=()=>setPaused(!paused);
  mute.onclick=()=>{
    if(!startAudio.hidden) return enableAudio();
    music.muted=!music.muted;
    syncSound();
  };
  stage.onclick=()=>{
    if(!startAudio.hidden) return enableAudio();
    if(!paused) jump(index+1);
  };
  dialog.onkeydown=e=>{
    e.stopPropagation();
    if(e.repeat) return;
    if(e.key.toLowerCase()==='f' && !e.ctrlKey && !e.metaKey && !e.altKey) full.click();
    if(e.key==='ArrowLeft') jump(Math.max(0,index-1));
    if(e.key==='ArrowRight') jump(index+1);
  };
  document.addEventListener('visibilitychange',()=>{
    previous=0;
    if(dialog.open) syncSound();
  });
  playStory();
}
