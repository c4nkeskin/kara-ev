/**
 * Kara Ev — kayıt sistemi.
 * Tek yuvalı, sürümlü bir kayıt localStorage'da saklanır. Bozuk/uyumsuz kayıtlar sessizce yok sayılır.
 */
const SAVE_KEY = 'karaev.save.v1';
const BEST_KEY = 'karaev.best.v1';
const SAVE_VERSION = 1;

export class SaveSystem {
  constructor() {
    this.lastError = null;
  }

  _storage() {
    try {
      return window.localStorage;
    } catch {
      return null;
    }
  }

  /** Kaydı yazar. Başarılıysa true döner. */
  write(data) {
    const st = this._storage();
    if (!st) {
      this.lastError = 'Tarayıcı depolaması kullanılamıyor.';
      return false;
    }
    try {
      const payload = { v: SAVE_VERSION, savedAt: Date.now(), ...data };
      st.setItem(SAVE_KEY, JSON.stringify(payload));
      this.lastError = null;
      return true;
    } catch (err) {
      this.lastError = String(err?.message || err);
      return false;
    }
  }

  /** Geçerli kaydı döndürür; yoksa null. */
  read() {
    const st = this._storage();
    if (!st) return null;
    let raw;
    try {
      raw = st.getItem(SAVE_KEY);
    } catch {
      return null;
    }
    if (!raw) return null;
    try {
      const data = JSON.parse(raw);
      if (!data || typeof data !== 'object') return null;
      if (data.v !== SAVE_VERSION) return null;
      if (!Number.isFinite(data.floor) || !Number.isFinite(data.x) || !Number.isFinite(data.z)) return null;
      if (!Array.isArray(data.takenKeys)) return null;
      return data;
    } catch {
      return null;
    }
  }

  has() {
    return this.read() !== null;
  }

  clear() {
    const st = this._storage();
    if (!st) return;
    try {
      st.removeItem(SAVE_KEY);
    } catch {
      /* yok say */
    }
  }

  bestTime() {
    const st = this._storage();
    if (!st) return null;
    try {
      const v = Number(st.getItem(BEST_KEY));
      return Number.isFinite(v) && v > 0 ? v : null;
    } catch {
      return null;
    }
  }

  /** Daha iyi bir süreyse en iyi süreyi kaydeder; iyileştiyse true döner. */
  submitBest(seconds) {
    const prev = this.bestTime();
    if (prev !== null && prev <= seconds) return false;
    const st = this._storage();
    if (!st) return false;
    try {
      st.setItem(BEST_KEY, String(Math.round(seconds)));
    } catch {
      return false;
    }
    return true;
  }
}

export { SAVE_KEY, SAVE_VERSION };
