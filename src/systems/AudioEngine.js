/**
 * Kara Ev ses motoru — gerçek kayıtlı sesler (Freesound, CC0) + Web Audio işleme.
 *
 * Tüm sesler `public/audio/` altındaki MP3 dosyalarından yüklenir; Web Audio API
 * ile konumsal (stereo pan), mesafeye göre azalan, hafif kilise yankılı (convolver)
 * ve üst üste bindirilebilir biçimde çalınır. Kayıt listesi ve lisanslar
 * `public/audio/CREDITS.txt` dosyasındadır.
 */
const FILES = {
  amb_wind: 'amb_wind',
  amb_rain: 'amb_rain',
  amb_drone: 'amb_drone',
  footstep_1: 'footstep_1',
  footstep_2: 'footstep_2',
  floor_creak: 'floor_creak',
  house_creak: 'house_creak',
  door_creak: 'door_creak',
  door_slam: 'door_slam',
  thump: 'thump',
  whisper: 'whisper',
  scream: 'scream',
  banish: 'banish',
  growl: 'growl',
  heartbeat: 'heartbeat',
  chair_scrape: 'chair_scrape',
  pickup: 'pickup',
  battery: 'battery',
  click: 'click',
  unlock: 'unlock',
  locked: 'locked',
  static: 'static',
  sizzle: 'sizzle',
  chase_music: 'chase_music',
  stinger: 'stinger',
  breath: 'breath',
  thunder: 'thunder',
};

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export class AudioEngine {
  constructor() {
    this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.9;
    const comp = this.ctx.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.knee.value = 14;
    comp.ratio.value = 6;
    comp.attack.value = 0.004;
    comp.release.value = 0.22;
    this.master.connect(comp);
    comp.connect(this.ctx.destination);

    // Ortak yankı (eski, boş ev hissi): sentetik, 2 sn'de sönen dürtü yanıtı
    this.reverb = this.ctx.createConvolver();
    this.reverb.buffer = this._makeImpulse(2.1, 2.6);
    const reverbOut = this.ctx.createGain();
    reverbOut.gain.value = 0.5;
    this.reverb.connect(reverbOut);
    reverbOut.connect(this.master);

    this.buffers = Object.create(null);
    this._ambientOn = false;
    this._beds = null;
    this._breathGain = null;
    this._sizzleGain = null;
    this._heart = null;
    this._heartBpm = 0;
    this._chase = null;
    this._droneLevel = 0;
    this._sizzleLevel = 0;
    this._breathLevel = 0;
    this._base = new URL('audio/', document.baseURI).href;
    this.loaded = this._loadAll();
  }

  resume() {
    if (this.ctx.state === 'suspended') {
      try {
        this.ctx.resume();
      } catch {
        /* yok say */
      }
    }
  }
  get now() { return this.ctx.currentTime; }

  /* ================= dosya yükleme ================= */

  async _loadAll() {
    const entries = Object.entries(FILES);
    await Promise.allSettled(
      entries.map(async ([name, file]) => {
        try {
          const res = await fetch(this._base + file + '.mp3');
          if (!res.ok) throw new Error('HTTP ' + res.status);
          const raw = await res.arrayBuffer();
          const buf = await this.ctx.decodeAudioData(raw);
          this.buffers[name] = buf;
        } catch (err) {
          console.warn('[ses] yüklenemedi:', file, err?.message || err);
        }
      }),
    );
    this._onLoaded();
  }

  _onLoaded() {
    if (this._ambientOn) this._startBeds();
    if (this._heartBpm) this._startHeart(this._heartBpm);
    if (this._wantBreath != null) this._applyBreath();
    if (this._wantSizzle != null) this._applySizzle();
  }

  _makeImpulse(seconds, decay) {
    const len = Math.floor(this.ctx.sampleRate * seconds);
    const buf = this.ctx.createBuffer(2, len, this.ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
    return buf;
  }

  /* ================= ortak çalma yardımcıları ================= */

  _route(node, pan = 0, wet = 0.18) {
    let out = node;
    if (pan) {
      const p = this.ctx.createStereoPanner();
      p.pan.value = clamp(pan, -1, 1);
      node.connect(p);
      out = p;
    }
    out.connect(this.master);
    if (wet > 0) {
      const send = this.ctx.createGain();
      send.gain.value = wet;
      out.connect(send);
      send.connect(this.reverb);
    }
  }

  /**
   * Tek seferlik gerçek ses çalar. Kayıt henüz yüklenmediyse sessizce döner.
   * opts: volume, rate, pan, wet, offset, duration, attack, release, when
   */
  _play(name, opts = {}) {
    const buf = this.buffers[name];
    if (!buf) return null;
    const { volume = 1, rate = 1, pan = 0, wet = 0.18, offset = 0, attack = 0.004, release = 0.07, when = 0 } = opts;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = clamp(rate, 0.4, 3.5);
    const off = clamp(offset, 0, Math.max(0, buf.duration - 0.02));
    const maxDur = Math.max(0.03, (buf.duration - off) / src.playbackRate.value);
    const dur = Math.min(opts.duration ?? maxDur, maxDur);
    const t0 = this.now + Math.max(0, when);

    const g = this.ctx.createGain();
    const peak = Math.max(0.0002, volume);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(peak, t0 + Math.min(attack, dur * 0.5));
    if (dur > attack + release + 0.02) {
      g.gain.setValueAtTime(peak, t0 + dur - release);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    } else {
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    }
    src.connect(g);
    this._route(g, pan, wet);
    src.start(t0, off);
    try {
      src.stop(t0 + dur + 0.03);
    } catch {
      /* yok say */
    }
    return src;
  }

  _loop(name, { volume = 0.2, pan = 0, wet = 0.15, filter = null, rate = 1 } = {}) {
    const buf = this.buffers[name];
    if (!buf) return null;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    src.playbackRate.value = rate;
    const g = this.ctx.createGain();
    g.gain.value = volume;
    let tail = src;
    if (filter) {
      const f = this.ctx.createBiquadFilter();
      f.type = filter.type || 'lowpass';
      f.frequency.value = filter.freq || 800;
      if (filter.q) f.Q.value = filter.q;
      src.connect(f);
      tail = f;
    }
    tail.connect(g);
    this._route(g, pan, wet);
    src.start();
    return { src, gain: g };
  }

  /* ================= kalıcı katmanlar ================= */

  startAmbient() {
    if (this._ambientOn) return;
    this._ambientOn = true;
    this._startBeds();
  }

  _startBeds() {
    if (this._beds || !this._ambientOn || !this.buffers.amb_wind) return;
    const t = this.now;
    const wind = this._loop('amb_wind', { volume: 0.0001, wet: 0.22, filter: { type: 'bandpass', freq: 420, q: 0.7 } });
    const rain = this._loop('amb_rain', { volume: 0.0001, wet: 0.08, filter: { type: 'highpass', freq: 700 } });
    const drone = this._loop('amb_drone', { volume: 0.0001, wet: 0.1, filter: { type: 'lowpass', freq: 560, q: 0.4 } });
    const ramp = (node, from, to, secs) => {
      if (!node) return;
      node.gain.cancelScheduledValues(t);
      node.gain.setValueAtTime(from, t);
      node.gain.linearRampToValueAtTime(to, t + secs);
    };
    ramp(wind?.gain, 0.0001, 0.075, 4);
    ramp(rain?.gain, 0.0001, 0.06, 5);
    ramp(drone?.gain, 0.0001, 0.028 + this._droneLevel * 0.125, 6);
    this._beds = { wind, rain, drone };
    // Nefes ve yanma tıslama döngüleri (seviyeleri 0'dan başlar)
    const br = this._loop('breath', { volume: 0.0001, wet: 0.3, filter: { type: 'lowpass', freq: 1500 } });
    this._breathGain = br?.gain || null;
    const sz = this._loop('sizzle', { volume: 0.0001, wet: 0.15, filter: { type: 'highpass', freq: 1100 } });
    this._sizzleGain = sz?.gain || null;
    this._applyBreath();
    this._applySizzle();
  }

  _rampTo(gainNode, value, secs = 0.4) {
    if (!gainNode) return;
    const t = this.now;
    const g = gainNode.gain;
    try {
      g.cancelScheduledValues(t);
      g.setValueAtTime(Math.max(0.0001, g.value), t);
      g.linearRampToValueAtTime(Math.max(0.0001, value), t + secs);
    } catch {
      g.value = value;
    }
  }

  setDroneIntensity(level) { // 0..1
    this._droneLevel = clamp(level, 0, 1);
    if (!this._beds) return;
    this._rampTo(this._beds.drone?.gain, 0.028 + this._droneLevel * 0.125, 1.6);
    this._rampTo(this._beds.wind?.gain, 0.06 + this._droneLevel * 0.05, 1.6);
  }

  /* ----- hayaletin nefesi (yakınlığa göre) ----- */

  setBreathLevel(level) { // 0..1
    this._wantBreath = clamp(level, 0, 1);
    this._applyBreath();
  }

  _applyBreath() {
    if (!this._breathGain) return;
    this._rampTo(this._breathGain, 0.0001 + (this._wantBreath || 0) * 0.2, 0.28);
  }

  /* ----- fener ışığıyla yanma tıslama ----- */

  setSizzle(level) { // 0..1
    this._wantSizzle = clamp(level, 0, 1);
    this._applySizzle();
  }

  _applySizzle() {
    if (!this._sizzleGain) return;
    this._rampTo(this._sizzleGain, 0.0001 + (this._wantSizzle || 0) * 0.17, 0.1);
  }

  /* ----- kalp atışı ----- */

  startHeartbeat(bpm = 80) {
    this._heartBpm = bpm;
    if (this._heart && this._heartBpm === bpm) return;
    this._startHeart(bpm);
  }

  _startHeart(bpm) {
    if (!this.buffers.heartbeat) return;
    if (this._heart) {
      try {
        this._heart.src.stop();
      } catch {
        /* yok say */
      }
      this._heart = null;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = this.buffers.heartbeat;
    src.loop = true;
    src.playbackRate.value = clamp(bpm / 73, 0.82, 2.3);
    const g = this.ctx.createGain();
    g.gain.value = 0.62;
    src.connect(g);
    this._route(g, 0, 0.04);
    src.start();
    this._heart = { src, gain: g, bpm };
  }

  stopHeartbeat(clearBpm = true) {
    if (clearBpm) this._heartBpm = 0;
    if (this._heart) {
      try {
        this._heart.src.stop();
      } catch {
        /* yok say */
      }
      this._heart = null;
    }
  }

  /* ----- kovalama müziği (gerçek kayıt, döngü) ----- */

  startChaseMusic() {
    if (this._chase || !this.buffers.chase_music) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.buffers.chase_music;
    src.loop = true;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, this.now);
    g.gain.linearRampToValueAtTime(0.5, this.now + 0.35);
    src.connect(g);
    this._route(g, 0, 0.22);
    src.start();
    this._chase = { src, gain: g };
  }

  stopChaseMusic() {
    if (!this._chase) return;
    const c = this._chase;
    this._chase = null;
    try {
      const t = this.now;
      c.gain.gain.cancelScheduledValues(t);
      c.gain.gain.setValueAtTime(Math.max(0.0001, c.gain.gain.value), t);
      c.gain.gain.linearRampToValueAtTime(0.0001, t + 0.3);
      c.src.stop(t + 0.35);
    } catch {
      /* yok say */
    }
  }

  /* ================= tek seferlik sesler ================= */

  footstep(running = false, pan = 0) {
    const name = Math.random() < 0.5 ? 'footstep_1' : 'footstep_2';
    this._play(name, {
      volume: (running ? 0.62 : 0.42) * (0.85 + Math.random() * 0.25),
      rate: 0.9 + Math.random() * 0.22,
      pan,
      wet: 0.1,
      attack: 0.002,
      release: 0.03,
    });
    if (Math.random() < (running ? 0.14 : 0.1)) {
      this._play('floor_creak', {
        volume: 0.34,
        rate: 0.85 + Math.random() * 0.3,
        pan,
        wet: 0.16,
        offset: 0.02,
        duration: 0.65,
      });
    }
  }

  creak(vol = 0.4) {
    this._play(Math.random() < 0.6 ? 'house_creak' : 'floor_creak', {
      volume: clamp(vol, 0.1, 1) * 0.55,
      rate: 0.72 + Math.random() * 0.3,
      pan: Math.random() * 1.2 - 0.6,
      wet: 0.3,
      offset: Math.random() * 0.25,
      duration: 1.7,
      attack: 0.03,
      release: 0.25,
    });
  }

  doorCreak() {
    this._play('door_creak', { volume: 0.62, rate: 0.88 + Math.random() * 0.14, wet: 0.32, offset: 0.02, duration: 2.15, attack: 0.02, release: 0.2 });
  }

  thump(vol = 0.5) {
    this._play('thump', { volume: clamp(vol, 0.05, 1) * 1.15, rate: 0.85 + Math.random() * 0.15, wet: 0.2, attack: 0.003, release: 0.12 });
  }

  slam() {
    this._play('door_slam', { volume: 0.85, rate: 0.92 + Math.random() * 0.1, wet: 0.34, attack: 0.002, release: 0.1 });
    this._play('thump', { volume: 0.5, rate: 0.8, wet: 0.2, attack: 0.003, release: 0.1 });
  }

  whisper(pan = 0) {
    this._play('whisper', {
      volume: 0.58,
      rate: 0.9 + Math.random() * 0.16,
      pan,
      wet: 0.55,
      offset: 0.4 + Math.random() * 0.6,
      duration: 2.3,
      attack: 0.25,
      release: 0.5,
    });
  }

  stinger(intensity = 1) {
    this._play('stinger', {
      volume: clamp(0.72 * intensity, 0.1, 1),
      rate: 0.94 + Math.random() * 0.1,
      wet: 0.32,
      offset: 0.65,
      duration: 2.8,
      attack: 0.01,
      release: 0.4,
    });
  }

  scream() {
    this._play('scream', { volume: 0.95, rate: 0.97, wet: 0.42, offset: 0.15, duration: 2.7, attack: 0.01, release: 0.5 });
    this._play('thump', { volume: 0.65, rate: 0.8, wet: 0.2, attack: 0.003, release: 0.12 });
    this._play('stinger', { volume: 0.65, wet: 0.3, offset: 0.65, duration: 2.4, attack: 0.01, release: 0.4 });
  }

  /** Hayaletin ışıktan kaçarken çıkardığı düşen, yenilmiş çığlık. */
  banishShriek() {
    this._play('banish', { volume: 0.82, rate: 1.12, wet: 0.5, attack: 0.006, release: 0.25 });
    this._play('sizzle', { volume: 0.35, rate: 1.3, wet: 0.3, offset: 0.05, duration: 1.3, attack: 0.02, release: 0.5 });
  }

  /** Takip başlarken alçak, boğuk hırıltı. */
  growl() {
    this._play('growl', { volume: 0.8, rate: 0.82, wet: 0.38, offset: 0, duration: 2.1, attack: 0.08, release: 0.4 });
  }

  /** Uzaktan veya yakından gök gürültüsü; şimşek parlamasıyla aynı gecikmede çağır. */
  thunder(delay = 0.8, loud = false) {
    this._play('thunder', {
      volume: loud ? 0.8 : 0.5,
      rate: loud ? 1.0 : 0.86,
      wet: 0.24,
      offset: 0.45,
      duration: loud ? 5.2 : 7.6,
      attack: loud ? 0.015 : 0.35,
      release: loud ? 0.8 : 1.6,
      when: delay,
    });
  }

  staticBurst(vol = 0.25) {
    this._play('static', {
      volume: clamp(vol, 0.05, 1) * 1.1,
      rate: 1.0,
      wet: 0.12,
      offset: Math.random() * 1.5,
      duration: 0.55,
      attack: 0.006,
      release: 0.2,
    });
  }

  pickup() {
    this._play('pickup', { volume: 0.85, wet: 0.32, offset: 0.42, duration: 0.92, attack: 0.004, release: 0.2 });
  }

  batteryPickup() {
    this._play('battery', { volume: 0.8, wet: 0.14, offset: 0.4, duration: 0.56, attack: 0.002, release: 0.08 });
    this._play('click', { volume: 0.42, wet: 0.08, offset: 0.2, duration: 0.14, attack: 0.002, release: 0.04 });
  }

  click() {
    this._play('click', { volume: 0.55, wet: 0.06, offset: 0.2, duration: 0.14, attack: 0.002, release: 0.03 });
  }

  lockedRattle() {
    this._play('locked', { volume: 0.72, wet: 0.16, offset: 0.45, duration: 1.75, attack: 0.004, release: 0.18 });
    this._play('thump', { volume: 0.22, wet: 0.12, attack: 0.003, release: 0.1, when: 0.12 });
  }

  unlock() {
    this._play('unlock', { volume: 0.72, wet: 0.2, offset: 0.0, duration: 2.0, attack: 0.01, release: 0.35 });
    this._play('pickup', { volume: 0.35, wet: 0.25, offset: 0.42, duration: 0.85, attack: 0.004, release: 0.2, when: 0.2 });
  }

  chairScrape() {
    this._play('chair_scrape', { volume: 0.78, rate: 0.92, wet: 0.24, offset: 0.1, duration: 2.4, attack: 0.03, release: 0.28 });
  }
}
