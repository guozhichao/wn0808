// 在拆信手势中启动，按画面时间触发音符，不依赖网络音源。
export class Music {
  muted = false;
  beat = 0;
  next = 0;

  unlock() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    try {
      if (!this.ctx) {
        this.ctx = new Audio();
        this.bus = this.ctx.createGain();
        this.bus.connect(this.ctx.destination);
      }
      this.ctx.resume().catch(() => {});
    } catch { this.ctx = null; }
  }

  volume(value) {
    if (this.bus) this.bus.gain.setTargetAtTime(this.muted ? 0 : value, this.ctx.currentTime, .12);
  }

  chime() {
    if (!this.ctx || this.muted) return;
    for(const note of [72,76,79,86]) this.tone(note,.06,2.6);
  }

  burst() {
    if(!this.ctx || this.muted) return;
    const c=this.ctx;
    const noise=c.createBuffer(1,Math.floor(c.sampleRate*.95),c.sampleRate);
    const data=noise.getChannelData(0);
    for(let i=0;i<data.length;i++) data[i]=(Math.random()*2-1)*Math.exp(-6*i/data.length);
    const source=c.createBufferSource(),filter=c.createBiquadFilter(),gain=c.createGain();
    filter.frequency.value=560;
    gain.gain.value=.32;
    source.buffer=noise;
    source.connect(filter).connect(gain).connect(this.bus);
    source.start();
    this.tone(35,.09,1);
  }

  tone(note, strength, length, type = 'sine') {
    const c = this.ctx;
    const osc = c.createOscillator(), env = c.createGain();
    osc.type = type;
    osc.frequency.value = 440 * 2 ** ((note - 69) / 12);
    const now = c.currentTime;
    env.gain.setValueAtTime(0, now);
    env.gain.linearRampToValueAtTime(strength, now + .028);
    env.gain.exponentialRampToValueAtTime(.0001, now + length);
    osc.connect(env).connect(this.bus);
    osc.start();
    osc.stop(now + length);
  }

  play(dt, page) {
    if (!this.ctx || this.muted) return;
    this.next -= dt;
    if (this.next > 0) return;
    const bright = ['fire','tree'].includes(page.art);
    this.next = bright ? .36 : .52;
    const b = this.beat++ % 32;
    const root = [48,43,45,41][Math.floor(b / 8)];
    const note = [64,67,72,76,74,72,67,64,62,67,71,74,76,74,71,67,
      64,69,72,76,79,76,72,69,65,69,72,74,72,69,67,64][b];
    if (b % 4 === 0) {
      this.tone(root,.08,3.8);
      this.tone(root+7,.036,3.2,'triangle');
    }
    this.tone(note,.11,2.4);
    this.tone(note+12,bright ? .04 : .014,1.2);
  }
}
