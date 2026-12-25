import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import * as TX from './Textures.js';
import { getNotes } from '../data/content.js';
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
    model: 'television_01',
    x: -9.08,
    y: 1.3266, // 0.6 sehpa + 0.2595 × 2.8 model ekran merkezi
    z: 7.0,
    rotY: -Math.PI / 2, // ekran batıya (−x), kanepenin olduğu yöne bakar
    screenW: 1.092, // CRT iç açıklığı (0.390 × 2.8); görüntü ekranı tamamen kaplar
    screenH: 0.8372, // (0.299 × 2.8)
    range: 2.6,
    standW: 2.05,
    sit: { x: -12.35, y: 1.12, z: 7.0, yaw: -Math.PI / 2, pitch: 0.02, fov: 40.5 },
    // Sehpanın kuzey yanından TV'ye bakacak şekilde ayağa kalk (sehpa ile TV sehpası arası dar).
    standPos: { x: -10.3, z: 5.45, yaw: -2.475 },
  },
  {
    id: 'landing',
    floor: 1,
    room: 'Üst Hol',
    label: 'Üst Hol Televizyonu',
    model: 'television_02',
    x: 0.0,
    y: FLOOR_H + 1.3755, // 0.6 sehpa + 0.2585 × 3.0 model ekran merkezi
    z: 8.72, // CRT gövdesi güney duvarının hemen önünde kalır
    rotY: Math.PI, // güney duvarında, kuzeye (odaya) bakar
    screenW: 0.912, // CRT cam açıklığı (ön çerçeve içi, 0.304 × 3.0); görüntü ekranı tamamen kaplar
    screenH: 0.684, // (0.228 × 3.0)
    range: 3.3,
    standW: 1.62,
    sit: { x: 0.0, y: FLOOR_H + 1.12, z: 7.25, yaw: Math.PI, pitch: 0.07, fov: 50 },
    standPos: { x: 0.0, z: 8.2, yaw: Math.PI },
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

/**
 * CRT televizyon modelleri (Poly Haven, CC0). Ölçü ve ekran merkezi değerleri
 * modelin normalize edilmiş (taban y=0, ayak izi x=z=0) koordinatlarındadır.
 * Aynı ekran merkezi spot.x/y/z ile hizalanır; CSS ekranı bu merkeze oturur.
 */
const CRT_TV_SPECS = {
  television_01: {
    scale: 2.8,
    openW: 0.390, // ön çerçevenin iç açıklığı (bezel iç dudağından 2 mm içeride)
    openH: 0.299,
    cx: -0.065,
    cy: 0.2595,
    cz: 0.214, // açıklığın ön çerçeve düzlemi: CSS ekranı bu düzlemde durur, çerçeveye taşmaz
    standW: 2.05,
    standD: 1.37,
  },
  television_02: {
    scale: 3.0,
    openW: 0.304, // ön çerçevenin iç açıklığı (bezel iç dudağı)
    openH: 0.228,
    cx: -0.000165,
    cy: 0.2585,
    cz: 0.165, // açıklığın ön çerçeve düzlemi (camın dışa doğru çıkıntısının gerisinde)
    standW: 1.62,
    standD: 1.06,
  },
};

const WALL_T = 0.25;
/** Kat döşemesi kalınlığı: duvarlar bir üst katın döşemesiyle çakışmasın diye bu kadar kısa biter. */
const SLAB_T = 0.12;

/* Duvarlar: dir 'x' → z = at boyunca x ekseninde; dir 'z' → x = at boyunca z ekseninde.
 * gaps: kapı / geçiş boşlukları [başlangıç, bitiş]. */
// Kapı kanadı olan boşluklar (kendi kasası buildDoorFrame ile çizilir); diğer tüm geçişlere
// otomatik ahşap kapı kasası/pervazı eklenir.
const DOOR_GAPS = new Set([
  '0|1.2|-13.6|-12.2', '0|1.2|-6.2|-4.8', '0|1.2|5.6|7', '0|10|-0.9|0.9',
  '1|1.2|-13.6|-12.2', '1|1.2|-6.2|-4.8', '2|1.2|-11.7|-10.3',
]);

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

/** Kapı kanadı için gölgeli/oymalı antika ahşap malzemeleri (ev başına bir kez). */
function makeDoorMaterials(mats) {
  if (mats.doorWood) return;
  const mk = (tex, color, rough = 0.62, metal = 0.05) =>
    new THREE.MeshStandardMaterial({ map: tex, color, roughness: rough, metalness: metal });
  // Kapılar koyu dokulu bir maun dokusundan gelir; duvar mobilyalarının neredeyse siyah
  // kalan darkWood dokusu kapı kanadını da karartıyordu.
  const grain = TX.mahogany().clone();
  grain.needsUpdate = true;
  grain.repeat.set(1, 2);
  const grainPanel = TX.mahogany().clone();
  grainPanel.needsUpdate = true;
  grainPanel.repeat.set(0.8, 1.6);
  grainPanel.rotation = Math.PI / 2;
  mats.doorWood = mk(grain, 0x9a7a5c, 0.62); // koyu maun çerçeve/kasalar
  mats.doorPanel = mk(grainPanel, 0x8c6e52, 0.68); // iç paneller biraz daha koyu
  mats.doorTrim = mk(grain, 0x8a6c50, 0.6); // süpürgelik/kasa pervazı
  mats.doorBrass = new THREE.MeshStandardMaterial({ color: 0xb08a3a, metalness: 0.85, roughness: 0.32, emissive: 0x1a1204 });
}

/** Panel bölgeleri: [x0, x1, y0, y1] (kanat yerel koordinatları, x: 0..w). */
function panelRegions(w, cols) {
  const stile = 0.12;
  const mull = 0.09;
  const rows = [
    [0.26, 0.88],
    [0.98, 2.16],
  ];
  const out = [];
  const usable = w - stile * 2 - (cols - 1) * mull;
  const pw = usable / cols;
  for (const [y0, y1] of rows) {
    for (let c = 0; c < cols; c++) {
      const x0 = stile + c * (pw + mull);
      out.push([x0, x0 + pw, y0, y1]);
    }
  }
  return { regions: out, stile, mull, rows, usable, pw };
}

/** Detaylı panel kapı kanadı + menteşe/kollar; dönüş grubunun içine eklenir. */
function buildDoorLeaf(group, mats, width, flip, cols = 2, opts = {}) {
  const dir = flip ? -1 : 1;
  const w = width - 0.05;
  const h = opts.height ?? 2.38;
  const T = 0.055;
  const matFrame = mats.doorWood;
  const matPanel = mats.doorPanel;
  const brass = mats.doorBrass;
  const hits = [];
  const add = (mesh, interact = true) => {
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.position.x *= 1; // yerel
    group.add(mesh);
    if (interact) hits.push(mesh);
    return mesh;
  };
  const box = (bw, bh, bd, x, y, z, mat) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), mat);
    m.position.set(x, y, z);
    return m;
  };

  // X ekseni kanadın 0..w aralığını kapsar; flip ise ayna (-w..0) gerekmez: dir ile çarpılır.
  const X = (x) => dir * x;
  const { regions, stile, mull, rows } = panelRegions(w, cols);

  // Dış çerçeve (stil + üst/alt/orta kuşaklar)
  add(box(stile, h, T, X(stile / 2), h / 2, 0, matFrame));
  add(box(stile, h, T, X(w - stile / 2), h / 2, 0, matFrame));
  const rail = (y0, y1) => add(box(w - stile * 2, y1 - y0, T, X(w / 2), (y0 + y1) / 2, 0, matFrame));
  rail(0, rows[0][0]); // alt kuşak
  rail(rows[0][1], rows[1][0]); // kilit kuşağı
  rail(rows[1][1], h); // üst kuşak
  // Dikey ara kuşaklar (2 veya 3 panel kolonlu kapılar)
  for (let c = 1; c < cols; c++) {
    const x0 = regions[c][0] - mull;
    add(box(mull, h - rows[0][0] - (h - rows[1][1]), T, X(x0 + mull / 2), (rows[0][0] + rows[1][1]) / 2, 0, matFrame));
  }
  // İç paneller (daha ince, her iki yüzde de girintili görünür) + kabartma alanlar
  for (const [x0, x1, y0, y1] of regions) {
    const pw = x1 - x0;
    const ph = y1 - y0;
    add(box(pw + 0.02, ph + 0.02, 0.02, X((x0 + x1) / 2), (y0 + y1) / 2, 0, matPanel));
    for (const s of [-1, 1]) {
      add(box(pw - 0.05, ph - 0.05, 0.02, X((x0 + x1) / 2), (y0 + y1) / 2, s * 0.016, matPanel));
    }
  }
  // Menteşeler (menteşe tarafında)
  for (const hy of [0.32, 1.18, 2.02]) {
    const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.13, 10), brass);
    hinge.position.set(X(-0.012), hy, 0.03);
    hinge.castShadow = true;
    group.add(hinge);
    const leafPlate = box(0.05, 0.11, 0.008, X(0.035), hy, T / 2 + 0.004, brass);
    group.add(leafPlate);
  }
  // Kollar (her iki yüz) + anahtar deliği plakası
  const knobY = 1.02;
  const knobX = w - 0.115;
  for (const s of [-1, 1]) {
    const rosette = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.046, 0.014, 14), brass);
    rosette.rotation.x = Math.PI / 2;
    rosette.position.set(X(knobX), knobY, s * (T / 2 + 0.006));
    group.add(rosette);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.015, 0.07, 8), brass);
    stem.rotation.x = Math.PI / 2;
    stem.position.set(X(knobX), knobY, s * (T / 2 + 0.045));
    group.add(stem);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), brass);
    knob.position.set(X(knobX), knobY, s * (T / 2 + 0.085));
    knob.scale.z = 0.8;
    knob.castShadow = true;
    group.add(knob);
    const plate = box(0.036, 0.075, 0.008, X(knobX), knobY - 0.11, s * (T / 2 + 0.004), brass);
    group.add(plate);
    const hole = new THREE.Mesh(new THREE.CircleGeometry(0.008, 8), new THREE.MeshBasicMaterial({ color: 0x050403 }));
    hole.position.set(X(knobX), knobY - 0.11, s * (T / 2 + 0.009));
    if (s < 0) hole.rotation.y = Math.PI;
    group.add(hole);
  }
  if (opts.frontDoor) {
    // Ön kapı: büyük pirinç halka tokmak ve üst pencere parmaklığı hissi veren kabartma
    for (const s of [-1, 1]) {
      const boss = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.075, 0.022, 16), brass);
      boss.rotation.x = Math.PI / 2;
      boss.position.set(X(w / 2), 1.45, s * (T / 2 + 0.014));
      group.add(boss);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.014, 8, 20), brass);
      ring.position.set(X(w / 2), 1.39, s * (T / 2 + 0.045));
      ring.castShadow = true;
      group.add(ring);
    }
  }
  return hits;
}

/** Kapı kasası, pervazı ve eşiği (sabit; duvar boşluğunun içine oturur). */
function buildDoorFrame(parent, mats, floor, hingeX, wallZ, width, flip) {
  const fy = floor * FLOOR_H;
  const g0 = flip ? hingeX - width : hingeX;
  const g1 = flip ? hingeX : hingeX + width;
  const cx = (g0 + g1) / 2;
  const H = 2.45;
  const T = 0.06;
  const group = new THREE.Group();
  const trim = mats.doorTrim;
  const add = (geo, mat, x, y, z, cast = true) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, fy + y, z);
    m.castShadow = cast;
    m.receiveShadow = true;
    group.add(m);
    return m;
  };
  // İç pervaz (kapı boşluğunun iç yüzleri): iki dikme + lento
  for (const x of [g0 + 0.045, g1 - 0.045]) {
    add(new THREE.BoxGeometry(0.09, H, WALL_T + 0.10), trim, x, H / 2, wallZ);
  }
  add(new THREE.BoxGeometry(width - 0.02, 0.11, WALL_T + 0.10), trim, cx, H - 0.055, wallZ);
  // Her iki duvar yüzünde süslü pervaz (architrave)
  for (const s of [-1, 1]) {
    const z = wallZ + s * (WALL_T / 2 + 0.028);
    for (const x of [g0 - 0.055, g1 + 0.055]) {
      add(new THREE.BoxGeometry(0.13, H + 0.14, T), trim, x, (H + 0.14) / 2, z);
      // süpürgelik bloğu (plinth)
      add(new THREE.BoxGeometry(0.17, 0.16, T + 0.03), trim, x, 0.08, z);
    }
    add(new THREE.BoxGeometry(width + 0.36, 0.15, T + 0.02), trim, cx, H + 0.075, z);
    add(new THREE.BoxGeometry(width + 0.24, 0.045, T + 0.05), trim, cx, H, z);
  }
  // Eşik tahtası
  add(new THREE.BoxGeometry(width - 0.02, 0.035, WALL_T + 0.12), mats.wood, cx, 0.018, wallZ, false);
  parent.add(group);
  return group;
}

/** Kapı kanadı olmayan geçişler için ahşap iç kasası + pervaz (menteşesiz açık kapı boşluğu). */
function buildDoorwayTrim(parent, mats, floor, def, g0, g1) {
  if (!mats.doorTrim) return;
  const trim = mats.doorTrim;
  const fy = floor * FLOOR_H;
  const H = 2.45;
  const T = 0.06;
  const cx = (g0 + g1) / 2;
  const width = g1 - g0;
  const along = def.dir === 'x';
  const group = new THREE.Group();
  // du, dv: duvar boyunca / duvar kalınlığı yönündeki boyutlar; x ve z eksenli duvarlar için takas edilir.
  const add = (du, h, dv, mat, u, y, v, cast = true) => {
    const geo = along ? new THREE.BoxGeometry(du, h, dv) : new THREE.BoxGeometry(dv, h, du);
    const m = new THREE.Mesh(geo, mat);
    if (along) m.position.set(u, fy + y, v);
    else m.position.set(v, fy + y, u);
    m.castShadow = cast;
    m.receiveShadow = true;
    group.add(m);
  };
  // Boşluk iç yüzleri: iki dikme + lento (duvarın iki yüzünden 1 cm taşar)
  for (const u of [g0 + 0.04, g1 - 0.04]) {
    add(0.08, H, WALL_T + 0.02, trim, u, H / 2, def.at);
  }
  add(width - 0.04, 0.10, WALL_T + 0.02, trim, cx, H - 0.05, def.at);
  // İki yüzde pervaz + süpürgelik bloğu + üst başlık
  for (const side of [-1, 1]) {
    const face = def.at + side * (WALL_T / 2 + 0.03);
    for (const u of [g0 - 0.055, g1 + 0.055]) {
      add(0.13, H + 0.14, T, trim, u, (H + 0.14) / 2, face);
      add(0.17, 0.16, T + 0.03, trim, u, 0.08, face);
    }
    add(width + 0.36, 0.15, T + 0.02, trim, cx, H + 0.075, face);
    add(width + 0.24, 0.045, T + 0.05, trim, cx, H, face);
  }
  parent.add(group);
}

class Door {
  /** Menteşeli kapı: x yönlü bir duvarda, (hingeX, wallZ) noktasından +x'e uzanır. */
  constructor(parent, floor, hingeX, wallZ, width, material, openAngle = 1.95, flip = false, opts = {}) {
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
    const mats = opts.mats || parent.userData?.mats;
    const cols = width > 1.55 ? 3 : 2;
    this.hitMeshes = [];
    if (mats && mats.doorWood) {
      this.hitMeshes = buildDoorLeaf(this.group, mats, width, this.flip, cols, { height: 2.38, frontDoor: !!opts.frontDoor });
    } else {
      // Geriye dönük basit yedek (materyaller hazır değilse)
      const dir = this.flip ? -1 : 1;
      const m = new THREE.Mesh(new THREE.BoxGeometry(width - 0.04, 2.42, 0.07), material);
      m.position.set((dir * width) / 2, 1.21, 0);
      m.castShadow = true;
      this.group.add(m);
      this.hitMeshes = [m];
    }
    parent.add(this.group);
    this.mesh = this.hitMeshes[0];
    for (const m of this.hitMeshes) m.userData.interact = { type: 'door', door: this };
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

/**
 * `wooden_bookshelf_worn` modelinin normalize model uzayındaki iç ölçüleri.
 * Model 6 bölmelidir: `floors` her bölmenin raf tahtası üstü, `ceils` bir
 * üstteki tahtanın alt yüzüdür. `_fillBookshelf` kitapları bu değerlere göre
 * ölçekleyip yerleştirir; böylece kitaplar tahtalara gömülmez, üstteki
 * bölmeye taşmaz ve rafın önünden dışarı çıkmaz.
 */
const BOOKSHELF = {
  modelW: 1.3739518,
  modelH: 2.063442,
  modelD: 0.581302,
  floors: [0.1076, 0.3919, 0.6715, 0.9605, 1.2765, 1.6634],
  ceils: [0.3479, 0.6275, 0.9165, 1.2325, 1.6194, 2.0189],
  innerHalfW: 0.606,
  backZ: -0.2735,
  frontZ: 0.266,
};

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
    this.looseProps = [];
    /** Mobilya örnekleri (kat bazlı görünürlük için): [{ group, floor }] */
    this.furnitureInstances = [];
    this._visibleFloors = -1;
    this.dormantLights = [];
    this.dormantOn = false;
    this.titleOn = false;
    this.flickerTime = 0;
    this.lightningTime = 0;
    this.blackout = false;
    this._floorTex = TX.woodFloor();
    this._wallMatCache = new Map();
    this._occRay = new THREE.Raycaster();
    this._tmpV = new THREE.Vector3();
    /** Kat başına çarpışma kutusu önbelleği (kapı durumu değişince tazelenir). */
    this._colliderCache = [null, null, null];
    /** Etkileşim listede değişiklik olduğunda artar (bakış hedefi önbelleğini tazeler). */
    this._interactVersion = 0;
    this._lookCache = { floor: -1, version: -1, list: [] };
    /** Ampul + pencere ışıkları birleşik liste (flicker/blackout döngülerinde ayırma yapmamak için). */
    this._flickerLights = [];

    this.mats = this._materials();
    makeDoorMaterials(this.mats);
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
    this._batchStaticMeshes();
  }

  /**
   * Statik yapı parçalarını (duvar, pervaz, merdiven, pencere kasası, taş ocak...)
   * aynı malzeme + gölge ayarı için tek geometride birleştirir. Görüntü birebir aynı
   * kalır; yüzlerce küçük çizim çağrısı onlarca çağrıya iner (ana + gölge geçişi).
   * Kapı kanatları, TV'ler, anahtarlar, ampul camları, mum alevleri, etkileşimli
   * nesneler, saydam yüzeyler ve sallanan eşyalar ayrı tutulur.
   */
  _batchStaticMeshes() {
    this.scene.updateMatrixWorld(true);
    const keepRoots = [];
    for (const d of this.doors) keepRoots.push(d.group);
    for (const k of this.keys) keepRoots.push(k);
    for (const tv of this.tvs) keepRoots.push(tv.group);
    for (const lp of this.looseProps) keepRoots.push(lp.mesh);
    for (const c of this.candles) if (c.parent) keepRoots.push(c.parent);
    const keepMeshes = new Set();
    const bulbMats = new Set();
    for (const l of this.bulbs) {
      if (l.userData.mesh) {
        keepMeshes.add(l.userData.mesh);
        bulbMats.add(l.userData.mesh.material);
      }
    }
    for (const l of this.dormantLights) {
      if (l.userData.mesh) {
        keepMeshes.add(l.userData.mesh);
        bulbMats.add(l.userData.mesh.material);
      }
    }
    const interact = new Set(this.interactables);
    const occl = new Set(this.occluders);
    const isUnder = (o, root) => {
      let p = o;
      while (p) {
        if (p === root) return true;
        p = p.parent;
      }
      return false;
    };

    const buckets = new Map();
    this.scene.traverse((m) => {
      if (!m.isMesh || !m.parent) return;
      // Mobilya modelleri kendi sisteminde; onlara dokunma.
      let top = m;
      while (top.parent && top.parent !== this.scene) top = top.parent;
      if ((top.name || '').startsWith('furniture:')) return;
      if (keepMeshes.has(m) || interact.has(m)) return;
      const mat = m.material;
      if (!mat || Array.isArray(mat) || mat.transparent) return;
      // Ampullerin parlaklığını karede değiştiren materyaller: paylaşıldığı için her
      // ampul ayrı kalır (parlaklık her birinde bağımsız ayarlanır).
      if (bulbMats.has(mat)) return;
      if (keepRoots.some((r) => r && isUnder(m, r))) return;
      const geo = m.geometry;
      if (!geo || !geo.attributes?.position) return;
      if (geo.morphAttributes && Object.keys(geo.morphAttributes).length) return;
      const attrs = Object.keys(geo.attributes).sort().join(',');
      const key = `${mat.uuid}|${m.castShadow ? 1 : 0}|${m.receiveShadow ? 1 : 0}|${geo.index ? 1 : 0}|${attrs}`;
      let b = buckets.get(key);
      if (!b) {
        b = { mat, castShadow: m.castShadow, receiveShadow: m.receiveShadow, geos: [], meshes: [] };
        buckets.set(key, b);
      }
      const g = geo.clone();
      g.applyMatrix4(m.matrixWorld);
      b.geos.push(g);
      b.meshes.push(m);
    });

    for (const b of buckets.values()) {
      if (b.meshes.length < 2) {
        for (const g of b.geos) g.dispose();
        continue;
      }
      const merged = mergeGeometries(b.geos, false);
      for (const g of b.geos) g.dispose();
      if (!merged) continue;
      const mesh = new THREE.Mesh(merged, b.mat);
      mesh.castShadow = b.castShadow;
      mesh.receiveShadow = b.receiveShadow;
      mesh.matrixAutoUpdate = false;
      this.scene.add(mesh);
      if (b.meshes.some((m) => occl.has(m))) {
        this.occluders = this.occluders.filter((o) => !b.meshes.includes(o));
        this.occluders.push(mesh);
      }
      for (const m of b.meshes) m.parent?.remove(m);
    }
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
      screen: new THREE.MeshStandardMaterial({ color: 0x02040a, roughness: 0.95, metalness: 0.0, emissive: 0x0a1220, emissiveIntensity: 0.5 }),
      // Yıpranmış çarşaf/yorgan/kumaş tonları (yatak takımları, asılı çamaşırlar)
      linen: new THREE.MeshStandardMaterial({ map: fabricTex, color: 0x9d9484, roughness: 0.96 }),
      linenDark: new THREE.MeshStandardMaterial({ map: fabricTex, color: 0x6f695e, roughness: 0.96 }),
      blanket: new THREE.MeshStandardMaterial({ map: fabricTex, color: 0x8a4a3e, roughness: 0.97 }),
      blanketBlue: new THREE.MeshStandardMaterial({ map: TX.fabric(42, 48, 62), roughness: 0.96 }),
      coal: new THREE.MeshStandardMaterial({ color: 0x121214, roughness: 0.85, metalness: 0.15 }),
      stone: new THREE.MeshStandardMaterial({ color: 0x3b3835, roughness: 0.95 }),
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
      if (!DOOR_GAPS.has(`${f}|${def.at}|${g0}|${g1}`)) buildDoorwayTrim(this.scene, this.mats, f, def, g0, g1);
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
    buildDoorFrame(this.scene, this.mats, f, hingeX, wallZ, width, !!extra.flip);
    const d = new Door(this.scene, f, hingeX, wallZ, width, this.mats.wood, 1.95, !!extra.flip, {
      mats: this.mats,
      frontDoor: !!extra.frontDoor,
    });
    if (extra.open) {
      d.angle = d.target = d.flip ? -d.openAngle : d.openAngle;
      d.group.rotation.y = d.angle;
    }
    this.doors.push(d);
    for (const m of d.hitMeshes) this.interactables.push(m);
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
    props.frontDoor = this._addDoor(0, -0.9, 10, 1.8, { frontDoor: true });
    for (const m of props.frontDoor.hitMeshes) m.userData.interact = { type: 'frontdoor', door: props.frontDoor };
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
      mesh.userData.floor = f;
      this.furnitureInstances.push(mesh);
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
    if (opts.collide === false && mesh && h <= 0.5) {
      this.looseProps.push({
        mesh, floor: f, x, z,
        baseY: mesh.position.y,
        baseRot: mesh.rotation.clone(),
        t: -1, dur: 1, amp: 0.2, spin: 0,
      });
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

  /** Salon şöminesi: taş ocak, ahşap raflı mantel, isli ocak gözü (kuzeye, odaya bakar). */
  _fireplace(f, x, z) {
    const fy = f * FLOOR_H;
    const { wood, stone, darkMetal, coal } = this.mats;
    const g = new THREE.Group();
    const add = (w, h, d, px, py, pz, mat) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(px, py, pz);
      m.castShadow = true;
      m.receiveShadow = true;
      g.add(m);
      return m;
    };
    // Ocak gövdesi (iki yan taş ayak + üst taş)
    add(0.42, 1.18, 0.42, -0.69, 0.59, 0, stone);
    add(0.42, 1.18, 0.42, 0.69, 0.59, 0, stone);
    add(1.8, 0.34, 0.46, 0, 1.35, 0, stone);
    // Ahşap mantel rafı
    add(2.0, 0.09, 0.56, 0, 1.565, 0.0, wood);
    add(1.86, 0.07, 0.48, 0, 1.02, 0.0, wood);
    for (const sx of [-0.79, 0.79]) add(0.12, 1.44, 0.5, sx, 0.72, 0.0, wood);
    // İsli ocak içi ve demir ızgara
    add(0.98, 0.94, 0.06, 0, 0.49, 0.19, new THREE.MeshStandardMaterial({ color: 0x070606, roughness: 1 }));
    for (let i = -2; i <= 2; i++) add(0.025, 0.03, 0.36, i * 0.16, 0.16, 0.0, darkMetal);
    // Köz yığını (hafif kırmızımsı)
    add(0.3, 0.08, 0.2, -0.12, 0.07, 0.0, coal);
    add(0.22, 0.07, 0.2, 0.16, 0.065, 0.04, coal);
    const ember = add(0.1, 0.03, 0.08, 0.02, 0.11, -0.02, new THREE.MeshStandardMaterial({ color: 0x2a0f06, emissive: 0x7a2a0c, emissiveIntensity: 0.5, roughness: 0.9 }));
    ember.castShadow = false;
    // Taş ocak önlüğü
    add(1.9, 0.045, 0.62, 0, 0.022, 0.24, stone);
    g.position.set(x, fy, z);
    this.scene.add(g);
    this.staticColliders.push({ f, minX: x - 0.98, maxX: x + 0.98, minZ: z - 0.32, maxZ: z + 0.34 });
    return g;
  }

  /** Çamaşır ipi: iki direk arasında halat ve asılı çarşaflar (çarpışmasız, yüksekte). */
  _clothesline(f, x0, x1, z, y, cloths) {
    const fy = f * FLOOR_H;
    const { wood } = this.mats;
    const ropeMat = new THREE.MeshStandardMaterial({ color: 0x6b5c46, roughness: 0.9 });
    for (const x of [x0, x1]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, WALL_H - 0.1, 8), wood);
      pole.position.set(x, fy + (WALL_H - 0.1) / 2, z);
      pole.castShadow = true;
      this.scene.add(pole);
    }
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, x1 - x0, 6), ropeMat);
    rope.rotation.z = Math.PI / 2;
    rope.position.set((x0 + x1) / 2, fy + y, z);
    this.scene.add(rope);
    for (const c of cloths) {
      const tex = TX.fabric(c.r ?? 120, c.g ?? 114, c.b ?? 104);
      const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95, side: THREE.DoubleSide, color: c.tint ?? 0xd8d2c4 });
      const cloth = new THREE.Mesh(new THREE.PlaneGeometry(c.w, c.h), mat);
      cloth.position.set(c.x, fy + y - c.h / 2 - 0.01, z + (c.dz || 0));
      cloth.rotation.y = c.ry || 0;
      cloth.rotation.x = c.rx || 0;
      cloth.castShadow = true;
      cloth.receiveShadow = true;
      this.scene.add(cloth);
      // mandal izi (küçük ahşap kıskaçlar)
      for (const px of [-c.w / 2 + 0.06, c.w / 2 - 0.06]) {
        const peg = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.08, 0.025), wood);
        peg.position.set(c.x + Math.cos(c.ry || 0) * px, fy + y - 0.01, z + (c.dz || 0) - Math.sin(c.ry || 0) * px);
        this.scene.add(peg);
      }
    }
  }

  /** Dikiş odası için antika terzi mankeni (ahşap direk + kumaş gövde). */
  _mannequin(f, x, z, rot = 0) {
    const fy = f * FLOOR_H;
    const g = new THREE.Group();
    const mat = this.mats.linenDark;
    const torsoProfile = [
      [0.0, 0.0],
      [0.24, 0.0],
      [0.27, 0.06],
      [0.19, 0.16],
      [0.21, 0.26],
      [0.3, 0.42],
      [0.31, 0.55],
      [0.22, 0.68],
      [0.11, 0.74],
      [0.09, 0.8],
      [0.0, 0.8],
    ].map(([r, y]) => new THREE.Vector2(r, y));
    const torso = new THREE.Mesh(new THREE.LatheGeometry(torsoProfile, 14), mat);
    torso.position.y = 0.72;
    torso.scale.z = 0.72;
    torso.castShadow = true;
    g.add(torso);
    const neckCap = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), this.mats.wood);
    neckCap.position.y = 0.72 + 0.84;
    g.add(neckCap);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 1.55, 8), this.mats.wood);
    pole.position.y = 0.775;
    pole.castShadow = true;
    g.add(pole);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.05, 12), this.mats.wood);
    base.position.y = 0.025;
    base.castShadow = true;
    g.add(base);
    // belimde iğnelenmiş kumaş parçası
    const pin = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.5), new THREE.MeshStandardMaterial({ map: TX.fabric(64, 40, 44), roughness: 0.95, side: THREE.DoubleSide }));
    pin.position.set(0, 1.15, 0.23);
    pin.rotation.x = -0.08;
    g.add(pin);
    g.position.set(x, fy, z);
    g.rotation.y = rot;
    this.scene.add(g);
    this.staticColliders.push({ f, minX: x - 0.32, maxX: x + 0.32, minZ: z - 0.3, maxZ: z + 0.3 });
    return g;
  }

  /** Kömürlük için açık ahşap kömür teknesi + kömür yığını. */
  _coalBin(f, x, z, w, d) {
    const fy = f * FLOOR_H;
    const { wood, coal } = this.mats;
    const g = new THREE.Group();
    const wallH = 0.72;
    const t = 0.07;
    const add = (bw, bh, bd, px, py, pz, mat) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), mat);
      m.position.set(px, py, pz);
      m.castShadow = true;
      m.receiveShadow = true;
      g.add(m);
      return m;
    };
    add(w, 0.06, d, 0, 0.03, 0, wood);
    add(t, wallH, d, -w / 2 + t / 2, wallH / 2, 0, wood);
    add(t, wallH, d, w / 2 - t / 2, wallH / 2, 0, wood);
    add(w, wallH, t, 0, wallH / 2, -d / 2 + t / 2, wood);
    add(w, wallH, t, 0, wallH / 2, d / 2 - t / 2, wood);
    // kömür yığını (içeride tepe)
    for (let i = 0; i < 34; i++) {
      const r = 0.07 + Math.random() * 0.07;
      const lump = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), coal);
      const u = (Math.random() - 0.5) * (w - 0.3);
      const v = (Math.random() - 0.5) * (d - 0.3);
      const mound = (1 - Math.abs(u) / (w / 2)) * (1 - Math.abs(v) / (d / 2));
      lump.position.set(u, 0.22 + mound * 0.62 + Math.random() * 0.08, v);
      lump.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
      lump.castShadow = true;
      g.add(lump);
    }
    g.position.set(x, fy, z);
    this.scene.add(g);
    this.staticColliders.push({ f, minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2 });
    // yere dökülmüş birkaç kömür parçası (çarpışmasız)
    for (let i = 0; i < 6; i++) {
      const r = 0.05 + Math.random() * 0.04;
      const lump = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), coal);
      lump.position.set(x - w / 2 - 0.15 - Math.random() * 0.45, fy + r * 0.8, z + d / 2 + 0.1 + Math.random() * 0.35);
      lump.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
      lump.castShadow = true;
      this.scene.add(lump);
    }
    return g;
  }

  /** Eski yatak iskeletinin üzerine yatak, yorgan ve yastık serer (baş yerel −z). */
  _bedLinen(f, x, z, w, d, rot, matKey = 'blanket', baseY = 0.48) {
    const dy = baseY - 0.48;
    const g = new THREE.Group();
    const add = (bw, bh, bd, px, py, pz, mat) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), mat);
      m.position.set(px, py, pz);
      m.castShadow = true;
      m.receiveShadow = true;
      g.add(m);
      return m;
    };
    add(w - 0.16, 0.16, d - 0.24, 0, 0.48 + dy, 0, this.mats.linen);
    add(w - 0.04, 0.055, d * 0.56, 0, 0.585 + dy, d * 0.19, this.mats[matKey]);
    add(w * 0.62, 0.1, 0.34, 0, 0.6 + dy, -(d / 2 - 0.34), this.mats.linen);
    g.position.set(x, f * FLOOR_H, z);
    g.rotation.y = rot;
    this.scene.add(g);
  }

  /**
   * Kenney kitaplığının raflarını eski, solmuş kitap sırtlarıyla doldurur.
   * Tek InstancedMesh kullanır (yüzlerce ayrı mesh yerine tek çizim çağrısı).
   * Kitaplar `wooden_bookshelf_worn` modelinin gerçek bölmelerine göre
   * yerleştirilir: tabanları raf tahtasının üstüne oturur, boyları bölme
   * tavanına değmez, sırtları rafın ön kenarını geçmez ve genişlikleri iç
   * yan panellerin arasında kalır.
   */
  _fillBookshelf(f, x, z, w, h, d, rotY = 0, fill = 1) {
    const M = BOOKSHELF;
    const sx = w / M.modelW;
    const sy = h / M.modelH;
    const sz = d / M.modelD;
    const halfX = M.innerHalfW * sx;
    const innerBackZ = M.backZ * sz;
    const innerFrontZ = M.frontZ * sz;
    const innerDepth = innerFrontZ - innerBackZ;
    const palette = [0x5a2a24, 0x2f3a4a, 0x3d4a36, 0x6b5230, 0x4a2f45, 0x7a6a50, 0x39281e, 0x2a3b3b, 0x6e3a2a];
    const items = [];
    for (let r = 0; r < M.floors.length; r++) {
      const floorY = M.floors[r] * sy;
      const ceilY = M.ceils[r] * sy;
      const compH = ceilY - floorY;
      let cx = -halfX + 0.015;
      const endX = halfX - 0.015;
      while (cx < endX - 0.03) {
        const bw = 0.03 + Math.random() * 0.045;
        if (cx + bw > endX) break;
        if (Math.random() < 0.07 + (1 - fill) * 0.5) {
          cx += 0.06 + Math.random() * 0.08; // eksik/boşluk
          continue;
        }
        const bh = compH * (0.6 + Math.random() * 0.33);
        const bd = innerDepth * (0.46 + Math.random() * 0.22);
        // Sırt (ön yüz) rafın ön kenarının biraz gerisinde durur; kitap
        // arkada arka panele değmeden içeride kalır.
        const inset = Math.random() * Math.min(0.035, innerDepth - bd - 0.02);
        items.push({
          x: cx + bw / 2,
          y: floorY + 0.001 + bh / 2,
          z: innerFrontZ - inset - bd / 2,
          sx: bw * 0.92,
          sy: bh,
          sz: bd,
          color: palette[Math.floor(Math.random() * palette.length)],
        });
        cx += bw + 0.004;
      }
    }
    if (!items.length) return;
    const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: 0.92 }), items.length);
    const dummy = new THREE.Object3D();
    const col = new THREE.Color();
    items.forEach((it, i) => {
      dummy.position.set(it.x, it.y, it.z);
      dummy.scale.set(it.sx, it.sy, it.sz);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      mesh.setColorAt(i, col.setHex(it.color));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.castShadow = false;
    mesh.receiveShadow = true;
    mesh.position.set(x, f * FLOOR_H, z);
    mesh.rotation.y = rotY;
    mesh.userData.floor = f;
    this.furnitureInstances.push(mesh);
    this.scene.add(mesh);
  }

  /** Antika dökme demir dikiş makinesi (masa üstüne konur; y = masa yüksekliği). */
  _sewingMachine(f, x, y, z, rot = 0) {
    const g = new THREE.Group();
    const iron = new THREE.MeshStandardMaterial({ color: 0x16130f, roughness: 0.42, metalness: 0.72 });
    const gold = new THREE.MeshStandardMaterial({ color: 0xa8853a, roughness: 0.42, metalness: 0.75 });
    const add = (w, h, d, px, py, pz, mat, cy) => {
      const m = new THREE.Mesh(cy ? new THREE.CylinderGeometry(w, w, h, 14) : new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(px, py, pz);
      if (cy === 'x') m.rotation.z = Math.PI / 2;
      if (cy === 'z') m.rotation.x = Math.PI / 2;
      m.castShadow = true;
      g.add(m);
      return m;
    };
    add(0.46, 0.035, 0.2, 0, 0.018, 0, iron); // taban plaka
    add(0.09, 0.24, 0.11, -0.17, 0.15, 0, iron); // dikme
    add(0.4, 0.075, 0.085, -0.01, 0.265, 0, iron); // üst kol
    add(0.11, 0.15, 0.11, 0.17, 0.18, 0, iron); // kafa
    add(0.02, 0.07, 0.02, 0.18, 0.075, 0, iron); // iğne mili
    add(0.46, 0.008, 0.015, 0, 0.04, 0.07, gold); // altın şerit
    add(0.34, 0.007, 0.015, -0.01, 0.295, 0.045, gold);
    add(0.085, 0.02, 0.085, -0.23, 0.265, 0.055, iron, 'z'); // el çarkı
    add(0.07, 0.015, 0.07, 0.13, 0.038, 0.04, gold, 'z'); // masura
    // küçük kumaş parçası
    add(0.25, 0.012, 0.2, 0.09, 0.04, 0.13, new THREE.MeshStandardMaterial({ color: 0x7b5a5e, roughness: 0.95 }));
    g.position.set(x, f * FLOOR_H + y, z);
    g.rotation.y = rot;
    this.scene.add(g);
    return g;
  }

  /* ---------------- ZEMİN KAT mobilyaları ---------------- */

  _buildFurniture0() {
    const PI = Math.PI;

    // ======================= SALON (x -14..-4, z 4..10) =======================
    this._rug(0, -10.5, 7.0, 3.9, 2.8, 38, 26, 22);
    // Kanepe: sırtı batı duvarına yakın, yüzü doğuya (televizyona) dönük.
    // "Kanepede İzle" modu kamerayı oturağa oturtur; gövde çarpışması yaklaşmayı sınırlar.
    // Sehpa ile kanepe arasında (x ≈ -10.9..-12.1) yürünebilir bir geçiş kalacak kadar geride.
    this._model(0, 'sofa_02', -12.55, 7.0, 2.6, 1.04, 0.95, PI / 2, {
      collider: { minX: -13.1, maxX: -12.0, minZ: 5.7, maxZ: 8.3 },
    });
    this._markSeat(0, -12.55, 7.0, 1.0, 1.12, 2.6, PI / 2, { type: 'seat', tvId: 'living', seat: 'sofa' });
    // Gotik oymalı sehpa (kanepenin önünde, TV sehpası ile kanepe arasında)
    this._model(0, 'gothic_coffee_table', -10.35, 7.0, 1.05, 0.5, 1.55, 0, {
      collider: { minX: -10.9, maxX: -9.8, minZ: 6.2, maxZ: 7.8 },
    });
    this._model(0, 'book_encyclopedia_set_01', -10.35, 7.28, 0.4, 0.2, 0.24, 0.45, { y: 0.5, collide: false });
    this._model(0, 'ceramic_vase_01', -10.32, 6.62, 0.16, 0.26, 0.16, 0, { y: 0.5, collide: false });
    // Okuma köşesi: deri koltuk + yan sehpa + fener
    this._model(0, 'GreenChair_01', -5.05, 8.55, 0.9, 1.06, 0.82, -1.9, { collider: { minX: -5.5, maxX: -4.6, minZ: 8.1, maxZ: 9.0 } });
    this._model(0, 'side_table_01', -6.05, 8.95, 0.52, 0.62, 0.46, 0.4);
    this._model(0, 'Lantern_01', -6.05, 8.95, 0.2, 0.34, 0.2, 0.2, { y: 0.62, collide: false });
    // Güney duvarı: şömine (oda odağı), kitaplık, portre
    this._fireplace(0, -6.75, 9.64);
    this._model(0, 'mantel_clock_01', -6.75, 9.62, 0.42, 0.24, 0.16, PI, { y: 1.61, collide: false });
    this._model(0, 'wooden_candlestick', -7.35, 9.62, 0.1, 0.22, 0.1, 0, { y: 1.61, collide: false });
    this._model(0, 'standing_picture_frame_01', -6.12, 9.64, 0.1, 0.25, 0.2, PI + 0.2, { y: 1.61, collide: false });
    this._model(0, 'wooden_bookshelf_worn', -8.95, 9.6, 1.55, 2.35, 0.5, PI);
    this._fillBookshelf(0, -8.95, 9.6, 1.55, 2.35, 0.5, PI);
    // Batı duvarı: vitrin (kuzey) ve komodin (güney, radyo ile)
    this._model(0, 'vintage_cabinet_01', -13.55, 4.72, 1.5, 2.5, 0.62, PI / 2);
    this._model(0, 'GothicCommode_01', -13.55, 9.35, 1.15, 1.02, 0.55, PI / 2);
    this._model(0, 'vintage_radio_transceiver', -13.54, 9.35, 0.55, 0.36, 0.34, 1.25, { y: 1.02, collide: false });
    this._model(0, 'standing_picture_frame_02', -13.5, 8.87, 0.1, 0.26, 0.2, 2.6, { y: 1.02, collide: false });
    this._model(0, 'potted_plant_02', -4.5, 8.95, 0.5, 0.55, 0.5, 0.4, { collide: false });

    // ======================= GİRİŞ HOLÜ (x -4..4, z 4..10) =======================
    this._rug(0, 0.1, 7.3, 3.0, 2.2, 34, 26, 30);
    // Dede saati (gerçek model, yüzü kuzeye / odaya bakar)
    this._model(0, 'vintage_grandfather_clock_01', -3.35, 9.62, 0.74, 2.3, 0.5, PI);
    // Portmanto + şemsiyelik
    this._model(0, 'coatRackStanding', -3.45, 6.25, 0.52, 1.82, 0.52, 0.4);
    this._model(0, 'wooden_bucket_01', -2.92, 9.42, 0.36, 0.5, 0.34, 0.2, { collide: false });
    this._model(0, 'wooden_broom', -2.55, 9.62, 0.3, 1.42, 0.12, PI - 0.25, { collide: false });
    // Doğu duvarı: konsol + ayna + not/pil
    this._model(0, 'ClassicConsole_01', 3.55, 8.9, 1.55, 0.95, 0.52, -PI / 2);
    this._model(0, 'ornate_mirror_01', 3.84, 8.9, 0.78, 1.08, 0.05, -PI / 2, { y: 1.95 - 0.54, collide: false });
    this._model(0, 'ceramic_vase_01', 3.52, 8.35, 0.16, 0.3, 0.16, 0, { y: 0.95, collide: false });
    this._model(0, 'standing_picture_frame_01', 3.52, 9.4, 0.1, 0.25, 0.2, -1.2, { y: 0.95, collide: false });
    this._model(0, 'book_encyclopedia_set_01', 3.55, 9.08, 0.3, 0.18, 0.2, -PI / 2 + 0.2, { y: 0.95, collide: false });
    this._model(0, 'vintage_suitcase', 2.7, 9.5, 0.8, 0.44, 0.24, PI - 0.15, { collide: true });

    // ======================= YEMEK ODASI (x 4..14, z 4..10) =======================
    this._rug(0, 9.2, 6.8, 3.9, 2.5, 40, 26, 22);
    // Uzun ahşap yemek masası (iki parça yan yana, kusursuz bitişik)
    this._model(0, 'WoodenTable_03', 8.25, 6.8, 2.06, 0.78, 1.06, 0, { collider: { minX: 7.2, maxX: 11.3, minZ: 6.28, maxZ: 7.32 } });
    this._model(0, 'WoodenTable_03', 10.25, 6.8, 2.06, 0.78, 1.06, 0, { collide: false });
    for (const [cx, cz, ry] of [
      [7.55, 5.8, 0],
      [9.25, 5.8, 0],
      [10.95, 5.8, 0],
      [7.55, 7.82, PI],
      [9.25, 7.82, PI],
      [10.95, 7.82, PI],
    ]) {
      this._model(0, 'painted_wooden_chair_01', cx, cz, 0.46, 0.96, 0.52, ry, { collide: false });
    }
    // Masa üstü: şamdan, pil, mum, testi
    this._model(0, 'brass_candleholders', 9.25, 6.8, 0.42, 0.82, 0.36, 0.2, { y: 0.78, collide: false });
    this._model(0, 'wooden_candlestick', 10.45, 6.74, 0.1, 0.22, 0.1, 0, { y: 0.78, collide: false });
    this._model(0, 'jug_01', 8.35, 6.72, 0.26, 0.2, 0.17, -0.5, { y: 0.78, collide: false });
    this._model(0, 'wooden_bowl_02', 10.2, 6.68, 0.16, 0.08, 0.15, 0, { y: 0.78, collide: false });
    // Tavan avizesi
    this._model(0, 'Chandelier_01', 9.25, 6.8, 1.05, 1.05, 1.05, 0, { y: 2.02, collide: false });
    // Doğu duvarı büfe (kuzey) + güney duvarı porselen dolabı
    this._model(0, 'GothicCommode_01', 13.5, 4.9, 1.5, 1.02, 0.52, -PI / 2);
    this._model(0, 'tea_set_01', 13.48, 4.55, 0.5, 0.15, 0.3, -PI / 2, { y: 1.02, collide: false });
    this._model(0, 'wine_bottles_01', 13.5, 5.32, 0.36, 0.32, 0.1, -PI / 2, { y: 1.02, collide: false });
    this._model(0, 'brass_vase_02', 13.5, 5.0, 0.16, 0.4, 0.16, 0, { y: 1.02, collide: false });
    this._model(0, 'vintage_cabinet_01', 12.5, 9.55, 1.8, 2.35, 0.6, PI);
    this._model(0, 'wicker_basket_02', 13.5, 8.6, 0.34, 0.34, 0.34, 0.3, { collide: false });

    // ======================= ÇALIŞMA ODASI (x -14..-8, z -10..1.2) =======================
    this._rug(0, -11.0, -7.6, 3.4, 2.6, 30, 30, 34);
    // Antika yazı masası (çekmeceli), sandalye
    this._model(0, 'metal_office_desk', -11.0, -8.0, 2.1, 0.8, 0.98, 0, {
      collider: { minX: -12.05, maxX: -9.95, minZ: -8.5, maxZ: -7.5 },
    });
    this._model(0, 'painted_wooden_chair_02', -11.0, -7.02, 0.5, 1.12, 0.54, PI, { collide: false });
    // Masa üstü eşyaları
    this._model(0, 'book_encyclopedia_set_01', -11.85, -8.45, 0.44, 0.22, 0.26, 0.12, { y: 0.8, collide: false });
    this._model(0, 'vintage_microscope', -10.25, -8.32, 0.18, 0.44, 0.26, -0.3, { y: 0.8, collide: false });
    this._model(0, 'vintage_oil_lamp', -11.82, -7.68, 0.24, 0.64, 0.24, 0, { y: 0.8, collide: false });
    this._model(0, 'standing_picture_frame_01', -10.4, -7.68, 0.1, 0.25, 0.2, 2.7, { y: 0.8, collide: false });
    // Kitaplıklar: batı duvarı (kuzeyde pencereye kadar) ve kuzey duvarı
    this._model(0, 'wooden_bookshelf_worn', -13.55, -9.02, 1.5, 2.5, 0.55, PI / 2);
    this._fillBookshelf(0, -13.55, -9.02, 1.5, 2.5, 0.55, PI / 2, 0.6);
    this._model(0, 'wooden_bookshelf_worn', -13.55, -6.95, 2.1, 2.5, 0.55, PI / 2);
    this._fillBookshelf(0, -13.55, -6.95, 2.1, 2.5, 0.55, PI / 2, 0.6);
    this._model(0, 'wooden_bookshelf_worn', -9.35, -9.55, 1.8, 2.35, 0.5, 0);
    this._fillBookshelf(0, -9.35, -9.55, 1.8, 2.35, 0.5, 0, 0.6);
    // Doğu duvarı: gotik dolap + deri koltuk ve yan sehpa
    this._model(0, 'GothicCabinet_01', -8.55, -3.0, 1.5, 2.3, 0.82, -PI / 2);
    this._model(0, 'GreenChair_01', -9.75, -4.35, 0.88, 1.05, 0.8, -2.6);
    this._model(0, 'side_table_01', -10.65, -4.85, 0.5, 0.62, 0.46, 0.3);
    this._model(0, 'Lantern_01', -10.65, -4.85, 0.2, 0.34, 0.2, 0.2, { y: 0.62, collide: false });
    this._model(0, 'vintage_suitcase', -8.75, -0.6, 0.8, 0.44, 0.24, 0.2, { collide: false });

    // ======================= YATAK ODASI (x -8..-3, z -10..1.2) =======================
    this._rug(0, -5.6, -7.3, 3.1, 2.5, 34, 30, 34);
    // Oymalı ahşap çift kişilik yatak (baş kuzeyde)
    this._model(0, 'GothicBed_01', -5.6, -8.15, 1.95, 1.45, 2.7, 0, {
      collider: { minX: -6.6, maxX: -4.6, minZ: -9.55, maxZ: -6.8 },
    });
    this._bedLinen(0, -5.6, -8.15, 1.95, 2.7, 0, 'blanketBlue', 0.4);
    this._model(0, 'ClassicNightstand_01', -7.04, -9.48, 0.58, 0.72, 0.44, 0);
    this._model(0, 'ClassicNightstand_01', -4.16, -9.48, 0.58, 0.72, 0.44, 0);
    this._model(0, 'standing_picture_frame_01', -7.14, -9.48, 0.1, 0.25, 0.2, 0.4, { y: 0.72, collide: false });
    // Doğu duvarı gardırop
    this._model(0, 'vintage_cabinet_01', -3.5, -5.0, 1.8, 2.42, 0.62, -PI / 2);
    // Güney duvarı (kapının batısı): makyaj konsolu + ayna + tabure
    this._model(0, 'ClassicConsole_01', -7.12, 0.82, 1.32, 0.9, 0.5, PI);
    this._model(0, 'ornate_mirror_01', -7.12, 1.05, 0.76, 1.06, 0.05, PI, { y: 1.86 - 0.53, collide: false });
    this._model(0, 'painted_wooden_stool', -7.12, -0.08, 0.4, 0.52, 0.4, 0, { collide: false });
    this._model(0, 'potted_plant_01', -7.6, -5.2, 0.5, 1.15, 0.55, 0.5);
    this._model(0, 'vintage_suitcase', -3.78, -2.5, 0.8, 0.44, 0.24, -0.12, { collide: false });

    // ======================= MUTFAK (x -3..4, z -10..1.2) =======================
    // Kuzey tezgâhı: gerçek mutfak dolapları (dolap, çekmece, evye, ocak…) — tezgâh yüzeyi 0.95
    const northUnits = ['kitchenCabinet', 'kitchenCabinetDrawer', 'kitchenSink', 'kitchenStove', 'kitchenCabinet', 'kitchenCabinetDrawer', 'kitchenCabinet'];
    const unitW = 6.4 / northUnits.length;
    northUnits.forEach((name, i) => {
      this._model(0, name, -2.7 + (i + 0.5) * unitW, -9.45, unitW, 0.95, 0.75, 0);
    });
    // Doğu tezgâhı
    const eastZ0 = -9.075;
    const eastLen = 2.375 / 3;
    ['kitchenCabinet', 'kitchenCabinetDrawer', 'kitchenCabinet'].forEach((name, i) => {
      this._model(0, name, 3.55, eastZ0 + (i + 0.5) * eastLen, eastLen, 0.95, 0.6, -PI / 2);
    });
    // Buzdolabı yerine dönemin ruhuna uygun yüksek ahşap erzak dolabı
    this._model(0, 'painted_wooden_cabinet_02', 3.42, -5.6, 1.0, 2.1, 0.72, -PI / 2);
    // Duvara asılı eski ahşap raflar (pencereyi kapatmadan)
    this._model(0, 'painted_wooden_shelves', -2.2, -9.72, 0.72, 0.95, 0.3, 0, { y: 1.52, collide: false });
    this._model(0, 'painted_wooden_shelves', 2.35, -9.72, 0.72, 0.95, 0.3, 0, { y: 1.52, collide: false });
    // Tezgâh üstü eski mutfak eşyaları
    this._model(0, 'pot_enamel_01', 2.5, -9.45, 0.28, 0.19, 0.2, 0.4, { y: 0.89, collide: false });
    this._model(0, 'jug_01', 1.55, -9.42, 0.26, 0.2, 0.17, -0.5, { y: 0.89, collide: false });
    this._model(0, 'wooden_bowl_02', -1.5, -9.42, 0.18, 0.08, 0.16, 0, { y: 0.89, collide: false });
    this._model(0, 'brass_pot_01', 3.55, -8.25, 0.3, 0.28, 0.3, 0.3, { y: 0.89, collide: false });
    this._model(0, 'wine_bottles_01', 3.55, -7.55, 0.34, 0.32, 0.1, -PI / 2, { y: 0.89, collide: false });
    this._model(0, 'brass_pan_01', -2.15, -9.45, 0.22, 0.06, 0.46, 0.35, { y: 0.89, collide: false });
    this._model(0, 'wooden_bucket_01', -2.55, -8.55, 0.36, 0.48, 0.34, 0.2);
    this._model(0, 'wooden_broom', -2.7, -6.6, 0.3, 1.42, 0.12, 0.15, { collide: false });
    // Ahşap mutfak masası + sandalyeler
    this._model(0, 'WoodenTable_01', 0.2, -4.35, 1.85, 0.78, 0.92, 0, {
      collider: { minX: -0.73, maxX: 1.13, minZ: -4.82, maxZ: -3.88 },
    });
    this.props.kitchenChair = this._model(0, 'painted_wooden_chair_01', -1.2, -4.35, 0.47, 0.96, 0.52, PI / 2, { collide: false }); // kayan sandalye
    this._model(0, 'painted_wooden_chair_01', 1.62, -4.35, 0.47, 0.96, 0.52, -PI / 2, { collide: false });
    this._model(0, 'painted_wooden_chair_01', 0.2, -5.32, 0.47, 0.96, 0.52, 0, { collide: false });
    this._model(0, 'jug_01', 0.72, -4.1, 0.24, 0.19, 0.16, 0.6, { y: 0.78, collide: false });
    this._model(0, 'wooden_bowl_02', -0.35, -4.05, 0.22, 0.09, 0.2, 0, { y: 0.78, collide: false });
    this._model(0, 'wooden_stool_01', 2.6, -8.65, 0.42, 0.44, 0.42, 0.3, { collide: false });

    // ======================= BANYO (x 4..8, z -10..1.2) =======================
    // Küvet doğu duvarının (x = 8) önünde durur; döndürülmüş gövde 2.15 m eninde olduğundan
    // merkez x = 6.74 seçilir, böylece doğu ucu duvarın içine gömülmez (duvar yüzü 7.875).
    this._model(0, 'bathtub', 6.74, -8.45, 1.05, 0.62, 2.15, PI / 2, { fallback: 'porcelain' });
    this._model(0, 'bathroomSink', 4.72, -9.4, 1.0, 0.86, 0.55, 0, { fallback: 'porcelain' });
    this._model(0, 'ornate_mirror_01', 4.72, -9.84, 0.62, 0.9, 0.05, 0, { y: 1.72 - 0.45, collide: false });
    this._model(0, 'painted_wooden_cabinet', 4.57, -6.2, 1.1, 1.45, 0.55, PI / 2);
    this._model(0, 'medicine_box', 4.57, -6.2, 0.4, 0.13, 0.36, PI / 2, { y: 1.45, collide: false });
    this._model(0, 'toiletSquare', 7.48, -4.2, 0.62, 0.76, 0.72, -PI / 2, { fallback: 'porcelain' });
    this._rug(0, 5.75, -7.85, 1.5, 0.95, 30, 36, 44);
    this._model(0, 'wicker_basket_01', 6.9, -2.6, 0.5, 0.36, 0.4, 0.4);
    this._model(0, 'wooden_stool_01', 4.75, -2.7, 0.42, 0.44, 0.42, 0.1);
    this._model(0, 'rubber_duck_toy', 6.35, -7.0, 0.16, 0.2, 0.2, 0.8, { collide: false });

    // ======================= KİLER (x 8..14, z -10..1.2) =======================
    this._model(0, 'wooden_bookshelf_worn', 13.55, -7.4, 1.9, 2.3, 0.55, -PI / 2);
    this._model(0, 'wooden_bookshelf_worn', 13.55, -9.15, 1.4, 2.1, 0.55, -PI / 2);
    this._model(0, 'wooden_bookshelf_worn', 9.25, -9.6, 1.4, 2.1, 0.5, 0);
    this._model(0, 'wooden_bookshelf_worn', 10.75, -9.6, 1.4, 2.1, 0.5, 0);
    this._model(0, 'treasure_chest', 9.35, -5.1, 1.3, 0.75, 0.85, 0);
    this._model(0, 'wine_barrel_01', 11.3, -8.8, 0.76, 0.9, 0.78, 0.4);
    this._model(0, 'wine_barrel_01', 12.25, -8.05, 0.78, 0.95, 0.8, 1.1);
    this._model(0, 'wooden_crate_02', 9.5, -7.4, 0.85, 0.5, 1.05, 0.15);
    this._model(0, 'wooden_crate_01', 9.5, -7.4, 0.75, 0.35, 0.45, 0.05, { y: 0.5, collide: false });
    this._model(0, 'wooden_crate_02', 11.9, -5.6, 0.8, 0.48, 1.0, -0.2);
    this._model(0, 'jug_01', 11.82, -5.55, 0.26, 0.2, 0.17, 0.4, { y: 0.48, collide: false });

    // ======================= KORİDOR (ZEMİN KAT) =======================
    this._rug(0, -8.5, 3.15, 5.2, 0.85, 32, 22, 24);
    this._rug(0, 8.5, 3.15, 5.2, 0.85, 32, 22, 24);
    this._model(0, 'ClassicConsole_01', 2.2, 3.68, 1.42, 0.88, 0.42, PI, { collider: { minX: 1.45, maxX: 2.95, minZ: 3.45, maxZ: 3.92 } });
    this._model(0, 'vintage_telephone_wall_clock', 2.2, 3.84, 0.4, 0.56, 0.16, PI, { y: 1.7 - 0.28, collide: false });
    this._model(0, 'standing_picture_frame_02', 2.72, 3.68, 0.1, 0.26, 0.2, PI, { y: 0.88, collide: false });
    this._model(0, 'ClassicConsole_01', -4.2, 3.68, 1.32, 0.88, 0.42, PI, { collider: { minX: -4.9, maxX: -3.5, minZ: 3.45, maxZ: 3.92 } });
    this._model(0, 'vintage_oil_lamp', -4.5, 3.68, 0.22, 0.62, 0.22, 0, { y: 0.88, collide: false });
    this._model(0, 'standing_picture_frame_01', -3.8, 3.68, 0.1, 0.25, 0.2, PI, { y: 0.88, collide: false });
    this._model(0, 'wooden_candlestick', -8.4, 3.92, 0.1, 0.22, 0.1, 0, { y: 1.7 - 0.22 + 0.85, collide: false });
    this._model(0, 'wooden_candlestick', -4.95, 3.92, 0.1, 0.22, 0.1, 0, { y: 1.7 - 0.22 + 0.85, collide: false });
    this._model(0, 'vintage_suitcase', 9.4, 3.75, 0.85, 0.48, 0.26, PI - 0.08, { collide: false });
    this._model(0, 'fancy_picture_frame_01', 4.1, 3.84, 0.58, 0.48, 0.05, PI, { y: 1.6, collide: false });
  }

  /* ---------------- 1. KAT mobilyaları ---------------- */

  _buildFurniture1() {
    const PI = Math.PI;

    // ======================= EBEVEYN YATAK ODASI (x -14..-4, z 4..10) =======================
    this._rug(1, -10.4, 7.3, 3.7, 2.7, 46, 32, 28);
    // Oymalı gotik çift kişilik yatak (baş güneyde, duvara yakın)
    this._model(1, 'GothicBed_01', -10.6, 7.65, 2.0, 1.55, 2.6, PI, {
      collider: { minX: -11.62, maxX: -9.58, minZ: 6.35, maxZ: 8.95 },
    });
    this._bedLinen(1, -10.6, 7.65, 2.0, 2.6, PI, 'blanket', 0.41);
    this._model(1, 'ClassicNightstand_01', -12.05, 9.2, 0.6, 0.72, 0.46, PI);
    this._model(1, 'ClassicNightstand_01', -9.15, 9.2, 0.6, 0.72, 0.46, PI);
    this._model(1, 'Lantern_01', -12.05, 9.2, 0.18, 0.3, 0.18, 0.3, { y: 0.72, collide: false });
    this._model(1, 'alarm_clock_01', -9.3, 9.25, 0.14, 0.18, 0.08, 0.2, { y: 0.72, collide: false });
    this._model(1, 'standing_picture_frame_01', -9.0, 9.22, 0.1, 0.25, 0.2, -0.3, { y: 0.72, collide: false });
    // Yatak ucu bankı (anahtar noktalarından biri)
    this._model(1, 'painted_wooden_bench', -10.6, 5.92, 1.5, 0.52, 0.5, 0, {
      collider: { minX: -11.35, maxX: -9.85, minZ: 5.67, maxZ: 6.17 },
    });
    this._model(1, 'throw_pillows_01', -11.2, 5.92, 0.55, 0.26, 0.34, 0.2, { y: 0.38, collide: false });
    // Batı duvarı: çekmeceli şifonyer + ayna, güneyde komodin
    this._model(1, 'painted_wooden_cabinet', -13.52, 4.95, 1.2, 1.15, 0.6, PI / 2);
    this._model(1, 'ornate_mirror_01', -13.84, 4.95, 0.7, 0.95, 0.06, PI / 2, { y: 1.68, collide: false });
    this._model(1, 'wicker_basket_02', -13.55, 4.55, 0.3, 0.24, 0.26, 0.3, { y: 1.15, collide: false });
    this._model(1, 'brass_candleholders', -13.55, 5.25, 0.3, 0.5, 0.2, PI / 2, { y: 1.15, collide: false });
    this._model(1, 'GothicCommode_01', -13.5, 9.05, 1.2, 1.06, 0.55, PI / 2);
    this._model(1, 'antique_ceramic_vase_01', -13.5, 9.35, 0.2, 0.34, 0.2, 0, { y: 1.06, collide: false });
    this._model(1, 'vintage_suitcase', -13.45, 9.0, 0.5, 0.3, 0.16, PI / 2 + 0.2, { y: 1.06, collide: false });
    // Doğu duvarı: büyük gardırop
    this._model(1, 'painted_wooden_cabinet_02', -4.42, 7.5, 1.9, 2.4, 0.7, -PI / 2);
    // Güney duvarı (pencerenin doğusu): makyaj konsolu + ayna + tabure
    this._model(1, 'ClassicConsole_01', -6.0, 9.62, 1.4, 0.95, 0.5, PI);
    this._model(1, 'ornate_mirror_01', -6.0, 9.84, 0.74, 1.02, 0.06, PI, { y: 1.6, collide: false });
    this._model(1, 'painted_wooden_stool', -6.0, 8.7, 0.42, 0.55, 0.42, 0.2, { collide: false });
    this._model(1, 'brass_goblets', -6.42, 9.5, 0.26, 0.16, 0.18, 0.4, { y: 0.95, collide: false });
    this._model(1, 'alarm_clock_01', -5.62, 9.55, 0.14, 0.18, 0.08, -0.4, { y: 0.95, collide: false });
    // Köşe: saksı ve bavul
    this._model(1, 'potted_plant_01', -4.95, 9.55, 0.55, 1.25, 0.58, 0.6);
    this._model(1, 'vintage_suitcase', -12.6, 6.05, 0.8, 0.42, 0.24, 0.3, { collide: false });

    // ======================= ÜST HOL (x -4..4, z 4..10) =======================
    // TV güney duvarında; kanepe sırtı kuzeye dönük, yüzü TV'ye bakar.
    this._rug(1, 0, 7.5, 3.1, 2.2, 36, 28, 30);
    this._model(1, 'sofa_02', 0, 7.0, 2.6, 1.04, 0.95, 0, {
      collider: { minX: -1.35, maxX: 1.35, minZ: 6.48, maxZ: 7.52 },
    });
    this._markSeat(1, 0, 7.0, 2.6, 1.12, 1.0, 0, { type: 'seat', tvId: 'landing', seat: 'sofa' });
    this._model(1, 'throw_pillows_01', 0.65, 7.05, 0.6, 0.28, 0.36, 0.25, { y: 0.62, collide: false });
    this._model(1, 'side_table_01', -1.78, 6.85, 0.54, 0.58, 0.46, 0.3);
    this._model(1, 'vintage_oil_lamp', -1.78, 6.85, 0.2, 0.55, 0.2, 0, { y: 0.58, collide: false });
    // Güney duvarı (TV'nin doğusu): konsol + ayna, batı köşede dede saati
    this._model(1, 'ClassicConsole_01', 2.9, 9.6, 1.4, 0.95, 0.5, PI);
    this._model(1, 'ornate_mirror_01', 2.9, 9.84, 0.78, 1.06, 0.06, PI, { y: 1.62, collide: false });
    this._model(1, 'vintage_oil_lamp', 2.45, 9.55, 0.22, 0.6, 0.22, 0, { y: 0.95, collide: false });
    this._model(1, 'standing_picture_frame_02', 3.3, 9.55, 0.1, 0.27, 0.22, -0.3, { y: 0.95, collide: false });
    this._model(1, 'vintage_grandfather_clock_01', -3.5, 9.5, 0.74, 2.25, 0.48, PI);
    // Doğu duvarı: bank + saksı; batı duvarı: portmanto
    this._model(1, 'painted_wooden_bench', 3.56, 7.0, 1.3, 0.55, 0.5, -PI / 2);
    this._model(1, 'potted_plant_01', 3.62, 5.95, 0.5, 1.2, 0.52, 0.2, { collide: false });
    this._model(1, 'coatRackStanding', -3.45, 6.15, 0.52, 1.82, 0.52, 0.4);

    // ======================= KÜTÜPHANE (x 4..14, z 4..10) =======================
    this._rug(1, 8.8, 7.2, 3.8, 2.7, 32, 36, 30);
    // Okuma masası + sandalyeler — kitaplar ve şamdan
    this._model(1, 'WoodenTable_03', 8.8, 7.2, 2.1, 0.78, 1.0, 0, {
      collider: { minX: 7.75, maxX: 9.85, minZ: 6.7, maxZ: 7.7 },
    });
    this._model(1, 'painted_wooden_chair_02', 8.25, 6.15, 0.5, 1.12, 0.55, 0, { collide: false });
    this._model(1, 'painted_wooden_chair_02', 9.35, 8.25, 0.5, 1.12, 0.55, PI, { collide: false });
    this._model(1, 'brass_candleholders', 8.25, 7.38, 0.36, 0.62, 0.3, 0.2, { y: 0.78, collide: false });
    this._model(1, 'book_encyclopedia_set_01', 9.25, 7.42, 0.46, 0.22, 0.24, -0.15, { y: 0.78, collide: false });
    this._model(1, 'chess_set', 9.2, 6.98, 0.36, 0.08, 0.36, 0.2, { y: 0.78, collide: false });
    this._model(1, 'vintage_microscope', 8.78, 7.02, 0.16, 0.38, 0.24, 0.4, { y: 0.78, collide: false });
    // Güney duvarı: pencere (x=6) doğusunda boydan boya kitaplıklar
    for (const sx of [7.35, 8.77, 10.19, 11.61, 13.03]) {
      this._model(1, 'wooden_bookshelf_worn', sx, 9.56, 1.4, 2.45, 0.5, PI);
      this._fillBookshelf(1, sx, 9.56, 1.4, 2.45, 0.5, PI);
    }
    // Doğu duvarı: pencerenin (z=8.7) kuzeyinde kitaplıklar
    for (const sz of [4.85, 6.1, 7.35]) {
      this._model(1, 'wooden_bookshelf_worn', 13.56, sz, 1.22, 2.45, 0.5, -PI / 2);
      this._fillBookshelf(1, 13.56, sz, 1.22, 2.45, 0.5, -PI / 2);
    }
    // Kuzey duvarı: kapının (x 5.4..6.8) doğusunda kitaplıklar
    for (const sx of [7.9, 9.3, 10.7, 12.1]) {
      this._model(1, 'wooden_bookshelf_worn', sx, 4.3, 1.36, 2.3, 0.5, 0);
      this._fillBookshelf(1, sx, 4.3, 1.36, 2.3, 0.5, 0);
    }
    this._model(1, 'wall_clock', 13.3, 4.3, 0.42, 0.42, 0.08, 0, { y: 2.52, collide: false });
    // Güneybatı okuma köşesi: deri koltuk + yan sehpa + fener
    this._model(1, 'GreenChair_01', 4.85, 8.85, 0.95, 1.08, 0.85, 0.75, {
      collider: { minX: 4.35, maxX: 5.35, minZ: 8.35, maxZ: 9.35 },
    });
    this._model(1, 'side_table_01', 5.45, 8.1, 0.54, 0.58, 0.46, 0.2);
    this._model(1, 'Lantern_01', 5.45, 8.1, 0.18, 0.3, 0.18, 0.3, { y: 0.58, collide: false });
    this._model(1, 'Ottoman_01', 7.15, 8.55, 0.72, 0.44, 0.56, 0.15, { collide: false });
    this._model(1, 'wooden_crate_01', 11.4, 8.35, 0.62, 0.36, 0.46, 0.18, {
      collider: { minX: 11.05, maxX: 11.75, minZ: 8.06, maxZ: 8.64 },
    });

    // ======================= ÇOCUK ODASI (x -14..-8, z -10..1.2) =======================
    this._rug(1, -10.8, -6.4, 3.0, 2.2, 40, 34, 28);
    // Tek kişilik eski ahşap yatak (baş kuzeyde), kuzey penceresinin batısında
    this._model(1, 'old_bed_frame', -12.75, -7.65, 1.12, 1.22, 2.05, 0, {
      collider: { minX: -13.31, maxX: -12.19, minZ: -8.68, maxZ: -6.62 },
    });
    this._bedLinen(1, -12.75, -7.65, 1.12, 2.05, 0, 'blanketBlue');
    this._model(1, 'throw_pillows_01', -12.75, -8.35, 0.7, 0.3, 0.42, 0, { y: 0.56, collide: false });
    // Oyuncak sandığı + oyuncak ayı (pil burada)
    this._model(1, 'treasure_chest', -9.2, -9.42, 1.2, 0.64, 0.62, 0, {
      collider: { minX: -9.82, maxX: -8.58, minZ: -9.75, maxZ: -9.09 },
    });
    this._model(1, 'bear', -8.85, -9.4, 0.36, 0.42, 0.24, -0.4, { y: 0.64, collide: false });
    // Küçük çocuk masası + sandalyeler
    this._model(1, 'WoodenTable_01', -9.4, -5.3, 1.25, 0.64, 0.78, 0, {
      collider: { minX: -10.03, maxX: -8.77, minZ: -5.7, maxZ: -4.9 },
    });
    this._model(1, 'painted_wooden_chair_01', -9.4, -4.42, 0.44, 0.92, 0.5, PI, { collide: false });
    this._model(1, 'painted_wooden_chair_01', -10.32, -5.3, 0.44, 0.92, 0.5, PI / 2, { collide: false });
    this._model(1, 'book_encyclopedia_set_01', -9.72, -5.5, 0.36, 0.16, 0.2, 0.2, { y: 0.64, collide: false });
    this._model(1, 'rubber_duck_toy', -9.1, -5.15, 0.16, 0.22, 0.22, -0.5, { y: 0.64, collide: false });
    // Doğu duvarı: oyuncak rafı; salıncaklı sandalye; sepet ve kutu
    this._model(1, 'Shelf_01', -8.42, -7.6, 1.2, 1.85, 0.34, -PI / 2);
    this._model(1, 'Rockingchair_01', -10.3, -2.7, 0.76, 1.06, 0.86, 0.7, { collide: false });
    this._model(1, 'wicker_basket_01', -13.5, -1.5, 0.5, 0.32, 0.42, 0.3, { collide: false });
    this._model(1, 'wooden_bucket_01', -8.78, -5.85, 0.38, 0.46, 0.36, 0.2, { collide: false });
    this._model(1, 'cardboard_box_01', -8.85, -1.5, 0.62, 0.48, 0.72, 0.25, { collide: false });

    // ======================= BANYO (x -8..-3, z -10..1.2) =======================
    this._rug(1, -5.6, -7.4, 1.7, 1.2, 34, 40, 46);
    this._model(1, 'bathtub', -3.84, -8.6, 2.2, 0.62, 1.0, PI / 2, { fallback: 'porcelain' });
    this._model(1, 'rubber_duck_toy', -3.6, -7.9, 0.16, 0.2, 0.2, 0.9, { y: 0.13, collide: false });
    this._model(1, 'bathroomSink', -7.3, -9.42, 1.0, 0.86, 0.56, 0, { fallback: 'porcelain' });
    this._model(1, 'bathroomMirror', -7.3, -9.84, 0.72, 0.92, 0.06, 0, { y: 1.12, collide: false });
    this._model(1, 'painted_wooden_cabinet', -7.62, -5.05, 1.12, 1.3, 0.56, PI / 2);
    this._model(1, 'medicine_box', -7.6, -5.2, 0.44, 0.14, 0.38, PI / 2, { y: 1.3, collide: false });
    this._model(1, 'wooden_bowl_02', -7.6, -4.72, 0.24, 0.1, 0.22, 0, { y: 1.3, collide: false });
    this._model(1, 'toiletSquare', -3.56, -4.7, 0.62, 0.76, 0.72, -PI / 2, { fallback: 'porcelain' });
    this._model(1, 'wicker_basket_02', -4.4, -2.4, 0.48, 0.34, 0.42, 0.4, { collide: false });
    this._model(1, 'wooden_stool_01', -7.1, -7.55, 0.4, 0.44, 0.4, 0.1, { collide: false });
    this._model(1, 'wooden_bucket_01', -7.65, -8.25, 0.36, 0.42, 0.34, 0.2, { collide: false });

    // ======================= MİSAFİR ODASI (x -3..4, z -10..1.2) =======================
    this._rug(1, 1.0, -7.4, 2.9, 2.3, 38, 32, 30);
    // Çift kişilik eski yatak (baş kuzeyde, duvarda)
    this._model(1, 'old_bed_frame', 1.2, -8.4, 1.55, 1.28, 2.3, 0, {
      collider: { minX: 0.42, maxX: 1.98, minZ: -9.55, maxZ: -7.25 },
    });
    this._bedLinen(1, 1.2, -8.4, 1.55, 2.3, 0, 'blanket');
    this._model(1, 'ClassicNightstand_01', 2.55, -9.42, 0.58, 0.72, 0.44, 0);
    this._model(1, 'ClassicNightstand_01', -0.18, -9.42, 0.58, 0.72, 0.44, 0);
    this._model(1, 'alarm_clock_01', 2.58, -9.42, 0.14, 0.18, 0.08, -0.3, { y: 0.72, collide: false });
    this._model(1, 'Lantern_01', -0.18, -9.42, 0.18, 0.3, 0.18, 0.2, { y: 0.72, collide: false });
    // Doğu duvarı: gardırop
    this._model(1, 'painted_wooden_cabinet_02', 3.55, -4.6, 1.8, 2.35, 0.7, -PI / 2);
    // Küçük yazı masası + sandalye + çay takımı
    this._model(1, 'WoodenTable_01', -1.6, -5.85, 0.96, 0.72, 0.86, 0, {
      collider: { minX: -2.08, maxX: -1.12, minZ: -6.28, maxZ: -5.42 },
    });
    this._model(1, 'painted_wooden_chair_01', -1.6, -4.98, 0.46, 0.94, 0.52, PI, { collide: false });
    this._model(1, 'tea_set_01', -1.72, -5.95, 0.44, 0.15, 0.26, 0.3, { y: 0.72, collide: false });
    this._model(1, 'jug_01', -1.3, -5.9, 0.22, 0.18, 0.15, -0.5, { y: 0.72, collide: false });
    this._model(1, 'wooden_candlestick', -1.92, -5.62, 0.1, 0.22, 0.1, 0, { y: 0.72, collide: false });
    // Pencere yok; doğu köşede koltuk + sehpa, batıda bavul ve saksı
    this._model(1, 'GreenChair_01', 2.15, -2.55, 0.9, 1.05, 0.82, -0.75, {
      collider: { minX: 1.65, maxX: 2.65, minZ: -3.05, maxZ: -2.05 },
    });
    this._model(1, 'side_table_01', 2.95, -1.95, 0.52, 0.58, 0.44, 0.3);
    this._model(1, 'vintage_oil_lamp', 2.95, -1.95, 0.2, 0.55, 0.2, 0, { y: 0.58, collide: false });
    this._model(1, 'vintage_suitcase', -2.35, -8.85, 0.85, 0.44, 0.26, 0.35, { collide: false });
    this._model(1, 'potted_plant_01', -2.5, -1.55, 0.5, 1.18, 0.52, 0.4, { collide: false });
    this._model(1, 'hanging_picture_frame_01', 2.3, 1.06, 0.6, 0.85, 0.05, PI, { y: 1.72, collide: false });

    // ======================= ARŞİV (x 4..8, z -10..1.2) =======================
    // Kuzey duvarı ve doğu duvarı: dosya rafları
    this._model(1, 'wooden_bookshelf_worn', 4.95, -9.6, 1.45, 2.3, 0.5, 0);
    for (const sz of [-8.7, -7.3, -5.9, -4.5]) {
      this._model(1, 'steel_frame_shelves_01', 7.62, sz, 1.34, 2.3, 0.5, -PI / 2);
    }
    this._model(1, 'drawer_cabinet', 4.5, -8.0, 1.2, 1.85, 0.48, PI / 2);
    this._model(1, 'Shelf_01', 4.4, -4.3, 1.2, 1.95, 0.32, PI / 2);
    // Karton kutu yığını
    this._model(1, 'cardboard_box_01', 5.15, -6.75, 0.74, 0.56, 0.68, 0.2, {
      collider: { minX: 4.75, maxX: 5.55, minZ: -7.15, maxZ: -6.35 },
    });
    this._model(1, 'cardboard_box_01', 5.1, -6.72, 0.58, 0.46, 0.54, -0.3, { y: 0.46, collide: false });
    this._model(1, 'cardboard_box_01', 5.85, -6.2, 0.68, 0.5, 0.62, -0.25, {
      collider: { minX: 5.48, maxX: 6.22, minZ: -6.55, maxZ: -5.85 },
    });
    // Eski askeri sandık + üstünde kutu
    this._model(1, 'old_military_crate', 4.95, -5.45, 1.3, 0.42, 0.8, 0.06, {
      collider: { minX: 4.3, maxX: 5.6, minZ: -5.86, maxZ: -5.04 },
    });
    this._model(1, 'wooden_crate_01', 4.95, -5.45, 0.55, 0.32, 0.4, 0.25, { y: 0.42, collide: false });
    // Küçük memur masası + kayıt defteri (pil burada)
    this._model(1, 'SchoolDesk_01', 5.4, -2.7, 1.1, 0.8, 0.66, 0, {
      collider: { minX: 4.85, maxX: 5.95, minZ: -3.03, maxZ: -2.37 },
    });
    this._model(1, 'book_encyclopedia_set_01', 5.25, -2.72, 0.36, 0.18, 0.2, 0.15, { y: 0.8, collide: false });
    this._model(1, 'vintage_oil_lamp', 5.72, -2.82, 0.18, 0.5, 0.18, 0, { y: 0.8, collide: false });
    this._model(1, 'metal_tool_chest', 4.55, -1.65, 0.7, 0.95, 0.46, PI / 2);
    this._model(1, 'standing_picture_frame_01', 7.25, -2.4, 0.1, 0.25, 0.2, -1.2, { collide: false });
    this._model(1, 'wicker_basket_02', 6.85, -8.2, 0.38, 0.26, 0.34, 0.3, { collide: false });

    // ======================= KİLER (x 8..14, z -10..1.2) =======================
    for (const sz of [-8.2, -6.8, -5.4, -4.0]) {
      this._model(1, 'steel_frame_shelves_01', 8.5, sz, 1.34, 2.3, 0.5, PI / 2);
    }
    // Pencere altına alçak sandık; kuzeydoğu köşede fıçılar
    this._model(1, 'wooden_crate_02', 10.5, -9.5, 1.0, 0.5, 0.72, 0.05, {
      collider: { minX: 10.0, maxX: 11.0, minZ: -9.86, maxZ: -9.14 },
    });
    this._model(1, 'wine_barrel_01', 12.25, -8.55, 0.82, 0.98, 0.82, 0.4);
    this._model(1, 'wine_barrel_01', 13.28, -8.55, 0.82, 0.98, 0.82, 1.2);
    // Sandık (pil burada) + üstünde kavanoz/bardak
    this._model(1, 'treasure_chest', 10.6, -3.5, 1.05, 0.72, 0.7, 0.08, {
      collider: { minX: 10.06, maxX: 11.14, minZ: -3.86, maxZ: -3.14 },
    });
    this._model(1, 'jug_01', 10.85, -3.5, 0.22, 0.18, 0.15, 0.4, { y: 0.72, collide: false });
    this._model(1, 'brass_goblets', 10.35, -3.45, 0.24, 0.15, 0.18, 0.2, { y: 0.72, collide: false });
    // Ortada sandık yığını, sepetler, merdiven
    this._model(1, 'wooden_crate_02', 11.4, -5.45, 0.85, 0.5, 1.05, 0.14, {
      collider: { minX: 10.94, maxX: 11.86, minZ: -6.0, maxZ: -4.9 },
    });
    this._model(1, 'wooden_crate_01', 11.42, -5.45, 0.7, 0.34, 0.42, -0.15, { y: 0.5, collide: false });
    this._model(1, 'wicker_basket_02', 13.2, -2.6, 0.44, 0.32, 0.4, 0.4, { collide: false });
    this._model(1, 'wicker_basket_01', 12.8, -2.05, 0.46, 0.3, 0.4, 0.1, { collide: false });
    this._model(1, 'wooden_ladder', 13.72, -6.3, 0.7, 1.95, 0.42, -PI / 2, { collide: false });
    this._model(1, 'wooden_bucket_01', 9.2, -2.2, 0.4, 0.5, 0.38, 0.3, { collide: false });
    this._model(1, 'cardboard_box_01', 13.3, -3.6, 0.66, 0.52, 0.62, -0.2, { collide: false });

    // ======================= KORİDOR (1. KAT) =======================
    this._rug(1, 4.0, 3.15, 4.8, 0.85, 34, 24, 26);
    this._model(1, 'ClassicConsole_01', 3.45, 3.68, 1.4, 0.9, 0.44, PI, {
      collider: { minX: 2.75, maxX: 4.15, minZ: 3.45, maxZ: 3.92 },
    });
    this._model(1, 'ornate_mirror_01', 3.45, 3.9, 0.66, 0.92, 0.05, PI, { y: 1.62, collide: false });
    this._model(1, 'vintage_oil_lamp', 3.05, 3.68, 0.2, 0.55, 0.2, 0, { y: 0.9, collide: false });
    this._model(1, 'standing_picture_frame_02', 3.9, 3.68, 0.1, 0.26, 0.2, PI, { y: 0.9, collide: false });
    this._model(1, 'painted_wooden_bench', 7.25, -9.6, 1.3, 0.52, 0.48, 0, {
      collider: { minX: 6.6, maxX: 7.9, minZ: -9.85, maxZ: -9.35 },
    });
    this._model(1, 'ClassicConsole_01', 3.68, -8.15, 1.3, 0.88, 0.42, -PI / 2, {
      collider: { minX: 3.45, maxX: 3.92, minZ: -8.82, maxZ: -7.48 },
    });
    this._model(1, 'vintage_suitcase', 3.68, -8.15, 0.75, 0.42, 0.22, PI / 2 + 0.1, { y: 0.88, collide: false });
    this._model(1, 'ornate_mirror_01', 3.9, -8.15, 0.66, 0.92, 0.05, -PI / 2, { y: 1.6, collide: false });
    this._model(1, 'ClassicNightstand_01', -2.8, 1.46, 1.05, 0.75, 0.42, 0, {
      collider: { minX: -3.4, maxX: -2.2, minZ: 1.24, maxZ: 1.72 },
    });
    this._model(1, 'painted_wooden_bench', 2.75, 1.48, 1.3, 0.52, 0.48, 0, {
      collider: { minX: 2.1, maxX: 3.4, minZ: 1.24, maxZ: 1.72 },
    });
    this._model(1, 'drawer_cabinet', 12.7, 3.65, 1.25, 1.85, 0.48, PI);
    this._model(1, 'potted_plant_02', -7.35, 0.55, 0.55, 0.7, 0.52, 0.3, { collide: false });
  }

  /* ---------------- 2. KAT mobilyaları ---------------- */

  _buildFurniture2() {
    const { wood } = this.mats;
    const PI = Math.PI;

    // ======================= ESKİ EŞYA DEPOSU (x -14..-4, z 4..10) =======================
    this._rug(2, -10.0, 7.0, 3.2, 2.4, 36, 30, 24);
    // Batı duvarı: büyük gardırop + duvarda ayna
    this._model(2, 'painted_wooden_cabinet_02', -13.55, 7.0, 2.2, 2.45, 0.72, PI / 2);
    this._model(2, 'ornate_mirror_01', -13.84, 9.2, 0.74, 1.02, 0.06, PI / 2, { y: 1.85, collide: false });
    // Güney duvarı (pencerenin batısı): sandık kulesi (pil en üstte)
    this._model(2, 'old_military_crate', -11.6, 9.25, 1.5, 0.5, 0.9, 0, {
      collider: { minX: -12.35, maxX: -10.85, minZ: 8.78, maxZ: 9.72 },
    });
    this._model(2, 'treasure_chest', -11.6, 9.22, 1.15, 0.56, 0.62, 0.05, { y: 0.5, collide: false });
    this._model(2, 'wicker_basket_02', -10.35, 9.35, 0.44, 0.3, 0.4, 0.5, { collide: false });
    // Eski masa (not burada) + sandalye + üstünde fener
    this._model(2, 'WoodenTable_03', -12.2, 5.4, 1.65, 0.8, 0.82, 0, {
      collider: { minX: -13.02, maxX: -11.38, minZ: 4.99, maxZ: 5.81 },
    });
    this._model(2, 'Lantern_01', -12.7, 5.45, 0.2, 0.32, 0.2, 0.3, { y: 0.8, collide: false });
    this._model(2, 'book_encyclopedia_set_01', -11.85, 5.50, 0.4, 0.18, 0.22, -0.2, { y: 0.8, collide: false });
    this._model(2, 'painted_wooden_stool', -12.1, 4.62, 0.42, 0.56, 0.42, 0.2, { collide: false });
    // Odanın ortası: sandıklar, bavullar, çıkrık, kutu yığını
    this._model(2, 'treasure_chest', -9.2, 8.9, 1.1, 0.66, 0.72, -0.15, {
      collider: { minX: -9.78, maxX: -8.62, minZ: 8.5, maxZ: 9.3 },
    });
    this._model(2, 'wooden_crate_02', -9.5, 6.05, 0.86, 0.48, 1.05, -0.15, {
      collider: { minX: -10.0, maxX: -9.0, minZ: 5.5, maxZ: 6.6 },
    });
    this._model(2, 'wooden_crate_01', -9.52, 6.05, 0.7, 0.34, 0.42, 0.2, { y: 0.48, collide: false });
    this._model(2, 'spinning_wheel_01', -7.85, 6.85, 0.56, 1.02, 1.05, 0.6, { collide: false });
    this._model(2, 'vintage_suitcase', -6.6, 6.5, 0.85, 0.44, 0.26, 0.3, { collide: false });
    this._model(2, 'vintage_suitcase', -7.25, 5.1, 0.8, 0.42, 0.24, -0.25, { collide: false });
    this._model(2, 'cardboard_box_01', -6.2, 8.65, 0.74, 0.56, 0.68, 0.2, { collide: false });
    this._model(2, 'cardboard_box_01', -6.15, 8.62, 0.56, 0.44, 0.52, -0.3, { y: 0.47, collide: false });
    // Güneydoğu: katlanır paravan; doğu duvarı: raf
    this._model(2, 'chinese_screen_panels', -5.05, 9.6, 1.32, 1.72, 0.38, PI, {
      collider: { minX: -5.72, maxX: -4.38, minZ: 9.4, maxZ: 9.8 },
    });
    this._model(2, 'Shelf_01', -4.46, 7.55, 1.2, 1.95, 0.32, -PI / 2);
    this._model(2, 'wicker_basket_01', -8.25, 9.32, 0.46, 0.3, 0.4, 0.2, { collide: false });

    // ======================= TAVAN ARASI HOLÜ (x -4..4, z 4..10) =======================
    this._rug(2, 0, 7.0, 3.0, 2.2, 38, 30, 26);
    // Sandık (pil burada), güneyde komodin + ayna, batıda portmanto + duvar saati
    this._model(2, 'treasure_chest', -3.0, 9.3, 1.2, 0.64, 0.7, 0.1, {
      collider: { minX: -3.64, maxX: -2.36, minZ: 8.94, maxZ: 9.66 },
    });
    this._model(2, 'painted_wooden_cabinet', 3.35, 9.55, 1.12, 1.18, 0.6, PI);
    this._model(2, 'vintage_oil_lamp', 3.0, 9.55, 0.22, 0.6, 0.22, 0, { y: 1.18, collide: false });
    this._model(2, 'standing_picture_frame_02', 3.7, 9.56, 0.1, 0.27, 0.22, -0.2, { y: 1.18, collide: false });
    this._model(2, 'ornate_mirror_01', 1.72, 9.84, 0.74, 1.02, 0.06, PI, { y: 1.9, collide: false });
    this._model(2, 'coatRackStanding', -3.4, 6.2, 0.52, 1.82, 0.52, 0.3);
    this._model(2, 'wall_clock', -3.86, 7.3, 0.42, 0.42, 0.08, PI / 2, { y: 2.3, collide: false });
    this._model(2, 'painted_wooden_bench', 3.56, 7.0, 1.3, 0.55, 0.5, -PI / 2);
    this._model(2, 'vintage_suitcase', 1.55, 8.95, 0.8, 0.42, 0.24, 0.35, { collide: false });
    this._model(2, 'wicker_basket_02', -1.2, 9.45, 0.44, 0.32, 0.4, 0.3, { collide: false });
    this._model(2, 'hanging_picture_frame_02', -2.6, 4.06, 0.62, 0.52, 0.05, 0, { y: 1.9, collide: false });
    this._model(2, 'wooden_stool_01', -3.2, 7.8, 0.4, 0.44, 0.4, 0.2, { collide: false });

    // ======================= HİZMETÇİ ODASI (x 4..14, z 4..10) =======================
    this._rug(2, 10.8, 5.8, 2.5, 1.7, 38, 28, 26);
    // Yatak (baş güneyde) — E ile yatakta TV izlemeye geçilir
    this._model(2, 'old_bed_frame', 10.8, 7.8, 1.7, 1.22, 2.2, PI, {
      collider: { minX: 9.95, maxX: 11.65, minZ: 6.7, maxZ: 8.9 },
    });
    this._bedLinen(2, 10.8, 7.8, 1.7, 2.2, PI, 'blanket');
    this._markSeat(2, 10.8, 7.8, 1.7, 0.62, 2.2, PI, { type: 'seat', tvId: 'servant', seat: 'bed' });
    this._model(2, 'throw_pillows_01', 10.35, 7.3, 0.62, 0.26, 0.36, 0.2, { y: 0.58, collide: false });
    // Doğu duvarı: şifonyer (not burada) + lavabo takımı
    this._model(2, 'painted_wooden_cabinet', 13.45, 8.55, 1.4, 1.18, 0.6, -PI / 2);
    this._model(2, 'jug_01', 13.45, 8.1, 0.24, 0.2, 0.17, 0.5, { y: 1.18, collide: false });
    this._model(2, 'wooden_bowl_02', 13.42, 8.3, 0.22, 0.09, 0.2, 0, { y: 1.18, collide: false });
    this._model(2, 'alarm_clock_01', 13.45, 8.88, 0.14, 0.18, 0.08, -0.4, { y: 1.18, collide: false });
    // Güney duvarı: pencere (x=10) batısında gardırop, doğusunda portre altı boş
    this._model(2, 'painted_wooden_cabinet_02', 5.65, 9.58, 1.5, 2.25, 0.7, PI);
    // Kuzey duvarı: TV sehpasının batısında bank + saksı; kuzeybatıda çalışma masası
    this._model(2, 'painted_wooden_bench', 7.4, 4.36, 1.25, 0.55, 0.5, 0);
    this._model(2, 'potted_plant_01', 8.75, 4.48, 0.46, 1.12, 0.48, 0.3, { collide: false });
    this._model(2, 'SchoolDesk_01', 5.9, 6.1, 0.98, 0.84, 0.64, 0, {
      collider: { minX: 5.41, maxX: 6.39, minZ: 5.78, maxZ: 6.42 },
    });
    this._model(2, 'painted_wooden_chair_01', 5.9, 6.78, 0.46, 0.94, 0.52, PI, { collide: false });
    this._model(2, 'book_encyclopedia_set_01', 5.78, 6.1, 0.34, 0.16, 0.2, 0.1, { y: 0.84, collide: false });
    this._model(2, 'vintage_oil_lamp', 6.18, 5.98, 0.17, 0.46, 0.17, 0, { y: 0.84, collide: false });
    // Tuvalet takımı köşesi, sepet, süpürge, bavul
    this._model(2, 'side_table_01', 5.25, 8.05, 0.54, 0.62, 0.46, 0.2);
    this._model(2, 'wooden_bucket_01', 5.25, 8.05, 0.32, 0.38, 0.3, 0.2, { y: 0.62, collide: false });
    this._model(2, 'wicker_basket_02', 12.95, 5.2, 0.46, 0.34, 0.42, 0.4, { collide: false });
    this._model(2, 'wooden_broom', 13.72, 4.95, 0.3, 1.42, 0.14, -PI / 2, { collide: false });
    this._model(2, 'vintage_suitcase', 12.9, 6.55, 0.78, 0.42, 0.24, 0.2, { collide: false });

    // ======================= SANDIK ODASI (x -14..-8, z -10..1.2) =======================
    this._rug(2, -10.6, -6.3, 3.2, 2.4, 34, 24, 20);
    // Ana sandık (anahtar burada)
    this._model(2, 'treasure_chest', -10.8, -6.2, 1.5, 0.74, 0.95, 0, {
      collider: { minX: -11.56, maxX: -10.04, minZ: -6.68, maxZ: -5.72 },
    });
    // Kuzeybatı sandığı (not ve anahtar noktası); kuzey penceresi x=-11'de
    this._model(2, 'treasure_chest', -12.9, -9.1, 1.2, 0.74, 0.8, 0, {
      collider: { minX: -13.5, maxX: -12.3, minZ: -9.5, maxZ: -8.7 },
    });
    // Batı duvarı önü: yüksek sandık (pil burada); batı penceresi z=-5'te
    this._model(2, 'treasure_chest', -13.15, -6.9, 1.0, 0.88, 0.72, PI / 2, {
      collider: { minX: -13.5, maxX: -12.8, minZ: -7.42, maxZ: -6.38 },
    });
    // Güneybatı: alçak sandık (anahtar noktası); kuzeydoğu: raf; doğu: gardırop
    this._model(2, 'wooden_crate_02', -12.6, -3.6, 0.9, 0.42, 0.56, 0.12, {
      collider: { minX: -13.08, maxX: -12.12, minZ: -3.9, maxZ: -3.3 },
    });
    this._model(2, 'Shelf_01', -9.0, -9.65, 1.45, 1.55, 0.4, 0);
    this._model(2, 'painted_wooden_cabinet_02', -8.45, -4.2, 1.7, 2.25, 0.7, -PI / 2);
    // Dağınık sandıklar: eski askeri sandık, bavullar, sepet
    this._model(2, 'old_military_crate', -9.2, -2.05, 1.2, 0.44, 0.8, 0.06, {
      collider: { minX: -9.82, maxX: -8.58, minZ: -2.45, maxZ: -1.65 },
    });
    this._model(2, 'vintage_suitcase', -13.3, -1.8, 0.85, 0.44, 0.26, 0.4, { collide: false });
    this._model(2, 'vintage_suitcase', -12.95, -0.85, 0.8, 0.42, 0.24, -0.3, { collide: false });
    this._model(2, 'wicker_basket_01', -8.9, -7.6, 0.46, 0.3, 0.4, 0.3, { collide: false });

    // ======================= DİKİŞ ODASI (x -8..-3, z -10..1.2) =======================
    this._rug(2, -5.7, -7.1, 2.6, 2.0, 40, 30, 34);
    // Terzi masası + antika dikiş makinesi + tabure (pil burada)
    this._model(2, 'WoodenTable_03', -5.6, -7.0, 1.9, 0.8, 0.95, 0, {
      collider: { minX: -6.55, maxX: -4.65, minZ: -7.48, maxZ: -6.52 },
    });
    this._sewingMachine(2, -5.35, 0.8, -7.05, PI);
    this._model(2, 'painted_wooden_stool', -5.6, -5.95, 0.42, 0.55, 0.42, 0.2, { collide: false });
    this._model(2, 'book_encyclopedia_set_01', -6.15, -6.8, 0.36, 0.16, 0.2, 0.15, { y: 0.8, collide: false });
    this._model(2, 'vintage_hand_drill', -4.9, -6.75, 0.14, 0.42, 0.14, 0.3, { y: 0.8, collide: false });
    this._model(2, 'wooden_bowl_02', -5.95, -7.2, 0.24, 0.1, 0.22, 0, { y: 0.8, collide: false });
    // Terzi mankeni + katlanır paravan + ayna
    this._mannequin(2, -4.2, -5.2, -0.45);
    this._model(2, 'chinese_screen_panels', -4.0, -2.3, 1.3, 1.62, 0.38, -0.42, {
      collider: { minX: -4.62, maxX: -3.38, minZ: -2.7, maxZ: -1.9 },
    });
    this._model(2, 'ornate_mirror_01', -3.16, -7.4, 0.74, 1.05, 0.06, -PI / 2, { y: 1.85, collide: false });
    // Batı duvarı: kumaş dolabı + duvar rafı; güneydoğu: kumaş sandığı
    this._model(2, 'painted_wooden_cabinet_02', -7.55, -8.6, 2.0, 2.25, 0.7, PI / 2);
    this._model(2, 'Shelf_01', -7.76, -5.3, 1.4, 1.95, 0.32, PI / 2);
    this._model(2, 'treasure_chest', -4.4, -9.1, 1.0, 0.66, 0.72, 0.08, {
      collider: { minX: -4.93, maxX: -3.87, minZ: -9.47, maxZ: -8.73 },
    });
    // sandığın üstünde kumaş topları
    for (const [bx, bc] of [[-4.65, 0x6b3a3a], [-4.38, 0x3d4a5c], [-4.12, 0x5a5238]]) {
      this._model(2, 'wooden_bowl_02', bx, -9.1, 0.2, 0.09, 0.2, 0, { y: 0.66, collide: false });
      const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.42, 10), new THREE.MeshStandardMaterial({ color: bc, roughness: 0.95 }));
      roll.rotation.z = PI / 2;
      roll.rotation.y = 0.25 + bx;
      roll.position.set(bx, 2 * FLOOR_H + 0.66 + 0.19, -9.1);
      roll.castShadow = true;
      this.scene.add(roll);
    }
    this._model(2, 'wicker_basket_02', -7.0, -3.0, 0.46, 0.34, 0.42, 0.3, { collide: false });
    this._model(2, 'vintage_suitcase', -3.6, -3.5, 0.8, 0.42, 0.24, -0.2, { collide: false });

    // ======================= TAVAN ARASI (x -3..4, z -10..1.2) =======================
    // Çatı kirişleri (dekor)
    for (const bz of [-8.5, -6.5, -4.5, -2.5, -0.5]) {
      this._box(2, 0.5, bz, 6.6, 0.16, 0.16, wood, false, 2.92);
    }
    // Tozlu ana sandık (not + pil) — kuzey penceresinin (x=0.5) doğusunda
    this._model(2, 'treasure_chest', 1.8, -8.6, 1.45, 0.74, 0.95, 0.08, {
      collider: { minX: 1.04, maxX: 2.56, minZ: -9.16, maxZ: -8.04 },
    });
    this._model(2, 'wicker_basket_02', 1.55, -8.55, 0.4, 0.3, 0.36, 0.4, { collide: false });
    // Batı duvarı: raf; kuzeybatıda çıkrık; salıncaklı sandalye
    this._model(2, 'Shelf_01', -2.55, -8.0, 2.0, 2.0, 0.4, PI / 2);
    this._model(2, 'spinning_wheel_01', -1.55, -8.7, 0.5, 1.0, 1.02, 0.5, { collide: false });
    this._model(2, 'Rockingchair_01', -1.85, -4.9, 0.76, 1.06, 0.86, 0.6, { collide: false });
    // Doğu tarafı: askeri sandık + üstünde kasa, bavul, karton kutular, eski yatak iskeleti
    this._model(2, 'old_military_crate', 2.55, -5.65, 1.3, 0.46, 0.82, -0.1, {
      collider: { minX: 1.9, maxX: 3.2, minZ: -6.1, maxZ: -5.2 },
    });
    this._model(2, 'wooden_crate_01', 2.55, -5.65, 0.72, 0.34, 0.42, 0.2, { y: 0.46, collide: false });
    this._model(2, 'vintage_suitcase', -1.9, -2.6, 0.82, 0.44, 0.26, 0.3, { collide: false });
    this._model(2, 'cardboard_box_01', 3.05, -2.3, 0.72, 0.54, 0.66, 0.2, { collide: false });
    this._model(2, 'cardboard_box_01', 3.05, -2.32, 0.56, 0.44, 0.52, -0.25, { y: 0.44, collide: false });
    this._model(2, 'ornate_mirror_01', 3.84, -7.4, 0.74, 1.05, 0.06, -PI / 2, { y: 1.4, collide: false });
    this._model(2, 'wooden_ladder', 3.35, -9.25, 0.75, 2.05, 0.42, -PI / 2, { collide: false });

    // ======================= KURUTMA ODASI (x 4..8, z -10..1.2) =======================
    // Çamaşır ipi ve asılı çarşaflar — odanın ortasında, altından geçilebilir
    this._clothesline(2, 4.45, 7.55, -6.35, 2.55, [
      { x: 5.15, w: 0.95, h: 1.15, r: 150, g: 146, b: 132, tint: 0xd6d0c0, dz: 0.02 },
      { x: 6.2, w: 0.85, h: 0.95, r: 118, g: 110, b: 100, tint: 0xc8c0ae, dz: -0.03 },
      { x: 7.05, w: 1.0, h: 1.25, r: 96, g: 104, b: 118, tint: 0xb8bcc4, dz: 0.02 },
    ]);
    // Kurutma/ütü masası (pil burada) + üstünde katlı çamaşır ve leğen
    this._model(2, 'WoodenTable_03', 5.0, -8.7, 1.65, 0.8, 0.86, 0, {
      collider: { minX: 4.17, maxX: 5.83, minZ: -9.13, maxZ: -8.27 },
    });
    this._model(2, 'jug_01', 4.48, -8.65, 0.24, 0.2, 0.17, 0.4, { y: 0.8, collide: false });
    this._model(2, 'wooden_bowl_02', 4.85, -8.5, 0.24, 0.1, 0.22, 0, { y: 0.8, collide: false });
    this._box(2, 5.45, -8.85, 0.4, 0.14, 0.5, this.mats.linen, false, 0.87);
    this._box(2, 5.45, -8.85, 0.34, 0.1, 0.44, this.mats.linenDark, false, 1.01);
    // Doğu duvarı: çamaşır rafları; batıda sepetler ve leğen; güneyde sandık
    this._model(2, 'Shelf_01', 7.7, -5.3, 1.5, 1.95, 0.34, -PI / 2);
    this._model(2, 'Shelf_01', 7.7, -3.55, 1.5, 1.95, 0.34, -PI / 2);
    this._model(2, 'wicker_basket_01', 4.5, -5.9, 0.5, 0.32, 0.42, 0.3, { collide: false });
    this._model(2, 'wicker_basket_02', 4.55, -5.25, 0.48, 0.36, 0.42, -0.2, { collide: false });
    this._model(2, 'wooden_bucket_01', 6.85, -8.8, 0.46, 0.55, 0.42, 0.2, { collide: false });
    this._model(2, 'wooden_crate_02', 4.58, -4.2, 0.85, 0.56, 0.95, 0.1, {
      collider: { minX: 4.1, maxX: 5.05, minZ: -4.72, maxZ: -3.68 },
    });
    this._box(2, 4.58, -4.2, 0.7, 0.05, 0.8, this.mats.linen, false, 0.585);
    this._model(2, 'painted_wooden_stool', 6.6, -4.3, 0.42, 0.55, 0.42, 0.2, { collide: false });
    this._model(2, 'wooden_ladder', 4.22, -2.6, 0.65, 1.85, 0.4, PI / 2, { collide: false });

    // ======================= KÖMÜRLÜK (x 8..14, z -10..1.2) =======================
    // Batı duvarı boyunca açık kömür teknesi + kömür yığını (batı penceresi yok)
    this._coalBin(2, 8.85, -6.6, 1.5, 3.0);
    // Kuzeydoğu: fıçılar; doğu duvarında alet dolabı ve yağ tenekesi
    this._model(2, 'wine_barrel_01', 12.45, -8.65, 0.86, 1.02, 0.86, 0.4);
    this._model(2, 'wine_barrel_01', 13.3, -8.55, 0.78, 0.94, 0.78, 1.1);
    this._model(2, 'metal_tool_chest', 13.35, -6.7, 0.72, 0.92, 0.46, -PI / 2);
    this._model(2, 'oil_tin', 13.3, -6.48, 0.16, 0.28, 0.2, 0.3, { y: 0.39, collide: false });
    // Ortada kömür sandığı (pil burada) + aletler + soba
    this._model(2, 'wooden_crate_02', 10.35, -7.55, 0.86, 0.5, 1.05, 0.16, {
      collider: { minX: 9.86, maxX: 10.84, minZ: -8.1, maxZ: -7.0 },
    });
    this._model(2, 'wooden_crate_01', 10.35, -7.55, 0.7, 0.32, 0.42, -0.2, { y: 0.5, collide: false });
    this._model(2, 'wooden_axe', 11.35, -8.55, 0.24, 0.66, 0.24, 0.35, { y: 0, collide: false });
    this._model(2, 'oil_tin', 10.72, -7.42, 0.16, 0.28, 0.2, 0.5, { collide: false });
    this._model(2, 'barrel_stove', 10.35, -4.25, 0.6, 0.9, 0.6, 0.4, {
      collider: { minX: 10.02, maxX: 10.68, minZ: -4.58, maxZ: -3.92 },
    });
    this._box(2, 10.35, -4.25, 0.13, 2.32, 0.13, this.mats.darkMetal, false, 2.03);
    this._model(2, 'wooden_bucket_01', 11.1, -4.35, 0.4, 0.48, 0.36, 0.2, { collide: false });
    this._model(2, 'worn_metal_rack', 8.5, -3.2, 1.35, 1.95, 0.5, PI / 2);
    this._model(2, 'old_military_crate', 9.55, -2.0, 1.2, 0.42, 0.8, 0.08, {
      collider: { minX: 8.93, maxX: 10.17, minZ: -2.42, maxZ: -1.58 },
    });
    this._model(2, 'handsaw_wood', 11.85, -1.7, 0.08, 0.34, 0.7, 0.5, { y: 0.05, collide: false });
    this._model(2, 'vintage_flashlight', 13.45, -2.6, 0.14, 0.18, 0.34, 0.6, { collide: false });

    // ======================= KORİDOR (2. KAT) =======================
    this._rug(2, 3.0, 3.15, 4.4, 0.85, 32, 24, 22);
    this._model(2, 'ClassicConsole_01', 3.35, 3.68, 1.4, 0.9, 0.44, PI, {
      collider: { minX: 2.65, maxX: 4.05, minZ: 3.45, maxZ: 3.92 },
    });
    this._model(2, 'ornate_mirror_01', 3.35, 3.9, 0.66, 0.92, 0.05, PI, { y: 1.62, collide: false });
    this._model(2, 'vintage_oil_lamp', 2.95, 3.68, 0.2, 0.55, 0.2, 0, { y: 0.9, collide: false });
    this._model(2, 'standing_picture_frame_01', 3.8, 3.68, 0.1, 0.26, 0.2, PI, { y: 0.9, collide: false });
    this._model(2, 'treasure_chest', 13.3, 5.75, 1.05, 0.66, 0.68, PI / 2 + 0.04, {
      collider: { minX: 12.94, maxX: 13.66, minZ: 5.2, maxZ: 6.3 },
    });
    this._model(2, 'ClassicNightstand_01', -3.15, 1.46, 1.05, 0.75, 0.42, 0, {
      collider: { minX: -3.7, maxX: -2.6, minZ: 1.24, maxZ: 1.7 },
    });
    this._model(2, 'drawer_cabinet', 2.9, 1.48, 1.2, 1.85, 0.48, 0);
    this._model(2, 'painted_wooden_bench', -8.8, 1.48, 1.3, 0.52, 0.48, 0, {
      collider: { minX: -9.45, maxX: -8.15, minZ: 1.24, maxZ: 1.72 },
    });
    this._model(2, 'wicker_basket_02', 13.65, 1.55, 0.44, 0.32, 0.4, 0.3, { collide: false });
    this._model(2, 'potted_plant_02', -7.35, 0.55, 0.5, 0.66, 0.48, 0.3, { collide: false });
  }

  /**
   * Her kattaki televizyonu kurar: sehpa, boyun, gövde, parıltı düzlemi, ışık ve çarpışma.
   * Ekranın kendisi (YouTube iframe) TVSystem tarafından CSS3D katmanında çizilir.
   */
  _buildTv(spot) {
    if (spot.model) {
      const model = createFurniture(spot.model);
      if (model) return this._buildCrtTv(spot, model);
    }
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

  /**
   * CRT televizyon (Poly Haven Television 01 / 02): gerçek model, ahşap sehpa,
   * ekranın hemen gerisinde parıltı düzlemi, ışık ve eksen hizalı sehpa çarpışması.
   * Ekran merkezi modelin cam açıklığının merkezine hizalanır; CSS3D ekranı da
   * spot.x/y/z üzerinde durur.
   */
  _buildCrtTv(spot, model) {
    const spec = CRT_TV_SPECS[spot.model];
    const s = spec.scale;
    const g = new THREE.Group();
    g.position.set(spot.x, spot.y, spot.z);
    g.rotation.y = spot.rotY;
    this.scene.add(g);

    const modelX = -spec.cx * s;
    const modelY = -spec.cy * s;
    const modelZ = -spec.cz * s;
    model.scale.setScalar(s);
    model.position.set(modelX, modelY, modelZ);
    model.traverse((o) => {
      if (!o.isMesh) return;
      o.castShadow = true;
      o.receiveShadow = true;
      o.userData.interact = { type: 'tv', tvId: spot.id };
      this.interactables.push(o);
    });
    g.add(model);

    // Ahşap TV sehpası: kalın üst tabla, dört ayak ve alt raf.
    const standH = 0.6;
    const standW = spec.standW;
    const standD = spec.standD;
    const standX = modelX;
    const standZ = modelZ;
    const floorLocal = -(standH + spec.cy * s);
    const addStandPart = (w, h, d, x, y, z) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), this.mats.wood);
      m.position.set(x, y, z);
      m.castShadow = true;
      m.receiveShadow = true;
      m.userData.interact = { type: 'tv', tvId: spot.id };
      this.interactables.push(m);
      g.add(m);
      return m;
    };
    const topT = 0.08;
    addStandPart(standW, topT, standD, standX, floorLocal + standH - topT / 2, standZ);
    const legH = standH - topT;
    const leg = 0.1;
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        addStandPart(
          leg,
          legH,
          leg,
          standX + sx * (standW / 2 - leg / 2 - 0.05),
          floorLocal + legH / 2,
          standZ + sz * (standD / 2 - leg / 2 - 0.05)
        );
      }
    }
    addStandPart(standW - 0.18, 0.04, standD - 0.18, standX, floorLocal + 0.2, standZ);

    // Ekran tabanı + parıltı: ikisi de ön çerçeve düzleminin (CSS ekranının) hemen
    // gerisinde, açıklığın içinde kalır. Koyu taban açıklığın tamamını kapatır
    // (kapalıyken temiz koyu ekran), parıltı düzlemi açıkken opak CSS ekranının
    // arkasında kalıp yalnızca çevresine bloom halesi verir; yandan bakışta
    // çerçevenin üstüne taşmaz.
    const openW = spec.openW * s;
    const openH = spec.openH * s;
    const backing = new THREE.Mesh(
      new THREE.PlaneGeometry(openW * 1.06, openH * 1.06),
      new THREE.MeshBasicMaterial({ color: 0x04060c })
    );
    backing.position.set(0, 0, -0.005);
    backing.userData.interact = { type: 'tv', tvId: spot.id };
    this.interactables.push(backing);
    g.add(backing);

    const glowMat = this.mats.screen.clone();
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(openW * 0.995, openH * 0.995), glowMat);
    glow.position.set(0, 0, -0.002);
    g.add(glow);

    // Sehpa çarpışma kutusu (eksen hizalı AABB).
    const tx = Math.cos(spot.rotY);
    const tz = -Math.sin(spot.rotY);
    const nx = Math.sin(spot.rotY);
    const nz = Math.cos(spot.rotY);
    const cx = spot.x + tx * standX + nx * standZ;
    const cz = spot.z + tz * standX + nz * standZ;
    const hx = Math.abs(tx) * (standW / 2) + Math.abs(nx) * (standD / 2);
    const hz = Math.abs(tz) * (standW / 2) + Math.abs(nz) * (standD / 2);
    this.staticColliders.push({ f: spot.floor, minX: cx - hx, maxX: cx + hx, minZ: cz - hz, maxZ: cz + hz });

    // Ekranın önüne vuran soğuk parıltı.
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
    this._candle(0, -11.35, 0.8, -7.75); // çalışma masası
    this._candle(0, 8.7, 0.78, 6.52); // yemek masası
    this._candle(0, -4.16, 0.72, -9.42); // yatak odası komodin
    this._candle(0, 0.35, 0.78, -4.56); // mutfak masası
    this._candle(1, -5.98, 0.95, 9.62); // ebeveyn odası makyaj masası
    this._candle(1, 9.6, 0.78, 7.55); // kütüphane masası
    this._candle(2, -12.25, 0.8, 5.6); // depo masası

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
    this._buildTitleLight();
    this._flickerLights = [...this.bulbs, ...this.windowLights];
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

  /** Ana ekran oda turu ışığı: o anki odanın üstünde sıcak, yumuşak bir tepe ışığı. */
  _buildTitleLight() {
    this.titleLight = new THREE.PointLight(0xffc98a, 0, 12, 1.45);
    this.titleLight.position.set(0, 2.5, 7);
    this.titleLight.userData.base = 8;
    this.titleLight.userData.walk = 0;
    this.scene.add(this.titleLight);
  }

  setTitleLighting(on) {
    this.titleOn = !!on;
    if (!this.titleLight) return;
    this.titleLight.intensity = on ? this.titleLight.userData.base : 0;
  }

  /** Ana ekran turunda bir sonraki odaya geçerken ışığı odanın üstüne taşır. */
  setTitleLight(x, y, z, intensity = 8, distance = 12) {
    if (!this.titleLight) return;
    this.titleLight.position.set(x, y, z);
    this.titleLight.userData.base = intensity;
    this.titleLight.distance = distance;
    if (this.titleOn) this.titleLight.intensity = intensity;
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
      [1.85, 0.91, -9.4],
      [0.58, 0.81, -4.55],
      [3.55, 0.91, -7.9],
    ];
    let idx = pick(kitchenSpots);
    this._key(0, kitchenSpots[idx][0], kitchenSpots[idx][1], kitchenSpots[idx][2], 'kitchen', idx, 'f0-kitchen');
    const studySpots = [
      [-11.4, 0.83, -8.3],
      [-10.75, 0.83, -8.2],
      [-12.7, 0.06, -9.0],
    ];
    idx = pick(studySpots);
    this._key(0, studySpots[idx][0], studySpots[idx][1], studySpots[idx][2], 'study', idx, 'f0-study');

    // 1. kat: ebeveyn yatak odası + kütüphane
    const masterSpots = [
      [-13.5, 1.08, 9.05],
      [-6.05, 0.97, 9.55],
      [-10.6, 0.40, 5.92],
    ];
    idx = pick(masterSpots);
    this._key(1, masterSpots[idx][0], masterSpots[idx][1], masterSpots[idx][2], 'master', idx, 'f1-master');
    const librarySpots = [
      [8.6, 0.8, 7.15],
      [11.4, 0.38, 8.35],
      [9.45, 0.8, 7.2],
    ];
    idx = pick(librarySpots);
    this._key(1, librarySpots[idx][0], librarySpots[idx][1], librarySpots[idx][2], 'library', idx, 'f1-library');

    // 2. kat: sandık odası
    const chestSpots = [
      [-10.8, 0.76, -6.2],
      [-13.05, 0.76, -9.1],
      [-12.6, 0.44, -3.6],
    ];
    idx = pick(chestSpots);
    this._key(2, chestSpots[idx][0], chestSpots[idx][1], chestSpots[idx][2], 'chest', idx, 'f2-chest');

    // ---- PİLLER ----
    // Zemin kat
    this._battery(0, 'b-f0-01', -10.7, 0.49, 6.78); // sehpa
    this._battery(0, 'b-f0-02', 8.6, 0.8, 7.05); // yemek masası
    this._battery(0, 'b-f0-03', 2.15, 0.9, 3.58); // koridor sehpası
    this._battery(0, 'b-f0-04', 0.15, 0.8, -4.08); // mutfak masası
    this._battery(0, 'b-f0-05', -1.1, 0.91, -9.4); // mutfak tezgâhı
    this._battery(0, 'b-f0-06', 4.75, 0.41, -2.7); // banyo taburesi
    this._battery(0, 'b-f0-07', 9.18, 0.77, -5.02); // kiler sandığı
    this._battery(0, 'b-f0-08', -11.72, 0.82, -8.15); // çalışma masası
    // 1. kat
    this._battery(1, 'b-f1-01', -6.3, 0.97, 9.45); // ebeveyn odası makyaj masası
    this._battery(1, 'b-f1-02', 2.9, 0.97, 9.45); // üst hol konsolu
    this._battery(1, 'b-f1-03', 8.95, 0.8, 7.35); // kütüphane masası
    this._battery(1, 'b-f1-04', -9.38, 0.66, -9.36); // çocuk odası oyuncak sandığı
    this._battery(1, 'b-f1-05', -7.1, 0.41, -7.55); // banyo taburesi
    this._battery(1, 'b-f1-06', -1.55, 0.74, -5.62); // misafir odası masası
    this._battery(1, 'b-f1-07', 5.52, 0.82, -2.68); // arşiv kutusu
    this._battery(1, 'b-f1-08', 10.7, 0.74, -3.5); // kiler sandığı
    // 2. kat
    this._battery(2, 'b-f2-01', -11.6, 1.07, 9.25); // depo sandığı
    this._battery(2, 'b-f2-02', -3.15, 0.66, 9.25); // tavan arası holü sandığı
    this._battery(2, 'b-f2-03', 10.8, 0.63, 7.5); // hizmetçi odası yatağı
    this._battery(2, 'b-f2-04', -13.1, 0.9, -6.9); // sandık odası sandığı
    this._battery(2, 'b-f2-05', -6.2, 0.82, -6.65); // dikiş odası masası
    this._battery(2, 'b-f2-06', 5.3, 0.82, -8.38); // kurutma odası masası
    this._battery(2, 'b-f2-07', 10.35, 0.84, -7.55); // kömürlük kasası
    this._battery(2, 'b-f2-08', 1.2, 0.76, -8.42); // tavan arası sandığı

    // ---- NOTLAR ----
    const N = Object.fromEntries(getNotes().map((n) => [n.id, n]));
    this._note(0, 3.42, 0.97, 8.85, N['n-f0-foyer']);
    this._note(0, -10.9, 0.82, -8.38, N['n-f0-study']);
    this._note(0, -7.2, 0.92, 0.78, N['n-f0-bedroom']);
    this._note(1, -9.55, 0.66, -5.22, N['n-f1-child']);
    this._note(1, 1.2, 0.645, -7.75, N['n-f1-guest']);
    this._note(1, -10.1, 0.39, 5.92, N['n-f1-master']);
    this._note(1, 8.98, 0.8, 7.25, N['n-f1-library']);
    this._note(2, -12.2, 0.82, 5.32, N['n-f2-storage']);
    this._note(2, 13.45, 1.2, 8.72, N['n-f2-servant']);
    this._note(2, -12.65, 0.76, -9.05, N['n-f2-sandik']);
    this._note(2, 1.28, 0.76, -8.72, N['n-f2-attic']);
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
    this._interactVersion++;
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
    this._interactVersion++;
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
    this.dustMat = mat;
    this.dust = new THREE.Points(geo, mat);
    this.scene.add(this.dust);
  }

  /* ---------------- runtime ---------------- */

  /** Verilen kattaki statik + kapalı kapı çarpışma kutuları (önbellekli). */
  getColliders(floor) {
    const cached = this._colliderCache[floor];
    if (cached) return cached;
    const out = [];
    for (const c of this.staticColliders) if (c.f === floor) out.push(c);
    for (const d of this.doors) {
      if (d.floor !== floor) continue;
      const box = d.aabb();
      if (box) out.push(box);
    }
    this._colliderCache[floor] = out;
    return out;
  }

  /**
   * Yalnızca kamera ile aynı katta (veya basamaklardaysa geçilen iki katta) bulunan
   * mobilyaları görünür tutar; diğer katların mobilyaları çizilmez. Görüntü değişmez
   * (katlar döşemelerle ayrılıktır), ancak her karede yüzlerce çizim çağrısı ve
   * yüz binlerce üçgen boşuna işlenmez.
   */
  setVisibleFloors(floorA, floorB = -1) {
    const mask = (1 << floorA) | (floorB >= 0 ? 1 << floorB : 0);
    if (mask === this._visibleFloors) return;
    this._visibleFloors = mask;
    for (const g of this.furnitureInstances) {
      const f = g.userData.floor ?? 0;
      g.visible = (mask & (1 << f)) !== 0;
    }
    for (const tv of this.tvs) {
      if (tv.group) tv.group.visible = (mask & (1 << tv.spot.floor)) !== 0;
    }
  }

  /** Etkileşim listesi dışarıdan değiştirildiğinde (kayıt geri yükleme vb.) bakış önbelleğini tazeler. */
  invalidateLookCache() {
    this._interactVersion++;
  }

  /** Kameranın baktığı hedef için aday listesi: yalnızca oyuncunun katındaki etkileşimliler. */
  getLookTargets(floor) {
    const cache = this._lookCache;
    if (cache.floor === floor && cache.version === this._interactVersion) return cache.list;
    const list = [];
    for (const m of this.interactables) {
      m.getWorldPosition(this._tmpV);
      if (Math.floor(this._tmpV.y / FLOOR_H) === floor) list.push(m);
    }
    cache.floor = floor;
    cache.version = this._interactVersion;
    cache.list = list;
    return list;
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

  /** Rastgele k???k bir e?yay? sarsar (ev olay?). Oyuncuya ?ok yak?n olanlar? atlar. */
  nudgeProp(floor, playerPos = null) {
    const cands = this.looseProps.filter((p) => p.floor === floor);
    if (!cands.length) return null;
    const pool = playerPos
      ? cands.filter((p) => Math.hypot(p.x - playerPos.x, p.z - playerPos.z) > 1.4)
      : cands;
    const list = pool.length ? pool : cands;
    const p = list[Math.floor(Math.random() * list.length)];
    p.t = 0;
    p.dur = 1.15;
    p.amp = 0.22 + Math.random() * 0.16;
    p.spin = (Math.random() < 0.5 ? -1 : 1) * (0.5 + Math.random() * 0.6);
    return { x: p.x, z: p.z };
  }

  setBlackout(on) {
    this.blackout = on;
    for (const l of this._flickerLights) l.intensity = on ? 0 : l.userData.base;
    this.hemi.intensity = on ? 0.07 : 0.34;
    for (const b of this.bulbs) if (b.userData.mesh) b.userData.mesh.material.emissiveIntensity = on ? 0 : 1.4;
  }

  update(dt, t) {
    for (const d of this.doors) {
      const closed = d.isClosed;
      if (closed !== d._wasClosed) {
        d._wasClosed = closed;
        this._colliderCache[d.floor] = null;
      }
      d.update(dt);
    }

    // anahtar parıltısı
    for (const k of this.keys) {
      k.rotation.y += dt * 1.2;
      k.position.y = k.userData.baseY + Math.sin(t * 2 + k.userData.spin) * 0.012;
    }

    // ışık davranışı
    if (this.flickerTime > 0) {
      this.flickerTime -= dt;
      for (const l of this._flickerLights) {
        l.intensity = Math.random() < 0.45 ? 0 : l.userData.base * (0.3 + Math.random());
        if (l.userData.mesh) l.userData.mesh.material.emissiveIntensity = l.intensity > 0 ? 1.4 : 0;
      }
      if (this.flickerTime <= 0 && !this.blackout) {
        for (const l of this._flickerLights) {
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
      // Dışarıdaki fırtınanın pencerelere vuran soğuk ışığı hafifçe soluklanır.
      for (let i = 0; i < this.windowLights.length; i++) {
        const w = this.windowLights[i];
        w.intensity = w.userData.base * (0.9 + 0.1 * Math.sin(t * 1.15 + i * 1.7));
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

    // ana ekran oda turu ışığı: sıcak ve hafifçe nefes alan tepe ışığı
    if (this.titleLight) {
      if (this.titleOn) {
        this.titleLight.userData.walk += dt;
        const w = this.titleLight.userData.walk;
        this.titleLight.intensity =
          this.titleLight.userData.base * (0.92 + 0.08 * Math.sin(w * 1.9) * Math.sin(w * 0.63 + 1.1));
      } else {
        this.titleLight.intensity = 0;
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
    // sars?lan k???k e?yalar (ev olaylar?)
    for (const pr of this.looseProps) {
      if (pr.t < 0) continue;
      pr.t += dt;
      const k = Math.min(1, pr.t / pr.dur);
      const decay = Math.pow(1 - k, 2);
      const wob = Math.sin(pr.t * 26) * pr.amp * decay;
      pr.mesh.rotation.z = pr.baseRot.z + wob;
      pr.mesh.rotation.x = pr.baseRot.x + Math.cos(pr.t * 21) * pr.amp * 0.6 * decay;
      pr.mesh.rotation.y = pr.baseRot.y + pr.spin * k * (1 - k) * 2;
      pr.mesh.position.y = pr.baseY + Math.abs(Math.sin(pr.t * 15)) * 0.035 * decay;
      if (pr.t >= pr.dur) {
        pr.t = -1;
        pr.mesh.rotation.copy(pr.baseRot);
        pr.mesh.position.y = pr.baseY;
      }
    }

    const p = this.dust.geometry.attributes.position;
    const dust = p.array;
    for (let i = 0; i < p.count; i++) {
      const o = i * 3;
      let y = dust[o + 1] - dt * (0.04 + (i % 7) * 0.002);
      if (y < 0.05) y = FLOOR_H * 3 - 0.2;
      dust[o + 1] = y;
      dust[o] += Math.sin(t * 0.6 + i) * dt * 0.018;
      dust[o + 2] += Math.cos(t * 0.45 + i * 1.7) * dt * 0.012;
    }
    p.needsUpdate = true;
    // Tozun ışıkta görünürlüğü çok yavaş bir nefes gibi dalgalanır.
    if (this.dustMat) this.dustMat.opacity = 0.36 + 0.07 * Math.sin(t * 0.7);
  }
}
