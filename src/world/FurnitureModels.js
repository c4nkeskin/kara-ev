import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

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

export function preloadFurniture() {
  if (loadingPromise) return loadingPromise;
  const loader = new GLTFLoader();
  loadingPromise = Promise.all(
    FURNITURE_MODEL_NAMES.map(async (name) => {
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
        const box = new THREE.Box3().setFromObject(src);
        const size = box.getSize(new THREE.Vector3());
        if (!(size.x > 0.001 && size.y > 0.001 && size.z > 0.001)) throw new Error('geçersiz boyut');
        const center = box.getCenter(new THREE.Vector3());
        // Taban y=0, ayak izi merkezi x=z=0
        const holder = new THREE.Group();
        holder.name = `furniture:${name}`;
        src.position.set(-center.x, -box.min.y, -center.z);
        holder.add(src);
        cache.set(name, { root: holder, size });
      } catch (err) {
        console.warn('[Mobilya] model yüklenemedi:', name, err?.message || err);
      }
    }),
  ).then(() => cache);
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
