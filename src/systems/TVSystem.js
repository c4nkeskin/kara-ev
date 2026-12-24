import * as THREE from 'three';
import { CSS3DObject, CSS3DRenderer } from 'three/addons/renderers/CSS3DRenderer.js';
import { DEFAULT_PLAYLIST, TV_CATALOG, TV_CATALOG_GENRES } from '../data/tvCatalog.js';
import { TV_SPOTS } from '../world/House.js';
import { TEXT, tf } from '../data/content.js';

/* ------------------------------------------------------------------ */
/*  YouTube IFrame API sabitleri                                       */
/* ------------------------------------------------------------------ */

const YT_UNSTARTED = -1;
const YT_ENDED = 0;
const YT_PLAYING = 1;
const YT_PAUSED = 2;
const YT_BUFFERING = 3;
const YT_CUED = 5;

/* 3B konumsal ses (TV hoparlörü): mesafe ve duvar arkasında kalma → ses düzeyi çarpanı */
const TV_NEAR_REF = 3.0;
const TV_FALLOFF_EXP = 1.8;
const TV_OCCLUDED_FACTOR = 0.52;
const TV_MIN_ATTEN = 0.035;
const TV_NEAR_DIST = 1.2;
const TV_NEAR_NORM = 1 + Math.pow(TV_NEAR_DIST / TV_NEAR_REF, TV_FALLOFF_EXP);

// CSS3D ekran yüzeyi: taban genişlik 1280 px, yükseklik televizyonun cam açıklığının
// oranına göre değişir; ekran düzlemi TV'nin ekran düzleminin (spot) tam üstünde durur.
// YouTube görüntüsü ekranı kenardan kenara tamamen kaplar: 16:9 yüzey açıklığın
// en-boy oranına gerilir; görüntünün tamamı görünür, siyah bant ve kırpma olmaz.
const SCREEN_PX_W = 1280;
const SCREEN_PX_H = 720;
const CSS_BACK_OFFSET = 0; // ekran = TV'nin ekran düzlemi
const CSS_COVER_OFFSET = -0.012; // bekleme perdesi ekranın 1,2 cm önünde (ekranın üstünü örter)
const COVER_UI_OFFSET = 0.002; // arayüz perdesi ekranın 2 mm önünde: dört köşe ekranla birebir örtüşür
// Arayüz perdesi 1280 px taban genişliğindedir; yüksekliği ekranın oranına göre seçilir.
// Ekranın dört köşesinin izdüşümüne perspektif doğru bir homografi (matrix3d) ile oturtulur.
const COVER_BASE_W = 1280;

// Kanepe/yatak modundaki yakınlaştırma (FOV çarpanı): 1 = varsayılan, büyük = daha yakın.
const ZOOM_MIN = 0.8;
const ZOOM_MAX = 2.2;
const ZOOM_STEP = 0.05;
const ZOOM_STORAGE = 'karaev.tvzoom.v1';

/** (0,0)-(w,h) dikdörtgenini verilen dört köşeye (TL,TR,BR,BL) götüren homografiyi çözer. */
function solveRectHomography(w, h, dst) {
  const src = [
    [0, 0],
    [w, 0],
    [w, h],
    [0, h],
  ];
  const A = [];
  const b = [];
  for (let i = 0; i < 4; i++) {
    const [x, y] = src[i];
    const [X, Y] = dst[i];
    A.push([x, y, 1, 0, 0, 0, -X * x, -X * y]);
    b.push(X);
    A.push([0, 0, 0, x, y, 1, -Y * x, -Y * y]);
    b.push(Y);
  }
  // 8x8 doğrusal sistem — kısmi pivotlu Gauss yok etme
  const n = 8;
  for (let col = 0; col < n; col++) {
    let piv = col;
    for (let r = col + 1; r < n; r++) if (Math.abs(A[r][col]) > Math.abs(A[piv][col])) piv = r;
    if (Math.abs(A[piv][col]) < 1e-10) return null;
    if (piv !== col) {
      [A[piv], A[col]] = [A[col], A[piv]];
      [b[piv], b[col]] = [b[col], b[piv]];
    }
    const d = A[col][col];
    for (let c = col; c < n; c++) A[col][c] /= d;
    b[col] /= d;
    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const f = A[r][col];
      if (!f) continue;
      for (let c = col; c < n; c++) A[r][c] -= f * A[col][c];
      b[r] -= f * b[col];
    }
  }
  return b; // [h11,h12,h13,h21,h22,h23,h31,h32]
}

/* ------------------------------------------------------------------ */
/*  SVG ikonları                                                       */
/* ------------------------------------------------------------------ */

const ICON = {
  play: '<svg viewBox="0 0 24 24"><path d="M8 5.2v13.6c0 .8.9 1.3 1.6.9l10.6-6.8c.6-.4.6-1.3 0-1.7L9.6 4.3C8.9 3.9 8 4.4 8 5.2z"/></svg>',
  pause: '<svg viewBox="0 0 24 24"><rect x="6" y="5" width="4.2" height="14" rx="1"/><rect x="13.8" y="5" width="4.2" height="14" rx="1"/></svg>',
  prev: '<svg viewBox="0 0 24 24"><path d="M7 6h2.2v12H7zM19 6.4v11.2c0 .7-.8 1.1-1.4.7l-7.8-5.6c-.5-.4-.5-1.1 0-1.5l7.8-5.6c.6-.4 1.4 0 1.4.8z"/></svg>',
  next: '<svg viewBox="0 0 24 24"><path d="M14.8 6H17v12h-2.2zM5 6.4v11.2c0 .7.8 1.1 1.4.7l7.8-5.6c.5-.4.5-1.1 0-1.5L6.4 5.7C5.8 5.3 5 5.7 5 6.4z"/></svg>',
  back: '<svg viewBox="0 0 24 24"><path d="M11.5 5.5 5 11l6.5 5.5v-3.6c4 0 7.1 1.2 9 4.1-.6-5.6-3.9-9-9-9.3z"/><text x="8.4" y="14.6" font-size="6.4" font-family="Inter,Arial" font-weight="700" fill="currentColor" text-anchor="middle">10</text></svg>',
  fwd: '<svg viewBox="0 0 24 24"><path d="M12.5 5.5 19 11l-6.5 5.5v-3.6c-4 0-7.1 1.2-9 4.1.6-5.6 3.9-9 9-9.3z"/><text x="15.6" y="14.6" font-size="6.4" font-family="Inter,Arial" font-weight="700" fill="currentColor" text-anchor="middle">10</text></svg>',
  volume: '<svg viewBox="0 0 24 24"><path d="M4 9.5v5h3.4l4.6 4V5.5l-4.6 4H4zm11.4 2.5c0-1.6-.9-3-2.2-3.7v7.4c1.3-.7 2.2-2.1 2.2-3.7zm-2.2-7.3v2.1c2.6.8 4.5 3.2 4.5 6s-1.9 5.2-4.5 6v2.1c3.8-.9 6.6-4.2 6.6-8.1s-2.8-7.2-6.6-8.1z"/></svg>',
  mute: '<svg viewBox="0 0 24 24"><path d="M4 9.5v5h3.4l4.6 4V5.5l-4.6 4H4zm12.3.2-1.4 1.4 2.1 2.1-2.1 2.1 1.4 1.4 2.1-2.1 2.1 2.1 1.4-1.4-2.1-2.1 2.1-2.1-1.4-1.4-2.1 2.1-2.1-2.1z"/></svg>',
  side: '<svg viewBox="0 0 24 24"><path d="M4 5.5h16v13H4v-13zm2 2v9h8.5v-9H6zm10.5 0v9H18v-9h-1.5z"/></svg>',
  power: '<svg viewBox="0 0 24 24"><path d="M11 3h2v9h-2V3zm-4.2 2.6 1.4 1.5A6.4 6.4 0 0 0 12 18.4a6.4 6.4 0 0 0 3.8-11.3l1.4-1.5A8.4 8.4 0 1 1 6.8 5.6z"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M11 5h2v6h6v2h-6v6h-2v-6H5v-2h6V5z"/></svg>',
};

function fmtTime(sec) {
  if (!isFinite(sec) || sec < 0) sec = 0;
  const s = Math.floor(sec % 60);
  const m = Math.floor(sec / 60) % 60;
  const h = Math.floor(sec / 3600);
  const mm = h > 0 ? String(m).padStart(2, '0') : String(m);
  return `${h > 0 ? h + ':' : ''}${mm}:${String(s).padStart(2, '0')}`;
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

/**
 * Salondaki televizyon: CSS3D düzleminde gerçek YouTube IFrame oynatıcısı,
 * kanepenin üstünden rahatça izlenebilen odak modu, oynatma listesi, katalog,
 * bağlantı yapıştırma ve konumsal ses.
 */
export class TVSystem {
  constructor(scene, cssLayer, uiRoot, handlers, settings) {
    this.settings = settings;
    this.handlers = handlers;
    this.cssRenderer = new CSS3DRenderer();
    this.layer = cssLayer;
    this.uiRoot = uiRoot;

    // --- CSS3D sahnesi
    this.cssRenderer.domElement.classList.add('css3d-root');
    // CSS3D katmanı pencere boyutunu ancak bir resize olayı gelirse öğreniyordu; ilk açılışta
    // (Electron penceresi doğrudan 1440x900 açılınca) ekran yanlış konumlanıyordu. Baştan ayarla.
    this.cssRenderer.setSize(window.innerWidth, window.innerHeight);
    cssLayer.appendChild(this.cssRenderer.domElement);
    cssLayer.classList.add('is-hidden');

    // --- Televizyon noktaları (her katta bir tane) ---
    this.spots = TV_SPOTS;
    this.spotsById = new Map(TV_SPOTS.map((s) => [s.id, s]));
    /** Açık televizyonların kimlikleri. Tek ortak YouTube oynatıcısı "ev yayınını" oynatır. */
    this.power = new Set();
    /** Arayüzü açık olan televizyon. */
    this.focusId = null;
    /** Şu an CSS3D katmanında gösterilen (kameranın gördüğü) televizyon. */
    this.visibleSpot = null;
    /** Ses kaynağı olarak kullanılan (kameraya en yakın açık) televizyon. */
    this.audioSpot = null;

    // --- TV ekranı (CSS3D düzlemi): tek DOM öğesi, görünen televizyona taşınır
    const el = document.createElement('div');
    el.id = 'yt-screen';
    el.innerHTML = '<div id="yt-stage"><div id="yt-player"></div></div><div id="yt-fallback"></div>';
    this.screenEl = el;
    this.stageEl = el.querySelector('#yt-stage');
    this.screenObj = new CSS3DObject(el);
    this.screenWorldPos = new THREE.Vector3();
    scene.add(this.screenObj);
    this.cssScene = new THREE.Scene();
    this.cssScene.add(this.screenObj);

    // --- bekleme / çevrimdışı perdesi: ekranın az gerisinde ayrı bir CSS3D düzlemi.
    // (iframe ayrı bir birleştirme katmanında kaldığı için visibility/opacity ile
    // gizlemek her ortamda güvenilir değil; fiziksel olarak önde duran perde kapatır.)
    const cover = document.createElement('div');
    cover.id = 'yt-cover';
    cover.innerHTML =
      `<div class="yt-cover-bg"><div class="yt-fallback-inner"><span class="yt-fallback-badge">${tf('ui.tv.badge')}</span><span id="yt-fallback-text">${tf('tv.fallback.signal')}</span></div></div>`;
    this.coverEl = cover;
    this.fallbackText = cover.querySelector('#yt-fallback-text');
    this.coverObj = new CSS3DObject(cover);
    this.cssScene.add(this.coverObj);
    this._placeScreenOn(this.spots[0]);

    // --- durum
    this.yt = null;
    this.player = null;
    this.apiReady = false;
    this.apiPromise = null;
    this.playerReady = false;
    this.playerCreating = false;
    this.pendingCue = null;
    this.playerState = YT_UNSTARTED;

    this.uiVisible = false;
    this.uiHidden = false;
    this.layerShown = false;
    this.visId = null;
    this.online = typeof navigator === 'undefined' ? true : navigator.onLine !== false;
    this.apiFailed = false;

    this.queue = DEFAULT_PLAYLIST.map((p) => ({ ...p }));
    this.currentIndex = 0;
    this.currentItem = null;
    this.muted = false;
    this.watched = new Set();
    this.sideCollapsed = false;
    this.activeTab = 'queue';
    this.catalogGenre = '';
    this.results = [];

    this.attenCurrent = 1;
    this.attenTarget = 1;
    this.distToTv = 0;
    this.volumeApplied = -1;
    this.volTimer = 0;
    this.occludedForAudio = true;
    this.occludedCache = false;
    this.occlTimer = 0;

    this.el = {};
    this.dragging = false;
    this.uiTimer = 0;
    this.msgTimer = 0;
    this.endTimer = 0;
    this.playRetryTimer = 0;
    this.playToken = 0;
    this.urlMsgTimer = 0;

    this.zoom = this._loadZoom();
    this._bindUi();
    this._injectIcons();
    this._bindNetwork();
    this._initLayout();
    this._applyZoomUi();
    settings.onChange(() => {
      this.applyVolume();
      this.syncNetBadge();
    });
    window.addEventListener('keydown', this.onKeyDown);
  }

  /* =================================================================== çoklu TV yardımcıları */

  /** En az bir televizyon açık mı? */
  get powerOn() {
    return this.power.size > 0;
  }

  /** Ekranın baktığı yön (nx,nz) ve ekran genişliği boyunca eksen (tx,tz). */
  _axes(spot) {
    const a = spot.rotY;
    return { nx: Math.sin(a), nz: Math.cos(a), tx: Math.cos(a), tz: -Math.sin(a) };
  }

  /** CSS3D ekran/perde düzleminin dünya konumu (ekran yüzeyinin normali boyunca offset kadar önü/gerisi). */
  _cssPos(spot, offset = CSS_BACK_OFFSET) {
    const { nx, nz } = this._axes(spot);
    return { x: spot.x - nx * offset, y: spot.y, z: spot.z - nz * offset };
  }

  focusedSpot() {
    return (this.focusId && this.spotsById.get(this.focusId)) || null;
  }

  /** CSS3D ekran ve perde düzlemlerini verilen televizyona taşır. */
  _placeScreenOn(spot) {
    const a = this._axes(spot);
    const scale = spot.screenW / SCREEN_PX_W;
    const frameH = (SCREEN_PX_W * spot.screenH) / spot.screenW;
    // Çerçeve, TV'nin cam açıklığıyla aynı oranda. YouTube yüzeyi açıklığın
    // tamamını kaplayacak şekilde yatay/dikey ölçeklenir: video kırpılmaz, siyah
    // bant kalmaz; 16:9 olmayan CRT açıklığında görüntü açıklığa gerilir.
    this.screenEl.style.width = `${SCREEN_PX_W}px`;
    this.screenEl.style.height = `${frameH}px`;
    if (this.stageEl) {
      const scaleY = frameH / SCREEN_PX_H;
      this.stageEl.style.transform = `translate(-50%, -50%) scale(1, ${scaleY})`;
    }
    this.coverEl.style.width = `${SCREEN_PX_W}px`;
    this.coverEl.style.height = `${frameH}px`;
    const css = this._cssPos(spot, CSS_BACK_OFFSET);
    this.screenObj.scale.setScalar(scale);
    this.screenObj.position.set(css.x, css.y, css.z);
    this.screenObj.rotation.y = spot.rotY;
    this.screenWorldPos.set(css.x, css.y, css.z);
    const cov = this._cssPos(spot, CSS_COVER_OFFSET);
    this.coverObj.scale.setScalar(scale);
    this.coverObj.position.set(cov.x, cov.y, cov.z);
    this.coverObj.rotation.y = spot.rotY;
    this.screenSpotId = spot.id;
  }

  /* =================================================================== yakınlaştırma + düzen */

  _loadZoom() {
    let v = 1;
    try {
      const raw = window.localStorage?.getItem(ZOOM_STORAGE);
      if (raw !== null && raw !== undefined && raw !== '') v = Number(raw);
    } catch {
      /* yok say */
    }
    if (!Number.isFinite(v)) v = 1;
    return Math.round(Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, v)) * 100) / 100;
  }

  getZoom() {
    return this.zoom;
  }

  /** Kanepe/yatak modundaki yakınlaştırma çarpanı (1 = varsayılan). Game kameranın FOV'unu buna göre ayarlar. */
  setZoom(v) {
    if (!Number.isFinite(v)) return;
    const z = Math.round(Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, v)) * 100) / 100;
    const changed = z !== this.zoom;
    this.zoom = z;
    this._applyZoomUi();
    try {
      window.localStorage?.setItem(ZOOM_STORAGE, String(z));
    } catch {
      /* yok say */
    }
    if (changed) this.handlers.onZoom?.(z);
  }

  _applyZoomUi() {
    const range = this.el['tv-zoom-range'];
    if (range) range.value = String(this.zoom);
    const val = this.el['tv-zoom-val'];
    if (val) {
      const txt = (Math.round(this.zoom * 100) / 100).toFixed(2).replace(/0$/, '').replace('.', ',');
      val.textContent = `${txt}×`;
    }
  }

  _initLayout() {
    if (typeof ResizeObserver !== 'undefined') {
      this._layoutRO = new ResizeObserver(() => this._syncLayout());
      for (const id of ['tv-topbar', 'tv-panel', 'tv-side', 'tv-zoom']) {
        const node = this.el[id];
        if (node) this._layoutRO.observe(node);
      }
    }
    window.addEventListener('resize', () => this._syncLayout());
    this._syncLayout();
  }

  /**
   * Arayüz panelleri hiçbir pencere boyutunda üst üste binmesin: üst çubuk ve alt panelin
   * gerçek yükseklikleri ölçülüp yan panel ile yakınlaştırma menüsü aralarına yerleştirilir;
   * ortadaki mesaj kutusu da iki yan panelin arasında kalan alana sığdırılır.
   */
  _syncLayout() {
    const root = this.uiRoot;
    if (!root || root.classList.contains('hidden')) return;
    const topEl = this.el['tv-topbar'];
    const panelEl = this.el['tv-panel'];
    if (!topEl || !panelEl) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const gap = 12;
    const topR = topEl.getBoundingClientRect();
    const panelR = panelEl.getBoundingClientRect();
    if (topR.height === 0 || panelR.height === 0) return;
    const top = Math.round(topR.bottom + gap);
    const bottom = Math.max(0, Math.round(vh - panelR.top + gap));
    root.style.setProperty('--tv-top', `${top}px`);
    root.style.setProperty('--tv-bottom', `${bottom}px`);
    root.style.setProperty('--tv-msg-top', `${top}px`);

    const side = this.el['tv-side'];
    const sideCollapsed = !side || side.classList.contains('collapsed');
    const sideR = side && !sideCollapsed ? side.getBoundingClientRect() : null;
    const zoom = this.el['tv-zoom'];
    const zoomVisible = !!zoom && document.body.classList.contains('tv-sit');
    const zoomR = zoomVisible ? zoom.getBoundingClientRect() : null;

    let leftBound = 16;
    if (zoomR && zoomR.width > 0) leftBound = Math.max(leftBound, zoomR.right + gap);
    let rightBound = vw - 16;
    if (sideR && sideR.width > 0) rightBound = Math.min(rightBound, sideR.left - gap);

    const msg = this.el['tv-message'];
    if (msg) {
      const avail = Math.max(200, rightBound - leftBound);
      const w = Math.min(560, avail);
      const cx = Math.min(rightBound - w / 2, Math.max(leftBound + w / 2, vw / 2));
      msg.style.left = `${Math.round(cx)}px`;
      msg.style.width = `${Math.round(w)}px`;
      msg.style.maxWidth = 'none';
    }
  }

  /* =================================================================== DOM */

  _bindUi() {
    const root = this.uiRoot;
    const ids = [
      'tv-topbar', 'tv-now-title', 'tv-now-sub', 'tv-exit-hint', 'tv-message', 'tv-panel', 'tv-cur', 'tv-dur',
      'tv-progress', 'tv-prev', 'tv-back', 'tv-play', 'tv-fwd', 'tv-next', 'tv-mute', 'tv-volume', 'tv-volume-val',
      'tv-toggle-side', 'tv-power', 'tv-url', 'tv-play-url', 'tv-add-queue', 'tv-url-msg', 'tv-side',
      'tv-tab-queue', 'tv-tab-catalog', 'tv-queue', 'tv-catalog-note', 'tv-search-input', 'tv-genres', 'tv-results',
      'tv-net-badge', 'tv-zoom', 'tv-zoom-range', 'tv-zoom-val', 'tv-zoom-in', 'tv-zoom-out',
      'tv-hide-ui', 'tv-show-ui',
    ];
    for (const id of ids) {
      const node = root.querySelector(`#${id}`);
      if (node) this.el[id] = node;
    }
    this.progressEl = this.el['tv-progress'];
    this.progressFill = this.progressEl.querySelector('.tv-progress-fill');
    this.progressBuffer = this.progressEl.querySelector('.tv-progress-buffer');
    this.progressKnob = this.progressEl.querySelector('.tv-progress-knob');

    const on = (id, ev, fn) => this.el[id]?.addEventListener(ev, fn);
    on('tv-play', 'click', () => this.togglePlay());
    on('tv-prev', 'click', () => this.prev());
    on('tv-next', 'click', () => this.next());
    on('tv-back', 'click', () => this.seekBy(-10));
    on('tv-fwd', 'click', () => this.seekBy(10));
    on('tv-mute', 'click', () => this.toggleMute());
    on('tv-power', 'click', () => this.powerOffAndExit());
    on('tv-toggle-side', 'click', () => this.toggleSide());
    on('tv-hide-ui', 'click', () => this.setUiHidden(true));
    on('tv-show-ui', 'click', () => this.setUiHidden(false));
    on('tv-play-url', 'click', () => void this.playFromInput());
    on('tv-add-queue', 'click', () => void this.addFromInput());
    on('tv-url', 'keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        void this.playFromInput();
      }
    });
    on('tv-search-input', 'input', () => this.renderCatalog());
    on('tv-search-input', 'keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        this.renderCatalog();
      }
    });
    on('tv-volume', 'input', (e) => {
      const v = Number(e.target.value);
      this.setVolumeSetting(v);
    });
    on('tv-zoom-range', 'input', (e) => this.setZoom(Number(e.target.value)));
    on('tv-zoom-in', 'click', () => this.setZoom(this.zoom + ZOOM_STEP));
    on('tv-zoom-out', 'click', () => this.setZoom(this.zoom - ZOOM_STEP));
    on('tv-zoom-val', 'click', () => this.setZoom(1));

    root.querySelectorAll('.tv-side-tabs button').forEach((btn) => {
      btn.addEventListener('click', () => this.setTab(btn.dataset.tab === 'catalog' ? 'catalog' : 'queue'));
    });

    // --- ilerleme çubuğu (tıklama + sürükleme)
    const ratioFromEvent = (e) => {
      const r = this.progressEl.getBoundingClientRect();
      return Math.max(0, Math.min(1, (e.clientX - r.left) / Math.max(1, r.width)));
    };
    this.progressEl.addEventListener('pointerdown', (e) => {
      if (!this.ready()) return;
      this.dragging = true;
      this.progressEl.classList.add('dragging');
      try {
        this.progressEl.setPointerCapture(e.pointerId);
      } catch {
        /* yok say */
      }
      this.paintProgress(ratioFromEvent(e), ratioFromEvent(e));
    });
    this.progressEl.addEventListener('pointermove', (e) => {
      if (!this.dragging) return;
      const r = ratioFromEvent(e);
      this.paintProgress(r, r);
    });
    const endDrag = (e) => {
      if (!this.dragging) return;
      this.dragging = false;
      this.progressEl.classList.remove('dragging');
      const r = ratioFromEvent(e);
      const dur = this.ready() ? this.player.getDuration() : 0;
      if (dur > 0.5) {
        try {
          this.player.seekTo(r * dur, true);
        } catch {
          /* yok say */
        }
      }
      try {
        this.progressEl.releasePointerCapture(e.pointerId);
      } catch {
        /* yok say */
      }
    };
    this.progressEl.addEventListener('pointerup', endDrag);
    this.progressEl.addEventListener('pointercancel', () => {
      this.dragging = false;
      this.progressEl.classList.remove('dragging');
    });

    // Ses kaydırıcısını ayarla
    const slider = this.el['tv-volume'];
    if (slider) slider.value = String(Math.round(this.settings.data.tv));
    if (this.el['tv-volume-val']) this.el['tv-volume-val'].textContent = String(Math.round(this.settings.data.tv));

    this.buildGenres();
    this.renderCatalog();
    this.renderQueue();
    this.updateNowPlaying();
    this.updatePlayButton();
    this.updateMuteButton();
    this.syncNetBadge();
  }

  _injectIcons() {
    const set = (id, html) => {
      const node = this.el[id];
      if (node && !node.querySelector('svg')) node.innerHTML = html;
    };
    set('tv-prev', ICON.prev);
    set('tv-back', ICON.back);
    set('tv-play', ICON.play);
    set('tv-fwd', ICON.fwd);
    set('tv-next', ICON.next);
    set('tv-mute', ICON.volume);
    set('tv-toggle-side', ICON.side);
    set('tv-power', ICON.power);
  }

  _bindNetwork() {
    window.addEventListener('online', () => {
      this.online = true;
      const wasFailed = this.apiFailed;
      this.apiFailed = false;
      this.syncNetBadge();
      if (this.powerOn && this.isFocused() && (wasFailed || !this.ready())) this.activateScreen();
    });
    window.addEventListener('offline', () => {
      this.online = false;
      this.apiFailed = true;
      this.syncNetBadge();
      // Arayüz açıkken bağlantı koparsa uyarıyı hemen göster; oynatma akışı kesilirse
      // kullanıcı "Tekrar Dene" ile yeniden başlatabilir.
      if (this.powerOn && this.isFocused()) this._showOffline();
    });
  }

  syncNetBadge() {
    const badge = this.el['tv-net-badge'];
    if (!badge) return;
    const off = !this.online || this.apiFailed;
    badge.textContent = off ? tf('ui.tv.net.offline') : tf('ui.tv.net.online');
    badge.classList.toggle('offline', off);
  }

  setTab(tab) {
    this.activeTab = tab;
    this.uiRoot.querySelectorAll('.tv-side-tabs button').forEach((b) => {
      b.classList.toggle('active', b.dataset.tab === tab);
    });
    this.el['tv-tab-queue']?.classList.toggle('hidden', tab !== 'queue');
    this.el['tv-tab-catalog']?.classList.toggle('hidden', tab !== 'catalog');
    if (tab === 'catalog') this.renderCatalog();
  }

  toggleSide() {
    this.sideCollapsed = !this.sideCollapsed;
    this.el['tv-side']?.classList.toggle('collapsed', this.sideCollapsed);
    this.el['tv-toggle-side']?.classList.toggle('active', !this.sideCollapsed);
    this._syncLayout();
    window.setTimeout(() => this._syncLayout(), 320);
  }

  /** Tüm TV menülerini gizler/gösterir; gizliyken sadece ekran ve minik "Menüleri Göster" düğmesi kalır. */
  setUiHidden(hidden) {
    this.uiHidden = !!hidden;
    this.uiRoot?.classList.toggle('ui-hidden', this.uiHidden);
    document.body.classList.toggle('tv-ui-hidden', this.uiHidden);
    this.el['tv-show-ui']?.classList.toggle('hidden', !this.uiHidden);
    if (this.uiHidden) this.blurInputs();
    else this._syncLayout();
  }

  toggleUiHidden() {
    this.setUiHidden(!this.uiHidden);
  }

  /** Kanepe/yatak modundayken arayüzü sadeleştirmek için çağrılır. */
  setSitting(sitting) {
    document.body.classList.toggle('tv-sit', !!sitting);
    const hint = this.el['tv-exit-hint'];
    if (hint) {
      const onBed = this.focusedSpot()?.id === 'servant';
      hint.innerHTML = sitting
        ? tf(onBed ? 'ui.tv.exitHintBed' : 'ui.tv.exitHintSofa')
        : tf('ui.tv.exitHint');
    }
    window.requestAnimationFrame(() => this._syncLayout());
  }

  flashUrlMsg(text, warn = false) {
    const el = this.el['tv-url-msg'];
    if (!el) return;
    el.textContent = text;
    el.classList.toggle('warn', warn);
    el.classList.add('visible');
    window.clearTimeout(this.urlMsgTimer);
    this.urlMsgTimer = window.setTimeout(() => el.classList.remove('visible'), 4200);
  }

  /* =================================================================== CSS3D görünürlük */

  setSize(width, height) {
    this.cssRenderer.setSize(width, height);
  }

  getScreenWorldPos() {
    return { x: this.screenWorldPos.x, y: this.screenWorldPos.y, z: this.screenWorldPos.z };
  }

  /** Kamera verilen ekranın önünde mi (ekranın baktığı yönde, makul mesafe ve yanal aralıkta)? */
  _inFrontOf(spot, c) {
    const { nx, nz, tx, tz } = this._axes(spot);
    const dx = c.x - spot.x;
    const dz = c.z - spot.z;
    const front = dx * nx + dz * nz;
    const lateral = Math.abs(dx * tx + dz * tz);
    const dy = Math.abs(c.y - spot.y);
    const inside = c.x > -14.2 && c.x < 14.2 && c.z > -10.2 && c.z < 10.2;
    return inside && front > 0.2 && lateral < 3.4 && dy < 2.6;
  }

  /**
   * CSS3D katmanı: açık televizyonlardan kamera ekranın önündeyse ve arada duvar yoksa
   * ekran/perde düzlemleri o televizyona taşınır ve görünür olur. Katman gizlense bile
   * YouTube iframe'i DOM'dan kaldırılmaz; video başka odadayken oynamaya devam eder.
   */
  updateVisibility(camera, dt) {
    const c = camera.position;
    let best = null;
    let bestDist = Infinity;
    if (this.powerOn) {
      for (const spot of this.spots) {
        if (!this.power.has(spot.id)) continue;
        if (!this._inFrontOf(spot, c)) continue;
        const d = Math.hypot(c.x - spot.x, c.y - spot.y, c.z - spot.z);
        if (d < bestDist) {
          bestDist = d;
          best = spot;
        }
      }
    }

    let visible = false;
    if (best) {
      if (best.id !== this.visId) {
        this.visId = best.id;
        this.occlTimer = 0;
      }
      this.occlTimer -= dt;
      if (this.occlTimer <= 0) {
        this.occlTimer = 0.12;
        const target = this._tmpTarget || (this._tmpTarget = new THREE.Vector3());
        const css = this._cssPos(best, 0);
        target.set(css.x, css.y, css.z);
        this.occludedCache = this.handlers.isOccluded(c, target);
      }
      visible = !this.occludedCache;
    } else {
      this.visId = null;
      this.occludedCache = true;
    }

    if (visible) {
      if (this.screenSpotId !== best.id) this._placeScreenOn(best);
      this.visibleSpot = best;
    } else {
      this.visibleSpot = null;
    }
    if (visible !== this.layerShown) {
      this.layerShown = visible;
      this.layer.classList.toggle('is-hidden', !visible);
    }
    if (visible) {
      this.cssRenderer.render(this.cssScene, camera);
    }
  }

  /* =================================================================== 3B konumsal ses */

  updateSpatialAudio(dt, camera) {
    const c = camera.position;
    // Ses, kameraya en yakın açık televizyondan gelir.
    let src = null;
    let srcDist = Infinity;
    if (this.powerOn) {
      for (const spot of this.spots) {
        if (!this.power.has(spot.id)) continue;
        const d = Math.hypot(c.x - spot.x, c.y - spot.y, c.z - spot.z);
        if (d < srcDist) {
          srcDist = d;
          src = spot;
        }
      }
    }
    this.audioSpot = src;
    this.distToTv = src ? srcDist : 0;

    if (src) {
      if (this.visibleSpot?.id === src.id) {
        // görünen televizyon: görünürlük kontrolündeki tazecik örtü sonucunu kullan
        this._audioInFront = !this.occludedCache;
      } else if (!this._inFrontOf(src, c)) {
        // ekranın arkasında ya da alakasız bir açıda: ses boğuk gelir
        this._audioInFront = false;
      } else {
        // önünde ama görünürlük başka televizyonda: örtüyü ayrıca kontrol et
        if (this.audioOcclId !== src.id || (this.audioOcclTimer -= dt) <= 0) {
          this.audioOcclId = src.id;
          this.audioOcclTimer = 0.15;
          const css = this._cssPos(src, 0);
          const t = this._tmpTarget2 || (this._tmpTarget2 = new THREE.Vector3());
          t.set(css.x, css.y, css.z);
          this.audioOccluded = this.handlers.isOccluded(c, t);
        }
        this._audioInFront = !this.audioOccluded;
      }
    } else {
      this._audioInFront = false;
    }
    this.occludedForAudio = !this._audioInFront || !src;

    let target = 1;
    if (src) {
      target = (1 / (1 + Math.pow(srcDist / TV_NEAR_REF, TV_FALLOFF_EXP))) * TV_NEAR_NORM;
      if (this.occludedForAudio) target *= TV_OCCLUDED_FACTOR;
      target = Math.max(TV_MIN_ATTEN, Math.min(1, target));
    }
    this.attenTarget = target;
    const k = 1 - Math.exp(-dt * 3.4);
    this.attenCurrent += (target - this.attenCurrent) * k;
    if (Math.abs(this.attenCurrent - target) < 0.0005) this.attenCurrent = target;

    this.volTimer -= dt;
    if (this.volTimer <= 0) {
      this.volTimer = 0.12;
      this.applySpatialVolume();
    }
  }

  applySpatialVolume(force = false) {
    if (!this.player || !this.playerReady) return;
    const base = Math.max(0, Math.min(100, this.settings.data.tv));
    const factor = this.attenCurrent;
    let vol = base * factor;
    if (base > 0 && vol < 1) vol = 1;
    const v = Math.round(vol);
    if (!force && v === this.volumeApplied) return;
    this.volumeApplied = v;
    try {
      this.player.setVolume(v);
    } catch {
      /* yok say */
    }
  }

  getSpatialState() {
    const base = Math.max(0, Math.min(100, this.settings.data.tv));
    let playerVolume = -1;
    try {
      playerVolume = this.ready() && typeof this.player.getVolume === 'function' ? Number(this.player.getVolume()) : -1;
    } catch {
      playerVolume = -1;
    }
    return {
      distance: Number(this.distToTv.toFixed(3)),
      attenuation: Number(this.attenCurrent.toFixed(4)),
      attenuationTarget: Number(this.attenTarget.toFixed(4)),
      occluded: this.occludedForAudio ? 1 : 0,
      baseVolume: base,
      appliedVolume: this.volumeApplied,
      playerVolume,
      effectiveGain: Number((this.attenCurrent * (base / 100)).toFixed(4)),
    };
  }

  /* =================================================================== güç / giriş-çıkış */

  isPowerOn() {
    return this.powerOn;
  }

  isFocused() {
    return this.uiVisible;
  }

  /** Oyuncu TV'nin yanındayken [E] ile arayüzü açar; o televizyon kapalıysa gücünü açar. */
  enter(tvId = this.spots[0].id) {
    const spot = this.spotsById.get(tvId) || this.spots[0];
    this.focusId = spot.id;
    this.uiVisible = true;
    this.uiRoot.classList.remove('hidden');
    this.setUiHidden(false);
    this.el['tv-toggle-side']?.classList.add('active');
    this._syncLayout();
    window.requestAnimationFrame(() => this._syncLayout());
    if (!this.power.has(spot.id)) {
      this.power.add(spot.id);
      this.handlers.onPower(spot.id, true);
      this.activateScreen();
      return;
    }
    // Çevrimdışıysa (oynatıcı hazır olsa bile) oynatma istemi yerine bağlantı uyarısını göster
    if (!this.online || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
      this.activateScreen();
      return;
    }
    if (!this.ready()) {
      this.activateScreen();
      return;
    }
    if (this.playerState === YT_UNSTARTED || this.playerState === YT_CUED || this.playerState === YT_PAUSED) {
      this.showPlayPrompt();
    } else {
      this.hideMessage();
    }
    this.volumeApplied = -1;
    this.applySpatialVolume(true);
  }

  /** Arayüzü kapat (güç açık kalır, video arka planda devam eder). */
  exit() {
    if (!this.uiVisible) return;
    this.uiVisible = false;
    this.setUiHidden(false);
    this.uiRoot.classList.add('hidden');
    this.hideMessage();
    this.blurInputs();
    this.handlers.onExit?.();
    this.focusId = null;
  }

  /** Arayüzü sessizce kapat (oyun duraklatılırken / ölümde / menüye dönerken). */
  exitQuiet() {
    if (!this.uiVisible) return;
    this.uiVisible = false;
    this.setUiHidden(false);
    this.uiRoot.classList.add('hidden');
    this.hideMessage();
    this.blurInputs();
    this.focusId = null;
  }

  powerOffAndExit() {
    if (this.focusId) this.setPower(false, this.focusId);
    this.exit();
  }

  /**
   * Bir televizyonun gücünü açar/kapatır. Bütün televizyonlar aynı YouTube oynatıcısını
   * (ev yayınını) paylaşır: son açık televizyon kapanınca oynatıcı durur.
   */
  setPower(on, tvId = this.focusId || this.spots[0].id) {
    const spot = this.spotsById.get(tvId);
    if (!spot) return;
    const was = this.power.has(spot.id);
    if (was === on) return;
    if (on) this.power.add(spot.id);
    else this.power.delete(spot.id);
    this.handlers.onPower(spot.id, on);
    if (!this.powerOn) {
      window.clearTimeout(this.endTimer);
      if (this.ready()) {
        try {
          this.player.stopVideo();
        } catch {
          /* yok say */
        }
      }
      this.playerState = YT_UNSTARTED;
      this.hideMessage();
      this.layer.classList.add('is-hidden');
      this.layerShown = false;
      this.visibleSpot = null;
      this.visId = null;
      this.setFallback(true, tf('tv.fallback.signal'), 'tv.fallback.signal');
      // Arayüz kapalıyken göstergeyi hemen sıfırla (tick kapalıyken çalışmaz)
      this.paintProgress(0, 0);
      if (this.el['tv-cur']) this.el['tv-cur'].textContent = '0:00';
      if (this.el['tv-dur']) this.el['tv-dur'].textContent = '0:00';
      this.updateNowPlaying();
      this.updatePlayButton();
      this.updateMuteButton();
    } else if (on) {
      this.activateScreen();
    }
  }

  /** Ekranı hazırlar: API'yi yükler, oynatıcıyı oluşturur ve mevcut videoyu hazırlar. */
  activateScreen() {
    if (!this.powerOn) return;
    if (this.currentItem === null) {
      this.currentIndex = Math.max(0, Math.min(this.queue.length - 1, this.currentIndex));
      this.currentItem = this.queue[this.currentIndex] ?? null;
    }
    // İnternet yoksa (oynatıcı önceden hazırlanmış olsa bile) beklemeden açık uyarı göster
    if (!this.online || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
      this.online = false;
      this.apiFailed = true;
      this.syncNetBadge();
      this._showOffline();
      return;
    }
    if (!this.ready()) {
      this.setFallback(true, tf('tv.fallback.connecting'), 'tv.fallback.connecting');
      this.ensurePlayer().catch((err) => {
        console.warn('[TV] YouTube oynatıcısı hazırlanamadı:', err);
        this.apiFailed = true;
        this.syncNetBadge();
        this._showOffline();
      });
      return;
    }
    if (this.currentItem) {
      this.cueOrLoad(this.currentItem.id, this.playerState === YT_PLAYING || this.playerState === YT_BUFFERING);
    }
  }

  _showOffline() {
    this.setFallback(true, tf('tv.fallback.noNet'), 'tv.fallback.noNet');
    this.showMessage(
      `<strong>${tf('tv.offline.title')}</strong>${tf('tv.offline.body')}`,
      [
        {
          label: tf('tv.retry'),
          kind: 'primary',
          onClick: () => {
            this.apiFailed = false;
            this.online = navigator.onLine !== false;
            this.syncNetBadge();
            this.activateScreen();
          },
        },
      ],
      0,
    );
  }

  loadApi() {
    if (this.apiReady && this.yt) return Promise.resolve();
    if (window.YT && window.YT.Player) {
      this.yt = window.YT;
      this.apiReady = true;
      return Promise.resolve();
    }
    if (!this.apiPromise) {
      this.apiPromise = new Promise((resolve, reject) => {
        const prev = window.onYouTubeIframeAPIReady;
        window.onYouTubeIframeAPIReady = () => {
          try {
            prev?.();
          } catch {
            /* yok say */
          }
          if (window.YT && window.YT.Player) {
            this.yt = window.YT;
            this.apiReady = true;
            resolve();
          } else {
            reject(new Error('YouTube API nesnesi bulunamadı'));
          }
        };
        const tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        tag.async = true;
        tag.onerror = () => reject(new Error('YouTube IFrame API betiği yüklenemedi'));
        document.head.appendChild(tag);
        window.setTimeout(() => {
          if (!this.apiReady) reject(new Error('YouTube IFrame API zaman aşımına uğradı'));
        }, 12000);
      }).catch((err) => {
        this.apiPromise = null;
        throw err;
      });
    }
    return this.apiPromise;
  }

  async ensurePlayer() {
    await this.loadApi();
    if (this.playerReady && this.player) return;
    if (this.playerCreating) return;
    this.playerCreating = true;
    const YT = this.yt ?? window.YT;
    if (!YT) {
      this.playerCreating = false;
      throw new Error('YouTube API yok');
    }
    const host = document.getElementById('yt-player');
    if (!host) {
      this.playerCreating = false;
      throw new Error('yt-player kabı yok');
    }
    try {
      await new Promise((resolve, reject) => {
        let settled = false;
        const timer = window.setTimeout(() => {
          if (!settled) {
            settled = true;
            this.playerCreating = false;
            reject(new Error('YouTube oynatıcısı başlamadı'));
          }
        }, 14000);
        try {
          this.player = new YT.Player(host, {
            width: String(SCREEN_PX_W),
            height: String(SCREEN_PX_H),
            playerVars: {
              controls: 0,
              modestbranding: 1,
              rel: 0,
              disablekb: 1,
              fs: 0,
              playsinline: 1,
              iv_load_policy: 3,
              enablejsapi: 1,
              host: 'https://www.youtube.com',
              origin: window.location.origin,
            },
            events: {
              onReady: () => {
                this.playerReady = true;
                this.apiFailed = false;
                this.syncNetBadge();
                this.applyVolume();
                settled = true;
                window.clearTimeout(timer);
                resolve();
                if (this.pendingCue) {
                  const p = this.pendingCue;
                  this.pendingCue = null;
                  this.cueOrLoad(p.id, p.autoplay);
                } else if (this.powerOn) {
                  this.activateScreen();
                }
              },
              onStateChange: (e) => this.onPlayerState(e.data),
              onError: (e) => this.onPlayerError(e.data),
            },
          });
        } catch (err) {
          window.clearTimeout(timer);
          this.playerCreating = false;
          reject(err);
        }
      });
    } catch (err) {
      this.playerCreating = false;
      this.player = null;
      throw err;
    }
  }

  ready() {
    return !!(this.player && this.playerReady);
  }

  cueOrLoad(videoId, autoplay) {
    this.updateNowPlaying();
    if (!this.ready()) {
      this.pendingCue = { id: videoId, autoplay };
      return;
    }
    window.clearTimeout(this.endTimer);
    this.hideMessage();
    try {
      if (autoplay) {
        this.player.loadVideoById(videoId);
        window.setTimeout(() => {
          if (this.powerOn && this.currentItem?.id === videoId && (this.playerState === YT_UNSTARTED || this.playerState === YT_CUED || this.playerState === YT_PAUSED)) {
            this.showPlayPrompt();
          }
        }, 900);
      } else {
        this.player.cueVideoById(videoId);
      }
    } catch (err) {
      console.warn('[TV] Video yüklenemedi', err);
    }
  }

  /* =================================================================== oynatıcı olayları */

  onPlayerState(state) {
    // Televizyon kapalıyken (ör. kapatınca durdurulan oynatıcıdan gelen) durum değişimleri
    // bekleme perdesini ("SİNYAL BEKLENİYOR") ezmesin.
    if (!this.powerOn) return;
    this.playerState = state;
    if (state === YT_PLAYING) {
      this.hideMessage();
      this.setFallback(false);
      window.clearTimeout(this.endTimer);
      if (this.currentItem) {
        const id = this.currentItem.id;
        if (!this.watched.has(id)) {
          this.watched.add(id);
          try {
            this.handlers.onWatched?.(id);
          } catch {
            /* yok say */
          }
        }
      }
    } else if (state === YT_CUED) {
      this.setFallback(false);
      if (this.uiVisible) this.showPlayPrompt();
    } else if (state === YT_ENDED) {
      this.setFallback(true, tf('tv.fallback.ended'), 'tv.fallback.ended');
      window.clearTimeout(this.endTimer);
      this.endTimer = window.setTimeout(() => {
        if (this.powerOn && this.playerState === YT_ENDED) this.next(true);
      }, 1200);
    } else if (state === YT_BUFFERING) {
      this.setFallback(false);
    } else if (state === YT_PAUSED) {
      this.setFallback(false);
    }
    this.updateNowPlaying();
    this.updatePlayButton();
  }

  onPlayerError(code) {
    console.warn('[TV] YouTube oynatıcı hatası:', code);
    if (!this.powerOn) return;
    this.playerState = YT_UNSTARTED;
    let title = tf('tv.err.title');
    let detail = tf('tv.err.unknown');
    if (code === 2) detail = tf('tv.err.invalid');
    else if (code === 5) detail = tf('tv.err.html5');
    else if (code === 100) detail = tf('tv.err.removed');
    else if (code === 101 || code === 150) {
      title = tf('tv.err.embedTitle');
      detail = tf('tv.err.embedBody');
    }
    this.setFallback(true, tf('tv.fallback.noSignal'), 'tv.fallback.noSignal');
    this.showMessage(`<strong>${title}</strong>${detail}`, [
      { label: tf('tv.nextVideo'), kind: 'primary', onClick: () => this.next(true) },
      { label: tf('tv.retryConn'), kind: 'ghost', onClick: () => this.blurInputs() },
    ], 0);
  }

  /* =================================================================== oynatma kontrolleri */

  togglePlay() {
    if (!this.powerOn) return;
    if (!this.ready()) {
      this.activateScreen();
      return;
    }
    const st = this.playerState;
    if (st === YT_PLAYING || st === YT_BUFFERING) {
      this.playToken++;
      window.clearTimeout(this.playRetryTimer);
      try {
        this.player.pauseVideo();
      } catch {
        /* yok say */
      }
    } else if (st === YT_CUED || st === YT_PAUSED || st === YT_UNSTARTED || st === YT_ENDED) {
      try {
        if (st === YT_ENDED) this.player.seekTo(0, true);
        this.player.playVideo();
      } catch {
        /* yok say */
      }
      window.clearTimeout(this.msgTimer);
      window.clearTimeout(this.playRetryTimer);
      const token = ++this.playToken;
      this.playRetryTimer = window.setTimeout(() => {
        if (token !== this.playToken) return;
        if (!this.powerOn || !this.ready()) return;
        if (this.playerState === YT_UNSTARTED || this.playerState === YT_CUED || this.playerState === YT_PAUSED) {
          try {
            this.player.playVideo();
          } catch {
            /* yok say */
          }
        }
        this.updatePlayButton();
      }, 900);
      window.setTimeout(() => this.updatePlayButton(), 350);
    }
  }

  seekBy(delta) {
    if (!this.ready()) return;
    try {
      const dur = this.player.getDuration();
      if (!dur || !isFinite(dur)) return;
      const t = Math.max(0, Math.min(dur - 0.2, this.player.getCurrentTime() + delta));
      this.player.seekTo(t, true);
      this.flashPlayerNotice(delta > 0 ? `+${delta} sn` : `${delta} sn`);
    } catch {
      /* yok say */
    }
  }

  flashPlayerNotice(text) {
    const sub = this.el['tv-now-sub'];
    if (!sub) return;
    const old = sub.textContent;
    sub.textContent = text;
    window.setTimeout(() => {
      if (sub.textContent === text) sub.textContent = old ?? '';
      this.updateNowPlaying();
    }, 650);
  }

  next(auto = false) {
    if (this.queue.length === 0) return;
    const wasPlaying = auto || this.playerState === YT_PLAYING || this.playerState === YT_BUFFERING;
    this.currentIndex = (this.currentIndex + 1) % this.queue.length;
    this.currentItem = this.queue[this.currentIndex];
    this.playerState = wasPlaying ? YT_BUFFERING : YT_UNSTARTED;
    this.renderQueue();
    this.cueOrLoad(this.currentItem.id, wasPlaying);
    if (!wasPlaying) this.showPlayPrompt();
  }

  prev() {
    if (this.queue.length === 0) return;
    if (this.ready()) {
      try {
        if (this.player.getCurrentTime() > 5) {
          this.player.seekTo(0, true);
          return;
        }
      } catch {
        /* yok say */
      }
    }
    const wasPlaying = this.playerState === YT_PLAYING || this.playerState === YT_BUFFERING;
    this.currentIndex = (this.currentIndex - 1 + this.queue.length) % this.queue.length;
    this.currentItem = this.queue[this.currentIndex];
    this.playerState = wasPlaying ? YT_BUFFERING : YT_UNSTARTED;
    this.renderQueue();
    this.cueOrLoad(this.currentItem.id, wasPlaying);
    if (!wasPlaying) this.showPlayPrompt();
  }

  playIndex(index, autoplay = true) {
    if (index < 0 || index >= this.queue.length) return;
    this.currentIndex = index;
    this.currentItem = this.queue[index];
    this.playerState = autoplay ? YT_BUFFERING : YT_UNSTARTED;
    this.hideMessage();
    this.renderQueue();
    this.cueOrLoad(this.currentItem.id, autoplay);
    if (!autoplay) this.showPlayPrompt();
  }

  removeFromQueue(index) {
    if (index < 0 || index >= this.queue.length) return;
    const removingCurrent = index === this.currentIndex;
    this.queue.splice(index, 1);
    if (this.queue.length === 0) {
      this.queue = DEFAULT_PLAYLIST.map((p) => ({ ...p }));
      this.currentIndex = 0;
      this.currentItem = this.queue[0];
      if (this.ready()) {
        try {
          this.player.stopVideo();
        } catch {
          /* yok say */
        }
      }
      this.playerState = YT_UNSTARTED;
      this.flashUrlMsg(tf('tv.msg.emptyList'));
      this.renderQueue();
      this.updateNowPlaying();
      return;
    }
    if (index < this.currentIndex) {
      this.currentIndex--;
    } else if (removingCurrent) {
      this.currentIndex = Math.min(this.currentIndex, this.queue.length - 1);
      this.currentItem = this.queue[this.currentIndex];
      const wasPlaying = this.playerState === YT_PLAYING || this.playerState === YT_BUFFERING;
      this.cueOrLoad(this.currentItem.id, wasPlaying);
    }
    this.renderQueue();
    this.updateNowPlaying();
  }

  addItem(item) {
    this.queue.push(item);
    this.renderQueue();
    return this.queue.length - 1;
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.ready()) {
      try {
        if (this.muted) this.player.mute();
        else {
          this.player.unMute();
          this.volumeApplied = -1;
          this.applySpatialVolume(true);
        }
      } catch {
        /* yok say */
      }
    }
    this.updateMuteButton();
  }

  setVolumeSetting(v) {
    const val = Math.max(0, Math.min(100, Math.round(v)));
    this.settings.set('tv', val);
    if (this.ready()) {
      try {
        if (val > 0 && this.muted) {
          this.muted = false;
          this.player.unMute();
          this.updateMuteButton();
        }
      } catch {
        /* yok say */
      }
      this.volumeApplied = -1;
      this.applySpatialVolume(true);
    }
    if (this.el['tv-volume-val']) this.el['tv-volume-val'].textContent = String(val);
    const slider = this.el['tv-volume'];
    if (slider && document.activeElement !== slider) slider.value = String(val);
  }

  applyVolume() {
    const v = Math.round(this.settings.data.tv);
    const slider = this.el['tv-volume'];
    if (slider && document.activeElement !== slider) slider.value = String(v);
    const lbl = this.el['tv-volume-val'];
    if (lbl) lbl.textContent = String(v);
    if (this.ready()) {
      this.volumeApplied = -1;
      this.applySpatialVolume(true);
    }
  }

  /* =================================================================== bağlantı / kimlik çözümleme */

  static parseVideoId(raw) {
    const input = String(raw ?? '').trim();
    if (!input) return null;
    let id = null;
    if (/^[A-Za-z0-9_-]{11}$/.test(input)) {
      id = input;
    } else {
      let url = null;
      try {
        url = new URL(input.includes('://') ? input : `https://${input}`);
      } catch {
        return null;
      }
      const host = url.hostname.replace(/^www\.|^m\./, '').toLowerCase();
      if (host === 'youtu.be') {
        const seg = url.pathname.split('/').filter(Boolean)[0];
        if (seg) id = seg;
      } else if (host === 'youtube.com' || host === 'music.youtube.com' || host === 'youtube-nocookie.com') {
        if (url.pathname === '/watch') {
          id = url.searchParams.get('v');
        } else {
          const m = url.pathname.match(/^\/(?:shorts|embed|live|v)\/([^/?#]+)/);
          if (m) id = m[1];
        }
      } else {
        return null;
      }
    }
    return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
  }

  async fetchOEmbed(id) {
    const ctrl = new AbortController();
    const timer = window.setTimeout(() => ctrl.abort(), 6000);
    try {
      const res = await fetch(`https://www.youtube.com/oembed?url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}&format=json`, {
        signal: ctrl.signal,
      });
      if (!res.ok) return null;
      const data = await res.json();
      if (!data.title) return null;
      return { title: data.title, author: data.author_name ?? 'YouTube' };
    } catch {
      return null;
    } finally {
      window.clearTimeout(timer);
    }
  }

  async playFromInput() {
    const input = this.el['tv-url'];
    if (!input) return;
    const raw = input.value;
    if (!raw.trim()) {
      this.flashUrlMsg(tf('tv.msg.pasteUrl'), true);
      input.focus();
      return;
    }
    const id = TVSystem.parseVideoId(raw);
    if (!id) {
      this.flashUrlMsg(tf('tv.msg.badUrl'), true);
      return;
    }
    const existing = this.queue.findIndex((q) => q.id === id);
    if (existing >= 0) {
      input.value = '';
      this.flashUrlMsg(tf('tv.msg.playingFromList', this.queue[existing].title));
      this.playIndex(existing, true);
      return;
    }
    this.flashUrlMsg(tf('tv.msg.fetching'));
    const meta = await this.fetchOEmbed(id);
    const item = {
      id,
      title: meta?.title ?? tf('tv.ytVideo', id),
      sub: meta?.author ?? tf('tv.sub.added'),
    };
    const idx = this.addItem(item);
    input.value = '';
    this.flashUrlMsg(tf('tv.msg.playing', item.title));
    this.playIndex(idx, true);
  }

  async addFromInput() {
    const input = this.el['tv-url'];
    if (!input) return;
    const raw = input.value;
    if (!raw.trim()) {
      this.flashUrlMsg(tf('tv.msg.addQueueEmpty'), true);
      input.focus();
      return;
    }
    const id = TVSystem.parseVideoId(raw);
    if (!id) {
      this.flashUrlMsg(tf('tv.msg.badUrl'), true);
      return;
    }
    if (this.queue.some((q) => q.id === id)) {
      this.flashUrlMsg(tf('tv.msg.alreadyInQueue'));
      return;
    }
    this.flashUrlMsg(tf('tv.msg.fetching'));
    const meta = await this.fetchOEmbed(id);
    const item = {
      id,
      title: meta?.title ?? tf('tv.ytVideo', id),
      sub: meta?.author ?? tf('tv.sub.added'),
    };
    this.addItem(item);
    input.value = '';
    this.flashUrlMsg(tf('tv.msg.addedToQueue', item.title, this.queue.length));
  }

  /* =================================================================== katalog */

  buildGenres() {
    const wrap = this.el['tv-genres'];
    if (!wrap) return;
    wrap.innerHTML = '';
    for (const g of ['', ...TV_CATALOG_GENRES]) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tv-genre' + (g === this.catalogGenre ? ' active' : '');
      btn.textContent = g === '' ? tf('ui.tv.genreAll') : g;
      btn.addEventListener('click', () => {
        this.catalogGenre = g;
        this.buildGenres();
        this.renderCatalog();
      });
      wrap.appendChild(btn);
    }
  }

  trLower(s) {
    return String(s).toLocaleLowerCase('tr-TR');
  }

  renderCatalog() {
    const list = this.el['tv-results'];
    if (!list) return;
    const raw = (this.el['tv-search-input']?.value ?? '').trim();
    const terms = raw ? this.trLower(raw).split(/\s+/).filter(Boolean) : [];
    this.results = TV_CATALOG.filter((it) => {
      if (this.catalogGenre && it.genre !== this.catalogGenre) return false;
      if (terms.length === 0) return true;
      const hay = this.trLower(`${it.title} ${it.sub} ${it.genre ?? ''}`);
      return terms.every((t) => hay.includes(t));
    });
    list.innerHTML = '';
    if (this.results.length === 0) {
      const li = document.createElement('li');
      li.className = 'tv-empty';
      li.textContent = tf('tv.catalog.empty');
      list.appendChild(li);
      return;
    }
    for (const r of this.results) {
      const li = document.createElement('li');
      li.className = 'tv-result-item';
      li.dataset.id = r.id;
      const body = document.createElement('div');
      body.className = 'tv-q-body';
      const t = document.createElement('div');
      t.className = 'tv-q-title';
      t.textContent = r.title;
      const sub = document.createElement('div');
      sub.className = 'tv-q-sub';
      sub.textContent = r.genre ? `${r.sub} · ${r.genre}` : r.sub;
      body.append(t, sub);
      const playBtn = document.createElement('button');
      playBtn.type = 'button';
      playBtn.className = 'tv-q-remove';
      playBtn.title = tf('tv.catalog.play');
      playBtn.setAttribute('aria-label', tf('tv.catalog.playAria'));
      playBtn.innerHTML = ICON.play;
      playBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.playCatalogItem(r);
      });
      const addBtn = document.createElement('button');
      addBtn.type = 'button';
      addBtn.className = 'tv-q-remove';
      addBtn.title = tf('tv.catalog.add');
      addBtn.setAttribute('aria-label', tf('tv.catalog.add'));
      addBtn.innerHTML = ICON.plus;
      addBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (this.queue.some((q) => q.id === r.id)) {
          this.flashUrlMsg(tf('tv.msg.alreadyInQueue'));
          return;
        }
        this.addItem({ id: r.id, title: r.title, sub: r.sub });
        this.flashUrlMsg(tf('tv.msg.addedSimple', r.title));
      });
      li.append(body, addBtn, playBtn);
      li.addEventListener('click', () => this.playCatalogItem(r));
      list.appendChild(li);
    }
  }

  playCatalogItem(r) {
    const existing = this.queue.findIndex((q) => q.id === r.id);
    if (existing >= 0) {
      this.playIndex(existing, true);
      return;
    }
    const idx = this.addItem({ id: r.id, title: r.title, sub: r.sub });
    this.playIndex(idx, true);
  }

  /* =================================================================== listeleme / arayüz */

  renderQueue() {
    const list = this.el['tv-queue'];
    if (!list) return;
    list.innerHTML = '';
    this.queue.forEach((item, i) => {
      const li = document.createElement('li');
      li.className = 'tv-queue-item' + (i === this.currentIndex ? ' playing' : '');
      li.dataset.index = String(i);

      const idx = document.createElement('span');
      idx.className = 'tv-q-index';
      idx.textContent = i === this.currentIndex && this.playerState === YT_PLAYING ? '▶' : String(i + 1);

      const body = document.createElement('div');
      body.className = 'tv-q-body';
      const title = document.createElement('div');
      title.className = 'tv-q-title';
      title.textContent = item.title;
      const sub = document.createElement('div');
      sub.className = 'tv-q-sub';
      sub.textContent = item.sub;
      body.append(title, sub);

      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'tv-q-remove';
      remove.title = tf('tv.queue.remove');
      remove.setAttribute('aria-label', tf('tv.queue.remove'));
      remove.textContent = '×';
      remove.addEventListener('click', (e) => {
        e.stopPropagation();
        this.removeFromQueue(i);
      });

      li.append(idx, body, remove);
      li.addEventListener('click', () => this.playIndex(i, true));
      list.appendChild(li);
    });
  }

  /** Dil değişince TV arayüzü metinlerini yeniden üretir. */
  refreshLanguage() {
    if (this.fallbackKey && this.coverEl?.classList.contains('is-fallback')) {
      this.setFallback(true, tf(this.fallbackKey), this.fallbackKey);
    } else {
      this.fallbackText.textContent = tf('tv.fallback.signal');
    }
    this.syncNetBadge();
    this.buildGenres();
    this.renderCatalog();
    this.renderQueue();
    this.updateNowPlaying();
    this.updatePlayButton();
    this.updateMuteButton();
    const hint = this.el['tv-exit-hint'];
    if (hint) {
      const onBed = this.focusedSpot()?.id === 'servant';
      hint.innerHTML = document.body.classList.contains('tv-sit')
        ? tf(onBed ? 'ui.tv.exitHintBed' : 'ui.tv.exitHintSofa')
        : tf('ui.tv.exitHint');
    }
  }

  updateNowPlaying() {
    const title = this.el['tv-now-title'];
    const sub = this.el['tv-now-sub'];
    if (!title || !sub) return;
    const item = this.currentItem ?? this.queue[this.currentIndex] ?? null;
    title.textContent = item ? item.title : tf('ui.tv.nowDefault');
    let status = tf('tv.status.waiting');
    if (this.playerState === YT_PLAYING) status = tf('tv.status.playing');
    else if (this.playerState === YT_BUFFERING) status = tf('tv.status.buffering');
    else if (this.playerState === YT_PAUSED) status = tf('tv.status.paused');
    else if (this.playerState === YT_CUED) status = tf('tv.status.cued');
    else if (this.playerState === YT_ENDED) status = tf('tv.status.ended');
    else if (this.powerOn) status = this.online && !this.apiFailed ? tf('tv.status.connecting') : tf('tv.status.offline');
    else status = tf('tv.status.off');
    const count = this.queue.length > 0 ? `${Math.min(this.currentIndex + 1, this.queue.length)} / ${this.queue.length}` : '';
    sub.textContent = count ? `${status} · ${count}` : status;
  }

  updatePlayButton() {
    const btn = this.el['tv-play'];
    if (!btn) return;
    const playing = this.playerState === YT_PLAYING || this.playerState === YT_BUFFERING;
    btn.innerHTML = playing ? ICON.pause : ICON.play;
    btn.title = playing ? tf('tv.play.pauseTitle') : tf('tv.play.playTitle');
    const queue = this.el['tv-queue'];
    if (queue) {
      queue.querySelectorAll('.tv-queue-item').forEach((li, i) => {
        li.classList.toggle('playing', i === this.currentIndex);
        const idx = li.querySelector('.tv-q-index');
        if (idx) idx.textContent = i === this.currentIndex && playing ? '▶' : String(i + 1);
      });
    }
  }

  updateMuteButton() {
    const btn = this.el['tv-mute'];
    if (!btn) return;
    btn.innerHTML = this.muted ? ICON.mute : ICON.volume;
    btn.classList.toggle('active', this.muted);
    btn.title = this.muted ? tf('tv.mute.unmute') : tf('tv.mute.mute');
  }

  /* =================================================================== mesajlar */

  showMessage(html, actions = [], autoHideMs = 0) {
    const box = this.el['tv-message'];
    if (!box) return;
    box.innerHTML = '';
    const content = document.createElement('div');
    content.innerHTML = html;
    box.appendChild(content);
    if (actions.length > 0) {
      const row = document.createElement('div');
      row.className = 'tv-msg-actions';
      for (const a of actions) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `tv-chip small${a.kind === 'ghost' ? ' ghost' : ''}`;
        btn.textContent = a.label;
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          a.onClick();
        });
        row.appendChild(btn);
      }
      box.appendChild(row);
    }
    box.classList.remove('hidden');
    this._syncLayout();
    window.requestAnimationFrame(() => this._syncLayout());
    window.clearTimeout(this.msgTimer);
    if (autoHideMs > 0) {
      this.msgTimer = window.setTimeout(() => this.hideMessage(), autoHideMs);
    }
  }

  showPlayPrompt() {
    const item = this.currentItem;
    if (!item || !this.uiVisible) return;
    const st = this.playerState;
    if (st === YT_PLAYING || st === YT_BUFFERING) return;
    this.showMessage(
      `<strong>${escapeHtml(item.title)}</strong>${escapeHtml(item.sub)}<br>${tf('tv.prompt.play')}`,
      [
        {
          label: tf('tv.prompt.playButton'),
          kind: 'primary',
          onClick: () => {
            this.hideMessage();
            this.togglePlay();
          },
        },
      ],
      0,
    );
  }

  hideMessage() {
    window.clearTimeout(this.msgTimer);
    this.el['tv-message']?.classList.add('hidden');
  }

  setFallback(show, text, key = null) {
    if (key) this.fallbackKey = key;
    this.fallbackText.textContent = text || this.fallbackText.textContent;
    this.screenEl.classList.toggle('is-fallback', show);
    this.coverEl.classList.toggle('is-fallback', show);
    const ui = this.coverUi || (this.coverUi = document.getElementById('tv-cover-ui'));
    if (ui) {
      ui.classList.toggle('is-on', show);
      if (text) {
        const t = document.getElementById('tv-cover-ui-text');
        if (t) t.textContent = text;
      }
    }
  }

  /**
   * Bekleme perdesini açık televizyonun ekran dört köşesinin izdüşümüne perspektif doğru
   * bir homografi (matrix3d) ile oturtur. Böylece yandan/eğik bakışta da perde ekranın
   * dörtgeniyle birebir çakışır; eksen hizalı bir kutuya sıkışıp dikey şerit gibi görünmez.
   */
  syncCoverUi(camera) {
    const ui = this.coverUi || (this.coverUi = document.getElementById('tv-cover-ui'));
    if (!ui || !ui.classList.contains('is-on') || !this.uiVisible || !camera) return;
    const spot = this.visibleSpot || this.focusedSpot() || this.audioSpot;
    if (!spot) return;
    const a = this._axes(spot);
    const baseW = COVER_BASE_W;
    const baseH = Math.round((baseW * spot.screenH * 100) / spot.screenW) / 100;
    ui.style.width = `${baseW}px`;
    ui.style.height = `${baseH}px`;
    const w = spot.screenW / 2;
    const h = spot.screenH / 2;
    const q = this._cssPos(spot, COVER_UI_OFFSET);
    camera.updateMatrixWorld();
    const inv = camera.matrixWorldInverse;
    const v = new THREE.Vector3();
    const dst = [];
    const pushCorner = (sx, sy) => {
      v.set(q.x + a.tx * sx * w, q.y + sy * h, q.z + a.tz * sx * w);
      // Kamera arkasında kalan köşe varsa perdeyi gizle
      if (v.clone().applyMatrix4(inv).z > -0.05) return false;
      v.project(camera);
      const px = (v.x * 0.5 + 0.5) * window.innerWidth;
      const py = (-v.y * 0.5 + 0.5) * window.innerHeight;
      if (!Number.isFinite(px) || !Number.isFinite(py)) return false;
      dst.push([px, py]);
      return true;
    };
    // Sıra: sol-üst, sağ-üst, sağ-alt, sol-alt
    if (!pushCorner(-1, 1) || !pushCorner(1, 1) || !pushCorner(1, -1) || !pushCorner(-1, -1)) {
      ui.style.visibility = 'hidden';
      return;
    }
    const m = solveRectHomography(baseW, baseH, dst);
    if (!m) {
      ui.style.visibility = 'hidden';
      return;
    }
    ui.style.visibility = '';
    // m = [h11,h12,h13,h21,h22,h23,h31,h32] → CSS matrix3d (sütun öncelikli)
    ui.style.transform = `matrix3d(${m[0]},${m[3]},0,${m[6]},${m[1]},${m[4]},0,${m[7]},0,0,1,0,${m[2]},${m[5]},0,1)`;
  }

  blurInputs() {
    const active = document.activeElement;
    if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA')) active.blur();
  }

  /* =================================================================== klavye */

  onKeyDown = (e) => {
    if (!this.uiVisible) return;
    const target = e.target;
    const typing = !!target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);
    if (typing) {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopImmediatePropagation();
        target.blur();
      }
      return;
    }
    const active = document.activeElement;
    if (active && active.tagName === 'BUTTON' && this.uiRoot.contains(active)) active.blur();
    switch (e.code) {
      case 'Space':
        e.preventDefault();
        e.stopImmediatePropagation();
        this.togglePlay();
        break;
      case 'ArrowLeft':
        e.preventDefault();
        e.stopImmediatePropagation();
        this.seekBy(-10);
        break;
      case 'ArrowRight':
        e.preventDefault();
        e.stopImmediatePropagation();
        this.seekBy(10);
        break;
      case 'ArrowUp':
        e.preventDefault();
        e.stopImmediatePropagation();
        this.setVolumeSetting(this.settings.data.tv + 5);
        break;
      case 'ArrowDown':
        e.preventDefault();
        e.stopImmediatePropagation();
        this.setVolumeSetting(this.settings.data.tv - 5);
        break;
      case 'KeyM':
        e.preventDefault();
        e.stopImmediatePropagation();
        this.toggleMute();
        break;
      case 'KeyH':
        e.preventDefault();
        e.stopImmediatePropagation();
        this.toggleUiHidden();
        break;
      case 'KeyE':
      case 'Escape':
        e.preventDefault();
        e.stopImmediatePropagation();
        this.exit();
        break;
      default:
        break;
    }
  };

  /* =================================================================== kare güncellemesi */

  tick(dt, camera) {
    this.updateVisibility(camera, dt);
    this.updateSpatialAudio(dt, camera);
    if (!this.uiVisible) return;
    this.syncCoverUi(camera);
    if (this.dragging) return;
    this.uiTimer -= dt;
    if (this.uiTimer > 0) return;
    this.uiTimer = 0.2;
    if (!this.powerOn) return;
    if (this.ready()) {
      try {
        const cur = this.player.getCurrentTime();
        const dur = this.player.getDuration();
        const frac = dur > 0.1 ? cur / dur : 0;
        let buf = frac;
        if (typeof this.player.getVideoLoadedFraction === 'function') {
          try {
            buf = Math.max(frac, Math.min(1, this.player.getVideoLoadedFraction()));
          } catch {
            buf = frac;
          }
        }
        this.paintProgress(frac, buf);
        if (this.el['tv-cur']) this.el['tv-cur'].textContent = fmtTime(cur);
        if (this.el['tv-dur']) this.el['tv-dur'].textContent = dur > 0.1 ? fmtTime(dur) : '0:00';
      } catch {
        /* oynatıcı henüz hazır değil */
      }
    }
    this.updateNowPlaying();
    this.updatePlayButton();
    this.updateMuteButton();
  }

  paintProgress(frac, buf) {
    const f = Math.max(0, Math.min(1, frac));
    const b = Math.max(f, Math.min(1, buf));
    if (this.progressFill) this.progressFill.style.width = `${(f * 100).toFixed(2)}%`;
    if (this.progressBuffer) this.progressBuffer.style.width = `${(b * 100).toFixed(2)}%`;
    if (this.progressKnob) this.progressKnob.style.left = `${(f * 100).toFixed(2)}%`;
  }

  getDebugState() {
    return {
      powerOn: this.powerOn,
      focused: this.uiVisible,
      online: this.online,
      apiReady: this.apiReady,
      playerReady: this.playerReady,
      playerCreating: this.playerCreating,
      playerState: this.playerState,
      currentIndex: this.currentIndex,
      currentItem: this.currentItem,
      queueLength: this.queue.length,
      catalogLength: TV_CATALOG.length,
      resultsLength: this.results.length,
      watched: [...this.watched],
      layerShown: this.layerShown,
      muted: this.muted,
      sitting: document.body.classList.contains('tv-sit'),
      uiHidden: this.uiHidden,
      zoom: this.zoom,
      focusSpot: this.focusId,
      visibleSpot: this.visibleSpot?.id ?? null,
      audioSpot: this.audioSpot?.id ?? null,
      screenSpot: this.screenSpotId ?? null,
      powered: [...this.power],
      screenWorldPos: { x: +this.screenWorldPos.x.toFixed(3), y: +this.screenWorldPos.y.toFixed(3), z: +this.screenWorldPos.z.toFixed(3) },
      ...this.getSpatialState(),
    };
  }

  destroy() {
    window.removeEventListener('keydown', this.onKeyDown);
    try {
      this.player?.destroy();
    } catch {
      /* yok say */
    }
  }
}
