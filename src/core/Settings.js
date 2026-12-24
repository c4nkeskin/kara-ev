/**
 * Kara Ev — ayarlar ve grafik kalite profilleri.
 * Ayarlar localStorage'da saklanır; değişiklikler kayıtlı dinleyicilere bildirilir.
 */
const STORAGE_KEY = 'karaev.settings.v1';

export const DEFAULTS = {
  master: 80, // ana ses 0..100
  tv: 70, // televizyon sesi 0..100
  sensitivity: 1.0, // fare hassasiyeti çarpanı
  invertY: false,
  quality: 'auto', // auto | low | medium | high
  adaptive: true, // uyarlanabilir çözünürlük
  grain: true,
  language: 'tr', // tr | en
  reducedMotion: false, // sarsıntı/titreme animasyonlarını kapat
  lowFlash: false, // ani ışık patlamalarını yumuşat
  largeText: false, // daha büyük arayüz metni
};

export const QUALITY_PROFILES = {
  low: { label: 'Düşük', pixelRatio: 0.7, shadows: false, shadowMap: 512, bloom: false },
  medium: { label: 'Orta', pixelRatio: 1.0, shadows: true, shadowMap: 1024, bloom: true },
  high: { label: 'Yüksek', pixelRatio: 1.5, shadows: true, shadowMap: 2048, bloom: true },
};

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function sanitize(raw) {
  const out = { ...DEFAULTS };
  if (!raw || typeof raw !== 'object') return out;
  if (Number.isFinite(raw.master)) out.master = clamp(Math.round(raw.master), 0, 100);
  if (Number.isFinite(raw.tv)) out.tv = clamp(Math.round(raw.tv), 0, 100);
  if (Number.isFinite(raw.sensitivity)) out.sensitivity = clamp(raw.sensitivity, 0.3, 2.5);
  if (typeof raw.invertY === 'boolean') out.invertY = raw.invertY;
  if (['auto', 'low', 'medium', 'high'].includes(raw.quality)) out.quality = raw.quality;
  if (typeof raw.adaptive === 'boolean') out.adaptive = raw.adaptive;
  if (typeof raw.grain === 'boolean') out.grain = raw.grain;
  if (raw.language === 'tr' || raw.language === 'en') out.language = raw.language;
  if (typeof raw.reducedMotion === 'boolean') out.reducedMotion = raw.reducedMotion;
  if (typeof raw.lowFlash === 'boolean') out.lowFlash = raw.lowFlash;
  if (typeof raw.largeText === 'boolean') out.largeText = raw.largeText;
  return out;
}

export class Settings {
  constructor() {
    this.data = this._load();
    this._listeners = new Set();
  }

  _load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return sanitize(raw ? JSON.parse(raw) : null);
    } catch {
      return { ...DEFAULTS };
    }
  }

  _save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch {
      /* depolama kapalı olabilir; ayarlar oturum boyunca bellekte kalır */
    }
  }

  /** Tek bir ayarı günceller, kaydeder ve dinleyicilere haber verir. */
  set(key, value) {
    if (!(key in DEFAULTS)) return;
    const next = sanitize({ ...this.data, [key]: value });
    if (next[key] === this.data[key]) return;
    this.data = next;
    this._save();
    for (const fn of this._listeners) {
      try {
        fn(key, this.data[key], this.data);
      } catch (err) {
        console.warn('[ayarlar] dinleyici hatası', err);
      }
    }
  }

  onChange(fn) {
    this._listeners.add(fn);
    return () => this._listeners.delete(fn);
  }

  /**
   * Etkin kalite profilini döndürür. "auto" için donanıma göre makul bir başlangıç seçilir;
   * ardından uyarlanabilir çözünürlük kare hızına göre ince ayar yapar.
   */
  resolveProfile() {
    const q = this.data.quality;
    if (q !== 'auto') return { name: q, ...QUALITY_PROFILES[q] };
    const cores = navigator.hardwareConcurrency || 4;
    const mem = navigator.deviceMemory || 4;
    const name = cores >= 8 && mem >= 8 ? 'high' : cores >= 4 ? 'medium' : 'low';
    return { name, auto: true, ...QUALITY_PROFILES[name] };
  }

  get masterGain() {
    return clamp(this.data.master / 100, 0, 1);
  }
}

export { STORAGE_KEY as SETTINGS_STORAGE_KEY };
