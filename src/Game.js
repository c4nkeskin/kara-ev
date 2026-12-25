import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { House, TV_SPOTS, STAIRS, FLOOR_H } from './world/House.js';
import { ghostFaceDataURL } from './world/Textures.js';
import { Player, EYE_HEIGHT } from './player/Player.js';
import { AudioEngine } from './systems/AudioEngine.js';
import { Ghost } from './systems/Ghost.js';
import { ScareDirector } from './systems/ScareDirector.js';
import { TVSystem } from './systems/TVSystem.js';
import { HUD } from './ui/HUD.js';
import { Settings } from './core/Settings.js';
import { SaveSystem } from './core/SaveSystem.js';
import { TOTAL_KEYS, BATTERY_REFILL, TEXT, tf, setLanguage, getFloorLabels, getNote, applyStaticI18n } from './data/content.js';
import { DEFAULT_GHOST_PROFILE, getGhostProfile, pickGhostProfile } from './data/ghostProfiles.js';
import { TITLE_SHOTS } from './data/titleShots.js';

const BURN_RANGE = 10;
const SPAWN = { floor: 0, x: 0, z: 6.4, yaw: 0, pitch: 0.015 };
const BASE_FOV = 72;
const TITLE_HOLD = 6.5; // saniye: her oda ekranda ne kadar kalır
const TITLE_FADE_OUT = 0.9; // saniye: siyaha kararma (CSS geçişi 0.85 sn)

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
    this._hadLock = false;
    this._runId = 0;
    this._runStarted = false;
    this._removed = []; // { kind:'key'|'battery', group }
    this.takenKeys = new Set();
    this.takenBatteries = new Set();
    this.notesRead = new Set();
    this._openNoteId = null;
    this.ghostProfile = DEFAULT_GHOST_PROFILE;
    this._lastGhostProfileId = null;
    this._timers = [];
    /** Ana ekran oda turu durumu. */
    this.titleShots = TITLE_SHOTS;
    this._titleShot = -1;
    this._titleRoom = null;
    this._titleTimer = 0;
    this._titleSwitching = false;
    this._titleSwitchTimer = 0;

    this.settings = new Settings();
    setLanguage(this.settings.data.language);
    applyStaticI18n();
    this.save = new SaveSystem();

    this._setupRenderer();
    this._setupScene();

    this.hud = new HUD();
    this.audio = new AudioEngine();
    this.house = new House(this.scene);
    this.player = new Player(this.camera, this.canvas, this.audio);
    this.player.addTo(this.scene);
    this.ghost = new Ghost(this.scene);
    this.ghost.setProfile(this.ghostProfile);
    this.ghost.onTeleport = () => {
      this.audio.staticBurst(0.18);
      this.player.flashlightFlicker(0.3);
    };
    this.director = new ScareDirector(this);

    this.player.onFloorChange = (floor) => {
      this.hud.showFloor(getFloorLabels()[floor] || '');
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
    // Her karede yeni nesne üretmemek için yeniden kullanılan geçici vektörler
    this._lookNdc = new THREE.Vector2(0, 0);
    this._tmpFwd = new THREE.Vector3();

    this._fps = { frames: 0, time: 0, value: 60, scale: 1, timer: 0 };
    this._bindEvents();
    this._bindMenu();
    this._bindSettingsUi();
    this._applyAllSettings();
    this._refreshMenu();
    this.house.setTitleLighting(true);
    this._startTitleTour();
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
      if (e.code === 'KeyE' && this.state === 'playing' && !this.tv.isFocused()) {
        if (this.hud.noteOpen) {
          this._closeNote();
        } else {
          this._tryInteract();
          // E ile televizyon açıldıysa aynı tuş olayı TV arayüzüne ulaşıp onu hemen
          // kapatmasın (TVSystem dinleyicisi window üzerinde).
          if (this.tv.isFocused()) e.stopPropagation();
        }
      } else if (e.code === 'Escape' && !e.repeat) {
        if (this.state === 'playing' && !this.tv.isFocused() && !this.sitting && document.pointerLockElement !== this.canvas) {
          if (this.hud.noteOpen) this._closeNote();
          else this._openPause();
        } else if (this.state === 'paused') {
          // ESC ile duraklatma aç/kapa: ayarlar açıksa önce onu kapat, değilse oyuna dön.
          e.preventDefault();
          const settingsOpen = !$('settings-screen')?.classList.contains('hidden');
          if (settingsOpen) $('settings-screen')?.classList.add('hidden');
          else this._resume();
        }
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
    $('btn-controls')?.addEventListener('click', () => $('controls-screen')?.classList.remove('hidden'));
    $('btn-settings')?.addEventListener('click', () => this._openSettings());
    $('btn-about')?.addEventListener('click', () => $('about-screen')?.classList.remove('hidden'));
    $('btn-quit')?.addEventListener('click', () => {
      if (window.desktop?.isDesktop) window.desktop.quit();
    });
    $('controls-close')?.addEventListener('click', () => $('controls-screen')?.classList.add('hidden'));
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
      if (!ok) this.hud.toast(tf('saveFailed'), 2600);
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
    bindToggle('set-reduced-motion', 'reducedMotion');
    bindToggle('set-low-flash', 'lowFlash');
    bindToggle('set-large-text', 'largeText');

    $('set-language')?.addEventListener('change', (e) => s.set('language', e.target.value));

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
    const rm = $('set-reduced-motion');
    if (rm) rm.checked = !!d.reducedMotion;
    const lf = $('set-low-flash');
    if (lf) lf.checked = !!d.lowFlash;
    const lt = $('set-large-text');
    if (lt) lt.checked = !!d.largeText;
    const lang = $('set-language');
    if (lang && document.activeElement !== lang) lang.value = d.language === 'en' ? 'en' : 'tr';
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
    if (key === null || key === 'reducedMotion' || key === 'lowFlash' || key === 'largeText') {
      document.body.classList.toggle('reduce-motion', !!s.data.reducedMotion);
      document.body.classList.toggle('low-flash', !!s.data.lowFlash);
      document.body.classList.toggle('large-text', !!s.data.largeText);
      if (this.hud) {
        this.hud.reducedMotion = !!s.data.reducedMotion;
        this.hud.lowFlash = !!s.data.lowFlash;
      }
    }
    if (key === 'language') {
      setLanguage(s.data.language);
      applyStaticI18n();
      this._refreshLanguageUi();
    }
    if (key === 'quality' || key === 'adaptive' || initial) {
      this._applyQuality();
    }
    if (key === 'tv') {
      /* TVSystem kendi dinleyicisiyle ses düzeyini uygular */
    }
  }

  _refreshLanguageUi() {
    applyStaticI18n();
    this.hud?.refreshLanguage?.();
    this._refreshObjective();
    this._syncDormantUi();
    if (this._openNoteId) {
      const n = getNote(this._openNoteId);
      if (n) this.hud.showNote(n.title, n.text);
    }
    this.tv?.refreshLanguage?.();
    if (this.sitting) {
      this.hud.showSitHint(true, tf(this._sitSpotId === 'servant' ? 'sitHintBed' : 'sitHintSofa'));
    }
    if (this.state === 'playing' && !this.dormant) {
      this.hud.showFloor(getFloorLabels()[this.player.floor] || '', 2400);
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
    $('controls-screen')?.classList.add('hidden');
    $('notes-screen')?.classList.add('hidden');
  }

  _refreshMenu() {
    const has = this.save.has();
    $('btn-continue')?.classList.toggle('hidden', !has);
    $('death-continue-btn')?.classList.toggle('hidden', !has);
    $('btn-quit')?.classList.toggle('hidden', !window.desktop?.isDesktop);
  }

  _beginPlay(fromSave) {
    const runId = ++this._runId;
    this.house.setTitleLighting(false);
    $('title-fade')?.classList.remove('on');
    this._titleShot = -1;
    this.state = 'playing';
    this.dormant = !fromSave;
    if (this.renderer) this.renderer.toneMappingExposure = 1.05;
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
    this.hud.showFloor(getFloorLabels()[this.player.floor] || '', 3800);
    this._refreshObjective();
    this._syncDormantUi();
    this.player.enabled = true;
    this.player.lookEnabled = false;
    this._requestLock();

    if (!fromSave) {
      this.hud.toast(TEXT.dormantToast, 5200);
    } else {
      this.hud.toast(tf('resumed'), 3200);
    }
  }

  _refreshObjective() {
    this.hud.setObjective(this.escaping ? TEXT.objectiveFrontDoor : this.dormant ? TEXT.objectiveDormant : TEXT.objectiveStart);
  }

  /** Sessiz başlangıçta HUD ve duraklatma ekranı metinlerini duruma uydurur. */
  _syncDormantUi() {
    document.body.classList.toggle('dormant', this.dormant);
    this.house.setDormantLighting(this.state === 'playing' && this.dormant);
    const save = $('pause-save');
    if (save) save.textContent = this.dormant ? tf('pauseSaveDormant') : tf('pauseSave');
    const sub = document.querySelector('#pause-screen .pause-sub');
    if (sub) sub.textContent = this.dormant ? tf('pauseSubDormant') : tf('pauseSub');
    const hint = $('objective-hint');
    if (hint) hint.textContent = this.dormant ? TEXT.dormantHint : '';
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
    this._after(2400, this._runId, () => {
      if (this.state === 'playing' && !this.chaseActive && !this.dormant) {
        this.hud.toast(tf('profileReveal', tf(this.ghostProfile.nameKey)), 3400);
      }
    });
    return true;
  }

  /** Yeni oyun: dünyayı başlangıç durumuna döndürür. */
  _resetRun(profileId = null) {
    this._clearTimers();
    this._setGhostNear(false);
    this._ghostDist = Infinity;
    this._nearCueTimer = 0;
    this.ghost.vanish();
    const chosen = (profileId && getGhostProfile(profileId)) || pickGhostProfile(this._lastGhostProfileId);
    this.ghostProfile = chosen;
    this._lastGhostProfileId = chosen.id;
    this.ghost.setProfile(chosen);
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
    if (this._removed.length) this.house.invalidateLookCache();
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
    this._resetRun(data.ghostProfile);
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
      ghostProfile: this.ghostProfile?.id || DEFAULT_GHOST_PROFILE.id,
    };
  }

  _saveGame(silent = false) {
    if (this.state === 'title' || this.state === 'escaped' || this.dormant) return false;
    if (this.sitting) this._setSitting(false);
    const ok = this.save.write(this._serialize());
    this._refreshMenu();
    if (!silent) this.hud.toast(ok ? tf('saveOk') : tf('saveFailed'), 2400);
    return ok;
  }

  _toMenu() {
    this._clearTimers();
    if (this.tv.isFocused()) this.tv.exitQuiet?.();
    this._exitTvState();
    this.state = 'title';
    this.dormant = false;
    this.player.batteryDrain = true;
    this._setGhostNear(false);
    document.body.classList.remove('dormant');
    this.house.setDormantLighting(false);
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
    $('about-screen')?.classList.add('hidden');
    $('controls-screen')?.classList.add('hidden');
    $('notes-screen')?.classList.add('hidden');
    $('title-screen')?.classList.remove('hidden');
    this.house.setTitleLighting(true);
    this._startTitleTour();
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

  /** Hayalet çok yakındayken ekran kenarlarını soğuk bir tülle karartır. */
  _setGhostNear(on) {
    const next = !!on;
    if (this._ghostNear === next) return;
    this._ghostNear = next;
    document.body.classList.toggle('ghost-near', next);
  }

  /** Yakınlık atmosferi: kenar karartma, hırıltı/fısıltı ipuçları. */
  _updateGhostNear(dt) {
    const g = this.ghost;
    const near = g.engaged && !this.dormant && g.floor === this.player.floor && this._ghostDist < 3.7;
    this._setGhostNear(near);
    this._nearCueTimer = Math.max(0, (this._nearCueTimer || 0) - dt);
    if (near && !g.burning && this._nearCueTimer <= 0) {
      this._nearCueTimer = 2.4 + Math.random() * 2.4;
      if (Math.random() < 0.55) this.audio.growl();
      else this.audio.whisper((Math.random() - 0.5) * 1.3);
    }
  }

  /* ---------------- pause ---------------- */

  _openPause() {
    if (this.state !== 'playing' || this.tv.isFocused()) return;
    if (this.hud.noteOpen) this._closeNote();
    if (this.sitting) this._setSitting(false);
    this.state = 'paused';
    this._setGhostNear(false);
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
    $('notes-screen')?.classList.add('hidden');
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
    this._openNoteId = null;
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
      this._sitLeaveText = spot.id === 'servant' ? tf('sitLeaveBed') : tf('sitLeaveSofa');
      this.sitting = true;
      this._flashBeforeSit = this.player.flashlightOn;
      this.player.flashlightOn = false;
      this.player.burning = false;
      this.player.sitAt(sit.x, sit.y, sit.z, sit.yaw, sit.pitch);
      this._applySitView(spot);
      document.body.classList.add('tv-sit');
      this.tv.setSitting(true);
      this._sitSpotId = spot.id;
      this.hud.showSitHint(true, tf(spot.id === 'servant' ? 'sitHintBed' : 'sitHintSofa'));
      this.hud.setPrompt(null);
      this.player.enabled = false;
      this.player.lookEnabled = false;
    } else {
      this.sitting = false;
      this._sitSpotId = null;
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
    this._setGhostNear(false);
    // 0.17 sn sessizlik: kalp düşer, sonra çığlık ve sarsıntı gelir
    this.audio.stopHeartbeat();
    this.audio.stopChaseMusic();
    this.audio.setBreathLevel(0);
    this.audio.setSizzle(0);
    this.audio.thump(0.8);
    this.hud.jumpscare(ghostFaceDataURL());
    const runId = this._runId;
    const screamId = window.setTimeout(() => {
      if (runId !== this._runId || this.state !== 'caught') return;
      this.audio.scream();
      this.hud.shake();
    }, 170);
    this._timers.push(screamId);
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
    this._setGhostNear(false);
    this._ghostDist = Infinity;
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

    const banishLine = this.banishes > 0 ? tf('winBanish', this.banishes) : '';
    const bestLine = best !== null ? `<br/>${isBest ? tf('winBestNew') : tf('winBest')} ${fmtClock(best)}` : '';
    const stats = $('win-stats');
    if (stats) {
      stats.innerHTML = tf('winBody', banishLine, fmtClock(seconds), bestLine);
    }
    this.hud.hide();
    this.hud.setDanger(false);
    $('win-screen')?.classList.remove('hidden');
  }

  /* ================================================================ interaction */

  _lookTarget() {
    this.raycaster.setFromCamera(this._lookNdc, this.camera);
    // Kameranın bulunduğu kattaki etkileşimlilere bak (basamaklarda üst/alt kat dahil).
    const floor = Math.max(0, Math.min(2, Math.floor(this.camera.position.y / FLOOR_H)));
    const hits = this.raycaster.intersectObjects(this.house.getLookTargets(floor), false);
    return hits.length ? hits[0].object : null;
  }

  _tryInteract() {
    const hit = this._lookTarget();
    if (!hit) return;
    const info = hit.userData.interact;
    if (!info) return;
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
      case 'note': {
        this.audio.click();
        this.notesRead.add(info.id);
        const n = getNote(info.id) || info;
        this._openNoteId = info.id;
        this.hud.showNote(n.title, n.text);
        this.player.enabled = false;
        this.player.clearKeys();
        break;
      }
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
          this.hud.toast(tf('frontDoorOpen'), 2600);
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
        const forward = this._tmpFwd.set(0, 0, -1).applyEuler(this.camera.rotation);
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

  /** Ana ekran oda turunu baştan başlatır (ilk kare: kütüphane). */
  _startTitleTour() {
    this._titleSwitching = false;
    this._titleTimer = 0;
    this._titleSwitchTimer = 0;
    $('title-fade')?.classList.remove('on');
    this._applyTitleShot(0);
  }

  /** Ana ekran turunda belirli bir odaya geçer: kamera, FOV ve oda ışığı. */
  _applyTitleShot(i) {
    const shot = TITLE_SHOTS[i];
    if (!shot) return;
    this._titleShot = i;
    this._titleRoom = shot.room;
    this.camera.fov = shot.fov ?? BASE_FOV;
    this.camera.updateProjectionMatrix();
    const [lx, ly, lz] = shot.light;
    this.house.setTitleLight(lx, ly, lz, shot.lightI ?? 44, shot.lightDist ?? 15);
    this._placeTitleCamera(0);
  }

  /** Ana ekran kamerası: o anki odada yavaşça süzülen sabit kompozisyon. */
  _placeTitleCamera(t) {
    const shot = TITLE_SHOTS[this._titleShot];
    if (!shot) return;
    const m = this.settings?.data?.reducedMotion ? 0 : 1;
    const [px, py, pz] = shot.pos;
    const [tx, ty, tz] = shot.look;
    this.camera.position.set(
      px + Math.sin(t * 0.13 + shot.yaw * 3) * 0.16 * m,
      py + Math.sin(t * 0.27) * 0.014 * m,
      pz + Math.cos(t * 0.1) * 0.1 * m
    );
    this.camera.rotation.order = 'YXZ';
    this.camera.lookAt(tx, ty, tz);
    // pozitif yaw kamerayı odak noktasından sola çevirir; oda ilgi odağı sağda kalır
    this.camera.rotateY(shot.yaw ?? 0);
    this.camera.rotation.z = Math.sin(t * 0.21) * 0.0035 * m;
  }

  /** Oda turu zamanlayıcısı: bekle → siyaha karar → sonraki oda → açıl. */
  _updateTitleTour(dt, t) {
    if (this._titleShot < 0) {
      this._startTitleTour();
      return;
    }
    const fade = $('title-fade');
    this._placeTitleCamera(t);
    if (this._titleSwitching) {
      this._titleSwitchTimer += dt;
      if (this._titleSwitchTimer >= TITLE_FADE_OUT) {
        this._titleSwitching = false;
        this._titleTimer = 0;
        this._titleSwitchTimer = 0;
        this._applyTitleShot((this._titleShot + 1) % TITLE_SHOTS.length);
        fade?.classList.remove('on');
      }
      return;
    }
    this._titleTimer += dt;
    if (this._titleTimer >= TITLE_HOLD) {
      this._titleSwitching = true;
      this._titleSwitchTimer = 0;
      fade?.classList.add('on');
    }
  }

  _tick() {
    const now = performance.now();
    // Pencere simge durumundayken / gizliyken kare üretme: boşuna GPU ve CPU yakmasın.
    if (document.hidden) {
      this._lastTime = now;
      return;
    }
    const dt = Math.min(Math.max(0, (now - this._lastTime) / 1000), 0.05);
    this._lastTime = now;
    this._elapsed += dt;
    const t = this._elapsed;

    this.house.update(dt, t);

    // Yalnızca kameranın bulunduğu katın mobilyalarını çiz (basamaklardaysak iki kat).
    // Kamera yüksekliğine bakılır; böylece başlık turu, duraklama ve menülerde de doğru kalır.
    if (this.state === 'title') {
      const shot = TITLE_SHOTS[this._titleShot];
      this.house.setVisibleFloors(shot?.floor ?? 0, -1);
    } else {
      const stair = this.player.stair;
      if (stair) {
        const from = stair.s.fromFloor;
        const to = stair.s.toFloor;
        this.house.setVisibleFloors(from, to);
      } else {
        const camFloor = Math.max(0, Math.min(2, Math.floor(this.camera.position.y / FLOOR_H)));
        this.house.setVisibleFloors(camFloor, -1);
      }
    }

    if (this.state === 'playing') {
      if (!this.dormant) this.elapsed += dt;
      if (this.player.enabled) this.player.update(dt, this.house.getColliders(this.player.floor));
      else this.player.update(dt, []);

      // Sessiz başlangıçta gerilim, hayalet ve yakma kapalıdır.
      if (!this.dormant) {
        this.director.update(dt, this.player);
        const caught = this.ghost.update(dt, this.player, t);
        if (caught) this._onCaught();
      }

      if (this.state === 'playing') {
        if (!this.dormant) this._updateBurn(dt);
        this.hud.setBattery(this.player.battery);

        // yaklaştıkça nefes sesi + yakınlık atmosferi (kenar karartma, hırıltı/fısıltı)
        if (this.ghost.engaged) {
          const d = this.ghost.distanceTo(this.player);
          this._ghostDist = d;
          this.audio.setBreathLevel(THREE.MathUtils.clamp(1.3 - d / 9, 0, 1));
          this.hud.setDanger(true);
        } else {
          this._ghostDist = Infinity;
          this.audio.setBreathLevel(0);
          if (!this.chaseActive) this.hud.setDanger(false);
        }
        this._updateGhostNear(dt);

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
              type === 'key'
                ? tf('promptKey')
                : type === 'battery'
                  ? tf('promptBattery')
                  : type === 'note'
                    ? tf('promptNote')
                    : type === 'frontdoor'
                      ? this.keysFound >= TOTAL_KEYS
                        ? tf('promptFrontDoor')
                        : tf('promptFrontDoorLocked')
                      : type === 'tv'
                        ? TEXT.tvHint
                        : type === 'seat'
                          ? info.seat === 'bed'
                            ? tf('promptSeatBed')
                            : tf('promptSeatSofa')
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
      // menü arka planı: tüm odaları zamanlı geçişlerle dolaşan canlı ev turu
      this._updateTitleTour(dt, t);
    }

    this.tv.tick(dt, this.camera);
    this._updateAdaptive(dt);
    // Bloom kapalıyken (düşük kalite) kompozitör hattını atla: doğrudan tuvale çiz.
    if (this.bloom?.enabled) this.composer.render();
    else this.renderer.render(this.scene, this.camera);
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
    this.hud.showFloor(getFloorLabels()[this.player.floor] || '', 2400);
  }

  debugLook(on = true) {
    this.player.lookEnabled = !!on;
  }

  debugState() {
    return {
      state: this.state,
      dormant: this.dormant,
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
      ghostProfile: this.ghostProfile?.id || null,
      ghostProfileName: tf(this.ghostProfile?.nameKey || ''),
      sitting: this.sitting,
      stair: this.player.stair ? { id: this.player.stair.s.id, dir: this.player.stair.dir, y: Number(this.player.stairY.toFixed(2)) } : null,
      battery: Number(this.player.battery.toFixed(1)),
      flashlightOn: this.player.flashlightOn,
      ghost: { mode: this.ghost.mode, floor: this.ghost.floor, x: Number(this.ghost.group.position.x.toFixed(2)), z: Number(this.ghost.group.position.z.toFixed(2)), profile: this.ghost.profile?.id || null, speed: this.ghost.mode === 'chase' ? this.ghost.profile?.chaseSpeed : this.ghost.profile?.stalkSpeed },
      director: { lastEvent: this.director?.lastEvent ?? null, eventCount: this.director?.eventCount ?? 0, stalkTimer: this.director ? Number(this.director.stalkTimer.toFixed(1)) : null },
      fps: Number(this._fps.value.toFixed(1)),
      pixelRatio: Number(this.renderer.getPixelRatio().toFixed(2)),
      interactables: this.house.interactables.length,
      tv: this.tv.getDebugState(),
    };
  }
}

export { TOTAL_KEYS, BATTERY_REFILL, STAIRS };
