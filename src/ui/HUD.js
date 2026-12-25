import { grainDataURL } from '../world/Textures.js';
import { tf } from '../data/content.js';

const KEY_GLYPH = '⚿';

export class HUD {
  constructor() {
    const byId = (id) => document.getElementById(id);
    this.el = {
      hud: byId('hud'),
      floorTag: byId('floor-tag'),
      floorName: byId('floor-name'),
      objective: byId('objective'),
      keys: byId('keys'),
      prompt: byId('prompt'),
      toast: byId('toast'),
      flash: byId('flash'),
      vignette: byId('vignette'),
      grain: byId('grain'),
      noteOverlay: byId('note-overlay'),
      noteTitle: byId('note-title'),
      noteText: byId('note-text'),
      scareFace: byId('scare-face'),
      batteryFill: byId('battery-fill'),
      battery: byId('battery'),
      burn: byId('burn'),
      burnFill: byId('burn-fill'),
      sitHint: byId('tv-sit-hint'),
    };
    if (this.el.grain) this.el.grain.style.backgroundImage = `url(${grainDataURL()})`;
    this._grainPhase = 0;
    this.reducedMotion = false;
    this.lowFlash = false;
    this._grainTimer = setInterval(() => {
      if (document.body.classList.contains('no-grain')) return;
      // shuffle the noise tile every other frame — analog film feel
      this._grainPhase = (this._grainPhase + 1) % 4;
      const x = (this._grainPhase * 53) % 160;
      const y = (this._grainPhase * 97) % 160;
      if (this.el.grain) this.el.grain.style.backgroundPosition = `${x}px ${y}px`;
    }, 90);
    this.toastTimer = null;
    this.floorTimer = null;
    this._last = {};
  }

  show() {
    this.el.hud?.classList.remove('hidden');
  }

  hide() {
    this.el.hud?.classList.add('hidden');
  }

  setObjective(text) {
    if (this._last.objective === text) return;
    this._last.objective = text;
    if (this.el.objective) this.el.objective.textContent = text;
  }

  setKeys(count, total = 5) {
    if (this._last.keys === `${count}/${total}`) return;
    this._last.keys = `${count}/${total}`;
    const el = this.el.keys;
    if (!el) return;
    el.textContent = '';
    for (let i = 0; i < total; i++) {
      const span = document.createElement('span');
      span.className = i < count ? 'key-on' : 'key-off';
      span.textContent = KEY_GLYPH;
      el.appendChild(span);
      if (i < total - 1) el.appendChild(document.createTextNode(' '));
    }
    el.setAttribute('aria-label', tf('keysAria', count, total));
  }

  setBattery(pct) {
    // Her karede DOM'a yazmamak için yalnızca görünür değer değişince güncelle
    const raw = Math.max(0, Math.min(100, pct));
    const p = Math.round(raw);
    const band = raw < 20 ? 0 : raw < 45 ? 1 : 2;
    if (this._last.battery === p && this._last.batteryBand === band) return;
    this._last.battery = p;
    this._last.batteryBand = band;
    if (this.el.batteryFill) {
      this.el.batteryFill.style.width = `${p}%`;
      this.el.batteryFill.style.background = band === 0 ? '#7e1212' : band === 1 ? '#7a6a3f' : '#5d7a4f';
    }
    if (this.el.battery) this.el.battery.classList.toggle('dying', band === 0);
  }

  setBurn(meter) {
    if (!this.el.burn) return;
    const p = Math.max(0, Math.min(100, Math.round(meter * 100)));
    const on = meter > 0.02;
    if (this._last.burnOn === on && this._last.burnPct === p) return;
    this._last.burnOn = on;
    this._last.burnPct = p;
    if (on) {
      this.el.burn.classList.remove('hidden');
      if (this.el.burnFill) this.el.burnFill.style.width = `${p}%`;
    } else {
      this.el.burn.classList.add('hidden');
    }
  }

  setPrompt(text) {
    const el = this.el.prompt;
    if (!el) return;
    if (this._last.prompt === text) return;
    this._last.prompt = text;
    if (!text) {
      el.classList.add('hidden');
      return;
    }
    el.classList.remove('hidden');
    el.textContent = '';
    const k = document.createElement('kbd');
    k.textContent = 'E';
    el.appendChild(k);
    el.appendChild(document.createTextNode(text));
  }

  /** Kattaki konum etiketi: kısa süre görünür, sonra kaybolur. */
  showFloor(name, stickyMs = 4200) {
    const tag = this.el.floorTag;
    if (!tag || !this.el.floorName) return;
    this.el.floorName.textContent = name;
    tag.classList.add('show');
    clearTimeout(this.floorTimer);
    this.floorTimer = setTimeout(() => tag.classList.remove('show'), stickyMs);
  }

  toast(text, ms = 3000) {
    const el = this.el.toast;
    if (!el) return;
    el.textContent = text;
    el.style.opacity = 1;
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      el.style.opacity = 0;
    }, ms);
  }

  flash(color = '#fff', peak = 0.55, ms = 130) {
    const f = this.el.flash;
    if (!f) return;
    // Işığa duyarlı oyuncular için ani patlamaları yumuşat.
    const p = this.lowFlash ? Math.min(peak * 0.22, 0.14) : peak;
    f.style.background = color;
    f.style.opacity = p;
    setTimeout(() => {
      f.style.opacity = 0;
    }, ms);
  }

  shake() {
    if (this.reducedMotion) return;
    document.body.classList.remove('shake');
    void document.body.offsetWidth; // restart the CSS animation
    document.body.classList.add('shake');
  }

  /** Dil değişince önbelleğe alınmış HUD metinlerini tazeler. */
  refreshLanguage() {
    this._last = {};
  }

  setDanger(on) {
    if (this._last.danger === on) return;
    this._last.danger = on;
    this.el.vignette?.classList.toggle('danger', on);
  }

  showNote(title, text) {
    if (this.el.noteTitle) this.el.noteTitle.textContent = title || tf('noteFallback');
    if (this.el.noteText) this.el.noteText.textContent = text || '';
    this.el.noteOverlay?.classList.remove('hidden');
  }

  hideNote() {
    this.el.noteOverlay?.classList.add('hidden');
  }

  get noteOpen() {
    return !!this.el.noteOverlay && !this.el.noteOverlay.classList.contains('hidden');
  }

  showSitHint(on, text = null) {
    if (text && this.el.sitHint) {
      const span = this.el.sitHint.querySelector('span');
      if (span) span.textContent = text;
    }
    this.el.sitHint?.classList.toggle('hidden', !on);
  }

  jumpscare(faceURL) {
    const img = this.el.scareFace?.querySelector('img');
    if (img) img.src = faceURL;
    this.el.scareFace?.style.setProperty('--scare-src', `url("${faceURL}")`);
    this.el.scareFace?.classList.remove('hidden');
  }

  hideJumpscare() {
    this.el.scareFace?.classList.add('hidden');
  }
}
