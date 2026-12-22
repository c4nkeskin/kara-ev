import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { House, FLOOR_NAMES, TV_SPOTS, STAIRS } from './world/House.js';
import { ghostFaceDataURL } from './world/Textures.js';
import { Player, EYE_HEIGHT } from './player/Player.js';
import { AudioEngine } from './systems/AudioEngine.js';
import { Ghost } from './systems/Ghost.js';
import { ScareDirector } from './systems/ScareDirector.js';
import { TVSystem } from './systems/TVSystem.js';
import { HUD } from './ui/HUD.js';
import { Settings } from './core/Settings.js';
import { SaveSystem } from './core/SaveSystem.js';
import { TOTAL_KEYS, BATTERY_REFILL, TEXT } from './data/content.js';

const BURN_RANGE = 10;
const SPAWN = { floor: 0, x: 0, z: 6.4, yaw: 0, pitch: 0.015 };
const BASE_FOV = 72;

const $ = (id) => document.getElementById(id);

function fmtClock(sec) {
  const s = Math.max(0, Math.round(sec));
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, '0')}`;
}

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.state = 'title'; // title | playing | paused | caught | escaped
    this.keysFound = 0;
    this.chaseActive = false;
    this.escaping = false;
    this.banishes = 0;
    this.elapsed = 0;
    this.sitting = false;
    /** Açık olan televizyon (TV_SPOTS öğesi); kanepeden kalkarken ve uzaklaşma kontrolünde kullanılır. */
    this.tvSpot = null;
    /** Sessiz başlangıç: yeni oyunda ilk anahtar/pil alınana kadar oyun henüz başlamadı sayılır. */
    this.dormant = false;
    /** Geçici inceleme modu (F9): ev aydınlık, oyun donar. */
    this.inspect = false;
    this._hadLock = false;
    this._runId = 0;
    this._runStarted = false;
    this._removed = []; // { kind:'key'|'battery', group }
    this.takenKeys = new Set();
    this.takenBatteries = new Set();
    this.notesRead = new Set();
    this._timers = [];

    this.settings = new Settings();
    this.save = new SaveSystem();

    this._setupRenderer();
    this._setupScene();

    this.hud = new HUD();
    this.audio = new AudioEngine();
    this.house = new House(this.scene);
    this.player = new Player(this.camera, this.canvas, this.audio);
    this.player.addTo(this.scene);
    this.ghost = new Ghost(this.scene);
    this.director = new ScareDirector(this);

    this.player.onFloorChange = (floor) => {
      this.hud.showFloor(FLOOR_NAMES[floor] || '');
      this.audio.creak(0.3);
    };

    this.tv = new TVSystem(
      this.scene,
      $('css3d-layer'),
      $('tv-ui'),
      {
        onExit: () => this._onTvExit(),
        onPower: (id, on) => this.house.setTvPower(id, on),
        onZoom: (zoom) => this._onTvZoom(zoom),
        onWatched: () => {},
        isOccluded: (from, to) => this.house.isOccluded(from, to),
      },
      this.settings,
    );

    this._setupComposer();

    this.raycaster = new THREE.Raycaster();
    this.raycaster.far = 2.6;

    this._fps = { frames: 0, time: 0, value: 60, scale: 1, timer: 0 };
    this._bindEvents();
    this._bindMenu();
    this._bindSettingsUi();
    this._applyAllSettings();
    this._refreshMenu();
    // açılıştaki siyah perdeyi kaldır (menü görünür olsun)
    window.setTimeout(() => $('fade')?.classList.add('clear'), 60);

    this._lastTime = performance.now();
    this._elapsed = 0;
    this.renderer.setAnimationLoop(() => this._tick());
  }

  /* ================================================================ setup */

  _setupRenderer() {
    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    window.addEventListener('resize', () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (this.camera) {
        this.camera.aspect = w / h;
        this.camera.updateProjectionMatrix();
      }
      this.renderer.setSize(w, h);
      this.composer?.setSize(w, h);
      this.tv?.setSize(w, h);
    });
  }

  _setupScene() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x000000);
    this.scene.fog = new THREE.FogExp2(0x000000, 0.085);
    this.camera = new THREE.PerspectiveCamera(BASE_FOV, window.innerWidth / window.innerHeight, 0.05, 70);
    this.camera.position.set(0, EYE_HEIGHT, 9.4);
    this.camera.rotation.order = 'YXZ';
  }

  _setupComposer() {
    this.composer = new EffectComposer(this.renderer);
    this.composer.setPixelRatio(this.renderer.getPixelRatio());
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.42, 0.7, 0.62);
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());
  }

  /* ================================================================ events */

  _bindEvents() {
    document.addEventListener('pointerlockchange', () => {
      const locked = document.pointerLockElement === this.canvas;
      if (locked) this._hadLock = true;
      const canLook = this.state === 'playing' && !this.tv.isFocused() && !this.sitting && !this.hud.noteOpen;
      this.player.lookEnabled = locked && canLook;
      if (!locked && this.state === 'playing' && this._hadLock && canLook) {
        this._hadLock = false;
        this._openPause();
      }
    });
    document.addEventListener('pointerlockerror', () => {
      /* tarayıcı kilidi reddetti — oyun klavye ile oynanabilir kalır */
    });

    this.canvas.addEventListener('click', () => {
      if (this.state === 'playing' && !this.tv.isFocused() && !this.sitting && !this.hud.noteOpen && document.pointerLockElement !== this.canvas) {
        this._requestLock();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.code === 'F9') {
        // Geçici inceleme modu: evi tamamen aydınlık gez (F9 ile aç/kapat).
        if (this.state === 'playing') {
          e.preventDefault();
          this.toggleInspect();
        }
        return;
      }
      if (e.code === 'KeyE' && this.state === 'playing' && !this.tv.isFocused()) {
        if (this.hud.noteOpen) {
          this._closeNote();
        } else {
          this._tryInteract();
          // E ile televizyon açıldıysa aynı tuş olayı TV arayüzüne ulaşıp onu hemen
          // kapatmasın (TVSystem dinleyicisi window üzerinde).
          if (this.tv.isFocused()) e.stopPropagation();
        }
      } else if (e.code === 'Escape' && this.state === 'playing' && !this.tv.isFocused() && !this.sitting && document.pointerLockElement !== this.canvas) {
        if (this.hud.noteOpen) this._closeNote();
        else this._openPause();
      }
    });

    const pauseScreen = $('pause-screen');
    pauseScreen?.addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      this._resume();
    });
  }

  _bindMenu() {
    $('btn-continue')?.addEventListener('click', () => this._startFromSave());
    $('btn-start')?.addEventListener('click', () => this.start(false));
    $('btn-settings')?.addEventListener('click', () => this._openSettings());
    $('btn-about')?.addEventListener('click', () => $('about-screen')?.classList.remove('hidden'));
    $('about-close')?.addEventListener('click', () => $('about-screen')?.classList.add('hidden'));
    $('set-close')?.addEventListener('click', () => $('settings-screen')?.classList.add('hidden'));

    $('pause-resume')?.addEventListener('click', () => this._resume());
    $('pause-save')?.addEventListener('click', () => {
      if (this.dormant) {
        // Sessiz başlangıçta henüz kaydedilecek bir oyun yok; sadece menüye dön.
        this._toMenu();
        return;
      }
      const ok = this._saveGame(true);
      this._toMenu();
      if (!ok) this.hud.toast('Kayıt yazılamadı.', 2600);
    });
    $('pause-settings')?.addEventListener('click', () => this._openSettings());
    $('pause-quit')?.addEventListener('click', () => this._toMenu());

    $('retry-btn')?.addEventListener('click', () => this._restartFromBeginning());
    $('death-continue-btn')?.addEventListener('click', () => this._startFromSave());
    $('death-menu-btn')?.addEventListener('click', () => this._restartFromBeginning());
    $('again-btn')?.addEventListener('click', () => this._restartFromBeginning());
    $('win-menu-btn')?.addEventListener('click', () => this._restartFromBeginning());
  }

  _bindSettingsUi() {
    const s = this.settings;
    const bindRange = (id, key, fmt) => {
      const input = $(id);
      const out = $(id + '-val');
      if (!input) return;
      input.addEventListener('input', () => {
        const v = Number(input.value);
        s.set(key, v);
        if (out) out.textContent = fmt ? fmt(Number(input.value)) : String(Math.round(v));
      });
    };
    bindRange('set-master', 'master');
    bindRange('set-tv', 'tv');
    bindRange('set-sens', 'sensitivity', (v) => v.toFixed(2));

    const bindToggle = (id, key) => {
      const input = $(id);
      if (!input) return;
      input.addEventListener('change', () => s.set(key, input.checked));
    };
    bindToggle('set-adaptive', 'adaptive');
    bindToggle('set-grain', 'grain');
    bindToggle('set-invert', 'invertY');

    $('set-quality')?.addEventListener('change', (e) => s.set('quality', e.target.value));

    $('set-fullscreen')?.addEventListener('click', () => {
      try {
        if (document.fullscreenElement) document.exitFullscreen?.();
        else document.documentElement.requestFullscreen?.();
      } catch {
        /* tam ekran desteklenmiyor olabilir */
      }
    });

    s.onChange((key) => {
      this._syncSettingsUi();
      this._applySetting(key);
    });
  }

  _openSettings() {
    this._syncSettingsUi();
    $('settings-screen')?.classList.remove('hidden');
  }

  _syncSettingsUi() {
    const d = this.settings.data;
    const setRange = (id, value, fmt) => {
      const input = $(id);
      const out = $(id + '-val');
      if (input && document.activeElement !== input) input.value = String(value);
      if (out) out.textContent = fmt ? fmt(Number(value)) : String(Math.round(Number(value)));
    };
    setRange('set-master', d.master);
    setRange('set-tv', d.tv);
    setRange('set-sens', d.sensitivity, (v) => v.toFixed(2));
    const q = $('set-quality');
    if (q) q.value = d.quality;
    const a = $('set-adaptive');
    if (a) a.checked = !!d.adaptive;
    const g = $('set-grain');
    if (g) g.checked = !!d.grain;
    const inv = $('set-invert');
    if (inv) inv.checked = !!d.invertY;
  }

  _applyAllSettings() {
    this._syncSettingsUi();
    this._applySetting(null, true);
  }

  _applySetting(key = null, initial = false) {
    const s = this.settings;
    if (key === null || key === 'master') {
      try {
        this.audio.master.gain.value = 0.9 * s.masterGain;
      } catch {
        /* yok say */
      }
    }
    if (key === null || key === 'sensitivity' || key === 'invertY') {
      this.player.sensitivity = s.data.sensitivity;
      this.player.invertY = !!s.data.invertY;
    }
    if (key === null || key === 'grain') {
      document.body.classList.toggle('no-grain', !s.data.grain);
    }
    if (key === 'quality' || key === 'adaptive' || initial) {
      this._applyQuality();
    }
    if (key === 'tv') {
      /* TVSystem kendi dinleyicisiyle ses düzeyini uygular */
    }
  }

  _applyQuality() {
    const profile = this.settings.resolveProfile();
    this.profile = profile;
    const base = Math.min(window.devicePixelRatio || 1, profile.pixelRatio);
    this._basePixelRatio = base;
    this._fps.scale = 1;
    this._applyPixelRatio();
    // gölgeler
    const shadows = !!profile.shadows;
    if (this.renderer.shadowMap.enabled !== shadows) {
      this.renderer.shadowMap.enabled = shadows;
      this.scene.traverse((obj) => {
        const mat = obj.material;
        if (!mat) return;
        if (Array.isArray(mat)) mat.forEach((m) => (m.needsUpdate = true));
        else mat.needsUpdate = true;
      });
    }
    this.player.flashlight.castShadow = shadows;
    this.player.setShadowQuality(profile.shadowMap);
    if (this.bloom) this.bloom.enabled = !!profile.bloom;
  }

  _applyPixelRatio() {
    const pr = Math.max(0.5, (this._basePixelRatio || 1) * (this._fps?.scale ?? 1));
    this.renderer.setPixelRatio(pr);
    this.composer?.setPixelRatio(pr);
  }

  /* ================================================================ flow */

  _hideTitle() {
    $('title-screen')?.classList.add('hidden');
    $('settings-screen')?.classList.add('hidden');
    $('about-screen')?.classList.add('hidden');
  }

  _refreshMenu() {
    const has = this.save.has();
    $('btn-continue')?.classList.toggle('hidden', !has);
    $('death-continue-btn')?.classList.toggle('hidden', !has);
  }

  _beginPlay(fromSave) {
    const runId = ++this._runId;
    this.state = 'playing';
    this.dormant = !fromSave;
    this.inspect = false;
    this.house.setInspect(false);
    if (this.renderer) this.renderer.toneMappingExposure = 1.05;
    document.body.classList.remove('inspect');
    this.player.batteryDrain = !this.dormant;
    this._runStarted = true;
    this.chaseActive = false;
    this.escaping = false;
    this.sitting = false;
    this._hadLock = false;
    document.body.classList.remove('tv-sit');
    this.tv.setSitting(false);
    this.hud.showSitHint(false);
    this.camera.fov = BASE_FOV;
    this.camera.updateProjectionMatrix();

    this._hideTitle();
    $('pause-screen')?.classList.add('hidden');
    $('death-screen')?.classList.add('hidden');
    $('win-screen')?.classList.add('hidden');
    $('fade')?.classList.add('clear');

    this.audio.resume();
    this.audio.startAmbient();
    this.audio.setDroneIntensity(this.dormant ? 0.04 : this.keysFound >= 2 ? 0.45 : 0.1);

    this.hud.show();
    this.hud.setKeys(this.keysFound, TOTAL_KEYS);
    this.hud.setBattery(this.player.battery);
    this.hud.setBurn(0);
    this.hud.setDanger(false);
    this.hud.setPrompt(null);
    this.hud.hideNote();
    this.hud.hideJumpscare();
    this.hud.showFloor(FLOOR_NAMES[this.player.floor] || '', 3800);
    this._refreshObjective();
    this._syncDormantUi();
    this.player.enabled = true;
    this.player.lookEnabled = false;
    this._requestLock();

    // İnceleme modu kalıcıdır: açık bırakıldıysa oyun yeniden açılışta da aydınlık gelir.
    if (window.localStorage?.getItem('karaev.inspect.v1') === '1') {
      this._setInspect(true, true);
    }

    if (!fromSave) {
      this.hud.toast(TEXT.dormantToast, 5200);
    } else {
      this.hud.toast('Kaldığın yerden devam ediyorsun.', 3200);
    }
  }

  _refreshObjective() {
    if (this.inspect) {
      this.hud.setObjective('İnceleme modu — ev tamamen aydınlık');
    } else {
      this.hud.setObjective(this.escaping ? TEXT.objectiveFrontDoor : this.dormant ? TEXT.objectiveDormant : TEXT.objectiveStart);
    }
  }

  /* ---------------- geçici inceleme modu ---------------- */

  toggleInspect() {
    this._setInspect(!this.inspect);
  }

  _setInspect(on, silent = false) {
    if (this.state !== 'playing' && !silent) return;
    this.inspect = !!on;
    this.house.setInspect(this.inspect);
    document.body.classList.toggle('inspect', this.inspect);
    this.player.batteryDrain = !this.dormant && !this.inspect;
    if (this.inspect) {
      if (this.scene.fog) this.scene.fog.density = 0;
      if (this.renderer) this.renderer.toneMappingExposure = 1.45;
      this.ghost.vanish();
      this.director.stalkTimer = 1e9;
      this.audio.stopHeartbeat();
      this.audio.setSizzle(0);
      this.audio.setBreathLevel(0);
      this.audio.setDroneIntensity(0);
      this.chaseActive = false;
      this.hud.setDanger(false);
      this.hud.setBurn(0);
    } else {
      if (this.scene.fog) this.scene.fog.density = 0.085;
      if (this.renderer) this.renderer.toneMappingExposure = 1.05;
      this.audio.setDroneIntensity(this.dormant ? 0.04 : this.keysFound >= 2 ? 0.45 : 0.1);
    }
    try {
      window.localStorage?.setItem('karaev.inspect.v1', this.inspect ? '1' : '0');
    } catch {
      /* yok say */
    }
    this._refreshObjective();
    this._syncDormantUi();
    if (!silent) this.hud.toast(this.inspect ? 'İnceleme modu açık — F9 ile kapat.' : 'İnceleme modu kapalı.', 2600);
  }

  /** Sessiz başlangıçta HUD ve duraklatma ekranı metinlerini duruma uydurur. */
  _syncDormantUi() {
    document.body.classList.toggle('dormant', this.dormant);
    const save = $('pause-save');
    if (save) save.textContent = this.dormant ? 'Menüye Dön' : 'Kaydet ve Ana Menü';
    const sub = document.querySelector('#pause-screen .pause-sub');
    if (sub) sub.textContent = this.dormant ? 'Ev hâlâ sessiz.' : 'Karanlık seni bekliyor.';
    const hint = $('objective-hint');
    if (hint) hint.textContent = this.inspect ? 'F9 ile normal karanlığa dön' : this.dormant ? TEXT.dormantHint : '';
  }

  /** İlk anahtar ya da pil alındığında sessiz başlangıçtan asıl oyuna geç. */
  _awaken() {
    if (!this.dormant) return false;
    this.dormant = false;
    this.player.batteryDrain = true;
    this.elapsed = 0;
    this._refreshObjective();
    this._syncDormantUi();
    this.hud.flash('#1a0d04', 0.35, 260);
    this.audio.thump(0.45);
    this.audio.setDroneIntensity(0.2);
    return true;
  }

  /** Yeni oyun: dünyayı başlangıç durumuna döndürür. */
  _resetRun() {
    this._clearTimers();
    this.ghost.vanish();
    this.director = new ScareDirector(this);
    this.house.setBlackout(false);
    // toplanmış anahtar ve pilleri geri koy
    for (const r of this._removed) {
      const g = r.group;
      this.scene.add(g);
      if (r.kind === 'key' && !this.house.keys.includes(g)) this.house.keys.push(g);
      g.traverse((o) => {
        if (o.userData?.interact?.group === g && !this.house.interactables.includes(o)) {
          this.house.interactables.push(o);
        }
      });
    }
    this._removed = [];
    this.takenKeys.clear();
    this.takenBatteries.clear();
    this.notesRead.clear();
    this.keysFound = 0;
    this.banishes = 0;
    this.elapsed = 0;
    this.chaseActive = false;
    this.escaping = false;
    this.audio.stopHeartbeat();
    this.audio.stopChaseMusic();
    this.audio.setBreathLevel(0);
    this.audio.setSizzle(0);
    this.player.battery = 100;
    this.player.flashlightOn = true;
    this.player.burning = false;
    this.player.batteryDrain = true;
    this.dormant = false;
    this.player.reset(SPAWN.floor, SPAWN.x, SPAWN.z, SPAWN.yaw, SPAWN.pitch);
  }

  /** Yeni oyun başlat (menüdeki "Yeni Oyun"). */
  start() {
    if (this.tv.isFocused()) this.tv.exit();
    this._resetRun();
    this._beginPlay(false);
  }

  _startFromSave() {
    const data = this.save.read();
    if (!data) {
      this.start();
      return;
    }
    if (this.tv.isFocused()) this.tv.exit();
    this._resetRun();
    // kayıtta toplanmış eşyaları kaldır
    const keys = new Set(Array.isArray(data.takenKeys) ? data.takenKeys : []);
    const seen = new Set();
    for (const mesh of [...this.house.interactables]) {
      const info = mesh.userData?.interact;
      if (!info) continue;
      if (info.type === 'key' && keys.has(info.id) && !seen.has(info.group)) {
        seen.add(info.group);
        this.house.removeKey(info.group);
        this._removed.push({ kind: 'key', group: info.group });
        this.takenKeys.add(info.id);
      }
    }
    const bats = new Set(Array.isArray(data.takenBatteries) ? data.takenBatteries : []);
    seen.clear();
    for (const mesh of [...this.house.interactables]) {
      const info = mesh.userData?.interact;
      if (!info) continue;
      if (info.type === 'battery' && bats.has(info.id) && !seen.has(info.group)) {
        seen.add(info.group);
        this.house.removeBattery(info.group);
        this._removed.push({ kind: 'battery', group: info.group });
        this.takenBatteries.add(info.id);
      }
    }
    this.notesRead = new Set(Array.isArray(data.notesRead) ? data.notesRead : []);
    this.keysFound = Math.min(TOTAL_KEYS - 1, this.takenKeys.size);
    this.banishes = Math.max(0, Math.floor(Number(data.banishes) || 0));
    this.elapsed = Math.max(0, Number(data.elapsed) || 0);
    this.player.battery = Math.max(1, Math.min(100, Number.isFinite(data.battery) ? data.battery : 100));
    const floor = Math.max(0, Math.min(2, Math.floor(Number(data.floor) || 0)));
    this.player.reset(floor, Number(data.x) || 0, Number(data.z) || 6.4, Number(data.yaw) || 0, Number(data.pitch) || 0);
    if (this.keysFound >= 2) this.director.stalkTimer = 8 + Math.random() * 6;
    this._beginPlay(true);
  }

  _serialize() {
    // Basamakların ortasında kaydedilirse oyuncuyu merdivenin alt ucundaki sahanlığa yaz
    // (devam edince havada/asılı kalmasın).
    let floor = this.player.floor;
    let px = this.player.position.x;
    let pz = this.player.position.z;
    if (this.player.stair) {
      const s = this.player.stair.s;
      floor = s.fromFloor;
      px = s.arriveDown.x;
      pz = s.arriveDown.z;
    }
    return {
      floor,
      x: Number(px.toFixed(3)),
      z: Number(pz.toFixed(3)),
      yaw: Number(this.player.yaw.toFixed(4)),
      pitch: Number(this.player.pitch.toFixed(4)),
      keysFound: this.keysFound,
      takenKeys: [...this.takenKeys],
      takenBatteries: [...this.takenBatteries],
      notesRead: [...this.notesRead],
      battery: Number(this.player.battery.toFixed(1)),
      elapsed: Number(this.elapsed.toFixed(1)),
      banishes: this.banishes,
    };
  }

  _saveGame(silent = false) {
    if (this.state === 'title' || this.state === 'escaped' || this.dormant || this.inspect) return false;
    if (this.sitting) this._setSitting(false);
    const ok = this.save.write(this._serialize());
    this._refreshMenu();
    if (!silent) this.hud.toast(ok ? 'Oyun kaydedildi.' : 'Kayıt yazılamadı.', 2400);
    return ok;
  }

  _toMenu() {
    this._clearTimers();
    if (this.tv.isFocused()) this.tv.exitQuiet?.();
    this._exitTvState();
    this.state = 'title';
    this.dormant = false;
    if (this.inspect) {
      this.inspect = false;
      this.house.setInspect(false);
      if (this.scene.fog) this.scene.fog.density = 0.085;
      if (this.renderer) this.renderer.toneMappingExposure = 1.05;
      try {
        window.localStorage?.setItem('karaev.inspect.v1', '0');
      } catch {
        /* yok say */
      }
    }
    document.body.classList.remove('inspect');
    this.player.batteryDrain = true;
    document.body.classList.remove('dormant');
    this.player.enabled = false;
    this.player.lookEnabled = false;
    this.player.clearKeys();
    this.audio.stopHeartbeat();
    this.audio.stopChaseMusic();
    this.audio.setBreathLevel(0);
    this.audio.setSizzle(0);
    if (document.pointerLockElement === this.canvas) document.exitPointerLock?.();
    this._hadLock = false;
    $('pause-screen')?.classList.add('hidden');
    $('death-screen')?.classList.add('hidden');
    $('win-screen')?.classList.add('hidden');
    $('settings-screen')?.classList.add('hidden');
    $('title-screen')?.classList.remove('hidden');
    this.hud.hide();
    this.hud.setDanger(false);
    this.hud.setPrompt(null);
    this.hud.setBurn(0);
    this.ghost.vanish();
    this.house.setBlackout(false);
    this._refreshMenu();
    // menü arka planında kamera girişe baksın
    this.camera.fov = BASE_FOV;
    this.camera.updateProjectionMatrix();
  }

  _restartFromBeginning() {
    this._clearTimers();
    if (this.tv.isFocused()) this.tv.exitQuiet?.();
    this._toMenu();
  }

  /* ---------------- timers ---------------- */

  _after(ms, runId, fn) {
    const id = window.setTimeout(() => {
      if (runId !== this._runId || this.state !== 'playing') return;
      try {
        fn();
      } catch (err) {
        console.warn('[oyun] zamanlayıcı hatası', err);
      }
    }, ms);
    this._timers.push(id);
    return id;
  }

  _clearTimers() {
    for (const id of this._timers) window.clearTimeout(id);
    this._timers = [];
    this._runId++;
  }

  /* ---------------- pause ---------------- */

  _openPause() {
    if (this.state !== 'playing' || this.tv.isFocused()) return;
    if (this.hud.noteOpen) this._closeNote();
    if (this.sitting) this._setSitting(false);
    this.state = 'paused';
    this.player.enabled = false;
    this.player.lookEnabled = false;
    this.player.clearKeys();
    this.hud.setPrompt(null);
    $('pause-screen')?.classList.remove('hidden');
    if (document.pointerLockElement === this.canvas) document.exitPointerLock?.();
    this._hadLock = false;
    this.audio.setSizzle(0);
  }

  _resume() {
    if (this.state !== 'paused') return;
    $('pause-screen')?.classList.add('hidden');
    $('settings-screen')?.classList.add('hidden');
    this.state = 'playing';
    this.player.enabled = !this.hud.noteOpen;
    this.player.lookEnabled = false;
    this._requestLock();
  }

  _requestLock() {
    if (this.state !== 'playing' || this.tv.isFocused() || this.sitting) return;
    try {
      const p = this.canvas.requestPointerLock?.();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } catch {
      /* yok say */
    }
  }

  /* ================================================================ note */

  _closeNote() {
    this.hud.hideNote();
    this.player.enabled = this.state === 'playing' && !this.sitting && !this.tv.isFocused();
  }

  /* ================================================================ TV */

  _enterTv(spot = this.tv.focusedSpot() || TV_SPOTS[0]) {
    if (!spot) return;
    this.audio.click();
    this._hadLock = false;
    if (document.pointerLockElement === this.canvas) document.exitPointerLock?.();
    // TV arayüzü açıkken klavye (URL yazma, boşluk, oklar) oyuncuyu oynatmasın
    this.player.enabled = false;
    this.player.lookEnabled = false;
    this.player.clearKeys();
    this.hud.setPrompt(null);
    this.tvSpot = spot;
    this.tv.enter(spot.id);
  }

  _onTvExit() {
    if (this.sitting) this._setSitting(false);
    this.tv.setSitting(false);
    this.hud.showSitHint(false);
    this.tvSpot = null;
    if (this.state === 'playing') {
      this.player.enabled = true;
      // ESC ile çıkışta işaretçi kilidi hemen istenirse tarayıcı bunu ESC'nin
      // kilidi bırakma davranışıyla karıştırıp anında açabiliyor (oyun duraklıyordu).
      // Kısa bir gecikmeyle, tuş bırakıldıktan sonra kilitle.
      window.setTimeout(() => {
        if (this.state === 'playing' && !this.tv.isFocused() && !this.sitting && document.pointerLockElement !== this.canvas) {
          this._requestLock();
        }
      }, 220);
    }
  }

  _exitTvState() {
    if (this.sitting) this._setSitting(false);
    this.tv.setSitting(false);
    this.hud.showSitHint(false);
    this.tvSpot = null;
  }

  /**
   * Kanepe/yatağın kendisiyle etkileşim: ilgili televizyonu açar ve doğrudan oturma/izleme
   * moduna geçirir. Panelde düğme ya da klavye kısayolu yoktur; tek yol eşyaya E ile bakmaktır.
   */
  _sitOnSeat(info) {
    if (this.state !== 'playing') return;
    const spot = TV_SPOTS.find((t) => t.id === info.tvId);
    if (!spot || this.player.floor !== spot.floor) return;
    if (this.sitting) return;
    this._enterTv(spot);
    this._setSitting(true);
  }

  /**
   * Otururken kamerayı tam olarak televizyon ekranının merkezine kilitler; yakınlaştırma
   * seviyesi TV'nin açısal boyuna göre FOV'u belirler. Böylece zoom yapınca görüntü
   * kameradaki başka bir noktaya değil, doğrudan televizyona doğru büyür ve ekran hep ortada kalır.
   */
  _applySitView(spot) {
    if (!spot) return;
    const sit = spot.sit;
    const dx = spot.x - sit.x;
    const dy = spot.y - sit.y;
    const dz = spot.z - sit.z;
    const flat = Math.hypot(dx, dz);
    const dist = Math.hypot(dx, dy, dz);
    const yaw = Math.atan2(-dx, -dz);
    const pitch = Math.atan2(dy, flat);
    const zoom = this.tv.getZoom?.() || 1;
    const ZOOM_MAX = 2.2;
    // TV'nin dikey açısal yüksekliği. Zoom, doğrudan TV'nin görüş alanını ne kadar
    // kaplayacağını belirler: 1×'te oturma noktasının varsayılan FOV'u, 2,2×'te TV
    // yüksekliğin %95'i (en-boy oranı 16:9 olduğu için genişlik de %95'in altında kalır).
    const tvAngle = 2 * Math.atan(spot.screenH / 2 / Math.max(0.5, dist));
    const baseCoverage = tvAngle / ((sit.fov * Math.PI) / 180);
    const maxCoverage = 0.95;
    const coverage = zoom >= 1
      ? baseCoverage + (maxCoverage - baseCoverage) * Math.min(1, (zoom - 1) / (ZOOM_MAX - 1))
      : baseCoverage * zoom;
    const fov = Math.max(14, Math.min(68, ((tvAngle / Math.max(0.08, coverage)) * 180) / Math.PI));
    if (this.sitting) {
      this.player.yaw = yaw;
      this.player.pitch = pitch;
      this.camera.rotation.order = 'YXZ';
      this.camera.rotation.y = yaw;
      this.camera.rotation.x = pitch;
    }
    this.camera.fov = fov;
    this.camera.updateProjectionMatrix();
  }

  /** Sol taraftaki dikey yakınlaştırma menüsünden gelen yeni seviye. */
  _onTvZoom() {
    if (!this.sitting) return;
    this._applySitView(this.tvSpot || this.tv.focusedSpot());
  }

  _setSitting(on) {
    if (on === this.sitting) return;
    const spot = this.tvSpot || this.tv.focusedSpot();
    if (!spot) return;
    const sit = spot.sit;
    const stand = spot.standPos;
    if (on) {
      this._sitLeaveText = spot.id === 'servant' ? 'Yataktan kalktın.' : 'Kanepeden kalktın.';
      this.sitting = true;
      this._flashBeforeSit = this.player.flashlightOn;
      this.player.flashlightOn = false;
      this.player.burning = false;
      this.player.sitAt(sit.x, sit.y, sit.z, sit.yaw, sit.pitch);
      this._applySitView(spot);
      document.body.classList.add('tv-sit');
      this.tv.setSitting(true);
      this.hud.showSitHint(true, spot.id === 'servant' ? 'Yataktan kalk' : 'Kanepeden kalk');
      this.hud.setPrompt(null);
      this.player.enabled = false;
      this.player.lookEnabled = false;
    } else {
      this.sitting = false;
      if (this.player.battery > 0 && this._flashBeforeSit !== false) this.player.flashlightOn = true;
      this.player.standAt(stand.x, stand.z);
      this.player.yaw = stand.yaw;
      this.player.pitch = 0.02;
      this.camera.fov = BASE_FOV;
      this.camera.updateProjectionMatrix();
      document.body.classList.remove('tv-sit');
      this.tv.setSitting(false);
      this.hud.showSitHint(false);
      // TV arayüzü hâlâ açıksa oyuncu kalkmış olsa da hareket etmesin
      this.player.enabled = this.state === 'playing' && !this.hud.noteOpen && !this.tv.isFocused();
    }
  }

  /* ================================================================ capture / escape */

  _onCaught() {
    if (this.state !== 'playing') return;
    this.state = 'caught';
    this._clearTimers();
    if (this.tv.isFocused()) this.tv.exitQuiet?.();
    this._exitTvState();
    this.player.enabled = false;
    this.player.lookEnabled = false;
    this.player.clearKeys();
    this.hud.setPrompt(null);
    if (document.pointerLockElement === this.canvas) document.exitPointerLock?.();
    this._hadLock = false;
    this.audio.scream();
    this.audio.stopHeartbeat();
    this.audio.stopChaseMusic();
    this.audio.setBreathLevel(0);
    this.audio.setSizzle(0);
    this.hud.jumpscare(ghostFaceDataURL());
    this.hud.shake();
    const runId = this._runId;
    window.setTimeout(() => {
      if (runId !== this._runId) return;
      this.hud.hideJumpscare();
      this.hud.hide();
      this.hud.setDanger(false);
      this._refreshMenu();
      $('death-screen')?.classList.remove('hidden');
    }, 1500);
  }

  _onEscaped() {
    if (this.state !== 'playing') return;
    this.state = 'escaped';
    this._clearTimers();
    if (this.tv.isFocused()) this.tv.exitQuiet?.();
    this._exitTvState();
    this.player.enabled = false;
    this.player.lookEnabled = false;
    this.player.clearKeys();
    this.hud.setPrompt(null);
    this.audio.stopHeartbeat();
    this.audio.stopChaseMusic();
    this.audio.setBreathLevel(0);
    this.audio.setSizzle(0);
    this.audio.setDroneIntensity(0);
    if (document.pointerLockElement === this.canvas) document.exitPointerLock?.();
    this._hadLock = false;

    const seconds = Math.max(0, Math.round(this.elapsed));
    const isBest = this.save.submitBest(seconds);
    const best = this.save.bestTime();
    this.save.clear();
    this._refreshMenu();

    const banishLine =
      this.banishes > 0 ? `<br/>Onu el fenerinle ${this.banishes} kez geri püskürttün.` : '';
    const bestLine = best !== null ? `<br/>${isBest ? 'Yeni en iyi süre!' : 'En iyi süre:'} ${fmtClock(best)}` : '';
    const stats = $('win-stats');
    if (stats) {
      stats.innerHTML = `Beş anahtarı da buldun ve karanlıktan çıktın.${banishLine}<br/>Evde geçen süre: ${fmtClock(seconds)}${bestLine}`;
    }
    this.hud.hide();
    this.hud.setDanger(false);
    $('win-screen')?.classList.remove('hidden');
  }

  /* ================================================================ interaction */

  _lookTarget() {
    this.raycaster.setFromCamera(new THREE.Vector2(0, 0), this.camera);
    const hits = this.raycaster.intersectObjects(this.house.interactables, false);
    return hits.length ? hits[0].object : null;
  }

  _tryInteract() {
    const hit = this._lookTarget();
    if (!hit) return;
    const info = hit.userData.interact;
    if (!info) return;
    // İnceleme modunda eşya toplanmaz; oyun başlatılmaz.
    if (this.inspect && (info.type === 'key' || info.type === 'battery')) return;
    switch (info.type) {
      case 'key':
        this._takeKey(info);
        break;
      case 'battery':
        if (!info.group) break;
        const awoke = this._awaken();
        this.house.removeBattery(info.group);
        this._removed.push({ kind: 'battery', group: info.group });
        this.takenBatteries.add(info.id);
        this.player.addBattery(BATTERY_REFILL);
        this.audio.batteryPickup();
        this.hud.toast(awoke ? `${TEXT.dormantAwake} ${TEXT.batteryTaken}` : TEXT.batteryTaken, awoke ? 4200 : undefined);
        this._saveGame(true);
        break;
      case 'note':
        this.audio.click();
        this.notesRead.add(info.id);
        this.hud.showNote(info.title, info.text);
        this.player.enabled = false;
        this.player.clearKeys();
        break;
      case 'door':
        this.audio.doorCreak();
        info.door.toggle();
        break;
      case 'frontdoor':
        if (this.keysFound >= TOTAL_KEYS) {
          this.audio.unlock();
          info.door.setOpen(true, 1.4);
          this.escaping = true;
          this.hud.setObjective(TEXT.objectiveFrontDoor);
          this.hud.toast('Kapı açıldı. Koş!', 2600);
        } else {
          this.audio.lockedRattle();
          this.hud.toast(TEXT.keyLocked(this.keysFound), 3200);
        }
        break;
      case 'seat':
        this._sitOnSeat(info);
        break;
      case 'tv': {
        const spot = TV_SPOTS.find((t) => t.id === info.tvId) ?? TV_SPOTS[0];
        const p = this.camera.position;
        const d = Math.hypot(p.x - spot.x, p.z - spot.z);
        if (this.player.floor !== spot.floor || d > spot.range + 0.15) {
          this.hud.toast(TEXT.tvTooFar, 2200);
          this.audio.click();
        } else {
          this._enterTv(spot);
        }
        break;
      }
      default:
        break;
    }
  }

  _takeKey(info) {
    if (!info.group) return;
    const awoke = this._awaken();
    const wake = awoke ? `${TEXT.dormantAwake} ` : '';
    this.house.removeKey(info.group);
    this._removed.push({ kind: 'key', group: info.group });
    this.takenKeys.add(info.id);
    this.keysFound++;
    this.audio.pickup();
    this.hud.setKeys(this.keysFound, TOTAL_KEYS);
    this.hud.flash('#211a08', 0.3, 120);

    if (info.id === 'f0-study') this.director.studyKeyScare();

    if (this.keysFound >= TOTAL_KEYS) {
      this._beginFinale();
    } else {
      this._saveGame(true);
      if (this.keysFound === 2) {
        this.hud.toast(wake + TEXT.keyTwo, 3600);
        this.audio.setDroneIntensity(0.45);
        this.audio.growl();
      } else if (this.keysFound === 4) {
        this.hud.toast(wake + TEXT.keyFour, 3800);
        this.audio.setDroneIntensity(0.3);
      } else {
        this.hud.toast(wake + TEXT.keyTaken(TOTAL_KEYS - this.keysFound), awoke ? 4200 : 3000);
        this.audio.setDroneIntensity(this.keysFound >= 2 ? 0.3 : 0.2);
      }
    }
  }

  _beginFinale() {
    const runId = this._runId;
    this.hud.toast(TEXT.finaleToast, 3400);
    this.hud.setObjective(TEXT.objectiveFrontDoor);
    this.hud.setKeys(this.keysFound, TOTAL_KEYS);
    this.ghost.vanish();
    this._after(1400, runId, () => {
      this.house.setBlackout(true);
      this.player.flashlightFlicker(1.6);
      this.audio.staticBurst(0.35);
    });
    this._after(2600, runId, () => {
      if (this.state !== 'playing') return;
      this.audio.scream();
      this.hud.flash('#300000', 0.65, 260);
      this.hud.shake();
      this.hud.setDanger(true);
      this.audio.setDroneIntensity(1);
      this.audio.startHeartbeat(96);
      this.audio.startChaseMusic();
      this.chaseActive = true;
      const p = this.player.position;
      const floor = this.player.floor;
      // koridorda, oyuncunun uzak tarafında belirir
      const spawn = new THREE.Vector3(p.x < 0 ? 6.5 : -6.5, 0, 2.6);
      this.ghost.startChase(spawn, floor);
    });
  }

  /* ================================================================ combat */

  _updateBurn(dt) {
    let burning = false;
    if (this.ghost.engaged && this.player.beamActive && this.ghost.floor === this.player.floor) {
      const head = this.ghost.getHeadPosition(this._tmpHead || (this._tmpHead = new THREE.Vector3()));
      const toGhost = head.sub(this.camera.position);
      const dist = toGhost.length();
      if (dist < BURN_RANGE) {
        const forward = new THREE.Vector3(0, 0, -1).applyEuler(this.camera.rotation);
        const angle = forward.angleTo(toGhost.normalize());
        if (angle < 0.22 + 0.9 / Math.max(dist, 1)) burning = true;
      }
    }
    this.player.burning = burning;
    if (burning) {
      const result = this.ghost.applyBurn(dt);
      this.audio.setSizzle(0.5 + this.ghost.burnMeter * 0.5);
      this.hud.setBurn(this.ghost.burnMeter);
      if (result === 'banished') {
        this.banishes++;
        this.audio.banishShriek();
        this.hud.flash('#cfd8ee', 0.5, 300);
        this.hud.shake();
        this.hud.setBurn(0);
        this.audio.setSizzle(0);
        this.audio.setBreathLevel(0);
        if (this.chaseActive) {
          this.hud.toast(TEXT.banishChase, 2800);
        } else {
          this.hud.toast(TEXT.banishStalk, 2800);
          this.hud.setDanger(false);
        }
      }
    } else {
      this.ghost.stopBurn();
      this.audio.setSizzle(0);
      this.hud.setBurn(this.ghost.engaged ? this.ghost.burnMeter : 0);
    }
  }

  /* ================================================================ main loop */

  _tick() {
    const now = performance.now();
    const dt = Math.min(Math.max(0, (now - this._lastTime) / 1000), 0.05);
    this._lastTime = now;
    this._elapsed += dt;
    const t = this._elapsed;

    this.house.update(dt, t);

    if (this.state === 'playing') {
      if (!this.dormant && !this.inspect) this.elapsed += dt;
      if (this.player.enabled) this.player.update(dt, this.house.getColliders(this.player.floor));
      else this.player.update(dt, []);

      // Sessiz başlangıçta ve inceleme modunda gerilim, hayalet ve yakma kapalıdır.
      if (!this.dormant && !this.inspect) {
        this.director.update(dt, this.player);
        const caught = this.ghost.update(dt, this.player, t);
        if (caught) this._onCaught();
      }

      if (this.state === 'playing') {
        if (!this.dormant && !this.inspect) this._updateBurn(dt);
        this.hud.setBattery(this.player.battery);

        // yaklaştıkça nefes sesi
        if (this.ghost.engaged) {
          const d = this.ghost.distanceTo(this.player);
          this.audio.setBreathLevel(THREE.MathUtils.clamp(1.3 - d / 9, 0, 1));
          this.hud.setDanger(true);
        } else {
          this.audio.setBreathLevel(0);
          if (!this.chaseActive) this.hud.setDanger(false);
        }

        // kalp atışı hızı mesafeye göre
        if (this.chaseActive && this.ghost.mode !== 'hidden') {
          const d = this.ghost.distanceTo(this.player);
          this.audio.startHeartbeat(Math.round(THREE.MathUtils.clamp(160 - d * 9, 88, 160) / 8) * 8);
        }

        const tvSpot = this.tv.focusedSpot() || this.tvSpot;
        // kanepede/yatakta izlerken hayalet aynı kata yaklaşırsa kalk
        if (this.sitting && tvSpot && this.ghost.engaged && this.ghost.floor === tvSpot.floor && this.ghost.distanceTo(this.player) < 4.4) {
          this.tv.exit();
          this.hud.toast(TEXT.tvGhost, 2800);
        }

        // TV arayüzü açıkken oyuncu TV'den uzaklaşırsa kapat
        if (this.tv.isFocused() && !this.sitting && tvSpot) {
          const p = this.camera.position;
          const d = Math.hypot(p.x - tvSpot.x, p.z - tvSpot.z);
          if (this.player.floor !== tvSpot.floor || d > tvSpot.range + 0.45) {
            this.tv.exit();
            this.hud.toast(TEXT.tvAway, 2400);
          }
        }

        // etkileşim ipucu
        if (!this.hud.noteOpen && !this.tv.isFocused() && !this.sitting) {
          const target = this._lookTarget();
          if (target) {
            const info = target.userData.interact;
            const type = info?.type;
            this.hud.setPrompt(
              this.inspect && (type === 'key' || type === 'battery')
                ? null
                : type === 'key'
                ? 'Anahtarı al'
                : type === 'battery'
                  ? 'Pilleri al'
                  : type === 'note'
                    ? 'Oku'
                    : type === 'frontdoor'
                      ? this.keysFound >= TOTAL_KEYS
                        ? 'Ön kapıyı aç'
                        : 'Ön kapı'
                      : type === 'tv'
                        ? TEXT.tvHint
                        : type === 'seat'
                          ? info.seat === 'bed'
                            ? 'Yatakta TV izle'
                            : 'Kanepede TV izle'
                        : type === 'door'
                          ? TEXT.door
                          : null,
            );
          } else {
            this.hud.setPrompt(null);
          }
        } else {
          this.hud.setPrompt(null);
        }

        // kaçış: açık ön kapının eşiğine ulaş (kapı z=10'da; evin sınırı 9.8)
        if (this.escaping && this.player.position.z > 9.3 && Math.abs(this.player.position.x) < 1.0) {
          this._onEscaped();
        }
      }
    } else if (this.state === 'title') {
      // menü arka planı: girişe doğru hafif süzülen kamera
      const bob = Math.sin(t * 0.35) * 0.04;
      this.camera.position.set(Math.sin(t * 0.16) * 0.5, EYE_HEIGHT + bob, 9.0);
      this.camera.rotation.set(0.02, Math.sin(t * 0.11) * 0.12, 0);
    }

    this.tv.tick(dt, this.camera);
    this._updateAdaptive(dt);
    this.composer.render();
  }

  _updateAdaptive(dt) {
    const f = this._fps;
    f.frames++;
    f.time += dt;
    if (f.time >= 1.0) {
      f.value = f.frames / f.time;
      f.frames = 0;
      f.time = 0;
    }
    if (this.state !== 'playing' || !this.settings.data.adaptive) return;
    f.timer += dt;
    if (f.timer < 2.5) return;
    f.timer = 0;
    let changed = false;
    if (f.value > 0 && f.value < 42 && f.scale > 0.58) {
      f.scale = Math.max(0.55, f.scale - 0.12);
      changed = true;
    } else if (f.value > 57 && f.scale < 1) {
      f.scale = Math.min(1, f.scale + 0.06);
      changed = true;
    }
    if (changed) this._applyPixelRatio();
  }

  /* ================================================================ debug */

  debugTeleport(floor, x, z, yaw = 0, pitch = 0) {
    if (this.tv.isFocused()) this.tv.exitQuiet?.();
    this._exitTvState();
    this.player.reset(Math.max(0, Math.min(2, floor)), x, z, yaw, pitch);
    this.camera.fov = BASE_FOV;
    this.camera.updateProjectionMatrix();
    this.hud.showFloor(FLOOR_NAMES[this.player.floor] || '', 2400);
  }

  debugLook(on = true) {
    this.player.lookEnabled = !!on;
  }

  debugState() {
    return {
      state: this.state,
      dormant: this.dormant,
      inspect: this.inspect,
      floor: this.player.floor,
      x: Number(this.player.position.x.toFixed(2)),
      y: Number(this.camera.position.y.toFixed(2)),
      z: Number(this.player.position.z.toFixed(2)),
      yaw: Number(this.player.yaw.toFixed(3)),
      keysFound: this.keysFound,
      chaseActive: this.chaseActive,
      escaping: this.escaping,
      banishes: this.banishes,
      elapsed: Number(this.elapsed.toFixed(1)),
      sitting: this.sitting,
      stair: this.player.stair ? { id: this.player.stair.s.id, dir: this.player.stair.dir, y: Number(this.player.stairY.toFixed(2)) } : null,
      battery: Number(this.player.battery.toFixed(1)),
      flashlightOn: this.player.flashlightOn,
      ghost: { mode: this.ghost.mode, floor: this.ghost.floor, x: Number(this.ghost.group.position.x.toFixed(2)), z: Number(this.ghost.group.position.z.toFixed(2)) },
      fps: Number(this._fps.value.toFixed(1)),
      pixelRatio: Number(this.renderer.getPixelRatio().toFixed(2)),
      interactables: this.house.interactables.length,
      tv: this.tv.getDebugState(),
    };
  }
}

export { TOTAL_KEYS, BATTERY_REFILL, STAIRS };
