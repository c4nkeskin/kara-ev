import * as THREE from 'three';
import { flashlightCookie } from '../world/Textures.js';
import { STAIRS, FLOOR_H, BOUNDS } from '../world/House.js';

const EYE_HEIGHT = 1.62;
const RADIUS = 0.32;
const WALK_SPEED = 2.3;
const SPRINT_SPEED = 4.3;
const BEAM_INTENSITY = 26;
const DRAIN_PER_SEC = 0.55; // idle flashlight drain
const BURN_DRAIN_PER_SEC = 5; // extra drain while burning him
const STAIR_COOLDOWN = 0.6; // saniye: kat değiştikten hemen sonra tekrar binilmesin diye
const STAIR_BAND = 0.35; // basamaklarda yürünebilir şeridin yarı genişliği (z = s.z ± 0.35)
const MOUSE_SENS = 0.0021;

export class Player {
  constructor(camera, domElement, audio) {
    this.camera = camera;
    this.dom = domElement;
    this.audio = audio;

    this.floor = 0;
    this.position = new THREE.Vector3(0, EYE_HEIGHT, 6.4);
    this.yaw = 0; // facing north (-z), into the house
    this.pitch = 0;
    this.velocity = new THREE.Vector3();
    this.keys = {};
    this.enabled = false; // hareket + pil + el feneri
    this.lookEnabled = false; // fare ile bakış (işaretçi kilidi)
    this.sensitivity = 1;
    this.invertY = false;
    this.bobPhase = 0;
    this.stepDistance = 0;
    this.stepSide = 1;
    this.flashlightOn = true;
    this.flickerTime = 0;
    this.battery = 100;
    /** false iken pil tükenmez (sessiz başlangıç aşaması). */
    this.batteryDrain = true;
    this.burning = false;
    this.stairCooldown = 0;
    /** Şu an basamaklarda mı: { s: STAIRS öğesi, dir: 1 yukarı / -1 aşağı } */
    this.stair = null;
    /** this.floor tabanına göre yükseklik farkı (basamaklardayken 0..FLOOR_H arası, aşağıda negatif). */
    this.stairY = 0;
    /** Kat değişince çağrılır: (yeniKat, merdiven, yön, eskiKat) */
    this.onFloorChange = null;
    this.sitting = false;

    // Kare başına ayırma yapmamak için geçici vektörler
    this._forward = new THREE.Vector3();
    this._right = new THREE.Vector3();
    this._wish = new THREE.Vector3();
    this._step = new THREE.Vector3();
    this._beamTarget = new THREE.Vector3();

    this._buildFlashlight();
    this._bindInput();
  }

  _buildFlashlight() {
    this.flashlight = new THREE.SpotLight(0xfff2d8, BEAM_INTENSITY, 19, 0.5, 0.55, 2.0);
    this.flashlight.map = flashlightCookie();
    this.flashlight.castShadow = true;
    this.flashlight.shadow.mapSize.set(1024, 1024);
    this.flashlight.shadow.camera.near = 0.2;
    this.flashlight.shadow.camera.far = 20;
    this.flashlight.shadow.bias = -0.004;
    this.flashTarget = new THREE.Object3D();
    this.flashlight.target = this.flashTarget;
    // smooth lag on the beam
    this.aimDir = new THREE.Vector3(0, 0, -1);
  }

  setShadowQuality(size) {
    if (!size || this._shadowSize === size) return;
    this._shadowSize = size;
    this.flashlight.shadow.mapSize.set(size, size);
    if (this.flashlight.shadow.map) {
      this.flashlight.shadow.map.dispose();
      this.flashlight.shadow.map = null;
    }
  }

  addTo(scene) {
    scene.add(this.flashlight);
    scene.add(this.flashTarget);
  }

  _bindInput() {
    document.addEventListener('keydown', (e) => {
      this.keys[e.code] = true;
      if (e.code === 'KeyF' && this.enabled) {
        if (!this.flashlightOn && this.battery <= 0) {
          this.audio?.click();
          return; // dead cell — nothing happens
        }
        this.flashlightOn = !this.flashlightOn;
        this.audio?.click();
      }
    });
    document.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
    });
    window.addEventListener('blur', () => this.clearKeys());
    document.addEventListener('mousemove', (e) => {
      if (!this.enabled || !this.lookEnabled || document.pointerLockElement !== this.dom) return;
      const s = MOUSE_SENS * this.sensitivity;
      this.yaw -= e.movementX * s;
      this.pitch -= e.movementY * s * (this.invertY ? -1 : 1);
      this.pitch = Math.max(-1.45, Math.min(1.45, this.pitch));
    });
  }

  clearKeys() {
    this.keys = {};
  }

  get isMoving() {
    return !!(this.keys['KeyW'] || this.keys['KeyA'] || this.keys['KeyS'] || this.keys['KeyD']);
  }

  get isSprinting() {
    return this.isMoving && (this.keys['ShiftLeft'] || this.keys['ShiftRight']);
  }

  get beamActive() {
    return this.flashlightOn && this.battery > 0;
  }

  get baseY() {
    return this.floor * FLOOR_H;
  }

  /** Kameranın dünya üzerindeki bakış noktası (ghost / ölçüm için). */
  get eyePosition() {
    return this.camera.position;
  }

  addBattery(amount) {
    this.battery = Math.min(100, this.battery + amount);
    if (!this.flashlightOn) this.flashlightOn = true;
  }

  flashlightFlicker(duration = 0.8) {
    this.flickerTime = Math.max(this.flickerTime, duration);
  }

  reset(newFloor, x, z, yaw, pitch) {
    this.floor = newFloor;
    this.stair = null;
    this.stairY = 0;
    this.position.set(x, newFloor * FLOOR_H + EYE_HEIGHT, z);
    this.yaw = yaw;
    this.pitch = pitch;
    this.velocity.set(0, 0, 0);
    this.clearKeys();
    this.stairCooldown = STAIR_COOLDOWN;
    this.bobPhase = 0;
    this.stepDistance = 0;
    this.burning = false;
    this.sitting = false;
  }

  sitAt(x, y, z, yaw, pitch) {
    this.sitting = true;
    this.stair = null;
    this.stairY = 0;
    this.position.set(x, y, z);
    this.yaw = yaw;
    this.pitch = pitch;
    this.velocity.set(0, 0, 0);
    this.clearKeys();
  }

  standAt(x, z) {
    this.sitting = false;
    this.stair = null;
    this.stairY = 0;
    this.position.set(x, this.floor * FLOOR_H + EYE_HEIGHT, z);
    this.velocity.set(0, 0, 0);
    this.stairCooldown = 0.4;
    this.clearKeys();
  }

  update(dt, colliders) {
    if (!this.enabled) {
      this.velocity.set(0, 0, 0);
      this._updateCamera(0);
      this._updateFlashlight(dt);
      return;
    }

    // --- battery ---
    if (this.batteryDrain && this.flashlightOn && this.battery > 0) {
      this.battery -= dt * (DRAIN_PER_SEC + (this.burning ? BURN_DRAIN_PER_SEC : 0));
      if (this.battery <= 0) {
        this.battery = 0;
        this.flashlightOn = false;
        this.audio?.click();
      }
    }

    // --- movement ---
    const speed = this.isSprinting ? SPRINT_SPEED : WALK_SPEED;
    const forward = this._forward.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    const right = this._right.set(-forward.z, 0, forward.x);
    const wish = this._wish.set(0, 0, 0);
    if (this.keys['KeyW']) wish.add(forward);
    if (this.keys['KeyS']) wish.sub(forward);
    if (this.keys['KeyD']) wish.add(right);
    if (this.keys['KeyA']) wish.sub(right);
    if (wish.lengthSq() > 0) wish.normalize().multiplyScalar(speed);

    // smooth accel
    this.velocity.x += (wish.x - this.velocity.x) * Math.min(1, dt * 11);
    this.velocity.z += (wish.z - this.velocity.z) * Math.min(1, dt * 11);

    const step = this._step.copy(this.velocity).multiplyScalar(dt);
    this.position.x += step.x;
    this._resolveCollisions(colliders, 'x');
    this.position.z += step.z;
    this._resolveCollisions(colliders, 'z');
    this.position.x = THREE.MathUtils.clamp(this.position.x, BOUNDS.minX + 0.2, BOUNDS.maxX - 0.2);
    this.position.z = THREE.MathUtils.clamp(this.position.z, BOUNDS.minZ + 0.2, BOUNDS.maxZ - 0.2);

    // --- stairs ---
    this.stairCooldown = Math.max(0, this.stairCooldown - dt);
    this._updateStairs();

    // --- footsteps (alternating stereo) ---
    const moved = Math.hypot(step.x, step.z);
    this.stepDistance += moved;
    const strideLen = this.isSprinting ? 2.0 : 1.45;
    if (this.stepDistance > strideLen && moved > 0.001) {
      this.stepDistance = 0;
      this.stepSide *= -1;
      this.audio?.footstep(this.isSprinting, this.stepSide * 0.13);
    }

    // --- head bob ---
    const speedRatio = Math.min(1, Math.hypot(this.velocity.x, this.velocity.z) / SPRINT_SPEED);
    this.bobPhase += dt * (4 + speedRatio * 7);
    const bob = Math.sin(this.bobPhase * 2) * 0.028 * speedRatio;

    this._updateCamera(bob);
    this._updateFlashlight(dt);
  }

  /**
   * Gerçek merdiven yürüyüşü: oyuncu basamakların üzerinde yatayda yürürken yüksekliği
   * (this.stairY) eğim boyunca sürekli değişir; alt uca (baseX) ya da üst uca (topX)
   * ulaşınca kat değişir. Işınlama yoktur.
   */
  _updateStairs() {
    const x = this.position.x;
    const z = this.position.z;

    if (this.stair) {
      const s = this.stair.s;
      // basamak şeridinde kal (yan bariyerler zaten zorlar; emniyet için burada da sıkıştır)
      const zMin = s.z - STAIR_BAND;
      const zMax = s.z + STAIR_BAND;
      if (z < zMin) this.position.z = zMin;
      else if (z > zMax) this.position.z = zMax;
      const xx = this.position.x;
      if (this.stair.dir > 0 && xx < s.baseX - 0.01) {
        // basamaklardan geri çekildi (alt uçtan çıktı)
        this.stair = null;
        this.stairY = 0;
      } else if (this.stair.dir < 0 && xx > s.topX + 0.01) {
        // üst uçtan geri çekildi (üst kattaki sahanlığa döndü)
        this.stair = null;
        this.stairY = 0;
      } else {
        const p = Math.max(0, Math.min(1, (xx - s.baseX) / (s.topX - s.baseX)));
        if (this.stair.dir > 0) {
          this.stairY = p * FLOOR_H;
          if (p >= 1) {
            this._finishStairs(s, s.toFloor, 'up');
            return;
          }
        } else {
          this.stairY = (p - 1) * FLOOR_H;
          if (p <= 0) {
            this._finishStairs(s, s.fromFloor, 'down');
            return;
          }
        }
      }
      this.position.y = this.floor * FLOOR_H + this.stairY + EYE_HEIGHT;
      return;
    }

    // Basamak şeridinde, merdivenin x aralığındaysak artık basamakların üzerindeyiz
    // (alt kattan baseX'i geçerek ya da üst kattan topX'i geçerek girmiş oluruz; yan
    // bariyerler başka türlü girmeyi zaten engeller). Konum tabanlı tetikleme, üst
    // kattaki boşluğun üzerinde havada durmayı da önler: yandan adım atınca basamak
    // yüksekliği anında uygulanır ve şerit içinde kalınır.
    for (const s of STAIRS) {
      if (Math.abs(z - s.z) > STAIR_BAND) continue;
      if (x < s.baseX - 0.001 || x > s.topX + 0.001) continue;
      const p = Math.max(0, Math.min(1, (x - s.baseX) / (s.topX - s.baseX)));
      if (this.floor === s.fromFloor) {
        this.stair = { s, dir: 1 };
        this.stairY = p * FLOOR_H;
        this.position.y = this.floor * FLOOR_H + this.stairY + EYE_HEIGHT;
        return;
      }
      if (this.floor === s.toFloor) {
        this.stair = { s, dir: -1 };
        this.stairY = (p - 1) * FLOOR_H;
        this.position.y = this.floor * FLOOR_H + this.stairY + EYE_HEIGHT;
        return;
      }
    }

    this.stairY = 0;
    this.position.y = this.floor * FLOOR_H + EYE_HEIGHT;
  }

  _finishStairs(s, newFloor, dir) {
    const oldFloor = this.floor;
    this.stair = null;
    this.stairY = 0;
    this.floor = newFloor;
    this.position.y = newFloor * FLOOR_H + EYE_HEIGHT;
    this.stairCooldown = STAIR_COOLDOWN;
    if (oldFloor !== newFloor) {
      try {
        this.onFloorChange?.(newFloor, s, dir, oldFloor);
      } catch (err) {
        console.warn('[oyuncu] kat değişimi dinleyicisi hata verdi', err);
      }
    }
  }

  _resolveCollisions(colliders, axis) {
    for (const b of colliders) {
      // Basamaklardayken o merdivenin korkuluk/yan bariyer/üst uç kapısı yok sayılır;
      // şerit zaten basamak genişliğine sıkıştırılır (aşağı inerken alt uçtaki korkulukta takılmasın).
      if (this.stair && b.stairId === this.stair.s.id) continue;
      const cx = Math.max(b.minX, Math.min(this.position.x, b.maxX));
      const cz = Math.max(b.minZ, Math.min(this.position.z, b.maxZ));
      const dx = this.position.x - cx;
      const dz = this.position.z - cz;
      const distSq = dx * dx + dz * dz;
      if (distSq < RADIUS * RADIUS) {
        const dist = Math.sqrt(distSq) || 0.0001;
        const push = RADIUS - dist;
        if (axis === 'x') this.position.x += (dx / dist) * push;
        else this.position.z += (dz / dist) * push;
      }
    }
  }

  _updateCamera(bob) {
    this.camera.position.set(this.position.x, this.position.y + bob, this.position.z);
    this.camera.rotation.order = 'YXZ';
    this.camera.rotation.y = this.yaw;
    this.camera.rotation.x = this.pitch;
  }

  _updateFlashlight(dt) {
    // beam follows view with a touch of lag for weight
    const target = this._beamTarget.set(0, 0, -1).applyEuler(this.camera.rotation);
    this.aimDir.lerp(target, Math.min(1, dt * 9));
    this.flashlight.position.copy(this.camera.position);
    this.flashlight.position.y -= 0.12;
    this.flashTarget.position.copy(this.camera.position).addScaledVector(this.aimDir, 8);

    let intensity = this.beamActive ? BEAM_INTENSITY : 0;
    // weak cell sputters below 20%
    if (this.beamActive && this.battery < 20 && Math.random() < 0.06) {
      intensity *= Math.random() * 0.5;
    }
    if (this.flickerTime > 0 && this.beamActive) {
      this.flickerTime -= dt;
      if (Math.random() < 0.4) intensity = Math.random() * 8;
    }
    this.flashlight.intensity = intensity;
  }
}

export { EYE_HEIGHT, RADIUS, WALK_SPEED, SPRINT_SPEED, BEAM_INTENSITY };
