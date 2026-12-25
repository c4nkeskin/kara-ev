import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { BOUNDS, FLOOR_H, STAIRS } from '../world/House.js';
import { DEFAULT_GHOST_PROFILE } from '../data/ghostProfiles.js';

const STAIR_STEP_DIST = 0.5; // waypoint'a bu kadar yaklaşınca kat değişir
const STAIR_APPROACH_OFFSET = 0.9; // merdiven ağzına yaklaşma mesafesi

const GHOST_MODEL = 'models/ghost/ghost-woman.glb';
const GHOST_HEIGHT = 1.86; // metre — model tabana oturana kadar ölçeklenir
const RIM_COLOR = 0x6f9fd8;
// Model uzayında (ölçeklenmemiş GLB) göz ve yüzey ölçümleri
const EYE_MODEL_X = 0.034;
const EYE_MODEL_Y = 0.797;
const EYE_MODEL_Z = 0.022;

/**
 * KARA EV — hayalet: gerçek GLB modeli (uzun kara saçlı, solgun, hasarlı yüzlü
 * kadın), soğuk kenar ışığı, parlayan gözler, kara duman ve sarsıntılı hareket.
 * Üç katlı evin tüm katlarını dolaşır; oyuncu kat değiştirdiyse en yakın
 * merdiveni kullanarak onu takip eder.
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
    this.bobClock = Math.random() * 10;
    this.burnMeter = 0;
    this.burning = false;
    this.banishCount = 0;
    this.traversing = false;
    this.profile = DEFAULT_GHOST_PROFILE;
    this.teleportTimer = 0;
    this.onTeleport = null;
    this.materials = [];
    this.materialsReady = false;
    this.eyeHeight = 1.64;
    this.model = null;

    this._build();
    this._loadModel();
    this.setProfile(DEFAULT_GHOST_PROFILE);
    this.group.visible = false;
    scene.add(this.group);
  }

  _build() {
    this.group = new THREE.Group();
    this.visual = new THREE.Group();
    this.group.add(this.visual);

    // karanlıkta bile seçilen soğuk ışık — yüzü ve yakın çevreyi hafifçe aydınlatır.
    // Yüzeyin hemen önüne konmaz (aşırı patlama olur); yüzden ~0.8 m önde, düşük şiddet.
    this.eyeLight = new THREE.PointLight(0x96b4cc, 0.8, 5.5, 2);
    this.eyeLight.position.set(0, this.eyeHeight, 0.95);
    this.visual.add(this.eyeLight);

    // göz parıltısı (profil rengine göre yanar) — modelin göz yuvalarına oturur
    const spriteTex = this._makeGlowTexture();
    this.eyeSprites = [];
    for (const side of [-1, 1]) {
      const mat = new THREE.SpriteMaterial({
        map: spriteTex,
        color: 0x96b4cc,
        transparent: true,
        opacity: 0.6,
        depthWrite: false,
        depthTest: true,
        blending: THREE.AdditiveBlending,
      });
      const sprite = new THREE.Sprite(mat);
      sprite.userData.side = side;
      sprite.position.set(side * 0.033, this.eyeHeight, 0.035);
      sprite.scale.set(0.062, 0.046, 1);
      this.visual.add(sprite);
      this.eyeSprites.push(sprite);
    }

    // ayaklarından yükselen kara duman
    const N = 60;
    const pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 0.85;
      pos[i * 3 + 1] = Math.random() * 1.7;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 0.85;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.smoke = new THREE.Points(
      geo,
      new THREE.PointsMaterial({
        color: 0x0b0d15,
        size: 0.085,
        transparent: true,
        opacity: 0.38,
        depthWrite: false,
      })
    );
    this.smoke.renderOrder = 2;
    this.group.add(this.smoke);
  }

  _makeGlowTexture() {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.25, 'rgba(255,255,255,0.85)');
    g.addColorStop(0.6, 'rgba(255,255,255,0.25)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  _loadModel() {
    const loader = new GLTFLoader();
    loader.load(
      new URL(GHOST_MODEL, document.baseURI).href,
      (gltf) => {
        const src = gltf.scene;
        src.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(src);
        const size = box.getSize(new THREE.Vector3());
        const s = GHOST_HEIGHT / Math.max(0.001, size.y);
        const center = box.getCenter(new THREE.Vector3());
        // tabanı y=0'a oturt, yatayda merkezle
        src.scale.setScalar(s);
        src.position.set(-center.x * s, -box.min.y * s, -center.z * s);
        src.rotation.y = 0;

        const rimUniforms = { value: 0.4 };
        this._rimUniforms = rimUniforms;
        src.traverse((o) => {
          if (!o.isMesh) return;
          o.frustumCulled = false;
          const mats = Array.isArray(o.material) ? o.material : [o.material];
          for (const m of mats) {
            m.transparent = true;
            m.opacity = 0.97;
            m.depthWrite = true;
            m.metalness = 0;
            m.roughness = 0.82;
            m.color.multiplyScalar(0.92);
            m.emissive = new THREE.Color(0x0a111c);
            m.emissiveIntensity = 1;
            if (m.normalScale) m.normalScale.set(1.15, 1.15);
            m.onBeforeCompile = (shader) => {
              shader.uniforms.uRimStrength = rimUniforms;
              shader.uniforms.uRimColor = { value: new THREE.Color(RIM_COLOR) };
              shader.fragmentShader = shader.fragmentShader
                .replace('#include <common>', '#include <common>\nuniform float uRimStrength;\nuniform vec3 uRimColor;')
                .replace(
                  '#include <emissivemap_fragment>',
                  `#include <emissivemap_fragment>
                  float ghostRim = pow(1.0 - clamp(dot(normalize(vNormal), normalize(vViewPosition)), 0.0, 1.0), 2.8);
                  totalEmissiveRadiance += uRimColor * ghostRim * uRimStrength;`
                );
            };
            m.customProgramCacheKey = () => 'karaev-ghost-rim';
            m.needsUpdate = true;
            this.materials.push(m);
          }
        });
        this.materialsReady = true;
        this.model = src;
        this.visual.add(src);

        // yüz merkezine göre göz hizası, göz parıltıları ve ışık konumu
        this.eyeHeight = (EYE_MODEL_Y - box.min.y) * s;
        const eyeX = EYE_MODEL_X * s;
        const eyeZ = (EYE_MODEL_Z - center.z) * s + 0.02;
        this.eyeLight.position.set(0, this.eyeHeight, eyeZ + 0.8);
        for (const sp of this.eyeSprites) {
          sp.position.set((sp.userData.side || 1) * eyeX, this.eyeHeight, eyeZ);
          sp.scale.set(0.06 * s, 0.044 * s, 1);
        }
        this.setProfile(this.profile);
      },
      undefined,
      (err) => console.warn('[Hayalet] model yüklenemedi:', err?.message || err)
    );
  }

  /** Kişilik profilini uygular: hız, ışık dayanıklılığı, görünüm ve davranış. */
  setProfile(profile) {
    this.profile = profile || DEFAULT_GHOST_PROFILE;
    const p = this.profile;
    if (this.eyeLight) {
      this.eyeLight.color.setHex(p.eyeColor);
      this.eyeLight.intensity = p.eyeIntensity * 0.42;
    }
    for (const sp of this.eyeSprites || []) sp.material.color.setHex(p.eyeColor);
    if (this._rimUniforms) this._rimUniforms.value = p.id === 'wrath' ? 0.58 : 0.4;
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
    const sc = this.profile?.scale || 1;
    return out.set(this.group.position.x, this.floor * FLOOR_H + this.eyeHeight * sc, this.group.position.z);
  }

  /** Oyuncuya kuş uçuşu 3B uzaklık (kat farkı dahil). */
  distanceTo(player) {
    const dx = player.position.x - this.group.position.x;
    const dz = player.position.z - this.group.position.z;
    const dy = (player.floor - this.floor) * FLOOR_H + 1.5 - 1.4;
    return Math.sqrt(dx * dx + dz * dz + dy * dy);
  }

  /* ---------------- kat geçişi ---------------- */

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
        this.startChase(this._farSpawn(player), pFloor);
      }
      return false;
    }
    if (this.mode === 'hidden') return false;

    const prof = this.profile || DEFAULT_GHOST_PROFILE;

    // face the player (modelin önü +Z)
    const dx = pPos.x - this.group.position.x;
    const dz = pPos.z - this.group.position.z;
    const dist = Math.hypot(dx, dz);
    this.group.rotation.y = Math.atan2(dx, dz);

    // uneasy hover + breathing scale
    this.bobClock += dt;
    const bob = Math.sin(this.bobClock * 1.7) * prof.bobAmp;
    this.group.position.y = this.floor * FLOOR_H + 0.035 + bob;
    const breathe = 1 + Math.sin(this.bobClock * 2.3) * 0.018;
    const sc = prof.scale;
    this.group.scale.set(breathe * sc, (1 / breathe) * sc, breathe * sc);

    // beden: yaklaştıkça öne atılma, hafif salınım, takipte sarsıntı
    const reach = THREE.MathUtils.clamp(1 - dist / 5.5, 0, 1);
    const lunge = this.mode === 'chase' ? THREE.MathUtils.clamp((4.6 - dist) / 4.6, 0, 1) : 0;
    const twitch = this.mode === 'chase' ? Math.sin(t * 17.3) * 0.012 * reach : Math.sin(t * 3.1) * 0.006;
    this.visual.rotation.x = -lunge * 0.16 + Math.sin(this.bobClock * 1.3) * 0.012 + twitch;
    this.visual.rotation.z = Math.sin(t * 0.9 + 0.7) * 0.022 + twitch * 1.4;
    this.visual.position.z = lunge * 0.11;
    this.visual.position.x = Math.sin(t * 1.7) * 0.018;
    this.visual.position.y = 0.015 + Math.sin(this.bobClock * 2.1) * 0.01;

    // burning: recoils, eyes white out, body thrashes
    if (this.burning) {
      this.eyeLight.intensity = prof.eyeIntensity * 0.9 + 0.7 + Math.random() * 1.1;
      this.eyeLight.color.setHex(0xfff4dd);
      this.group.position.x += (Math.random() - 0.5) * 0.05;
      this.group.position.z += (Math.random() - 0.5) * 0.05;
      this.visual.rotation.z += (Math.random() - 0.5) * 0.1;
    } else {
      const pulse = 0.86 + Math.sin(this.bobClock * 3.1) * 0.1 + reach * 0.35;
      this.eyeLight.intensity = prof.eyeIntensity * 0.42 * pulse;
      this.eyeLight.color.setHex(prof.eyeColor);
    }
    for (const sp of this.eyeSprites) {
      sp.material.opacity = this.burning ? 0.95 : 0.5 + 0.2 * Math.sin(this.bobClock * 3.4 + sp.position.x * 40) + reach * 0.18;
      sp.material.color.setHex(this.burning ? 0xfff6df : prof.eyeColor);
    }
    if (this.materialsReady) {
      const baseOp = Math.min(1, prof.opacity + 0.03);
      const targetOp = this.burning ? 0.42 + Math.random() * 0.16 : baseOp;
      for (const m of this.materials) {
        m.opacity += (targetOp - m.opacity) * Math.min(1, dt * (this.burning ? 14 : 5));
        // yanarken: beyaz-sıcak ama hâlâ yarı saydam, titrek bir hayalet
        m.emissiveIntensity = this.burning ? 0.9 + Math.random() * 0.45 : 1;
        m.emissive.setHex(this.burning ? 0x5f86d6 : 0x0a111c);
      }
    }
    if (!this.burning) {
      this.burnMeter = Math.max(0, this.burnMeter - dt * 0.45);
    }

    // smoke churn
    const p = this.smoke.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) {
      let y = p.getY(i) + dt * 0.55;
      if (y > 2.3) y = 0.05;
      p.setY(i, y);
      p.setX(i, p.getX(i) + Math.sin(t * 2.7 + i) * dt * 0.08);
    }
    p.needsUpdate = true;

    if (this.mode === 'apparition') {
      this.apparitionTimer -= dt;
      if (prof.flicker) this.group.visible = Math.random() > 0.4;
      else if (prof.stableApparition) this.group.visible = true;
      else this.group.visible = Math.random() > 0.2;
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
      const route = this._routeStep(pFloor);
      if (route) {
        this.traversing = true;
        const rdx = route.ax - this.group.position.x;
        const rdz = route.az - this.group.position.z;
        const rd = Math.hypot(rdx, rdz);
        const stairStep = step * (this.mode === 'chase' ? 1.25 : 1.1);
        if (rd <= Math.max(STAIR_STEP_DIST, stairStep)) {
          this.floor = route.newFloor;
          this.group.position.x = route.tx;
          this.group.position.z = route.tz;
          this.group.position.y = this.floor * FLOOR_H + 0.035 + bob;
        } else {
          this.group.position.x += (rdx / rd) * stairStep;
          this.group.position.z += (rdz / rd) * stairStep;
        }
      }
    } else {
      this.traversing = false;
      if (dist > 0.001) {
        const move = Math.min(step, dist);
        this.group.position.x += (dx / dist) * move;
        this.group.position.z += (dz / dist) * move;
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
      if (!this.traversing) this.group.visible = prof.flicker ? Math.random() > 0.12 : true;
    } else {
      this.flickerClock -= dt;
      if (this.flickerClock <= 0) {
        this.group.visible = !this.group.visible;
        this.flickerClock = this.group.visible ? 0.14 + Math.random() * 0.32 : 0.035 + Math.random() * 0.09;
      }
    }

    return this.floor === pFloor && dist < prof.catchDist;
  }
}
