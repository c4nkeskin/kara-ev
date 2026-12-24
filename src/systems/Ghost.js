import * as THREE from 'three';
import { ghostFaceTexture } from '../world/Textures.js';
import { BOUNDS, FLOOR_H, STAIRS } from '../world/House.js';
import { DEFAULT_GHOST_PROFILE } from '../data/ghostProfiles.js';

const CHASE_SPEED = 3.3;
const STALK_SPEED = 1.25;
const CATCH_DIST = 0.75;
const BURN_TIME_STALK = 1.6; // seconds of beam to banish a stalker
const BURN_TIME_CHASE = 2.4; // he is stronger once fully awake
const BANISH_DOWNTIME = 8; // chase: seconds before he reforms
const STAIR_STEP_DIST = 0.5; // waypoint'a bu kadar yaklaşınca kat değişir
const STAIR_APPROACH_OFFSET = 0.9; // merdiven ağzına yaklaşma mesafesi

/**
 * KARA EV — hayalet, artık üç katlı evin tüm katlarını dolaşabilir.
 * Aynı kattayken duvarlardan süzülerek oyuncuya yürür; oyuncu kat değiştirdiyse
 * en yakın merdiveni kullanarak (yaklaşma noktası → iniş/çıkış sahanlığı) onu takip eder.
 */
export class Ghost {
  constructor(scene) {
    this.scene = scene;
    this.mode = 'hidden'; // hidden | apparition | stalk | chase | banished
    this.floor = 0;
    this.apparitionTimer = 0;
    this.stalkTimer = 0;
    this.banishTimer = 0;
    this.flickerClock = 0;
    this.faceClock = 0;
    this.bobClock = Math.random() * 10;
    this.burnMeter = 0;
    this.burning = false;
    this.banishCount = 0;
    this.traversing = false;
    this.profile = DEFAULT_GHOST_PROFILE;
    this.teleportTimer = 0;
    this.onTeleport = null;

    this._build();
    this.setProfile(DEFAULT_GHOST_PROFILE);
    this.group.visible = false;
    scene.add(this.group);
  }

  _build() {
    this.group = new THREE.Group();
    this.shroudMats = [];

    const shroud = (opacity) => {
      const m = new THREE.MeshStandardMaterial({
        color: 0x04040a,
        roughness: 1,
        transparent: true,
        opacity,
      });
      m.userData.baseOpacity = opacity;
      this.shroudMats.push(m);
      return m;
    };

    // gaunt core — taller than a man
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.55, 2.5, 10, 6), shroud(0.94));
    body.position.y = 1.25;
    this.group.add(body);
    const shoulders = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), shroud(0.94));
    shoulders.position.y = 2.28;
    shoulders.scale.set(1.3, 0.6, 0.8);
    this.group.add(shoulders);

    // tattered hanging strips that flutter
    this.strips = [];
    for (let i = 0; i < 7; i++) {
      const w = 0.1 + Math.random() * 0.12;
      const h = 0.8 + Math.random() * 0.9;
      const strip = new THREE.Mesh(new THREE.PlaneGeometry(w, h, 1, 4), shroud(0.5 + Math.random() * 0.3));
      strip.material.side = THREE.DoubleSide;
      const a = (i / 7) * Math.PI * 2;
      strip.position.set(Math.cos(a) * 0.3, 0.9 - Math.random() * 0.3, Math.sin(a) * 0.3);
      strip.rotation.y = -a;
      strip.userData.phase = Math.random() * 10;
      this.group.add(strip);
      this.strips.push(strip);
    }

    // long arms ending in claw fingers
    this.arms = [];
    for (const side of [-1, 1]) {
      const armGroup = new THREE.Group();
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.055, 1.65, 6), shroud(0.92));
      arm.position.y = -0.78;
      armGroup.add(arm);
      const hand = new THREE.Group();
      hand.position.y = -1.6;
      for (let f = 0; f < 4; f++) {
        const finger = new THREE.Mesh(
          new THREE.CylinderGeometry(0.006, 0.013, 0.26, 4),
          new THREE.MeshStandardMaterial({ color: 0x787068, roughness: 0.9 })
        );
        finger.position.set((f - 1.5) * 0.035, -0.1, 0.02);
        finger.rotation.x = 0.5 + f * 0.07;
        hand.add(finger);
      }
      armGroup.add(hand);
      armGroup.position.set(side * 0.36, 2.2, 0.04);
      armGroup.rotation.z = side * 0.2;
      armGroup.userData.side = side;
      this.group.add(armGroup);
      this.arms.push(armGroup);
    }

    // animated face — cycles between expressions
    this.faces = [ghostFaceTexture(0), ghostFaceTexture(1), ghostFaceTexture(2)];
    this.faceMat = new THREE.MeshBasicMaterial({
      map: this.faces[0],
      transparent: true,
      opacity: 0.96,
      depthWrite: false,
    });
    this.face = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.58), this.faceMat);
    this.face.position.y = 2.5;
    this.group.add(this.face);

    // eyes pierce the dark even unlit
    this.eyeLight = new THREE.PointLight(0x96b4cc, 1.8, 5, 2);
    this.eyeLight.position.y = 2.48;
    this.group.add(this.eyeLight);

    // black vapor trailing off him
    const N = 50;
    const pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 0.7;
      pos[i * 3 + 1] = Math.random() * 2.5;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 0.7;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.smoke = new THREE.Points(
      geo,
      new THREE.PointsMaterial({
        color: 0x1a1a26,
        size: 0.09,
        transparent: true,
        opacity: 0.5,
        depthWrite: false,
      })
    );
    this.group.add(this.smoke);
  }

  /** Kişilik profilini uygular: hız, ışık dayanıklılığı, görünüm ve davranış. */
  setProfile(profile) {
    this.profile = profile || DEFAULT_GHOST_PROFILE;
    const p = this.profile;
    const shade = p.opacity / 0.94;
    for (const m of this.shroudMats) {
      const base = m.userData.baseOpacity ?? 0.94;
      m.userData.maxOpacity = Math.min(1, base * shade);
      m.opacity = m.userData.maxOpacity;
    }
    if (this.faceMat) {
      this.faceMat.opacity = Math.min(1, 0.96 * shade);
      this._faceMaxOpacity = this.faceMat.opacity;
    }
    if (this.eyeLight) {
      this.eyeLight.color.setHex(p.eyeColor);
      this.eyeLight.intensity = p.eyeIntensity;
    }
    if (this.group) this.group.scale.setScalar(p.scale);
    this.teleportTimer = p.teleport ? p.teleport.min + Math.random() * (p.teleport.max - p.teleport.min) : 0;
    return p;
  }

  /* ---------------- states ---------------- */

  _place(x, z, floor) {
    this.floor = floor;
    this.group.position.set(x, floor * FLOOR_H, z);
  }

  appearAt(pos, duration = 1.2, floor = 0) {
    this._place(pos.x, pos.z, floor);
    this.mode = 'apparition';
    this.apparitionTimer = duration;
    this.traversing = false;
    this.group.visible = true;
  }

  vanish() {
    this.mode = 'hidden';
    this.group.visible = false;
    this.burnMeter = 0;
    this.traversing = false;
  }

  /** Pre-finale hunting phase: he manifests and drifts toward the player. */
  startStalk(spawnPos, lifespan = 20, floor = 0) {
    this._place(spawnPos.x, spawnPos.z, floor);
    this.mode = 'stalk';
    this.stalkTimer = lifespan;
    this.burnMeter = 0;
    this.traversing = false;
    this.group.visible = true;
  }

  startChase(spawnPos, floor = 0) {
    this._place(spawnPos.x, spawnPos.z, floor);
    this.mode = 'chase';
    this.burnMeter = 0;
    this.traversing = false;
    this.group.visible = true;
    this.flickerClock = 0.2;
  }

  get engaged() {
    return this.mode === 'stalk' || this.mode === 'chase';
  }

  /** Beam is on him. Returns 'banished' the moment the meter fills. */
  applyBurn(dt) {
    if (!this.engaged) return null;
    this.burning = true;
    const p = this.profile || DEFAULT_GHOST_PROFILE;
    const burnTime = this.mode === 'chase' ? p.burnChase : p.burnStalk;
    this.burnMeter += dt / burnTime;
    if (this.burnMeter >= 1) {
      this._banish();
      return 'banished';
    }
    return 'burning';
  }

  stopBurn() {
    this.burning = false;
  }

  _banish() {
    this.banishCount++;
    this.burnMeter = 0;
    this.burning = false;
    if (this.mode === 'chase') {
      this.mode = 'banished';
      this.banishTimer = (this.profile || DEFAULT_GHOST_PROFILE).banishDowntime;
      this.group.visible = false;
    } else {
      this.vanish();
    }
  }

  /** Hayaletin başı (ışın testi için) dünya koordinatında. */
  getHeadPosition(out = new THREE.Vector3()) {
    return out.set(this.group.position.x, this.floor * FLOOR_H + 1.9, this.group.position.z);
  }

  /** Oyuncuya kuş uçuşu 3B uzaklık (kat farkı dahil). */
  distanceTo(player) {
    const dx = player.position.x - this.group.position.x;
    const dz = player.position.z - this.group.position.z;
    const dy = (player.floor - this.floor) * FLOOR_H + 1.5 - 1.4;
    return Math.sqrt(dx * dx + dz * dz + dy * dy);
  }

  /* ---------------- kat geçişi ---------------- */

  /**
   * Hayaletin bulunduğu kattan oyuncunun katına doğru bir sonraki adım.
   * Merdivenin yaklaşma noktasını, varış noktasını ve varılacak katı döndürür.
   */
  _routeStep(playerFloor) {
    if (this.floor === playerFloor) return null;
    const up = playerFloor > this.floor;
    const nextFloor = this.floor + (up ? 1 : -1);
    const stair = STAIRS.find(
      (s) => (up ? s.fromFloor === this.floor && s.toFloor === nextFloor : s.fromFloor === nextFloor && s.toFloor === this.floor)
    );
    if (!stair) return null;
    if (up) {
      return {
        ax: stair.baseX - STAIR_APPROACH_OFFSET,
        az: stair.z,
        newFloor: nextFloor,
        tx: stair.arriveUp.x,
        tz: stair.arriveUp.z,
      };
    }
    return {
      ax: stair.topX + STAIR_APPROACH_OFFSET,
      az: stair.z,
      newFloor: nextFloor,
      tx: stair.arriveDown.x,
      tz: stair.arriveDown.z,
    };
  }

  /** Oyuncunun katında, ondan uzakta (8–11 m) bir varış noktası seçer. */
  _farSpawn(player) {
    const pf = player.floor;
    const px = player.position.x;
    const pz = player.position.z;
    const margin = 1.1;
    for (let i = 0; i < 24; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 8 + Math.random() * 3;
      const x = px + Math.cos(a) * r;
      const z = pz + Math.sin(a) * r;
      if (x > BOUNDS.minX + margin && x < BOUNDS.maxX - margin && z > BOUNDS.minZ + margin && z < BOUNDS.maxZ - margin) {
        return new THREE.Vector3(x, 0, z);
      }
    }
    // köşelerde: oyuncudan en uzak köşe
    const cx = px < 0 ? BOUNDS.maxX - margin : BOUNDS.minX + margin;
    const cz = pz < 0 ? BOUNDS.maxZ - margin : BOUNDS.minZ + margin;
    return new THREE.Vector3(cx, 0, cz);
  }

  /* ---------------- update ---------------- */

  /** @returns true the moment the player is caught */
  update(dt, player, t) {
    const pPos = player.position;
    const pFloor = player.floor;

    if (this.mode === 'banished') {
      this.banishTimer -= dt;
      if (this.banishTimer <= 0) {
        // he reforms out of reach on the player's current floor and resumes the hunt
        this.startChase(this._farSpawn(player), pFloor);
      }
      return false;
    }
    if (this.mode === 'hidden') return false;

    const prof = this.profile || DEFAULT_GHOST_PROFILE;

    // face the player
    const dx = pPos.x - this.group.position.x;
    const dz = pPos.z - this.group.position.z;
    const dist = Math.hypot(dx, dz);
    this.group.rotation.y = Math.atan2(dx, dz);

    // uneasy hover + breathing scale
    this.bobClock += dt;
    const bob = Math.sin(this.bobClock * 1.7) * prof.bobAmp;
    this.group.position.y = this.floor * FLOOR_H + bob;
    const breathe = 1 + Math.sin(this.bobClock * 2.3) * 0.02;
    const sc = prof.scale;
    this.group.scale.set(breathe * sc, (1 / breathe) * sc, breathe * sc);

    // tatters flutter
    for (const s of this.strips) {
      s.rotation.x = Math.sin(t * 2.1 + s.userData.phase) * 0.22;
      s.rotation.z = Math.sin(t * 1.4 + s.userData.phase * 2) * 0.14;
    }
    // arms reach forward as he closes in
    const reach = THREE.MathUtils.clamp(1 - dist / 6, 0, 1);
    for (const a of this.arms) {
      a.rotation.x = -0.25 - reach * 1.1 + Math.sin(t * 3 + a.userData.side) * 0.06;
      a.rotation.z = a.userData.side * (0.2 - reach * 0.15);
    }
    // expression shifts at random — never on a rhythm
    this.faceClock -= dt;
    if (this.faceClock <= 0) {
      this.faceMat.map = this.faces[Math.floor(Math.random() * this.faces.length)];
      this.faceClock =
        (this.mode === 'chase' ? 0.08 + Math.random() * 0.25 : 0.4 + Math.random() * 1.2) / (prof.faceRate || 1);
    }
    // burning: he recoils, eyes white out, body thrashes
    if (this.burning) {
      this.eyeLight.intensity = prof.eyeIntensity + 2.2 + Math.random() * 4;
      this.eyeLight.color.setHex(0xfff4dd);
      this.group.position.x += (Math.random() - 0.5) * 0.05;
      this.group.position.z += (Math.random() - 0.5) * 0.05;
      for (const m of this.shroudMats) m.opacity = Math.max(0.25, m.opacity - dt * 0.3);
    } else {
      this.eyeLight.intensity = prof.eyeIntensity;
      this.eyeLight.color.setHex(prof.eyeColor);
      for (const m of this.shroudMats) {
        const maxOp = m.userData.maxOpacity ?? 0.94;
        m.opacity = Math.min(maxOp, m.opacity + dt * 0.5);
      }
      this.burnMeter = Math.max(0, this.burnMeter - dt * 0.45);
    }

    // smoke churn
    const p = this.smoke.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) {
      let y = p.getY(i) + dt * 0.5;
      if (y > 2.6) y = 0.1;
      p.setY(i, y);
      p.setX(i, p.getX(i) + Math.sin(t * 3 + i) * dt * 0.05);
    }
    p.needsUpdate = true;

    if (this.mode === 'apparition') {
      this.apparitionTimer -= dt;
      if (prof.flicker) this.group.visible = Math.random() > 0.45;
      else if (prof.stableApparition) this.group.visible = true;
      else this.group.visible = Math.random() > 0.25;
      if (this.apparitionTimer <= 0) this.vanish();
      return false;
    }

    // Şaklacı: aynı kattayken kısa aralıklarla senin çevrene ışınlanır.
    if (prof.teleport && this.floor === pFloor && !this.burning && this.mode !== 'banished') {
      this.teleportTimer -= dt;
      if (this.teleportTimer <= 0) {
        this.teleportTimer = prof.teleport.min + Math.random() * (prof.teleport.max - prof.teleport.min);
        for (let i = 0; i < 12; i++) {
          const a = Math.random() * Math.PI * 2;
          const r = prof.teleport.dist * (1.65 + Math.random() * 0.9);
          const nx = pPos.x + Math.cos(a) * r;
          const nz = pPos.z + Math.sin(a) * r;
          if (nx > BOUNDS.minX + 1 && nx < BOUNDS.maxX - 1 && nz > BOUNDS.minZ + 1 && nz < BOUNDS.maxZ - 1) {
            this.group.position.x = nx;
            this.group.position.z = nz;
            this.group.visible = true;
            if (typeof this.onTeleport === 'function') this.onTeleport(nx, nz, this.floor);
            break;
          }
        }
      }
    }

    // ----- movement: glides through walls, lurching, never smooth -----
    const slow = this.burning ? 0.3 : 1;
    const base = this.mode === 'chase' ? prof.chaseSpeed : prof.stalkSpeed;
    const lurch = 1 + Math.sin(this.bobClock * 8.5) * prof.lurch; // surging gait
    const step = base * slow * lurch * dt;

    if (this.floor !== pFloor) {
      // Oyuncu başka katta: merdivene yönel, yaklaşınca kat değiştir.
      const route = this._routeStep(pFloor);
      if (route) {
        this.traversing = true;
        const rdx = route.ax - this.group.position.x;
        const rdz = route.az - this.group.position.z;
        const rd = Math.hypot(rdx, rdz);
        const stairStep = step * (this.mode === 'chase' ? 1.25 : 1.1);
        if (rd <= Math.max(STAIR_STEP_DIST, stairStep)) {
          // varış sahanlığına geç
          this.floor = route.newFloor;
          this.group.position.x = route.tx;
          this.group.position.z = route.tz;
          this.group.position.y = this.floor * FLOOR_H + bob;
        } else {
          this.group.position.x += (rdx / rd) * stairStep;
          this.group.position.z += (rdz / rd) * stairStep;
        }
      }
      // farklı kattayken yakalama yok
    } else {
      this.traversing = false;
      if (dist > 0.001) {
        const move = Math.min(step, dist);
        this.group.position.x += (dx / dist) * move;
        this.group.position.z += (dz / dist) * move;
        // lateral drift so he weaves at you
        if (this.mode === 'chase') {
          const px = -dz / dist;
          const pz = dx / dist;
          const sway = Math.sin(this.bobClock * 2.7) * prof.sway * dt;
          this.group.position.x += px * sway;
          this.group.position.z += pz * sway;
        }
      }
    }

    if (this.mode === 'stalk') {
      this.stalkTimer -= dt;
      if (this.stalkTimer <= 0) {
        this.vanish();
        return false;
      }
      // stalker is patient — solid, slow, staring
      if (!this.traversing) this.group.visible = prof.flicker ? Math.random() > 0.1 : true;
    } else {
      // chase: corrupted-frame strobing
      this.flickerClock -= dt;
      if (this.flickerClock <= 0) {
        this.group.visible = !this.group.visible;
        this.flickerClock = this.group.visible ? 0.12 + Math.random() * 0.3 : 0.04 + Math.random() * 0.1;
      }
    }

    return this.floor === pFloor && dist < prof.catchDist;
  }
}
