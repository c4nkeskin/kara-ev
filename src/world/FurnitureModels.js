import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/**
 * Kara Ev — gerçek mobilya modelleri.
 *
 * Modeller Kenney "Furniture Kit" (CC0) paketinden alınmıştır
 * (https://kenney.nl/assets/furniture-kit). GLB dosyaları public/models/furniture/
 * altında durur; lisans metni aynı klasördeki LICENSE-Kenney-Furniture-Kit.txt'dir.
 *
 * Kenney modelleri "unlit" renkli malzemelerle gelir; evin karanlık, eski
 * atmosferine uysun diye burada her malzeme adı (wood, carpet, metal…) evin
 * soluk/antika paletine eşlenen standard (ışık alan) malzemeye çevrilir.
 * Modeller yüklendikten sonra tabanı y=0, ayak izi merkezi x=z=0 olacak şekilde
 * normalize edilir; House._model() bunları istenen genişlik/derinlik/yüksekliğe
 * ölçekleyip yerleştirir.
 */

const MODEL_DIR = './models/furniture/';
const PH_DIR = './models/polyhaven/';

/**
 * Poly Haven modelleri (CC0 1.0, polyhaven.com) — eski, kasvetli aile evi için
 * gerçekçi, dokulu mobilya ve eşyalar. Her model kendi klasöründe .gltf + .bin +
 * yalnızca kullanılan difüz dokusuyla durur (normal/ARM haritaları indirme
 * betiğinde ayıklanıp dosya boyutu küçültülmüştür; malzeme ayarları gltf içindedir).
 * Atıflar ASSETS_CREDITS.md ve public/models/polyhaven/LICENSE-PolyHaven-CC0.txt'dedir.
 */
export const PH_FURNITURE_NAMES = [
  'ArmChair_01', 'Chandelier_01', 'Chandelier_02', 'ClassicConsole_01', 'ClassicNightstand_01', 'GothicBed_01',
  'GothicCabinet_01', 'GothicCommode_01', 'GreenChair_01', 'Lantern_01', 'Ottoman_01', 'Rockingchair_01',
  'SchoolDesk_01', 'Shelf_01', 'Sofa_01', 'WoodenChair_01', 'WoodenTable_01', 'WoodenTable_02', 'WoodenTable_03',
  'alarm_clock_01', 'antique_ceramic_vase_01', 'barrel_stove', 'book_encyclopedia_set_01', 'brass_candleholders',
  'brass_goblets', 'brass_pan_01', 'brass_pot_01', 'brass_vase_01', 'brass_vase_02', 'cardboard_box_01',
  'ceramic_vase_01', 'chess_set', 'chinese_screen_panels', 'drawer_cabinet', 'fancy_picture_frame_01',
  'fancy_picture_frame_02', 'gothic_coffee_table', 'handsaw_wood', 'hanging_picture_frame_01',
  'hanging_picture_frame_02', 'industrial_wall_sconce', 'jug_01', 'lantern_chandelier_01', 'mantel_clock_01',
  'medical_box', 'metal_office_desk', 'metal_tool_chest', 'oil_tin', 'old_bed_frame', 'old_military_crate',
  'ornate_mirror_01', 'painted_wooden_bench', 'painted_wooden_cabinet', 'painted_wooden_cabinet_02',
  'painted_wooden_chair_01', 'painted_wooden_chair_02', 'painted_wooden_shelves', 'painted_wooden_stool',
  'planter_pot_clay', 'pot_enamel_01', 'potted_plant_01', 'potted_plant_02', 'rubber_duck_toy', 'side_table_01',
  'sofa_02', 'spinning_wheel_01', 'standing_picture_frame_01', 'standing_picture_frame_02',
  'steel_frame_shelves_01', 'tea_set_01', 'television_01', 'television_02', 'throw_pillows_01', 'treasure_chest',
  'vintage_cabinet_01', 'vintage_day_bed', 'vintage_flashlight', 'vintage_grandfather_clock_01',
  'vintage_hand_drill', 'vintage_microscope', 'vintage_oil_lamp', 'vintage_radio_transceiver',
  'vintage_suitcase', 'vintage_telephone_wall_clock', 'wall_clock', 'wicker_basket_01', 'wicker_basket_02',
  'wine_barrel_01', 'wine_bottles_01', 'wooden_axe', 'wooden_barrels_01', 'wooden_bookshelf_worn',
  'wooden_bowl_02', 'wooden_broom', 'wooden_bucket_01', 'wooden_candlestick', 'wooden_crate_01', 'wooden_crate_02',
  'wooden_display_shelves_01', 'wooden_ladder', 'wooden_stool_01', 'worn_metal_rack',
];

export const FURNITURE_MODEL_NAMES = [
  'loungeSofaLong',
  'loungeChair',
  'loungeChairRelax',
  'tableCoffee',
  'tableCross',
  'table',
  'chair',
  'chairDesk',
  'stoolBar',
  'sideTable',
  'sideTableDrawers',
  'bookcaseClosed',
  'bookcaseClosedWide',
  'bookcaseClosedDoors',
  'bookcaseOpen',
  'bookcaseOpenLow',
  'desk',
  'bedDouble',
  'bedSingle',
  'cabinetBed',
  'cabinetBedDrawer',
  'kitchenCabinet',
  'kitchenCabinetDrawer',
  'kitchenSink',
  'kitchenStove',
  'kitchenFridgeLarge',
  'bathtub',
  'bathroomSink',
  'bathroomSinkSquare',
  'bathroomCabinet',
  'bathroomCabinetDrawer',
  'toiletSquare',
  'cardboardBoxClosed',
  'cardboardBoxOpen',
  'trashcan',
  'bear',
  'coatRackStanding',
  'cabinetTelevisionDoors',
  'bathroomMirror',
  'bench',
  'books',
  'plantSmall2',
];

/** Kenney malzeme adı → evin antika paleti. */
const PALETTE = {
  wood: { color: 0x3f2a19, roughness: 0.74, metalness: 0.04 },
  woodDark: { color: 0x23160d, roughness: 0.78, metalness: 0.04 },
  carpet: { color: 0x3a1614, roughness: 0.96, metalness: 0.0 }, // solmuş kırmızı kadife
  carpetDarker: { color: 0x24100f, roughness: 0.97, metalness: 0.0 },
  carpetWhite: { color: 0x8d887e, roughness: 0.92, metalness: 0.0 }, // kirli çarşaf / porselen
  carpetBlue: { color: 0x223042, roughness: 0.95, metalness: 0.0 },
  metal: { color: 0x6f6e66, roughness: 0.42, metalness: 0.75 },
  metalDark: { color: 0x141416, roughness: 0.5, metalness: 0.55 },
  metalLight: { color: 0x94948c, roughness: 0.38, metalness: 0.7 },
  metalMedium: { color: 0x3c3d40, roughness: 0.48, metalness: 0.65 },
  glass: { color: 0x6f8498, roughness: 0.12, metalness: 0.1, transparent: true, opacity: 0.32 },
  plant: { color: 0x2c4230, roughness: 0.95, metalness: 0.0 },
  lamp: { color: 0xa88a58, roughness: 0.7, metalness: 0.0, emissive: 0x3a280c, emissiveIntensity: 0.3 },
  fur: { color: 0x4a3324, roughness: 0.95, metalness: 0.0 },
  _defaultMat: { color: 0x7d786f, roughness: 0.6, metalness: 0.1 },
};

const matCache = new Map();
function libMaterial(srcName) {
  const name = PALETTE[srcName] ? srcName : '_defaultMat';
  let mat = matCache.get(name);
  if (!mat) {
    const def = PALETTE[name];
    mat = new THREE.MeshStandardMaterial({
      name: `kara_${name}`,
      color: def.color,
      roughness: def.roughness,
      metalness: def.metalness,
      transparent: !!def.transparent,
      opacity: def.opacity ?? 1,
      emissive: def.emissive ?? 0x000000,
      emissiveIntensity: def.emissiveIntensity ?? 0,
      depthWrite: !def.transparent,
    });
    matCache.set(name, mat);
  }
  return mat;
}

/** name → { root: Group (normalize edilmiş), size: Vector3 } */
const cache = new Map();
let loadingPromise = null;

/**
 * Model içindeki aynı malzemeli küçük parçaları tek geometride birleştirir: her mobilya
 * örneği 10-30 çizim çağrısı yerine 1-3 çağrı yapar. Geometri önbellekte paylaşıldığı
 * için örnekler arasında kopyalanmaz, görüntü değişmez.
 */
function mergeModelMeshes(holder) {
  holder.updateMatrixWorld(true);
  const buckets = new Map();
  holder.traverse((obj) => {
    if (!obj.isMesh || Array.isArray(obj.material)) return;
    const mat = obj.material;
    const geo = obj.geometry;
    if (!mat || !geo?.attributes?.position) return;
    if (obj.morphAttributes && Object.keys(obj.morphAttributes).length) return;
    if (mat.transparent) return;
    const attrs = Object.keys(geo.attributes).sort().join(',');
    const key = `${mat.uuid}|${obj.castShadow ? 1 : 0}|${obj.receiveShadow ? 1 : 0}|${geo.index ? 1 : 0}|${attrs}`;
    let b = buckets.get(key);
    if (!b) {
      b = { mat, castShadow: obj.castShadow, receiveShadow: obj.receiveShadow, geos: [], meshes: [] };
      buckets.set(key, b);
    }
    const g = geo.clone();
    // holder'a göre yerel dönüşüm: ebeveyn zincirleri katlanır
    const rel = new THREE.Matrix4().copy(holder.matrixWorld).invert().multiply(obj.matrixWorld);
    g.applyMatrix4(rel);
    b.geos.push(g);
    b.meshes.push(obj);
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
    mesh.name = `${holder.name}:batch`;
    holder.add(mesh);
    for (const m of b.meshes) {
      if (m.parent) m.parent.remove(m);
    }
  }
}

function registerModel(name, src) {
  src.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(src);
  const size = box.getSize(new THREE.Vector3());
  if (!(size.x > 0.001 && size.y > 0.001 && size.z > 0.001)) throw new Error('geçersiz boyut');
  const center = box.getCenter(new THREE.Vector3());
  // Taban y=0, ayak izi merkezi x=z=0
  const holder = new THREE.Group();
  holder.name = `furniture:${name}`;
  src.position.set(-center.x, -box.min.y, -center.z);
  holder.add(src);
  holder.updateMatrixWorld(true);
  // Televizyonların camı sonradan ayıklanır ve etkileşim için mesh listelerine ihtiyaç duyulur.
  if (name !== 'television_01' && name !== 'television_02') mergeModelMeshes(holder);
  cache.set(name, { root: holder, size });
}

/**
 * CRT televizyon modellerindeki şişkin cam yüzeyi ayıklar: ekranı CSS3D video
 * katmanı ve koyu ekran tabanı kaplar; ham cam dokusu (temizlik lekesi/parlama)
 * kapalıyken ekranda görünmesin diye en öndeki cam adası indeksten çıkarılır.
 * Normalizasyon (taban/ayak izi) bu çağrıdan önce yapıldığı için ölçüler değişmez.
 */
function stripCrtGlass(src) {
  src.traverse((obj) => {
    if (!obj.isMesh) return;
    const geo = obj.geometry;
    const pos = geo?.attributes?.position;
    const idx = geo?.index;
    if (!pos || !idx) return;
    const triCount = Math.floor(idx.count / 3);
    if (triCount < 8) return;
    const adj = new Map();
    for (let t = 0; t < triCount; t++) {
      for (let k = 0; k < 3; k++) {
        const v = idx.getX(t * 3 + k);
        let list = adj.get(v);
        if (!list) adj.set(v, (list = []));
        list.push(t);
      }
    }
    geo.computeBoundingBox();
    const all = geo.boundingBox;
    if (!all) return;
    const allW = all.max.x - all.min.x;
    const allH = all.max.y - all.min.y;
    // Bağlı adaları bul; büyük ön panel olup en önde (en büyük z) olan cam adasıdır.
    // (Küçük düğmeler önde olabilir; boyut oranı onları eler.)
    const assigned = new Int32Array(triCount).fill(-1);
    let best = null;
    let bestZ = -Infinity;
    for (let s = 0; s < triCount; s++) {
      if (assigned[s] !== -1) continue;
      const ci = s;
      const tris = [];
      const stack = [s];
      assigned[s] = ci;
      while (stack.length) {
        const t = stack.pop();
        tris.push(t);
        for (let k = 0; k < 3; k++) {
          const v = idx.getX(t * 3 + k);
          for (const nt of adj.get(v) || []) {
            if (assigned[nt] === -1) { assigned[nt] = ci; stack.push(nt); }
          }
        }
      }
      if (tris.length >= triCount) continue;
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, maxZ = -Infinity;
      for (const t of tris) {
        for (let k = 0; k < 3; k++) {
          const v = idx.getX(t * 3 + k);
          const x = pos.getX(v), y = pos.getY(v), z = pos.getZ(v);
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (z > maxZ) maxZ = z;
        }
      }
      const wRatio = (maxX - minX) / allW;
      const hRatio = (maxY - minY) / allH;
      if (wRatio < 0.45 || hRatio < 0.35) continue;
      if (maxZ > bestZ) { bestZ = maxZ; best = tris; }
    }
    if (!best || !best.length) return;
    const drop = new Set(best);
    const keep = [];
    for (let t = 0; t < triCount; t++) {
      if (drop.has(t)) continue;
      const o = t * 3;
      keep.push(idx.getX(o), idx.getX(o + 1), idx.getX(o + 2));
    }
    geo.setIndex(keep);
    geo.computeBoundingBox();
    geo.computeBoundingSphere();
  });
}

/** Poly Haven modeli: dokulu PBR malzemeleri hafif tozlu/sıcak tonla korunur. */
function registerPolyHaven(name, gltf) {
  const src = gltf.scene;
  // Eski boyalı ahşaplar ışıkta tebeşir gibi beyaz kalmasın: daha sıcak, kirlenmiş ton.
  // Ayna da ışıkta parlak beyaz kesilmesin diye koyu, matlaşmış cam tonuna çekilir.
  const tintHex = name.startsWith('painted_wooden_') ? 0x7f7368 : name === 'ornate_mirror_01' ? 0x6f767c : 0xd8cfc2;
  const tint = new THREE.Color(tintHex);
  const matMap = new Map();
  src.updateMatrixWorld(true);
  src.traverse((obj) => {
    if (!obj.isMesh) return;
    const conv = (m) => {
      if (!m) return m;
      if (matMap.has(m)) return matMap.get(m);
      const c = m.clone();
      if (c.color) c.color.multiply(tint);
      c.envMapIntensity = 0.35;
      // İnce parlak yüzeyler (ayna/cam) dışında mat, eski yüzeyler
      if (c.roughness !== undefined && c.roughness < 0.35 && !/mirror|glass/i.test(c.name || '')) c.roughness = 0.55;
      matMap.set(m, c);
      return c;
    };
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    const mapped = mats.map(conv);
    obj.material = Array.isArray(obj.material) ? mapped : mapped[0];
    obj.receiveShadow = true;
    obj.castShadow = true;
  });
  registerModel(name, src);
  if (name === 'television_01' || name === 'television_02') stripCrtGlass(src);
  // Küçük süs eşyaları gölge haritasını boşa meşgul etmesin
  const entry = cache.get(name);
  if (entry && Math.max(entry.size.x, entry.size.y, entry.size.z) < 0.45) {
    src.traverse((obj) => { if (obj.isMesh) obj.castShadow = false; });
  }
}

export function preloadFurniture() {
  if (loadingPromise) return loadingPromise;
  const loader = new GLTFLoader();
  const loadKenney = FURNITURE_MODEL_NAMES.map(async (name) => {
    try {
      const gltf = await loader.loadAsync(`${MODEL_DIR}${name}.glb`);
      const src = gltf.scene;
      src.updateMatrixWorld(true);
      // Unlit malzemeleri ışık alan antika malzemelere çevir
      src.traverse((obj) => {
        if (!obj.isMesh) return;
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        const mapped = mats.map((m) => libMaterial(m?.name || '_defaultMat'));
        obj.material = Array.isArray(obj.material) ? mapped : mapped[0];
        obj.castShadow = true;
        obj.receiveShadow = true;
        if (obj.geometry?.attributes?.normal === undefined) obj.geometry?.computeVertexNormals?.();
      });
      registerModel(name, src);
    } catch (err) {
      console.warn('[Mobilya] model yüklenemedi:', name, err?.message || err);
    }
  });
  const loadPolyHaven = PH_FURNITURE_NAMES.map(async (name) => {
    try {
      const gltf = await loader.loadAsync(`${PH_DIR}${name}/${name}_1k.gltf`);
      registerPolyHaven(name, gltf);
    } catch (err) {
      console.warn('[Mobilya] Poly Haven modeli yüklenemedi:', name, err?.message || err);
    }
  });
  loadingPromise = Promise.all([...loadKenney, ...loadPolyHaven]).then(() => cache);
  return loadingPromise;
}

export function hasFurniture(name) {
  return cache.has(name);
}

export function furnitureSize(name) {
  return cache.get(name)?.size || null;
}

/**
 * Modelden yeni bir örnek üretir: tabanı y=0, ayak izi merkezi orijinde.
 * Geometri ve malzemeler örnekler arasında paylaşılır.
 */
export function createFurniture(name) {
  const entry = cache.get(name);
  if (!entry) return null;
  const inst = entry.root.clone(true);
  inst.name = `furniture:${name}`;
  return inst;
}
