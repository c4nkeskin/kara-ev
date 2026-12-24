/**
 * Kara Ev — hayalet kişilikleri (profiller).
 *
 * Her yeni oyunda evin sakini rastgele bir kişilikle uyanır; kayıtlı oyunda aynı
 * kişilik devam eder. Profil; hızları, ışığa dayanıklılığı, yakalama mesafesini,
 * görünümü ve ev içi olayların sıklığını/türünü değiştirir. Tüm değerler oyunun
 * adil kalması için oyuncunun koşma hızının (4.3 m/s) altında tutulur.
 */
export const GHOST_PROFILES = [
  {
    id: 'watcher',
    nameKey: 'ghost.watcher.name',
    descKey: 'ghost.watcher.desc',
    scale: 1.0,
    eyeColor: 0x96b4cc,
    eyeIntensity: 1.8,
    opacity: 0.94,
    stalkSpeed: 1.05,
    chaseSpeed: 2.95,
    burnStalk: 1.3,
    burnChase: 2.0,
    banishDowntime: 7,
    catchDist: 0.75,
    stalkLife: 26,
    stalkMin: 34,
    stalkMax: 52,
    sway: 0.2,
    lurch: 0.35,
    bobAmp: 0.05,
    faceRate: 1.0,
    flicker: false,
    stableApparition: true,
    teleport: null,
    eventRate: 0.9,
    eventWeights: { sound: 0.36, light: 0.28, door: 0.24, prop: 0.12 },
  },
  {
    id: 'prankster',
    nameKey: 'ghost.prankster.name',
    descKey: 'ghost.prankster.desc',
    scale: 0.96,
    eyeColor: 0xc8a0ff,
    eyeIntensity: 2.0,
    opacity: 0.9,
    stalkSpeed: 1.3,
    chaseSpeed: 3.35,
    burnStalk: 1.6,
    burnChase: 2.3,
    banishDowntime: 6,
    catchDist: 0.75,
    stalkLife: 18,
    stalkMin: 24,
    stalkMax: 36,
    sway: 0.9,
    lurch: 0.7,
    bobAmp: 0.07,
    faceRate: 1.5,
    flicker: true,
    stableApparition: false,
    teleport: { min: 5, max: 8, dist: 1.6 },
    eventRate: 1.3,
    eventWeights: { sound: 0.24, light: 0.28, door: 0.36, prop: 0.12 },
  },
  {
    id: 'wrath',
    nameKey: 'ghost.wrath.name',
    descKey: 'ghost.wrath.desc',
    scale: 1.06,
    eyeColor: 0xff6a4a,
    eyeIntensity: 2.2,
    opacity: 0.96,
    stalkSpeed: 1.4,
    chaseSpeed: 3.55,
    burnStalk: 1.8,
    burnChase: 2.7,
    banishDowntime: 10,
    catchDist: 0.8,
    stalkLife: 14,
    stalkMin: 20,
    stalkMax: 30,
    sway: 0.35,
    lurch: 0.78,
    bobAmp: 0.08,
    faceRate: 1.35,
    flicker: false,
    stableApparition: false,
    teleport: null,
    eventRate: 1.1,
    eventWeights: { sound: 0.28, light: 0.36, door: 0.26, prop: 0.1 },
  },
  {
    id: 'hungry',
    nameKey: 'ghost.hungry.name',
    descKey: 'ghost.hungry.desc',
    scale: 1.03,
    eyeColor: 0xd8c070,
    eyeIntensity: 1.9,
    opacity: 0.95,
    stalkSpeed: 1.2,
    chaseSpeed: 3.15,
    burnStalk: 2.0,
    burnChase: 2.5,
    banishDowntime: 5,
    catchDist: 0.78,
    stalkLife: 30,
    stalkMin: 16,
    stalkMax: 26,
    sway: 0.4,
    lurch: 0.55,
    bobAmp: 0.06,
    faceRate: 1.1,
    flicker: false,
    stableApparition: false,
    teleport: null,
    eventRate: 1.0,
    eventWeights: { sound: 0.45, light: 0.18, door: 0.27, prop: 0.1 },
  },
];

export const DEFAULT_GHOST_PROFILE = GHOST_PROFILES[0];

export function getGhostProfile(id) {
  return GHOST_PROFILES.find((p) => p.id === id) || null;
}

/** Yeni oyun için rastgele profil; mümkünse bir öncekinden farklısını seçer. */
export function pickGhostProfile(prevId = null) {
  const pool = GHOST_PROFILES.filter((p) => p.id !== prevId);
  const list = pool.length ? pool : GHOST_PROFILES;
  return list[Math.floor(Math.random() * list.length)];
}
