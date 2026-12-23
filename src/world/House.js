import * as THREE from 'three';
import * as TX from './Textures.js';
import { NOTES } from '../data/content.js';
import { createFurniture, furnitureSize } from './FurnitureModels.js';

/* =========================================================================
 * KARA EV — üç katlı ev
 *
 * Bridge Horror House (MIT, BridgeMind) evinin ruhu korunarak genişletilmiştir:
 * aynı prosedürel dokular, aynı sade kutu mobilya dili, aynı el feneri /
 * anahtar / hayalet döngüsü. Ev artık 28 × 20 m ve üç katlıdır; katlar
 * koridordaki iki merdivenle birbirine bağlanır. Salonda kanepenin karşısında
 * bir televizyon vardır.
 * ========================================================================= */

export const WALL_H = 3.2;
export const FLOOR_H = 3.2;
export const FLOORS = 3;
export const BOUNDS = { minX: -14, maxX: 14, minZ: -10, maxZ: 10 };
export const FLOOR_NAMES = ['Zemin Kat', '1. Kat', '2. Kat — Tavan Arası'];

/** Kat planları (oda adları ve sınırları). */
export const ROOMS = [
  {
    living: { minX: -14, maxX: -4, minZ: 4, maxZ: 10, name: 'Salon' },
    foyer: { minX: -4, maxX: 4, minZ: 4, maxZ: 10, name: 'Giriş Holü' },
    dining: { minX: 4, maxX: 14, minZ: 4, maxZ: 10, name: 'Yemek Odası' },
    corridor: { minX: -14, maxX: 14, minZ: 1.2, maxZ: 4, name: 'Koridor' },
    study: { minX: -14, maxX: -8, minZ: -10, maxZ: 1.2, name: 'Çalışma Odası' },
    bedroom: { minX: -8, maxX: -3, minZ: -10, maxZ: 1.2, name: 'Yatak Odası' },
    kitchen: { minX: -3, maxX: 4, minZ: -10, maxZ: 1.2, name: 'Mutfak' },
    bathroom: { minX: 4, maxX: 8, minZ: -10, maxZ: 1.2, name: 'Banyo' },
    pantry: { minX: 8, maxX: 14, minZ: -10, maxZ: 1.2, name: 'Kiler' },
  },
  {
    master: { minX: -14, maxX: -4, minZ: 4, maxZ: 10, name: 'Ebeveyn Yatak Odası' },
    landing: { minX: -4, maxX: 4, minZ: 4, maxZ: 10, name: 'Üst Hol' },
    library: { minX: 4, maxX: 14, minZ: 4, maxZ: 10, name: 'Kütüphane' },
    corridor: { minX: -14, maxX: 14, minZ: 1.2, maxZ: 4, name: 'Koridor' },
    child: { minX: -14, maxX: -8, minZ: -10, maxZ: 1.2, name: 'Çocuk Odası' },
    bath: { minX: -8, maxX: -3, minZ: -10, maxZ: 1.2, name: 'Banyo' },
    guest: { minX: -3, maxX: 4, minZ: -10, maxZ: 1.2, name: 'Misafir Odası' },
    archive: { minX: 4, maxX: 8, minZ: -10, maxZ: 1.2, name: 'Arşiv' },
    pantry: { minX: 8, maxX: 14, minZ: -10, maxZ: 1.2, name: 'Kiler' },
  },
  {
    storage: { minX: -14, maxX: -4, minZ: 4, maxZ: 10, name: 'Eski Eşya Deposu' },
    atticHall: { minX: -4, maxX: 4, minZ: 4, maxZ: 10, name: 'Tavan Arası Holü' },
    servant: { minX: 4, maxX: 14, minZ: 4, maxZ: 10, name: 'Hizmetçi Odası' },
    corridor: { minX: -14, maxX: 14, minZ: 1.2, maxZ: 4, name: 'Koridor' },
    chest: { minX: -14, maxX: -8, minZ: -10, maxZ: 1.2, name: 'Sandık Odası' },
    sewing: { minX: -8, maxX: -3, minZ: -10, maxZ: 1.2, name: 'Dikiş Odası' },
    attic: { minX: -3, maxX: 4, minZ: -10, maxZ: 1.2, name: 'Tavan Arası' },
    drying: { minX: 4, maxX: 8, minZ: -10, maxZ: 1.2, name: 'Kurutma Odası' },
    coal: { minX: 8, maxX: 14, minZ: -10, maxZ: 1.2, name: 'Kömürlük' },
  },
];

/** Merdivenler: koridorun kuzey kenarında, batı ve doğu. */
export const STAIRS = [
  {
    id: 'west',
    label: 'Batı Merdiveni',
    fromFloor: 0,
    toFloor: 1,
    baseX: -11.5,
    topX: -7.0,
    z: 2.05,
    // fromFloor'da çıkış: basamakların hemen batısında, +x yönüne yürürken
    up: { minX: -12.45, maxX: -11.5, minZ: 1.4, maxZ: 2.7, needX: 0.2 },
    // toFloor'da iniş: boşluğun doğu kenarında, -x yönüne yürürken
    down: { minX: -7.0, maxX: -6.35, minZ: 1.4, maxZ: 2.7, needX: -0.2 },
    arriveUp: { x: -6.4, z: 2.05 },
    arriveDown: { x: -12.6, z: 2.05 },
    hole: { minX: -11.5, maxX: -7.0, minZ: 1.32, maxZ: 2.78 },
  },
  {
    id: 'east',
    label: 'Doğu Merdiveni',
    fromFloor: 1,
    toFloor: 2,
    baseX: 7.0,
    topX: 11.5,
    z: 2.05,
    // fromFloor'da çıkış: basamakların hemen batısında, +x yönüne yürürken
    up: { minX: 6.35, maxX: 7.05, minZ: 1.4, maxZ: 2.7, needX: 0.2 },
    // toFloor'da iniş: boşluğun doğu kenarında, -x yönüne yürürken
    down: { minX: 11.45, maxX: 12.2, minZ: 1.4, maxZ: 2.7, needX: -0.2 },
    arriveUp: { x: 12.15, z: 2.05 },
    arriveDown: { x: 6.1, z: 2.05 },
    hole: { minX: 7.0, maxX: 11.5, minZ: 1.32, maxZ: 2.78 },
  },
];

/**
 * Televizyonlar: her katta bir tane. x,y,z ekran yüzeyinin merkezi (dünya koordinatı),
 * rotY ekranın baktığı yön (normal = (sin rotY, 0, cos rotY)).
 * sit: kanepede/yatakta rahat izleme kamerası; standPos: kalkınca durulacak yer.
 */
export const TV_SPOTS = [
  {
    id: 'living',
    floor: 0,
    room: 'Salon',
    label: 'Salon Televizyonu',
    x: -9.08,
    y: 1.5,
    z: 7.0,
    rotY: -Math.PI / 2, // ekran batıya (−x), kanepenin olduğu yöne bakar
    screenW: 1.9,
    screenH: 1.06875, // tam 16:9
    range: 2.6,
    standW: 2.4,
    sit: { x: -11.7, y: 1.12, z: 7.0, yaw: -Math.PI / 2, pitch: 0.02, fov: 50 },
    // Sehpanın kuzey yanından TV'ye bakacak şekilde ayağa kalk (sehpa ile TV sehpası arası dar).
    standPos: { x: -10.3, z: 5.45, yaw: -2.475 },
  },
  {
    id: 'landing',
    floor: 1,
    room: 'Üst Hol',
    label: 'Üst Hol Televizyonu',
    x: 0.0,
    y: FLOOR_H + 1.5,
    z: 9.7,
    rotY: Math.PI, // güney duvarında, kuzeye (odaya) bakar
    screenW: 1.9,
    screenH: 1.06875,
    range: 3.3,
    standW: 2.4,
    sit: { x: 0.0, y: FLOOR_H + 1.12, z: 7.25, yaw: Math.PI, pitch: 0.07, fov: 50 },
    standPos: { x: 0.0, z: 8.45, yaw: Math.PI },
  },
  {
    id: 'servant',
    floor: 2,
    room: 'Hizmetçi Odası',
    label: 'Hizmetçi Odası Televizyonu',
    x: 10.8,
    y: FLOOR_H * 2 + 1.5,
    z: 4.2,
    rotY: 0, // kuzey duvarında, yatağın karşısına bakar
    screenW: 1.9,
    screenH: 1.06875,
    range: 3.2,
    standW: 2.4,
    sit: { x: 10.8, y: FLOOR_H * 2 + 1.25, z: 7.3, yaw: 0, pitch: 0.08, fov: 50 },
    standPos: { x: 10.8, z: 5.6, yaw: 0 },
  },
];

/** Geriye dönük uyumluluk: salon televizyonu. */
export const TV_SPOT = TV_SPOTS[0];

const WALL_T = 0.25;
/** Kat döşemesi kalınlığı: duvarlar bir üst katın döşemesiyle çakışmasın diye bu kadar kısa biter. */
const SLAB_T = 0.12;

/* Duvarlar: dir 'x' → z = at boyunca x ekseninde; dir 'z' → x = at boyunca z ekseninde.
 * gaps: kapı / geçiş boşlukları [başlangıç, bitiş]. */
const WALL_DEFS = [
  // ---------------- ZEMİN KAT (0) ----------------
  [
    { dir: 'x', at: -10, from: -14, to: 14 },
    { dir: 'x', at: 10, from: -14, to: 14, gaps: [[-0.9, 0.9]] },
    { dir: 'z', at: -14, from: -10, to: 10 },
    { dir: 'z', at: 14, from: -10, to: 10 },
    { dir: 'x', at: 4, from: -14, to: 14, gaps: [[-1.3, 1.3], [-7.6, -6.2], [5.2, 6.6]] },
    { dir: 'x', at: 1.2, from: -14, to: 14, gaps: [[-13.6, -12.2], [-6.2, -4.8], [-0.9, 0.7], [5.6, 7.0], [10.1, 11.5]] },
    { dir: 'z', at: -8, from: -10, to: 1.2 },
    { dir: 'z', at: -3, from: -10, to: 1.2 },
    { dir: 'z', at: 4, from: -10, to: 1.2 },
    { dir: 'z', at: 8, from: -10, to: 1.2 },
    { dir: 'z', at: -4, from: 4, to: 10, gaps: [[4.1, 5.5]] },
    { dir: 'z', at: 4, from: 4, to: 10, gaps: [[4.1, 5.5]] },
  ],
  // ---------------- 1. KAT ----------------
  [
    { dir: 'x', at: -10, from: -14, to: 14 },
    { dir: 'x', at: 10, from: -14, to: 14 },
    { dir: 'z', at: -14, from: -10, to: 10 },
    { dir: 'z', at: 14, from: -10, to: 10 },
    { dir: 'x', at: 4, from: -14, to: 14, gaps: [[-1.3, 1.3], [-7.6, -6.2], [5.4, 6.8]] },
    // NOT: çocuk odasının kapısı batı duvarına yakın — batı merdiveninin boşluğu (x -11.5..-7) kapının önünü kapatmasın
    { dir: 'x', at: 1.2, from: -14, to: 14, gaps: [[-13.6, -12.2], [-6.2, -4.8], [-0.9, 0.7], [5.4, 6.8], [12.2, 13.6]] },
    { dir: 'z', at: -8, from: -10, to: 1.2 },
    { dir: 'z', at: -3, from: -10, to: 1.2 },
    { dir: 'z', at: 4, from: -10, to: 1.2 },
    { dir: 'z', at: 8, from: -10, to: 1.2 },
    { dir: 'z', at: -4, from: 4, to: 10, gaps: [[4.1, 5.5]] },
    { dir: 'z', at: 4, from: 4, to: 10, gaps: [[4.1, 5.5]] },
  ],
  // ---------------- 2. KAT (TAVAN ARASI) ----------------
  [
    { dir: 'x', at: -10, from: -14, to: 14 },
    { dir: 'x', at: 10, from: -14, to: 14 },
    { dir: 'z', at: -14, from: -10, to: 10 },
    { dir: 'z', at: 14, from: -10, to: 10 },
    { dir: 'x', at: 4, from: -14, to: 14, gaps: [[-1.3, 1.3], [-7.6, -6.2], [5.4, 6.8]] },
    { dir: 'x', at: 1.2, from: -14, to: 14, gaps: [[-11.7, -10.3], [-6.4, -5.0], [-0.9, 0.7], [5.4, 6.8], [12.2, 13.6]] },
    { dir: 'z', at: -8, from: -10, to: 1.2 },
    { dir: 'z', at: -3, from: -10, to: 1.2 },
    { dir: 'z', at: 4, from: -10, to: 1.2 },
    { dir: 'z', at: 8, from: -10, to: 1.2 },
    { dir: 'z', at: -4, from: 4, to: 10, gaps: [[4.1, 5.5]] },
    { dir: 'z', at: 4, from: 4, to: 10, gaps: [[4.1, 5.5]] },
  ],
];

class Door {
  /** Menteşeli kapı: x yönlü bir duvarda, (hingeX, wallZ) noktasından +x'e uzanır. */
  constructor(parent, floor, hingeX, wallZ, width, material, openAngle = 1.95, flip = false) {
    this.floor = floor;
    this.hingeX = hingeX;
    this.wallZ = wallZ;
    this.width = width;
    this.openAngle = openAngle;
    /** flip=true: menteşe boşluğun sağ (doğu) ucundadır, kanat −x yönüne uzanır. */
    this.flip = !!flip;
    this.angle = 0;
    this.target = 0;
    this.speed = 2.2;

    const fy = floor * FLOOR_H;
    this.group = new THREE.Group();
    this.group.position.set(hingeX, fy, wallZ);
    const geo = new THREE.BoxGeometry(width - 0.04, 2.42, 0.07);
    this.mesh = new THREE.Mesh(geo, material);
    const dir = this.flip ? -1 : 1;
    this.mesh.position.set((dir * width) / 2, 1.21, 0);
    this.mesh.castShadow = true;
    this.group.add(this.mesh);
    const knob = new THREE.Mesh(
      new THREE.SphereGeometry(0.035, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0x6a5a30, metalness: 0.8, roughness: 0.4 })
    );
    knob.position.set(dir * (width - 0.12), 1.05, 0.06);
    this.group.add(knob);
    parent.add(this.group);
    this.mesh.userData.interact = { type: 'door', door: this };
  }

  get isClosed() {
    return Math.abs(this.angle) < 0.12;
  }
  get isOpen() {
    return Math.abs(this.angle) > this.openAngle - 0.2;
  }

  setOpen(open, speed = 2.2) {
    this.target = open ? (this.flip ? -this.openAngle : this.openAngle) : 0;
    this.speed = speed;
  }

  toggle() {
    this.setOpen(!this.isOpen);
  }

  update(dt) {
    const d = this.target - this.angle;
    if (Math.abs(d) > 0.002) {
      this.angle += Math.sign(d) * Math.min(Math.abs(d), this.speed * dt);
      this.group.rotation.y = this.angle;
    }
  }

  aabb() {
    if (!this.isClosed) return null;
    return {
      f: this.floor,
      minX: this.flip ? this.hingeX - this.width : this.hingeX,
      maxX: this.flip ? this.hingeX : this.hingeX + this.width,
      minZ: this.wallZ - 0.1,
      maxZ: this.wallZ + 0.1,
    };
  }
}

export class House {
  constructor(scene) {
    this.scene = scene;
    this.staticColliders = [];
    this.doors = [];
    this.interactables = [];
    this.keys = [];
    this.bulbs = [];
    this.windowLights = [];
    this.candles = [];
    this.occluders = [];
    this.props = {};
    this.tvs = [];
    this.dormantLights = [];
    this.dormantOn = false;
    this.flickerTime = 0;
    this.lightningTime = 0;
    this.blackout = false;
    this._floorTex = TX.woodFloor();
    this._wallMatCache = new Map();
    this._occRay = new THREE.Raycaster();
    this._tmpV = new THREE.Vector3();

    this.mats = this._materials();
    this._buildSlabs();
    this._buildWalls();
    this._buildStairs();
    this._buildDoors();
    this._buildFurniture0();
    this._buildFurniture1();
    this._buildFurniture2();
    this._buildTvs();
    this._buildWindows();
    this._buildDecor();
    this._buildLights();
    this._buildItems();
    this._buildDust();
  }

  /* ---------------- materials ---------------- */

  _materials() {
    const wallTex = TX.wallpaper();
    const ceilTex = TX.plaster();
    ceilTex.repeat.set(8, 6);
    const woodTex = TX.darkWood();
    const fabricTex = TX.fabric();
    return {
      wallTexBase: wallTex,
      ceiling: new THREE.MeshStandardMaterial({ map: ceilTex, roughness: 0.95 }),
      wood: new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.7, metalness: 0.05 }),
      fabric: new THREE.MeshStandardMaterial({ map: fabricTex, roughness: 0.95 }),
      brass: new THREE.MeshStandardMaterial({ color: 0xa07a22, metalness: 0.9, roughness: 0.3, emissive: 0x2a1d06 }),
      paper: new THREE.MeshStandardMaterial({ map: TX.paper(), roughness: 0.9, side: THREE.DoubleSide }),
      porcelain: new THREE.MeshStandardMaterial({ color: 0xa9a59c, roughness: 0.35, metalness: 0.05 }),
      darkMetal: new THREE.MeshStandardMaterial({ color: 0x0b0b0e, roughness: 0.45, metalness: 0.5 }),
      screen: new THREE.MeshStandardMaterial({ color: 0x05070c, roughness: 0.15, metalness: 0.2, emissive: 0x0a1220, emissiveIntensity: 0.5 }),
    };
  }

  _wallMaterial(len) {
    const key = Math.max(0.5, Math.round(len * 2) / 2);
    let mat = this._wallMatCache.get(key);
    if (!mat) {
      const tex = this.mats.wallTexBase.clone();
      tex.needsUpdate = true;
      tex.repeat.set(Math.max(1, len / 2.6), 1.25);
      mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 });
      this._wallMatCache.set(key, mat);
    }
    return mat;
  }

  /* ---------------- structure ---------------- */

  /**
   * Tek parça kat döşemesi: dış dikdörtgen + isteğe bağlı merdiven boşluğu deliği.
   * Daha önce döşeme dikdörtgen parçalara bölünüyordu; parça sınırları (z=1.32 ve z=2.78)
   * tam kapı eşiklerinden geçip 1. ve 2. katta görünür dikişler/boşluklar oluşturuyordu.
   * UV'ler dünya metre cinsinden olduğundan döşeme tahtaları kesintisiz devam eder.
   */
  _slabFloor(yTop, hole, X0, X1, Z0, Z1, thick = SLAB_T) {
    const shape = new THREE.Shape();
    shape.moveTo(X0, -Z0);
    shape.lineTo(X1, -Z0);
    shape.lineTo(X1, -Z1);
    shape.lineTo(X0, -Z1);
    shape.closePath();
    if (hole) {
      const p = new THREE.Path();
      p.moveTo(hole.minX, -hole.minZ);
      p.lineTo(hole.maxX, -hole.minZ);
      p.lineTo(hole.maxX, -hole.maxZ);
      p.lineTo(hole.minX, -hole.maxZ);
      p.closePath();
      shape.holes.push(p);
    }
    const geo = new THREE.ExtrudeGeometry(shape, { depth: thick, bevelEnabled: false, curveSegments: 1 });
    // Şekil düzlemi (x, y) = (dünya x, −dünya z); katı yukarı doğru kalınlık kadar çıkar.
    geo.rotateX(-Math.PI / 2);
    const tex = this._floorTex.clone();
    tex.needsUpdate = true;
    tex.repeat.set(1 / 2.4, 1 / 2.4); // UV = şekil koordinatı (metre)
    const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.86, metalness: 0.04 });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.y = yTop - thick;
    mesh.receiveShadow = true;
    this.scene.add(mesh);
    this.occluders.push(mesh);
    return mesh;
  }

  /** Kat döşemeleri; üst katlarda merdiven boşluğu (hole) bırakılır. */
  _buildSlabs() {
    const X0 = -14.2;
    const X1 = 14.2;
    const Z0 = -10.2;
    const Z1 = 10.2;
    // zemin kat döşemesi
    this._slabFloor(0, null, X0, X1, Z0, Z1);
    // 1. kat döşemesi — batıdaki merdiven boşluğu
    this._slabFloor(FLOOR_H, STAIRS[0].hole, X0, X1, Z0, Z1);
    // 2. kat döşemesi — doğudaki merdiven boşluğu
    this._slabFloor(FLOOR_H * 2, STAIRS[1].hole, X0, X1, Z0, Z1);
    // çatı tavanı
    const roofTex = this.mats.ceiling.map.clone();
    roofTex.needsUpdate = true;
    roofTex.repeat.set(9, 6);
    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(X1 - X0, 0.2, Z1 - Z0),
      new THREE.MeshStandardMaterial({ map: roofTex, roughness: 0.95 })
    );
    roof.position.set(0, FLOOR_H * 3 - 0.1, 0);
    this.scene.add(roof);
  }

  _buildWalls() {
    for (let f = 0; f < FLOORS; f++) {
      for (const def of WALL_DEFS[f]) this._buildWall(f, def);
    }
  }

  _buildWall(f, def) {
    const gaps = (def.gaps || []).slice().sort((a, b) => a[0] - b[0]);
    let cursor = def.from;
    const segs = [];
    // Duvarlar üst katın döşemesinin altına kadar yükselir (WALL_H - SLAB_T): aksi hâlde
    // duvarın üst yüzü ile bir üst katın döşemesi aynı düzlemde kalıp eşiklerde z-fighting yapıyordu.
    // 1 cm üst kat döşemesinin içine girer: görünür yüzeyler çakışmaz, ince boşluk kalmaz.
    const wallTop = WALL_H - SLAB_T + 0.01;
    for (const [g0, g1] of gaps) {
      if (g0 > cursor) segs.push([cursor, g0]);
      // kapı boşluğunun üstündeki lento
      this._wallBox(f, def, g0, g1, 2.45, wallTop, false);
      cursor = g1;
    }
    if (cursor < def.to) segs.push([cursor, def.to]);
    for (const [a, b] of segs) this._wallBox(f, def, a, b, 0, wallTop, true);
  }

  _wallBox(f, def, a, b, y0, y1, collide) {
    const len = b - a;
    if (len < 0.02) return null;
    const h = y1 - y0;
    const fy = f * FLOOR_H;
    const geo =
      def.dir === 'x' ? new THREE.BoxGeometry(len, h, WALL_T) : new THREE.BoxGeometry(WALL_T, h, len);
    const mesh = new THREE.Mesh(geo, this._wallMaterial(len));
    if (def.dir === 'x') mesh.position.set((a + b) / 2, fy + y0 + h / 2, def.at);
    else mesh.position.set(def.at, fy + y0 + h / 2, (a + b) / 2);
    mesh.receiveShadow = true;
    mesh.castShadow = true;
    this.scene.add(mesh);
    this.occluders.push(mesh);
    if (collide) {
      const half = WALL_T / 2 + 0.02;
      this.staticColliders.push(
        def.dir === 'x'
          ? { f, minX: a, maxX: b, minZ: def.at - half, maxZ: def.at + half }
          : { f, minX: def.at - half, maxX: def.at + half, minZ: a, maxZ: b }
      );
      this._baseboards(f, def, a, b);
    }
    return mesh;
  }

  _baseboards(f, def, a, b) {
    const len = b - a;
    if (len < 0.4) return;
    const fy = f * FLOOR_H;
    for (const side of [-1, 1]) {
      const off = side * (WALL_T / 2 + 0.018);
      const geo =
        def.dir === 'x' ? new THREE.BoxGeometry(len, 0.13, 0.035) : new THREE.BoxGeometry(0.035, 0.13, len);
      const trim = new THREE.Mesh(geo, this.mats.wood);
      if (def.dir === 'x') trim.position.set((a + b) / 2, fy + 0.065, def.at + off);
      else trim.position.set(def.at + off, fy + 0.065, (a + b) / 2);
      trim.receiveShadow = true;
      this.scene.add(trim);
    }
  }

  /* ---------------- stairs & railings ---------------- */

  _buildStairs() {
    const stepCount = 12;
    const rise = FLOOR_H / stepCount;
    const mat = this.mats.wood;
    for (const s of STAIRS) {
      const fy = s.fromFloor * FLOOR_H;
      const run = s.topX - s.baseX;
      const stepRun = run / stepCount;
      const zCenter = s.z;
      const zDepth = 1.44;
      for (let i = 0; i < stepCount; i++) {
        const top = (i + 1) * rise;
        const x = s.baseX + (i + 0.5) * stepRun;
        const step = new THREE.Mesh(new THREE.BoxGeometry(stepRun + 0.02, top, zDepth), mat);
        step.position.set(x, fy + top / 2, zCenter);
        step.castShadow = true;
        step.receiveShadow = true;
        this.scene.add(step);
      }
      // basamakların altındaki koyu dolgu (dışarıdan merdiven gibi görünür)
      const sideL = new THREE.Mesh(new THREE.BoxGeometry(run, 0.12, 0.06), mat);
      sideL.position.set((s.baseX + s.topX) / 2, fy + FLOOR_H * 0.5, zCenter - zDepth / 2);
      sideL.rotation.z = Math.atan2(FLOOR_H, run);
      this.scene.add(sideL);

      // açık (güney) kenarda eğimli tırabzan: basamaklara yandan girilmesin, görsel olarak da gerçekçi olsun
      const railSlope = Math.hypot(run, FLOOR_H);
      const railAngle = Math.atan2(FLOOR_H, run);
      const zRail = zCenter + zDepth / 2 - 0.03;
      for (const hOff of [0.98, 0.5]) {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(railSlope, 0.07, 0.07), mat);
        bar.position.set((s.baseX + s.topX) / 2, fy + FLOOR_H * 0.5 + hOff, zRail);
        bar.rotation.z = railAngle;
        bar.castShadow = true;
        this.scene.add(bar);
      }
      for (let i = 0; i <= 4; i++) {
        const p = i / 4;
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.0, 0.07), mat);
        post.position.set(s.baseX + run * p, fy + FLOOR_H * p + 0.5, zRail);
        post.castShadow = true;
        this.scene.add(post);
      }

      // ---- ÇARPIŞMALAR ----
      // Basamaklar gerçekten yürünebilir (bkz. Player._updateStairs): gövdeyi kaplayan yüzen
      // çarpışma kutusu yok. Yalnızca yan bariyerler (kuzey duvar / güney tırabzan) ve
      // alt kattaki üst uç kapısı (basamakların altına/üstüne yandan girilmesin) vardır.
      const zMin = zCenter - zDepth / 2; // 1.33
      const zMax = zCenter + zDepth / 2; // 2.77
      this.staticColliders.push({ f: s.fromFloor, minX: s.baseX, maxX: s.topX, minZ: zMin - 0.06, maxZ: 1.40, stairId: s.id });
      this.staticColliders.push({ f: s.fromFloor, minX: s.baseX, maxX: s.topX, minZ: 2.70, maxZ: zMax + 0.06, stairId: s.id });
      this.staticColliders.push({
        f: s.fromFloor,
        minX: s.topX - 0.02,
        maxX: s.topX + 0.06,
        minZ: zMin - 0.06,
        maxZ: zMax + 0.06,
        stairGate: true,
        stairId: s.id,
      });
      // Üst kattaki boşluk: yalnızca yan kenarlar kapalı; üst uç (x = topX) açık,
      // oyuncu oradan basamaklara binip aşağı yürür.
      const h = s.hole;
      this.staticColliders.push({ f: s.toFloor, minX: h.minX, maxX: h.maxX, minZ: h.minZ - 0.05, maxZ: 1.40, stairId: s.id });
      this.staticColliders.push({ f: s.toFloor, minX: h.minX, maxX: h.maxX, minZ: 2.70, maxZ: h.maxZ + 0.05, stairId: s.id });
    }

    // 1. kattaki batı boşluğunun korkulukları
    this._railing(1, STAIRS[0].hole, 'south', STAIRS[0].id);
    this._railing(1, STAIRS[0].hole, 'west', STAIRS[0].id);
    // 2. kattaki doğu boşluğunun korkulukları
    this._railing(2, STAIRS[1].hole, 'south', STAIRS[1].id);
    this._railing(2, STAIRS[1].hole, 'west', STAIRS[1].id);
  }

  _railing(f, hole, edge, stairId = null) {
    const fy = f * FLOOR_H;
    const mat = this.mats.wood;
    const h = 1.0;
    const rail = (w, d, x, z, y) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.07, d), mat);
      m.position.set(x, fy + y, z);
      m.castShadow = true;
      this.scene.add(m);
      return m;
    };
    const post = (x, z) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.07, h, 0.07), mat);
      m.position.set(x, fy + h / 2, z);
      this.scene.add(m);
    };
    if (edge === 'south') {
      const z = hole.maxZ + 0.02;
      const len = hole.maxX - hole.minX;
      rail(len, 0.08, (hole.minX + hole.maxX) / 2, z, h);
      rail(len, 0.05, (hole.minX + hole.maxX) / 2, z, h * 0.5);
      const n = Math.max(2, Math.round(len / 0.8));
      for (let i = 0; i <= n; i++) post(hole.minX + (len * i) / n, z);
      this.staticColliders.push({ f, minX: hole.minX - 0.06, maxX: hole.maxX + 0.06, minZ: hole.maxZ - 0.05, maxZ: hole.maxZ + 0.1, stairId });
    } else {
      const x = hole.minX - 0.02;
      const len = hole.maxZ - hole.minZ;
      rail(0.08, len, x, (hole.minZ + hole.maxZ) / 2, h);
      rail(0.05, len, x, (hole.minZ + hole.maxZ) / 2, h * 0.5);
      const n = Math.max(2, Math.round(len / 0.8));
      for (let i = 0; i <= n; i++) post(x, hole.minZ + (len * i) / n);
      this.staticColliders.push({ f, minX: hole.minX - 0.1, maxX: hole.minX + 0.05, minZ: hole.minZ - 0.02, maxZ: hole.maxZ + 0.05, stairId });
    }
  }

  /* ---------------- doors ---------------- */

  _addDoor(f, hingeX, wallZ, width, extra = {}) {
    const d = new Door(this.scene, f, hingeX, wallZ, width, this.mats.wood, 1.95, !!extra.flip);
    if (extra.open) {
      d.angle = d.target = d.flip ? -d.openAngle : d.openAngle;
      d.group.rotation.y = d.angle;
    }
    this.doors.push(d);
    this.interactables.push(d.mesh);
    return d;
  }

  _buildDoors() {
    const props = this.props;
    // Zemin kat
    // Çalışma odasının kapısı batı duvarına (x=-14) çok yakın olduğundan menteşesi doğu ucuna
    // alındı ve kuzeye doğru açılıyor; böylece açık kanat duvarın içine girmiyor.
    props.studyDoor = this._addDoor(0, -12.2, 1.2, 1.4, { flip: true });
    props.bedroomDoor = this._addDoor(0, -6.2, 1.2, 1.4, { open: true });
    props.bathroomDoor = this._addDoor(0, 5.6, 1.2, 1.4);
    props.frontDoor = this._addDoor(0, -0.9, 10, 1.8);
    props.frontDoor.mesh.userData.interact = { type: 'frontdoor', door: props.frontDoor };
    // 1. kat
    props.childDoor = this._addDoor(1, -12.2, 1.2, 1.4, { flip: true });
    props.bathDoor = this._addDoor(1, -6.2, 1.2, 1.4);
    // 2. kat
    props.sandikDoor = this._addDoor(2, -11.7, 1.2, 1.4);
  }

  /* ---------------- furniture helpers ---------------- */

  _box(f, x, z, w, h, d, mat, collide = true, y = null) {
    const fy = f * FLOOR_H;
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, fy + (y === null ? h / 2 : y), z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    this.scene.add(mesh);
    if (collide) {
      this.staticColliders.push({ f, minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2 });
    }
    return mesh;
  }

  /**
   * Gerçek mobilya modeli (Kenney Furniture Kit) yerleştirir.
   * Yerel ölçüler: w = ön yüz boyunca genişlik, d = önden arkaya derinlik, h = yükseklik.
   * Modelin önü yerel +z'dir (yataklarda baş yerel −z ucundadır), rotY kadar döndürülür.
   * Çarpışma kutusu döndürülmüş ayak izinden hesaplanır; opts.collide=false ya da
   * opts.collider={minX,maxX,minZ,maxZ} ile değiştirilebilir.
   */
  _model(f, name, x, z, w, h, d, rotY = 0, opts = {}) {
    const fy = f * FLOOR_H;
    const baseY = fy + (opts.y || 0);
    const model = createFurniture(name);
    let mesh;
    if (model) {
      const size = furnitureSize(name);
      mesh = model;
      mesh.scale.set(w / size.x, h / size.y, d / size.z);
      mesh.position.set(x, baseY, z);
      mesh.rotation.y = rotY;
      this.scene.add(mesh);
    } else {
      // Model yüklenemezse eski kutu mobilyaya düş (oyun yine çalışsın)
      const mat = this.mats[opts.fallback || 'wood'] || this.mats.wood;
      mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      mesh.position.set(x, baseY + h / 2, z);
      mesh.rotation.y = rotY;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      this.scene.add(mesh);
    }
    if (opts.collide !== false) {
      if (opts.collider) {
        this.staticColliders.push({ f, ...opts.collider });
      } else {
        const c = Math.abs(Math.cos(rotY));
        const s = Math.abs(Math.sin(rotY));
        const hx = (w / 2) * c + (d / 2) * s;
        const hz = (w / 2) * s + (d / 2) * c;
        this.staticColliders.push({ f, minX: x - hx, maxX: x + hx, minZ: z - hz, maxZ: z + hz });
      }
    }
    return mesh;
  }

  /**
   * Kanepe/yatağa bakınca E ile TV izleme modunu açar. Mobilya modelleri ince panellerden
   * oluştuğu için nişan ışını aralıklardan geçebilir; bu yüzden etkileşim için mobilyayı
   * saran görünmez bir kutu (proxy) kullanılır. Görünen modelin kendisine dokunulmaz.
   */
  _markSeat(f, x, z, w, h, d, rotY, info) {
    const fy = f * FLOOR_H;
    const mat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false });
    const proxy = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    proxy.position.set(x, fy + h / 2, z);
    proxy.rotation.y = rotY;
    proxy.userData.interact = { ...info };
    this.scene.add(proxy);
    this.interactables.push(proxy);
  }

  /** Duvar/oda sınırına göre eksen hizalı tek parça mobilya için kısa yol. */
  _rug(f, x, z, w, d, r = 36, g = 24, b = 24) {
    const rug = new THREE.Mesh(
      new THREE.PlaneGeometry(w, d),
      new THREE.MeshStandardMaterial({ map: TX.fabric(r, g, b), roughness: 1 })
    );
    rug.rotation.x = -Math.PI / 2;
    rug.position.set(x, f * FLOOR_H + 0.012, z);
    rug.receiveShadow = true;
    this.scene.add(rug);
    return rug;
  }

  /* ---------------- ZEMİN KAT mobilyaları ---------------- */

  _buildFurniture0() {
    const { wood } = this.mats;
    const PI = Math.PI;

    // --- SALON (x -14..-4, z 4..10) ---
    // Kanepe: sırtı batı duvarına yakın, yüzü doğuya (televizyona) dönük.
    // "Kanepede İzle" modu kamerayı oturağa oturtur; gövde çarpışması yaklaşmayı sınırlar.
    // Kanepeye bakıp E: doğrudan kanepede TV izleme moduna geçirir (arka kapıdan değil).
    // Sehpa ile arasındaki geçiş rahatlasın diye kanepe batıya 20 cm çekildi.
    this._model(0, 'loungeSofaLong', -11.9, 7.0, 2.6, 1.12, 1.0, PI / 2, {
      collider: { minX: -12.5, maxX: -11.4, minZ: 5.7, maxZ: 8.3 },
    });
    this._markSeat(0, -11.9, 7.0, 1.0, 1.12, 2.6, PI / 2, { type: 'seat', tvId: 'living', seat: 'sofa' });
    // Diğer salon eşyaları
    this._model(0, 'loungeChairRelax', -5.9, 8.6, 1.0, 1.0, 1.0, -PI / 2, { fallback: 'fabric' }); // koltuk (okuma köşesi)
    // Sehpa kanepenin önünde (kanepe ile TV sehpası arasında), TV'nin arkasında değil.
    this._model(0, 'tableCoffee', -10.35, 7.0, 1.5, 0.42, 0.7, PI / 2); // sehpa
    this._model(0, 'bookcaseClosedWide', -8.6, 9.55, 2.2, 2.3, 0.45, PI); // kitaplık (güney duvarı)
    this._model(0, 'bookcaseClosed', -13.55, 4.9, 1.4, 2.5, 0.6, PI / 2); // uzun dolap (batı duvarı, kuzey)
    this._model(0, 'bookcaseClosed', -13.55, 9.4, 1.0, 2.2, 0.6, PI / 2); // dolap (batı duvarı, güney)
    this._rug(0, -10.2, 7.0, 3.4, 2.6, 38, 26, 22);

    // --- GİRİŞ HOLÜ (x -4..4, z 4..10) ---
    this._model(0, 'sideTableDrawers', 2.6, 9.3, 1.0, 0.85, 0.5, PI); // yan sehpa (not burada)
    this._model(0, 'coatRackStanding', -3.4, 6.4, 0.5, 1.75, 0.5, 0.4); // portmanto
    // Dede saati (özel yüz kadranıyla)
    this._box(0, -3.2, 9.4, 0.55, 2.6, 0.55, wood); // dede saati gövdesi
    const clockFace = new THREE.Mesh(
      new THREE.CircleGeometry(0.16, 20),
      new THREE.MeshStandardMaterial({ color: 0xb8a888, roughness: 0.6 })
    );
    clockFace.position.set(-3.2, 2.1, 9.11);
    clockFace.rotation.y = Math.PI;
    this.scene.add(clockFace);
    const clockHand = new THREE.Mesh(
      new THREE.BoxGeometry(0.02, 0.12, 0.02),
      new THREE.MeshStandardMaterial({ color: 0x1a1410 })
    );
    clockHand.position.set(-3.2, 2.14, 9.1);
    this.scene.add(clockHand);
    this._rug(0, 0, 7.2, 3.0, 2.2, 34, 26, 30);

    // --- YEMEK ODASI (x 4..14, z 4..10) ---
    this._model(0, 'tableCross', 9.2, 6.8, 3.0, 0.78, 1.4, 0); // uzun masa
    for (const [cx, cz, ry] of [
      [8.1, 5.8, 0],
      [9.2, 5.8, 0],
      [10.3, 5.8, 0],
      [8.1, 7.8, PI],
      [9.2, 7.8, PI],
      [10.3, 7.8, PI],
    ]) {
      this._model(0, 'chair', cx, cz, 0.42, 0.9, 0.42, ry, { collide: false }); // sandalyeler masaya dönük
    }
    this._model(0, 'bookcaseClosedDoors', 13.5, 5.3, 1.8, 1.5, 0.6, -PI / 2); // büfe
    this._model(0, 'bookcaseClosedDoors', 5.2, 9.55, 1.6, 2.4, 0.5, PI); // porselen dolabı
    this._rug(0, 9.2, 6.8, 3.6, 2.4, 40, 26, 22);

    // --- ÇALIŞMA ODASI (x -14..-8, z -10..1.2) ---
    this._model(0, 'desk', -11.0, -8.0, 1.9, 0.78, 0.95, 0); // çalışma masası
    this._model(0, 'books', -11.5, -7.55, 0.34, 0.1, 0.24, 0.35, { y: 0.78, collide: false });
    this._model(0, 'chair', -11.0, -7.05, 0.45, 0.9, 0.45, PI, { collide: false }); // sandalye
    this._model(0, 'bookcaseClosed', -13.55, -6.8, 2.2, 2.5, 0.6, PI / 2); // kitaplık (batı; pencereyi kapatmasın diye kuzeye kaydırıldı)
    this._model(0, 'bookcaseClosed', -13.55, -9.0, 1.6, 2.5, 0.6, PI / 2); // kitaplık (batı 2)
    this._model(0, 'bookcaseClosedWide', -9.2, -9.55, 1.6, 2.3, 0.5, 0); // raf (kuzey)

    // --- YATAK ODASI (x -8..-3, z -10..1.2) ---
    this._model(0, 'bedDouble', -5.4, -7.6, 1.9, 0.55, 2.5, 0, { fallback: 'fabric' }); // yatak (baş kuzeyde)
    this._model(0, 'sideTableDrawers', -7.4, -8.9, 1.0, 1.1, 0.6, 0); // şifonyer (not burada)
    this._model(0, 'cabinetBedDrawer', -4.1, -9.0, 0.5, 0.6, 0.5, 0); // komodin
    this._model(0, 'bookcaseClosedDoors', -3.45, -5.2, 1.4, 2.4, 0.6, -PI / 2); // gardırop

    // --- MUTFAK (x -3..4, z -10..1.2) ---
    // Kuzey tezgâhı: yan yana gerçek mutfak dolapları (dolap, çekmece, evye, ocak…)
    const northUnits = ['kitchenCabinet', 'kitchenCabinetDrawer', 'kitchenSink', 'kitchenStove', 'kitchenCabinet', 'kitchenCabinetDrawer', 'kitchenCabinet'];
    const unitW = 6.4 / northUnits.length;
    northUnits.forEach((name, i) => {
      this._model(0, name, -2.7 + (i + 0.5) * unitW, -9.45, unitW, 0.95, 0.75, 0);
    });
    // Doğu tezgâhı (kuzey tezgâhının bittiği z=-9.075'ten z=-6.7'ye kadar; köşede üst üste binmez)
    const eastZ0 = -9.075;
    const eastLen = 2.375 / 3;
    ['kitchenCabinet', 'kitchenCabinetDrawer', 'kitchenCabinet'].forEach((name, i) => {
      this._model(0, name, 3.55, eastZ0 + (i + 0.5) * eastLen, eastLen, 0.95, 0.6, -PI / 2);
    });
    this._model(0, 'kitchenFridgeLarge', 3.4, -5.6, 0.85, 1.9, 0.85, -PI / 2); // buzdolabı
    this._model(0, 'table', 0.2, -4.2, 1.2, 0.78, 1.6, PI / 2); // mutfak masası (sandalyeler iki yanında)
    this.props.kitchenChair = this._model(0, 'chair', -1.1, -4.2, 0.45, 0.9, 0.45, PI / 2, { collide: false }); // kayan sandalye
    this._model(0, 'chair', 1.5, -4.2, 0.45, 0.9, 0.45, -PI / 2, { collide: false }); // ikinci sandalye

    // --- BANYO (x 4..8, z -10..1.2) ---
    this._model(0, 'bathtub', 7.2, -8.6, 2.2, 0.6, 1.2, PI / 2, { fallback: 'porcelain' }); // küvet
    this._model(0, 'bathroomSink', 4.6, -8.8, 0.9, 0.85, 0.6, PI / 2); // lavabo dolabı
    this._model(0, 'bathroomMirror', 4.2, -8.8, 0.7, 0.9, 0.06, PI / 2, { y: 1.15, collide: false }); // ayna
    this._model(0, 'bathroomCabinet', 4.5, -6.0, 1.2, 1.6, 0.5, PI / 2); // dolap
    this._model(0, 'toiletSquare', 7.5, -4.6, 0.62, 0.76, 0.7, -PI / 2, { fallback: 'porcelain' }); // klozet

    // --- KİLER (x 8..14, z -10..1.2) ---
    this._model(0, 'bookcaseOpen', 13.5, -7.0, 1.0, 2.4, 0.6, -PI / 2); // raflar (doğu)
    this._model(0, 'bookcaseOpen', 13.5, -8.0, 1.0, 2.4, 0.6, -PI / 2);
    this._model(0, 'bookcaseOpen', 13.5, -9.0, 1.0, 2.4, 0.6, -PI / 2);
    this._model(0, 'bookcaseOpen', 9.4, -9.55, 1.2, 2.2, 0.5, 0); // raflar (kuzey)
    this._model(0, 'bookcaseOpen', 10.6, -9.55, 1.2, 2.2, 0.5, 0);
    this._model(0, 'cabinetBed', 9.2, -5.0, 0.9, 0.9, 0.9, 0); // sandık
    this._model(0, 'cabinetBed', 11.8, -7.2, 1.0, 0.7, 1.0, 0); // sandık

    // --- KORİDOR ---
    this._model(0, 'sideTable', 2.2, 3.62, 1.2, 0.85, 0.4, PI); // koridor sehpası
    this._model(0, 'sideTableDrawers', -3.6, 3.6, 1.0, 0.8, 0.42, PI); // konsol
  }

  /* ---------------- 1. KAT mobilyaları ---------------- */

  _buildFurniture1() {
    const PI = Math.PI;

    // --- EBEVEYN YATAK ODASI (x -14..-4, z 4..10) ---
    this._model(1, 'bedDouble', -10.4, 7.4, 2.0, 0.55, 2.6, PI, { fallback: 'fabric' }); // yatak (baş güneyde)
    this._model(1, 'bench', -10.4, 5.5, 1.4, 0.5, 0.5, 0); // sandık/banç (yatak ucu)
    this._model(1, 'sideTableDrawers', -13.2, 8.9, 1.2, 1.1, 0.6, PI / 2); // şifonyer (batı duvarı)
    this._model(1, 'bookcaseClosedDoors', -4.5, 8.8, 1.6, 2.4, 0.6, -PI / 2); // gardırop
    this._model(1, 'sideTableDrawers', -6.2, 9.55, 1.4, 0.8, 0.5, PI); // makyaj masası
    this._model(1, 'bathroomMirror', -6.2, 9.85, 0.8, 1.0, 0.06, PI, { y: 0.82, collide: false }); // makyaj aynası
    this._model(1, 'stoolBar', -6.0, 8.7, 0.45, 0.5, 0.45, 0, { collide: false }); // puf
    this._model(1, 'cabinetBedDrawer', -12.0, 9.55, 0.6, 0.65, 0.5, PI); // komodin (yatak başının yanında)
    this._rug(1, -10.4, 7.2, 3.6, 2.6, 44, 30, 26);

    // --- ÜST HOL (x -4..4, z 4..10) ---
    // Kanepenin sırtı kuzeye (koridora), yüzü güney duvarındaki televizyona dönük.
    // Gövde çarpışması yaklaşmayı sınırlar (salondaki gibi).
    this._model(1, 'loungeSofaLong', 0, 7.0, 2.6, 1.12, 1.0, 0, {
      collider: { minX: -1.35, maxX: 1.35, minZ: 6.48, maxZ: 7.52 },
    });
    this._markSeat(1, 0, 7.0, 2.6, 1.12, 1.0, 0, { type: 'seat', tvId: 'landing', seat: 'sofa' });
    this._model(1, 'sideTableDrawers', 2.9, 9.4, 1.2, 0.85, 0.5, PI); // konsol
    this._rug(1, 0, 7.4, 3.2, 2.4, 34, 28, 30);

    // --- KÜTÜPHANE (x 4..14, z 4..10) ---
    const libShelfW = 4.0 / 3;
    ['bookcaseClosedWide', 'bookcaseOpen', 'bookcaseClosedWide'].forEach((name, i) => {
      this._model(1, name, 11.0 - 4.0 / 2 + (i + 0.5) * libShelfW, 9.6, libShelfW, 2.8, 0.5, PI); // kitaplıklar (güney)
    });
    for (let i = 0; i < 3; i++) {
      this._model(1, i === 1 ? 'bookcaseClosedWide' : 'bookcaseOpen', 13.6, 4.2 + (i + 0.5) * (3.2 / 3), 3.2 / 3, 2.8, 0.45, -PI / 2); // kitaplıklar (doğu; doğu penceresinin kuzeyinde)
    }
    this._model(1, 'tableCross', 8.0, 7.0, 1.8, 0.78, 1.0, 0); // okuma masası
    this._model(1, 'books', 7.7, 6.85, 0.3, 0.09, 0.22, 0.4, { y: 0.78, collide: false });
    this._model(1, 'chair', 8.0, 6.1, 0.45, 0.9, 0.45, 0, { collide: false }); // sandalye (masaya dönük)
    this._model(1, 'loungeChair', 6.2, 8.4, 0.95, 0.9, 0.95, PI, { fallback: 'fabric' }); // koltuk
    this._model(1, 'bookcaseClosedDoors', 4.6, 9.0, 1.2, 2.0, 0.55, PI / 2); // küçük dolap
    this._rug(1, 8.6, 7.2, 3.2, 2.2, 30, 34, 28);

    // --- ÇOCUK ODASI (x -14..-8, z -10..1.2) ---
    this._model(1, 'bedSingle', -12.8, -7.8, 1.6, 0.5, 2.2, 0, { fallback: 'fabric' }); // küçük yatak (baş kuzeyde)
    this._model(1, 'cabinetBed', -9.0, -9.3, 1.2, 0.6, 0.6, 0, { fallback: 'wood' }); // oyuncak sandığı
    this._model(1, 'bear', -8.75, -9.3, 0.36, 0.42, 0.24, -0.4, { y: 0.6, collide: false }); // oyuncak ayı
    this._model(1, 'table', -9.2, -5.4, 1.4, 0.72, 0.7, 0); // çocuk masası
    this._model(1, 'stoolBar', -9.2, -4.6, 0.4, 0.7, 0.4, 0, { collide: false }); // tabure
    this._model(1, 'bookcaseClosed', -13.6, -2.0, 1.6, 1.8, 0.45, PI / 2); // raf (pencereyi kapatmas?n diye g?neye kayd?r?ld?)

    // --- BANYO (x -8..-3, z -10..1.2) ---
    this._model(1, 'bathtub', -3.7, -8.6, 2.2, 0.6, 1.0, PI / 2, { fallback: 'porcelain' }); // küvet
    this._model(1, 'bathroomSink', -7.3, -9.4, 1.0, 0.85, 0.6, 0, { fallback: 'porcelain' }); // lavabo
    this._model(1, 'bathroomMirror', -7.3, -9.85, 0.7, 0.9, 0.06, 0, { y: 1.1, collide: false }); // ayna
    this._model(1, 'bathroomCabinet', -7.5, -5.0, 1.2, 1.6, 0.5, PI / 2); // dolap

    // --- MİSAFİR ODASI (x -3..4, z -10..1.2) ---
    this._model(1, 'bedDouble', 1.2, -7.6, 1.7, 0.55, 2.3, 0, { fallback: 'fabric' }); // yatak (baş kuzeyde)
    this._model(1, 'bookcaseClosedDoors', 3.45, -5.2, 1.5, 2.3, 0.6, -PI / 2); // gardırop
    this._model(1, 'table', -1.6, -6.0, 0.9, 0.75, 0.9, 0); // küçük masa
    this._model(1, 'chair', -1.6, -5.2, 0.42, 0.85, 0.42, PI, { collide: false }); // sandalye (masaya dönük)

    // --- ARŞİV (x 4..8, z -10..1.2) ---
    for (let i = 0; i < 3; i++) {
      this._model(1, 'bookcaseOpen', 7.6, -7.4 - 3.0 / 2 + (i + 0.5) * 1.0, 1.0, 2.3, 0.5, -PI / 2); // raflar (doğu)
    }
    this._model(1, 'bookcaseClosedWide', 4.95, -9.55, 1.3, 2.2, 0.5, 0); // raflar (kuzey)
    this._model(1, 'bookcaseOpenLow', 6.25, -9.55, 1.3, 2.2, 0.5, 0);
    this._model(1, 'cardboardBoxClosed', 4.6, -6.0, 0.8, 0.8, 0.8, 0.25); // kutu
    this._model(1, 'cardboardBoxOpen', 5.3, -4.6, 0.7, 1.1, 0.7, -0.2); // kutu

    // --- KİLER (x 8..14, z -10..1.2) ---
    for (let i = 0; i < 3; i++) {
      this._model(1, 'bookcaseOpen', 13.55, -8.0 - 3.0 / 2 + (i + 0.5) * 1.0, 1.0, 2.4, 0.6, -PI / 2); // raflar
    }
    this._model(1, 'cabinetBed', 9.3, -6.0, 0.9, 0.9, 0.9, 0); // sandık
    this._model(1, 'cabinetBed', 10.6, -3.4, 1.0, 0.7, 1.0, 0.2); // sandık
  }

  /* ---------------- 2. KAT mobilyaları ---------------- */

  _buildFurniture2() {
    const { wood } = this.mats;
    const PI = Math.PI;

    // --- ESKİ EŞYA DEPOSU (x -14..-4, z 4..10) ---
    this._model(2, 'bookcaseClosedDoors', -13.5, 7.0, 2.2, 2.4, 0.7, PI / 2); // eski gardırop
    this._model(2, 'cabinetBed', -11.6, 9.2, 1.2, 1.0, 1.0, 0.15); // sandık
    this._model(2, 'cabinetBed', -10.0, 8.9, 1.0, 0.8, 1.0, -0.1); // yığılı sandık (alt)
    this._model(2, 'cabinetBedDrawer', -10.05, 8.86, 0.78, 0.6, 0.72, 0.35, { y: 0.8, collide: false }); // yığılı sandık (üst)
    this._model(2, 'cabinetBed', -9.4, 6.0, 1.0, 0.8, 1.0, -0.18); // kasa
    this._model(2, 'tableCross', -12.2, 5.4, 1.6, 0.8, 0.8, 0); // eski masa (not burada)
    this._model(2, 'bookcaseOpen', -6.6, 9.5, 1.4, 1.6, 0.5, PI); // raf (güney)
    this._rug(2, -10.0, 7.0, 3.2, 2.4, 34, 28, 22);

    // --- TAVAN ARASI HOLÜ (x -4..4, z 4..10) ---
    this._model(2, 'cabinetBed', -3.2, 9.3, 1.2, 0.6, 0.7, 0.1); // sandık
    this._model(2, 'bookcaseClosedDoors', 3.55, 9.35, 1.0, 1.6, 0.55, -PI / 2); // dolap (duvara sıfır)
    this._rug(2, 0, 7.0, 3.0, 2.2, 36, 28, 24);

    // --- HİZMETÇİ ODASI (x 4..14, z 4..10) ---
    // Yatağa bakıp E: doğrudan yatakta TV izleme moduna geçirir.
    this._model(2, 'bedDouble', 10.8, 7.8, 1.7, 0.52, 2.2, PI, { fallback: 'fabric' }); // yatak (baş güneyde)
    this._markSeat(2, 10.8, 7.8, 1.7, 0.62, 2.2, PI, { type: 'seat', tvId: 'servant', seat: 'bed' });
    this._model(2, 'sideTableDrawers', 13.3, 8.8, 1.1, 1.0, 0.6, -PI / 2); // şifonyer (not burada)
    this._model(2, 'bookcaseClosedDoors', 6.0, 9.5, 1.2, 1.9, 0.5, PI); // dolap
    this._model(2, 'desk', 6.2, 6.4, 1.0, 0.75, 0.6, 0); // küçük çalışma masası
    this._model(2, 'books', 5.95, 6.3, 0.28, 0.08, 0.2, -0.3, { y: 0.75, collide: false });
    this._model(2, 'chair', 6.2, 7.05, 0.42, 0.9, 0.42, PI, { collide: false }); // sandalye (masanın önünde)
    this._model(2, 'sideTableDrawers', 13.4, 6.0, 1.0, 0.8, 0.6, -PI / 2); // komodin
    this._rug(2, 10.8, 5.7, 2.2, 1.6, 36, 26, 24);

    // --- SANDIK ODASI (x -14..-8, z -10..1.2) ---
    this._model(2, 'cabinetBed', -10.8, -6.2, 1.5, 0.7, 2.0, 0); // büyük sandık (anahtar burada)
    this._model(2, 'cabinetBed', -12.9, -9.0, 1.2, 0.7, 0.8, 0.05); // sandık (not burada)
    this._model(2, 'cabinetBed', -13.2, -6.6, 1.0, 0.9, 1.0, -0.12); // sandık
    this._model(2, 'bookcaseClosedWide', -9.0, -9.4, 1.4, 1.1, 0.6, 0); // raf
    this._model(2, 'bookcaseClosedDoors', -8.5, -4.2, 1.2, 1.9, 0.5, -PI / 2); // dolap

    // --- DİKİŞ ODASI (x -8..-3, z -10..1.2) ---
    this._model(2, 'tableCross', -5.6, -7.0, 1.8, 0.78, 1.0, 0); // masa
    this._box(2, -5.6, -5.6, 0.5, 1.55, 0.5, this.mats.fabric); // manken (kitte karşılığı yok)
    this._model(2, 'bookcaseClosedDoors', -7.55, -8.6, 2.0, 2.0, 0.7, PI / 2); // dolap
    this._model(2, 'cabinetBed', -4.4, -9.0, 1.0, 0.9, 0.8, 0.08); // sandık
    this._model(2, 'books', -5.1, -6.8, 0.3, 0.09, 0.22, 0.5, { y: 0.78, collide: false });

    // --- TAVAN ARASI (x -3..4, z -10..1.2) ---
    this._model(2, 'cabinetBed', 1.8, -8.6, 1.4, 0.7, 0.9, 0.06); // sandık (not + pil)
    this._model(2, 'bookcaseClosed', -2.3, -8.68, 2.3, 1.8, 0.6, PI / 2); // raf
    this._model(2, 'chair', -1.6, -5.0, 0.6, 0.9, 0.6, 0.6, { collide: false }); // sandalye
    this._model(2, 'bookcaseClosedWide', 3.3, -4.2, 1.6, 1.0, 0.6, -PI / 2); // sandık
    // çatı kirişleri (dekor)
    for (const bz of [-8.5, -6.5, -4.5, -2.5, -0.5]) {
      this._box(2, 0.5, bz, 6.6, 0.16, 0.16, wood, false, 2.92);
    }

    // --- KURUTMA ODASI (x 4..8, z -10..1.2) ---
    this._model(2, 'tableCross', 5.0, -8.6, 1.6, 0.8, 0.9, 0); // masa
    for (let i = 0; i < 2; i++) {
      this._model(2, 'bookcaseOpen', 7.55, -6.0 - 2.2 / 2 + (i + 0.5) * 1.1, 1.1, 2.0, 0.6, -PI / 2); // raf
    }
    this._model(2, 'cabinetBed', 4.6, -4.6, 0.8, 1.0, 0.8, 0.12); // kasa

    // --- KÖMÜRLÜK (x 8..14, z -10..1.2) ---
    this._model(2, 'cabinetBed', 10.2, -8.8, 1.6, 0.9, 1.2, 0.04); // kömür kasası
    this._model(2, 'bookcaseClosedDoors', 13.3, -7.5, 1.6, 1.4, 0.8, -PI / 2); // dolap (do?u penceresinin g?neyinde)
    this._model(2, 'trashcan', 9.0, -4.0, 0.7, 0.6, 0.7, 0.4, { collide: false }); // kova
  }

  /* ---------------- televizyonlar ---------------- */

  /**
   * Her kattaki televizyonu kurar: sehpa, boyun, gövde, parıltı düzlemi, ışık ve çarpışma.
   * Ekranın kendisi (YouTube iframe) TVSystem tarafından CSS3D katmanında çizilir.
   */
  _buildTv(spot) {
    const g = new THREE.Group();
    g.position.set(spot.x, spot.y, spot.z);
    g.rotation.y = spot.rotY; // yerel +z ekranın baktığı yön, yerel +x ekranın genişliği
    this.scene.add(g);

    const standW = spot.standW ?? 2.4;
    // Gövde: ekranın açıkta kaldığı gerçek bir çerçeve. Ekran düzlemi (spot) lokal z=0'dır;
    // CSS3D YouTube yüzeyi de tam olarak bu düzleme ve bu dikdörtgene oturur, çerçeve onu örtmez.
    const outerW = 1.98;
    const outerH = 1.16;
    const bezelSide = (outerW - spot.screenW) / 2;
    const bezelTop = (outerH - spot.screenH) / 2;
    const body = new THREE.Mesh(new THREE.BoxGeometry(outerW, outerH, 0.07), this.mats.darkMetal);
    body.position.set(0, 0, -0.055); // arka kapak: ön yüzü z=-0.02
    const frameParts = [
      [new THREE.BoxGeometry(outerW, bezelTop, 0.05), 0, spot.screenH / 2 + bezelTop / 2, -0.005],
      [new THREE.BoxGeometry(outerW, bezelTop, 0.05), 0, -spot.screenH / 2 - bezelTop / 2, -0.005],
      [new THREE.BoxGeometry(bezelSide, spot.screenH, 0.05), -spot.screenW / 2 - bezelSide / 2, 0, -0.005],
      [new THREE.BoxGeometry(bezelSide, spot.screenH, 0.05), spot.screenW / 2 + bezelSide / 2, 0, -0.005],
    ];
    const bezel = new THREE.Group();
    for (const [geo, x, y, z] of frameParts) {
      const bar = new THREE.Mesh(geo, this.mats.darkMetal);
      bar.position.set(x, y, z);
      bar.castShadow = true;
      bar.receiveShadow = true;
      bar.userData.interact = { type: 'tv', tvId: spot.id };
      this.interactables.push(bar);
      bezel.add(bar);
    }
    const glowMat = this.mats.screen.clone();
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(spot.screenW, spot.screenH), glowMat);
    glow.position.set(0, 0, -0.001); // CSS ekran düzleminin hemen gerisinde
    const neck = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.34, 0.18), this.mats.darkMetal);
    neck.position.set(0, -0.73, 0.1);
    const fy = spot.floor * FLOOR_H;
    const standH = 0.6;
    const stand = new THREE.Mesh(new THREE.BoxGeometry(standW, standH, 0.6), this.mats.wood);
    stand.position.set(0, fy + standH / 2 - spot.y, 0.22);
    for (const m of [body, neck, stand]) {
      m.castShadow = true;
      m.receiveShadow = true;
      m.userData.interact = { type: 'tv', tvId: spot.id };
      this.interactables.push(m);
      g.add(m);
    }
    g.add(bezel, glow);

    // sehpa çarpışma kutusu (eksen hizalı AABB)
    const nx = Math.sin(spot.rotY);
    const nz = Math.cos(spot.rotY);
    const tx = Math.cos(spot.rotY);
    const tz = -Math.sin(spot.rotY);
    const cx = spot.x + nx * 0.22;
    const cz = spot.z + nz * 0.22;
    const hx = Math.abs(tx) * (standW / 2) + Math.abs(nx) * 0.3;
    const hz = Math.abs(tz) * (standW / 2) + Math.abs(nz) * 0.3;
    this.staticColliders.push({ f: spot.floor, minX: cx - hx, maxX: cx + hx, minZ: cz - hz, maxZ: cz + hz });

    // ekranın önüne vuran soğuk parıltı
    const light = new THREE.PointLight(0x9fb8ff, 0, 7.5, 1.7);
    light.position.set(spot.x + nx * 0.5, spot.y + 0.12, spot.z + nz * 0.5);
    this.scene.add(light);

    const entry = { spot, group: g, glow, glowMat, light, power: false, flick: 0 };
    this.tvs.push(entry);
    if (spot.id === 'living') {
      this.props.tvGlow = glow;
      this.props.tvLight = light;
    }
    return entry;
  }

  _buildTvs() {
    for (const spot of TV_SPOTS) this._buildTv(spot);
  }

  /* ---------------- windows ---------------- */

  _buildWindows() {
    const y = 1.7;
    const specs = [
      // [kat, x, z, ry, ışık var mı, ışık kayması]
      [0, -13.86, 7.0, Math.PI / 2, true, [0.6, 0.3, 0], 0.25], // kanepenin s?rt? alt k?sm? kapatmas?n diye biraz yukar?da
      [0, -13.86, -5.0, Math.PI / 2, false, null],
      [0, 13.86, 7.0, -Math.PI / 2, true, [-0.6, 0.3, 0]],
      [0, 13.86, -5.0, -Math.PI / 2, false, null],
      [0, -11.0, -9.86, 0, false, null],
      [0, 0.5, -9.86, 0, true, [0, 0.3, 0.6], 0.14], // tezg?h?n ?st?nde kals?n
      [0, 12.5, -9.86, 0, false, null],
      [0, -11.8, 9.86, Math.PI, false, null],
      [0, 9.0, 9.86, Math.PI, false, null],
      [1, -13.86, 7.0, Math.PI / 2, false, null],
      [1, -13.86, -5.0, Math.PI / 2, false, null],
      [1, 13.86, 8.7, -Math.PI / 2, false, null],
      [1, 13.86, -5.0, -Math.PI / 2, false, null],
      [1, -11.0, -9.86, 0, false, null],
      [1, 10.5, -9.86, 0, false, null],
      [1, -7.6, 9.86, Math.PI, false, null],
      [1, 6.0, 9.86, Math.PI, false, null],
      [2, -13.86, -5.0, Math.PI / 2, false, null],
      [2, 13.86, -5.0, -Math.PI / 2, false, null],
      [2, -11.0, -9.86, 0, false, null],
      [2, 0.5, -9.86, 0, false, null],
      [2, 11.0, -9.86, 0, false, null],
      [2, -8.4, 9.86, Math.PI, false, null],
      [2, 10.0, 9.86, Math.PI, false, null],
    ];
    for (const [f, x, z, ry, lit, off, dy] of specs) {
      this._windowAt(f, new THREE.Vector3(x, f * FLOOR_H + y + (dy || 0), z), ry, lit ? new THREE.Vector3(...off) : null);
    }
  }

  _windowAt(f, pos, ry, lightOffset) {
    const g = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.6, 0.06), this.mats.wood);
    const glass = new THREE.Mesh(
      new THREE.PlaneGeometry(1.0, 1.4),
      new THREE.MeshStandardMaterial({
        color: 0x070d18,
        emissive: 0x1a2c4d,
        emissiveIntensity: 0.9,
        roughness: 0.2,
      })
    );
    glass.position.z = 0.035;
    const mullV = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.4, 0.02), this.mats.wood);
    mullV.position.z = 0.05;
    const mullH = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.05, 0.02), this.mats.wood);
    mullH.position.z = 0.05;
    g.add(frame, glass, mullV, mullH);
    g.position.copy(pos);
    g.rotation.y = ry;
    this.scene.add(g);

    if (lightOffset) {
      const light = new THREE.PointLight(0x44587e, 2.0, 6.5, 1.8);
      light.position.copy(pos).add(lightOffset);
      light.userData.base = light.intensity;
      this.scene.add(light);
      this.windowLights.push(light);
    }
  }

  /* ---------------- decor: portraits, candles, cobwebs ---------------- */

  _portrait(f, x, y, z, ry) {
    const g = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.82, 1.02, 0.05), this.mats.wood);
    const art = new THREE.Mesh(
      new THREE.PlaneGeometry(0.68, 0.88),
      new THREE.MeshStandardMaterial({ map: TX.portrait(), roughness: 0.85 })
    );
    art.position.z = 0.03;
    g.add(frame, art);
    g.position.set(x, f * FLOOR_H + y, z);
    g.rotation.y = ry;
    this.scene.add(g);
  }

  _candle(f, x, y, z) {
    const g = new THREE.Group();
    const wax = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.028, 0.13, 8),
      new THREE.MeshStandardMaterial({ color: 0xb8ad94, roughness: 0.7 })
    );
    wax.position.y = 0.065;
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.011, 0.045, 6), new THREE.MeshBasicMaterial({ color: 0xffb454 }));
    flame.position.y = 0.16;
    const holder = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.06, 0.015, 10),
      new THREE.MeshStandardMaterial({ color: 0x44392a, metalness: 0.6, roughness: 0.5 })
    );
    holder.position.y = 0.008;
    g.add(wax, flame, holder);
    g.position.set(x, f * FLOOR_H + y, z);
    const light = new THREE.PointLight(0xff9c3f, 0.85, 4.5, 2);
    light.position.y = 0.2;
    g.add(light);
    light.userData.base = 0.85;
    light.userData.walk = Math.random() * 100;
    light.userData.flame = flame;
    this.scene.add(g);
    this.candles.push(light);
  }

  _cobweb(f, x, y, z, ry) {
    const web = new THREE.Mesh(
      new THREE.PlaneGeometry(0.95, 0.95),
      new THREE.MeshBasicMaterial({
        map: TX.cobweb(),
        transparent: true,
        opacity: 0.32,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    web.position.set(x, f * FLOOR_H + y, z);
    web.rotation.y = ry;
    this.scene.add(web);
  }

  _buildDecor() {
    // Portreler — her biri duvarın iç yüzüne sıfır, pencere/kapı boşluğu ya da mobilya ile çakışmaz.
    // (ry: π kuzeye bakan güney duvarı, 0 güneye bakan kuzey duvarı, π/2 doğuya bakan batı duvarı,
    //  -π/2 batıya bakan doğu duvarı.)
    // Toplam 8 portre: her katta görünür, duvara sıfır ve pencere/kapı/eşyayla çakışmayanlar.
    this._portrait(0, -5.2, 1.8, 9.86, Math.PI); // salon, güney duvarı
    this._portrait(0, 7.2, 1.8, 9.86, Math.PI); // yemek odası, güney duvarı
    this._portrait(1, -9.9, 1.8, 9.86, Math.PI); // ebeveyn odası, güney duvarı
    this._portrait(1, -13.86, 1.8, 0.4, Math.PI / 2); // çocuk odası, batı duvarı
    this._portrait(1, 3.86, 1.9, 6.6, -Math.PI / 2); // üst hol, doğu duvarı
    this._portrait(2, 12.3, 1.8, 9.86, Math.PI); // hizmetçi odası, güney duvarı
    this._portrait(2, 0.6, 1.9, 9.86, Math.PI); // tavan arası holü, güney duvarı
    this._portrait(2, 13.86, 1.8, 0.0, -Math.PI / 2); // kömürlük, doğu duvarı

    // Mumlar
    this._candle(0, -11.4, 0.78, -8.2); // çalışma masası
    this._candle(0, 10.2, 0.78, 6.5); // yemek masası
    this._candle(0, -4.1, 0.6, -9.0); // yatak odası komodin
    this._candle(0, 0.5, 0.78, -4.7); // mutfak masası
    this._candle(1, -6.2, 0.8, 9.4); // ebeveyn odası makyaj masası
    this._candle(1, 8.5, 0.78, 6.75); // kütüphane masası
    this._candle(2, -12.2, 0.8, 5.4); // depo masası

    // Örümcek ağları
    this._cobweb(0, -13.6, 2.8, 9.6, Math.PI / 4);
    this._cobweb(0, 13.6, 2.8, -9.6, -Math.PI / 4);
    this._cobweb(0, 13.6, 2.8, 9.6, 3 * Math.PI / 4);
    this._cobweb(0, -3.7, 2.85, 1.5, 3 * Math.PI / 4);
    this._cobweb(1, -13.6, 2.9, 9.6, Math.PI / 4);
    this._cobweb(1, 13.6, 2.9, 9.6, 3 * Math.PI / 4);
    this._cobweb(1, -8.2, 2.85, 1.5, -Math.PI / 4);
    this._cobweb(2, -13.6, 2.9, 9.6, Math.PI / 4);
    this._cobweb(2, 13.6, 2.9, 9.6, 3 * Math.PI / 4);
    this._cobweb(2, 6.9, 2.9, 3.2, Math.PI / 4);
  }

  /* ---------------- lights ---------------- */

  _buildLights() {
    const hemi = new THREE.HemisphereLight(0x2a3550, 0x080706, 0.34);
    this.scene.add(hemi);
    this.hemi = hemi;

    // Zemin kat
    this._bulb(0, 0, 6.8, 0xffc788, 1.5); // giriş holü
    this._bulb(0, 1.5, 2.6, 0xffc788, 1.1); // koridor
    this._bulb(0, 0.4, -4.8, 0xffc788, 0.95); // mutfak
    this._bulb(0, 9.2, 6.8, 0xffc788, 1.0); // yemek odası
    // 1. kat
    this._landingBulb = this._bulb(1, 0, 6.9, 0xffc788, 1.45); // üst hol
    this._bulb(1, 0, 2.6, 0xffc788, 1.05); // koridor
    this._bulb(1, 9.0, 6.9, 0xffc788, 0.95); // kütüphane
    this._bulb(1, -9.4, 6.9, 0xffc788, 0.95); // ebeveyn odası
    // 2. kat
    this._bulb(2, 0, 7.0, 0xffc788, 1.35); // tavan arası holü
    this._bulb(2, -2.6, 2.6, 0xffc788, 1.0); // koridor
    this._bulb(2, 0.5, -5.0, 0xffb070, 0.85); // tavan arası

    // Sessiz başlangıçta (oyun başlamadan) yalnızca televizyon bulunan odaları
    // hafifçe seçilebilir kılan dolgu ışıkları. İlk eşya alınınca kapanır.
    this._buildDormantLights();
  }

  _buildDormantLights() {
    // Salon, Üst Hol, Hizmetçi Odası. Işık, evin diğer odalarındaki gibi tavandan
    // sarkan görünür bir ampulden gelir. Üst Hol'de zaten asılı ampul olduğu için
    // orada yenisi eklenmez; aynı ampul sessiz başlangıçta parlatılır.
    const rooms = [
      { f: 0, x: -9.0, z: 7.0, dist: 5.0, base: 19 },
      { f: 1, x: 0.0, z: 6.9, reuse: this._landingBulb, dist: 4.0, base: 21 },
      { f: 2, x: 9.0, z: 7.0, dist: 5.0, base: 19 },
    ];
    const yOff = 2.35;
    const color = 0xffc788;
    for (const { f, x, z, reuse, dist, base } of rooms) {
      const fy = f * FLOOR_H;
      const y = reuse ? reuse.position.y : fy + yOff;
      const light = new THREE.PointLight(color, 0, dist, 1.9);
      light.position.set(x, y, z);
      light.userData.base = base;

      if (reuse) {
        light.userData.mesh = reuse.userData.mesh;
        light.userData.meshOff = 1.4;
        light.userData.meshOn = 2.0;
      } else {
        const cord = new THREE.Mesh(
          new THREE.CylinderGeometry(0.012, 0.012, WALL_H - yOff + 0.1),
          new THREE.MeshStandardMaterial({ color: 0x111111 })
        );
        cord.position.set(x, fy + (WALL_H + yOff) / 2, z);
        this.scene.add(cord);

        const socket = new THREE.Mesh(
          new THREE.CylinderGeometry(0.03, 0.04, 0.09, 8),
          new THREE.MeshStandardMaterial({ color: 0x18130d, roughness: 0.5, metalness: 0.4 })
        );
        socket.position.set(x, y + 0.095, z);
        this.scene.add(socket);

        const bulbMesh = new THREE.Mesh(
          new THREE.SphereGeometry(0.056, 12, 12),
          new THREE.MeshStandardMaterial({ color: 0x332211, emissive: color, emissiveIntensity: 0 })
        );
        bulbMesh.position.set(x, y, z);
        this.scene.add(bulbMesh);
        light.userData.mesh = bulbMesh;
        light.userData.meshOff = 0;
        light.userData.meshOn = 1.8;
      }

      this.scene.add(light);
      this.dormantLights.push(light);
    }
  }

  /** Sessiz başlangıç oda dolgu ışıklarını açar/kapatır (oyun başlayınca kapanır). */
  setDormantLighting(on) {
    on = !!on;
    if (this.dormantOn === on) return;
    this.dormantOn = on;
    for (const l of this.dormantLights) {
      l.intensity = on ? l.userData.base : 0;
      if (l.userData.mesh) {
        l.userData.mesh.material.emissiveIntensity = on ? l.userData.meshOn : l.userData.meshOff;
      }
    }
  }

  _bulb(f, x, z, color, intensity) {
    const fy = f * FLOOR_H;
    const y = fy + 2.62;
    const light = new THREE.PointLight(color, intensity, 8.5, 1.85);
    light.position.set(x, y, z);
    light.userData.base = intensity;
    light.userData.walk = Math.random() * 100;
    this.scene.add(light);
    const cord = new THREE.Mesh(
      new THREE.CylinderGeometry(0.012, 0.012, WALL_H - 2.62 + 0.1),
      new THREE.MeshStandardMaterial({ color: 0x111111 })
    );
    cord.position.set(x, fy + (WALL_H + 2.62) / 2, z);
    this.scene.add(cord);
    const bulbMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.05, 10, 10),
      new THREE.MeshStandardMaterial({ color: 0x332211, emissive: color, emissiveIntensity: 1.4 })
    );
    bulbMesh.position.set(x, y, z);
    this.scene.add(bulbMesh);
    light.userData.mesh = bulbMesh;
    this.bulbs.push(light);
    return light;
  }

  /* ---------------- items ---------------- */

  _buildItems() {
    // Anahtarlar oda içinde rastgele bir noktaya yerleşir — her oyun farklıdır.
    const pick = (spots) => Math.floor(Math.random() * spots.length);

    // ---- ANAHTARLAR (5) ----
    // Zemin kat: mutfak + çalışma odası
    const kitchenSpots = [
      [2.6, 0.98, -9.35],
      [0.2, 0.81, -4.4],
      [3.45, 0.98, -7.9],
    ];
    let idx = pick(kitchenSpots);
    this._key(0, kitchenSpots[idx][0], kitchenSpots[idx][1], kitchenSpots[idx][2], 'kitchen', idx, 'f0-kitchen');
    const studySpots = [
      [-11.3, 0.86, -7.9],
      [-10.35, 0.86, -8.1],
      [-12.7, 0.1, -9.2],
    ];
    idx = pick(studySpots);
    this._key(0, studySpots[idx][0], studySpots[idx][1], studySpots[idx][2], 'study', idx, 'f0-study');

    // 1. kat: ebeveyn yatak odası + kütüphane
    const masterSpots = [
      [-13.2, 1.13, 8.9],
      [-6.2, 0.83, 9.5],
      [-10.4, 0.53, 5.5],
    ];
    idx = pick(masterSpots);
    this._key(1, masterSpots[idx][0], masterSpots[idx][1], masterSpots[idx][2], 'master', idx, 'f1-master');
    const librarySpots = [
      [7.5, 0.81, 6.9],
      [11.6, 0.1, 8.4],
      [8.2, 0.81, 6.65],
    ];
    idx = pick(librarySpots);
    this._key(1, librarySpots[idx][0], librarySpots[idx][1], librarySpots[idx][2], 'library', idx, 'f1-library');

    // 2. kat: sandık odası
    const chestSpots = [
      [-10.8, 0.73, -6.2],
      [-9.0, 1.13, -9.3],
      [-12.6, 0.1, -3.6],
    ];
    idx = pick(chestSpots);
    this._key(2, chestSpots[idx][0], chestSpots[idx][1], chestSpots[idx][2], 'chest', idx, 'f2-chest');

    // ---- PİLLER ----
    // Zemin kat
    this._battery(0, 'b-f0-01', -10.45, 0.43, 6.7); // sehpa
    this._battery(0, 'b-f0-02', 8.6, 0.79, 7.0); // yemek masası
    this._battery(0, 'b-f0-03', 2.2, 0.86, 3.62); // koridor sehpası
    this._battery(0, 'b-f0-04', 0.2, 0.79, -4.0); // mutfak masası
    this._battery(0, 'b-f0-05', -1.5, 0.96, -9.4); // mutfak tezgâhı
    this._battery(0, 'b-f0-06', 4.6, 0.86, -8.8); // banyo lavabosu
    this._battery(0, 'b-f0-07', 9.2, 0.91, -5.0); // kiler sandığı
    this._battery(0, 'b-f0-08', -11.6, 0.79, -8.2); // çalışma masası
    // 1. kat
    this._battery(1, 'b-f1-01', -6.2, 0.81, 9.3); // ebeveyn odası makyaj masası
    this._battery(1, 'b-f1-02', 2.9, 0.86, 9.4); // üst hol konsolu
    this._battery(1, 'b-f1-03', 7.9, 0.79, 7.2); // kütüphane masası
    this._battery(1, 'b-f1-04', -9.0, 0.61, -9.3); // çocuk odası oyuncak sandığı
    this._battery(1, 'b-f1-05', -7.3, 0.86, -9.4); // banyo lavabosu
    this._battery(1, 'b-f1-06', -1.6, 0.76, -6.0); // misafir odası masası
    this._battery(1, 'b-f1-07', 4.6, 0.81, -6.0); // arşiv kutusu
    this._battery(1, 'b-f1-08', 10.6, 0.71, -3.4); // kiler sandığı
    // 2. kat
    this._battery(2, 'b-f2-01', -11.6, 1.01, 9.2); // depo sandığı
    this._battery(2, 'b-f2-02', -3.2, 0.61, 9.3); // tavan arası holü sandığı
    this._battery(2, 'b-f2-03', 10.8, 0.53, 7.4); // hizmetçi odası yatağı
    this._battery(2, 'b-f2-04', -13.2, 0.91, -6.6); // sandık odası sandığı
    this._battery(2, 'b-f2-05', -6.0, 0.79, -7.0); // dikiş odası masası
    this._battery(2, 'b-f2-06', 5.3, 0.81, -8.6); // kurutma odası masası
    this._battery(2, 'b-f2-07', 10.2, 0.91, -8.8); // kömürlük kasası
    this._battery(2, 'b-f2-08', 1.8, 0.71, -8.9); // tavan arası sandığı

    // ---- NOTLAR ----
    const N = Object.fromEntries(NOTES.map((n) => [n.id, n]));
    this._note(0, 2.6, 0.865, 9.3, N['n-f0-foyer']);
    this._note(0, -10.7, 0.795, -7.9, N['n-f0-study']);
    this._note(0, -7.4, 1.115, -8.9, N['n-f0-bedroom']);
    this._note(1, -9.3, 0.735, -5.4, N['n-f1-child']);
    this._note(1, 1.2, 0.565, -7.0, N['n-f1-guest']);
    this._note(1, -10.4, 0.565, 7.8, N['n-f1-master']);
    this._note(1, 8.5, 0.795, 7.2, N['n-f1-library']);
    this._note(2, -12.2, 0.815, 5.4, N['n-f2-storage']);
    this._note(2, 13.3, 1.015, 8.8, N['n-f2-servant']);
    this._note(2, -12.9, 0.715, -9.0, N['n-f2-sandik']);
    this._note(2, 1.4, 0.715, -8.4, N['n-f2-attic']);
  }

  _battery(f, id, x, y, z) {
    const fy = f * FLOOR_H;
    const g = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.032, 0.11, 10),
      new THREE.MeshStandardMaterial({ color: 0x202428, roughness: 0.5, metalness: 0.4 })
    );
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.033, 0.033, 0.025, 10),
      new THREE.MeshStandardMaterial({ color: 0x8a2018, roughness: 0.4, metalness: 0.3, emissive: 0x4a1008 })
    );
    cap.position.y = 0.055;
    const tip = new THREE.Mesh(
      new THREE.CylinderGeometry(0.012, 0.012, 0.012, 8),
      new THREE.MeshStandardMaterial({ color: 0x999999, metalness: 0.9, roughness: 0.3 })
    );
    tip.position.y = 0.073;
    // görünmez nişan kutusu: küçük pilleri fenerle bulmak/almak kolay olsun
    const hit = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 6), new THREE.MeshBasicMaterial({ visible: false }));
    g.add(body, cap, tip, hit);
    g.rotation.z = Math.PI / 2 - 0.12;
    g.rotation.y = Math.random() * Math.PI;
    g.position.set(x, fy + y + 0.035, z);
    for (const child of [body, cap, tip, hit]) {
      child.userData.interact = { type: 'battery', id, group: g, floor: f };
      this.interactables.push(child);
    }
    this.scene.add(g);
    return g;
  }

  removeBattery(group) {
    this.scene.remove(group);
    this.interactables = this.interactables.filter((m) => m.userData.interact?.group !== group);
  }

  _key(f, x, y, z, room, spot, id) {
    const fy = f * FLOOR_H;
    const g = new THREE.Group();
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.13, 8), this.mats.brass);
    shaft.rotation.z = Math.PI / 2;
    const bow = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.011, 8, 14), this.mats.brass);
    bow.position.x = -0.08;
    const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.035, 0.012), this.mats.brass);
    tooth.position.set(0.05, -0.026, 0);
    g.add(shaft, bow, tooth);
    g.position.set(x, fy + y, z);
    g.userData.baseY = fy + y;
    g.userData.spin = Math.random() * Math.PI * 2;
    // karanlıkta bulunabilsin diye hafif bir parıltı
    const glint = new THREE.PointLight(0xaa8833, 0.55, 1.6, 2);
    g.add(glint);
    // görünmez nişan kutusu: sallanan ince anahtarı ıskalamadan almak için
    const hit = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), new THREE.MeshBasicMaterial({ visible: false }));
    g.add(hit);
    for (const child of [shaft, bow, tooth, hit]) {
      child.userData.interact = { type: 'key', id, room, spot, group: g, floor: f };
      this.interactables.push(child);
    }
    this.scene.add(g);
    this.keys.push(g);
    return g;
  }

  removeKey(group) {
    this.scene.remove(group);
    this.keys = this.keys.filter((k) => k !== group);
    this.interactables = this.interactables.filter((m) => m.userData.interact?.group !== group);
  }

  _note(f, x, y, z, note) {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.36), this.mats.paper);
    mesh.rotation.x = -Math.PI / 2;
    mesh.rotation.z = (Math.random() - 0.5) * 0.8;
    mesh.position.set(x, f * FLOOR_H + y, z);
    mesh.userData.interact = { type: 'note', id: note.id, title: note.title, text: note.text, floor: f };
    this.scene.add(mesh);
    this.interactables.push(mesh);
    return mesh;
  }

  /* ---------------- dust ---------------- */

  _buildDust() {
    const N = 520;
    const pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      pos[i * 3] = BOUNDS.minX + Math.random() * 28;
      pos[i * 3 + 1] = Math.random() * FLOOR_H * 3;
      pos[i * 3 + 2] = BOUNDS.minZ + Math.random() * 20;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      color: 0x9999aa,
      size: 0.018,
      transparent: true,
      opacity: 0.4,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.dust = new THREE.Points(geo, mat);
    this.scene.add(this.dust);
  }

  /* ---------------- runtime ---------------- */

  /** Verilen kattaki statik + kapalı kapı çarpışma kutuları. */
  getColliders(floor) {
    const out = [];
    for (const c of this.staticColliders) if (c.f === floor) out.push(c);
    for (const d of this.doors) {
      if (d.floor !== floor) continue;
      const box = d.aabb();
      if (box) out.push(box);
    }
    return out;
  }

  /** Kameradan hedefe giden ışın duvar/döşeme tarafından kesiliyor mu? */
  isOccluded(from, to) {
    this._tmpV.subVectors(to, from);
    const dist = this._tmpV.length();
    if (dist < 0.05) return false;
    this._tmpV.normalize();
    this._occRay.set(from, this._tmpV);
    this._occRay.near = 0.01;
    this._occRay.far = Math.max(0.02, dist - 0.3);
    const hits = this._occRay.intersectObjects(this.occluders, false);
    return hits.length > 0;
  }

  flickerAll(duration) {
    this.flickerTime = Math.max(this.flickerTime, duration);
  }

  /** Belirli bir televizyonun açık/kapalı durumu: ekran parıltısı ve odayı yıkayan ışık. */
  setTvPower(id, on) {
    if (typeof id === 'boolean') {
      on = id;
      id = 'living';
    }
    const tv = this.tvs.find((t) => t.spot.id === id);
    if (!tv) return;
    tv.power = !!on;
    this.tvOn = this.tvs.some((t) => t.power);
    if (!tv.power) {
      tv.light.intensity = 0;
      tv.glowMat.emissive.setHex(0x0a1220);
      tv.glowMat.emissiveIntensity = 0.35;
      return;
    }
    tv.glowMat.emissive.setHex(0x6f8fd8);
    tv.glowMat.emissiveIntensity = 1.2;
    tv.light.color.setHex(0xa9c0ff);
    tv.light.intensity = 1.25;
  }

  isTvPowerOn(id) {
    return !!this.tvs.find((t) => t.spot.id === id)?.power;
  }

  /** Pencerelerin dışındaki şimşek — elektrik kesintisinde bile çalışır. */
  lightningFlash() {
    this.lightningTime = 0.55;
  }

  setBlackout(on) {
    this.blackout = on;
    const all = [...this.bulbs, ...this.windowLights];
    for (const l of all) l.intensity = on ? 0 : l.userData.base;
    this.hemi.intensity = on ? 0.07 : 0.34;
    for (const b of this.bulbs) if (b.userData.mesh) b.userData.mesh.material.emissiveIntensity = on ? 0 : 1.4;
  }

  update(dt, t) {
    for (const d of this.doors) d.update(dt);

    // anahtar parıltısı
    for (const k of this.keys) {
      k.rotation.y += dt * 1.2;
      k.position.y = k.userData.baseY + Math.sin(t * 2 + k.userData.spin) * 0.012;
    }

    // ışık davranışı
    if (this.flickerTime > 0) {
      this.flickerTime -= dt;
      for (const l of [...this.bulbs, ...this.windowLights]) {
        l.intensity = Math.random() < 0.45 ? 0 : l.userData.base * (0.3 + Math.random());
        if (l.userData.mesh) l.userData.mesh.material.emissiveIntensity = l.intensity > 0 ? 1.4 : 0;
      }
      if (this.flickerTime <= 0 && !this.blackout) {
        for (const l of [...this.bulbs, ...this.windowLights]) {
          l.intensity = l.userData.base;
          if (l.userData.mesh) l.userData.mesh.material.emissiveIntensity = 1.4;
        }
      }
    } else if (!this.blackout) {
      for (const b of this.bulbs) {
        b.userData.walk += dt;
        const n = Math.sin(b.userData.walk * 7.3) * Math.sin(b.userData.walk * 3.1 + 1.7);
        b.intensity = b.userData.base * (0.82 + 0.18 * n) * (Math.random() < 0.003 ? 0.15 : 1);
      }
    }

    // şimşek pencere ışıklarını ezer
    if (this.lightningTime > 0) {
      this.lightningTime -= dt;
      const phase = 0.55 - this.lightningTime;
      const on = phase < 0.12 || (phase > 0.22 && phase < 0.38);
      for (const l of this.windowLights) {
        l.intensity = on ? l.userData.base * 10 : this.blackout ? 0 : l.userData.base;
        l.color.setHex(on ? 0xb8c8ee : 0x44587e);
      }
      if (this.lightningTime <= 0) {
        for (const l of this.windowLights) {
          l.intensity = this.blackout ? 0 : l.userData.base;
          l.color.setHex(0x44587e);
        }
      }
    }

    // açık televizyonların yayın gibi hafif, düzensiz parlaklık dalgalanması
    for (const tv of this.tvs) {
      if (!tv.power) continue;
      tv.flick += dt;
      if (tv.flick >= 0.16) {
        tv.flick = 0;
        tv.light.intensity = 1.05 * (0.75 + Math.random() * 0.5);
        tv.glowMat.emissiveIntensity = 1.0 + Math.random() * 0.5;
      }
    }

    // mum alevleri sönmez, sadece titrer
    for (const c of this.candles) {
      c.userData.walk += dt;
      const n = Math.sin(c.userData.walk * 11.7) * Math.sin(c.userData.walk * 5.3 + 0.9);
      c.intensity = c.userData.base * (0.7 + 0.3 * n);
      const f = c.userData.flame;
      f.scale.set(1 + n * 0.25, 1 + Math.abs(n) * 0.4, 1 + n * 0.25);
      f.rotation.z = n * 0.18;
    }

    // toz süzülmesi
    const p = this.dust.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) {
      let y = p.getY(i) - dt * 0.045;
      if (y < 0.05) y = FLOOR_H * 3 - 0.2;
      p.setY(i, y);
      p.setX(i, p.getX(i) + Math.sin(t * 0.6 + i) * dt * 0.012);
    }
    p.needsUpdate = true;
  }
}
