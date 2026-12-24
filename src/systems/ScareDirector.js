import * as THREE from 'three';
import { ROOMS, BOUNDS } from '../world/House.js';
import { tf } from '../data/content.js';
import { DEFAULT_GHOST_PROFILE } from '../data/ghostProfiles.js';

function inZone(pos, z) {
  return pos.x >= z.minX && pos.x <= z.maxX && pos.z >= z.minZ && pos.z <= z.maxZ;
}

/**
 * Orchestrates dread: one-shot scripted scares per room (across all three floors),
 * plus a randomized ambient event scheduler that keeps the air heavy between the big hits,
 * and profile-weighted "house events" (sounds, lights, doors, small props) that make each
 * ghost personality feel different.
 */
export class ScareDirector {
  constructor(game) {
    this.game = game;
    this.profile = game.ghostProfile || DEFAULT_GHOST_PROFILE;
    this.fired = new Set();
    this.ambientTimer = 9 + Math.random() * 8; // first ambient event comes early
    this.distantTimer = 20 + Math.random() * 18; // subtle far-off house settling
    this.houseEventTimer = 12 + Math.random() * 8;
    this.lightningTimer = 14 + Math.random() * 14;
    this.stalkTimer = 10 + Math.random() * 8; // grace period after the 2nd key
    this.chairAnim = null;
    this.eventCount = 0;
    this.lastEvent = null;

    const [f0, f1, f2] = ROOMS;
    this.triggers = [
      { id: 'living', floor: 0, zone: f0.living, run: () => this._livingRoom() },
      { id: 'f0-corridor', floor: 0, zone: f0.corridor, run: () => this._hallway() },
      { id: 'kitchen', floor: 0, zone: f0.kitchen, run: () => this._kitchen() },
      { id: 'bedroom', floor: 0, zone: f0.bedroom, run: () => this._bedroomSlam() },
      { id: 'landing', floor: 1, zone: f1.landing, run: () => this._upstairsHall() },
      { id: 'library', floor: 1, zone: f1.library, run: () => this._library() },
      { id: 'child', floor: 1, zone: f1.child, run: () => this._childRoom() },
      { id: 'storage', floor: 2, zone: f2.storage, run: () => this._attic() },
      { id: 'attic', floor: 2, zone: f2.attic, run: () => this._atticTop() },
    ];
  }

  /* ---------------- scripted one-shots ---------------- */

  _livingRoom() {
    const { audio } = this.game;
    setTimeout(() => audio.thump(0.5), 700);
    setTimeout(() => audio.whisper(-0.7), 1800);
  }

  _hallway() {
    const { audio, house, player, hud } = this.game;
    house.flickerAll(1.4);
    player.flashlightFlicker(1.0);
    setTimeout(() => {
      audio.slam();
      hud.shake();
    }, 900);
  }

  _kitchen() {
    const { audio, house, hud } = this.game;
    audio.stinger(0.8);
    hud.flash('#1a0000', 0.4, 160);
    hud.shake();
    // the chair drags itself away from the table
    const chair = house.props.kitchenChair;
    if (chair) {
      audio.chairScrape();
      this.chairAnim = {
        mesh: chair,
        t: 0,
        from: chair.position.clone(),
        to: chair.position.clone().add(new THREE.Vector3(-1.4, 0, 0.7)),
      };
    }
  }

  _bedroomSlam() {
    const { audio, house, hud } = this.game;
    const door = house.props.bedroomDoor;
    if (!door) return;
    door.setOpen(false, 14); // slam shut
    setTimeout(() => {
      audio.slam();
      hud.shake();
      hud.flash('#000', 0.7, 200);
    }, 160);
  }

  _upstairsHall() {
    const { audio, house, player } = this.game;
    house.flickerAll(1.1);
    player.flashlightFlicker(0.8);
    setTimeout(() => audio.creak(0.85), 500);
    setTimeout(() => audio.whisper(0.6), 1700);
  }

  _library() {
    const { audio, hud } = this.game;
    setTimeout(() => audio.thump(0.45), 400);
    setTimeout(() => {
      audio.slam();
      hud.shake();
    }, 1500);
  }

  _childRoom() {
    const { audio, house, hud } = this.game;
    house.flickerAll(0.9);
    audio.stinger(0.7);
    hud.shake();
  }

  _attic() {
    const { audio, house, player, hud } = this.game;
    house.flickerAll(1.6);
    player.flashlightFlicker(1.2);
    audio.staticBurst(0.3);
    setTimeout(() => audio.growl(), 800);
    setTimeout(() => hud.shake(), 800);
  }

  _atticTop() {
    const { audio, hud } = this.game;
    setTimeout(() => audio.thump(0.6), 600);
    setTimeout(() => {
      audio.whisper(0.4);
      hud.shake();
    }, 1600);
  }

  /** Called by Game when the study key is picked up. */
  studyKeyScare() {
    if (this.fired.has('studyKey')) return;
    this.fired.add('studyKey');
    const { audio, ghost, player } = this.game;
    // he is standing in the study doorway, behind you (corridor side, floor 0)
    audio.staticBurst(0.3);
    audio.stinger(1.0);
    ghost.appearAt(new THREE.Vector3(-12.9, 0, 1.85), 1.4, 0);
    player.flashlightFlicker(1.3);
  }

  /* ---------------- ambient dread ---------------- */

  _ambientEvent() {
    const { audio, house, player } = this.game;
    const roll = Math.random();
    if (roll < 0.3) audio.whisper(Math.random() * 2 - 1);
    else if (roll < 0.55) audio.creak(0.5 + Math.random() * 0.4);
    else if (roll < 0.75) audio.thump(0.2 + Math.random() * 0.25);
    else if (roll < 0.9) house.flickerAll(0.5 + Math.random() * 0.6);
    else player.flashlightFlicker(0.6);
  }

  /** Oyuncuya uzaktan gelen çok hafif ev sesleri (atmosfer). */
  _distantAmbient() {
    const { audio } = this.game;
    const pan = Math.random() * 2 - 1;
    const roll = Math.random();
    if (roll < 0.42) audio.creak(0.26 + Math.random() * 0.18);
    else if (roll < 0.74) audio.thump(0.12 + Math.random() * 0.1);
    else audio.whisper(pan * 0.8);
  }

  /* ---------------- personality-weighted house events ---------------- */

  _pickHouseEvent() {
    const w = this.profile.eventWeights || { sound: 0.4, light: 0.3, door: 0.2, prop: 0.1 };
    const entries = Object.entries(w).filter(([, v]) => v > 0);
    const total = entries.reduce((s, [, v]) => s + v, 0);
    let r = Math.random() * total;
    for (const [kind, v] of entries) {
      r -= v;
      if (r <= 0) return kind;
    }
    return entries[0]?.[0] || 'sound';
  }

  _eventSound(player) {
    const { audio } = this.game;
    const pan = Math.random() * 2 - 1;
    const roll = Math.random();
    if (roll < 0.32) audio.whisper(pan);
    else if (roll < 0.6) audio.creak(0.45 + Math.random() * 0.35);
    else if (roll < 0.82) audio.thump(0.22 + Math.random() * 0.25);
    else if (roll < 0.93) audio.doorCreak();
    else audio.staticBurst(0.16 + Math.random() * 0.12);
    return 'sound';
  }

  _eventLight() {
    const { house, player } = this.game;
    house.flickerAll(0.6 + Math.random() * 0.7);
    if (Math.random() < 0.3) player.flashlightFlicker(0.35 + Math.random() * 0.25);
    return 'light';
  }

  _eventDoor(player) {
    const { house, audio } = this.game;
    const doors = [];
    for (const d of Object.values(house.props)) {
      if (d && typeof d.toggle === 'function' && d !== house.props.frontDoor && !doors.includes(d)) doors.push(d);
    }
    if (!doors.length) return null;
    const usable = doors.filter((d) => {
      if (d.floor !== player.floor) return true;
      const dist = Math.hypot(d.hingeX - player.position.x, d.wallZ - player.position.z);
      return dist > 2.2;
    });
    if (!usable.length) return null;
    // aynı kattaki kapılar iki kat daha olası
    const same = usable.filter((d) => d.floor === player.floor);
    const pool = same.length && Math.random() < 0.65 ? same : usable;
    const door = pool[Math.floor(Math.random() * pool.length)];
    const open = !door.isOpen;
    door.setOpen(open, 2.2 + Math.random() * 0.8);
    audio.doorCreak();
    return 'door';
  }

  _eventProp(player) {
    const { house, audio } = this.game;
    const r = house.nudgeProp(player.floor, player.position);
    if (!r) return null;
    audio.thump(0.28 + Math.random() * 0.18);
    if (Math.random() < 0.4) audio.click();
    return 'prop';
  }

  _houseEvent(dt, player) {
    const game = this.game;
    if (game.chaseActive || game.keysFound < 1) return;
    this.houseEventTimer -= dt;
    if (this.houseEventTimer > 0) return;
    const rate = Math.max(0.5, this.profile.eventRate || 1);
    this.houseEventTimer = (11 + Math.random() * 10) / rate;
    if (player.floor !== undefined && game.ghost && game.ghost.mode === 'chase') return;

    const kind = this._pickHouseEvent();
    const busy = game.hud?.noteOpen || game.tv?.isFocused?.();
    let done = null;
    if (kind === 'light') {
      done = this._eventLight(player);
    } else if (kind === 'prop') {
      if (!busy && !game.sitting) done = this._eventProp(player);
    } else if (kind === 'door') {
      if (!busy && !game.sitting) done = this._eventDoor(player);
    } else {
      done = this._eventSound(player);
    }
    if (!done) done = this._eventSound(player);
    this.eventCount++;
    this.lastEvent = done;
  }

  /* ---------------- the storm ---------------- */

  _lightning() {
    const { audio, house, hud } = this.game;
    const close = Math.random() < 0.3;
    house.lightningFlash();
    hud.flash('#9fb2e8', close ? 0.22 : 0.1, 320);
    audio.thunder(close ? 0.45 : 1.1 + Math.random() * 1.2, close);
  }

  /* ---------------- stalking phase (after 2nd key) ---------------- */

  _maybeStartStalk(dt, player) {
    const { ghost, audio, hud } = this.game;
    const prof = this.profile;
    if (this.game.keysFound < 2 || this.game.chaseActive || ghost.mode !== 'hidden') return;
    this.stalkTimer -= dt;
    if (this.stalkTimer > 0) return;
    this.stalkTimer = prof.stalkMin + Math.random() * (prof.stalkMax - prof.stalkMin);
    // he manifests ~8m away on the player's floor and drifts toward you
    let x = 0;
    let z = 0;
    let ok = false;
    for (let i = 0; i < 16 && !ok; i++) {
      const a = Math.random() * Math.PI * 2;
      x = THREE.MathUtils.clamp(player.position.x + Math.cos(a) * 8, BOUNDS.minX + 1, BOUNDS.maxX - 1);
      z = THREE.MathUtils.clamp(player.position.z + Math.sin(a) * 8, BOUNDS.minZ + 1, BOUNDS.maxZ - 1);
      ok = Math.hypot(x - player.position.x, z - player.position.z) > 4.5;
    }
    if (!ok) {
      x = player.position.x < 0 ? BOUNDS.maxX - 1.5 : BOUNDS.minX + 1.5;
      z = player.position.z < 0 ? BOUNDS.maxZ - 1.5 : BOUNDS.minZ + 1.5;
    }
    ghost.startStalk(new THREE.Vector3(x, 0, z), prof.stalkLife, player.floor);
    audio.growl();
    audio.staticBurst(0.25);
    hud.toast(tf('stalkWarning'), 3200);
  }

  /* ---------------- update ---------------- */

  update(dt, player) {
    for (const t of this.triggers) {
      if (!this.fired.has(t.id) && player.floor === t.floor && inZone(player.position, t.zone)) {
        this.fired.add(t.id);
        t.run();
      }
    }

    // rolling storm outside, all game long
    this.lightningTimer -= dt;
    if (this.lightningTimer <= 0) {
      this._lightning();
      this.lightningTimer = 16 + Math.random() * 26;
    }

    this._maybeStartStalk(dt, player);
    this._houseEvent(dt, player);

    // Oyun sessiz başlangıçtan çıktıysa uzaktan gelen hafif ev sesleri.
    this.distantTimer -= dt;
    if (this.distantTimer <= 0) {
      this.distantTimer = 24 + Math.random() * 22;
      if (this.game.state === 'playing' && !this.game.dormant && !this.game.chaseActive) this._distantAmbient();
    }

    if (!this.game.chaseActive) {
      this.ambientTimer -= dt;
      if (this.ambientTimer <= 0) {
        this._ambientEvent();
        this.ambientTimer = 16 + Math.random() * 18;
      }
    }

    if (this.chairAnim) {
      const a = this.chairAnim;
      a.t = Math.min(1, a.t + dt / 0.9);
      const ease = 1 - Math.pow(1 - a.t, 3);
      a.mesh.position.lerpVectors(a.from, a.to, ease);
      a.mesh.rotation.y = ease * 0.9;
      if (a.t >= 1) this.chairAnim = null;
    }
  }
}
