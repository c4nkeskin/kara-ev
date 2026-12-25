/* eslint-disable no-console */
/**
 * Kara Ev · Electron ana süreci (Windows masaüstü uygulaması).
 *
 * Oyun `dist/` klasöründen, yalnızca 127.0.0.1'e bağlı yerel HTTP sunucusu üzerinden sunulur.
 * Neden file:// değil? YouTube IFrame API'si `origin` parametresi ve güvenli bağlam ister;
 * file:// altında origin "null" olur, YouTube oynatma / localStorage / işaretçi kilidi düzgün çalışmaz.
 *
 * Port sabittir (varsayılan 17917): böylece localStorage'daki ayarlar uygulamayı kapatıp
 * açtığında korunur (origin = şema + host + port).
 */
const { app, BrowserWindow, Menu, shell, session, ipcMain } = require('electron');
const { autoUpdater } = require('electron-updater');
const path = require('node:path');
const fs = require('node:fs');
const http = require('node:http');

const APP_NAME = 'Kara Ev';
const APP_ID = 'com.barisk.karaev';
const FIXED_PORT = 17917;
const DIST_DIR = path.join(__dirname, '..', 'dist');
const DEV_URL = process.env.VITE_DEV_SERVER_URL || '';
const UPDATE_URL_OVERRIDE = (process.env.KARA_EV_UPDATE_URL || '').trim();
const UPDATE_DISABLED = process.env.KARA_EV_DISABLE_UPDATE === '1';
const ICON_PATH = path.join(__dirname, '..', 'build', 'icon.ico');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json',
  '.bin': 'application/octet-stream',
  '.txt': 'text/plain; charset=utf-8',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.ogg': 'audio/ogg',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.txt': 'text/plain; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
};

app.setName(APP_NAME);
if (process.platform === 'win32') app.setAppUserModelId(APP_ID);

// --- Akıcılık / performans ayarları (pencere oluşturulmadan önce) ---
app.commandLine.appendSwitch('force_high_performance_gpu');
app.commandLine.appendSwitch('disable-background-timer-throttling');
app.commandLine.appendSwitch('disable-renderer-backgrounding');
app.commandLine.appendSwitch('disable-backgrounding-occluded-windows');

/** dist/ klasörünü yalnızca 127.0.0.1 üzerinde sunan küçük statik sunucu. */
function startStaticServer() {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      try {
        const url = new URL(req.url || '/', 'http://127.0.0.1');
        let rel = decodeURIComponent(url.pathname);
        if (!rel || rel === '/') rel = '/index.html';
        const target = path.normalize(path.join(DIST_DIR, rel));
        if (target !== DIST_DIR && !target.startsWith(DIST_DIR + path.sep)) {
          res.writeHead(403, { 'Content-Type': 'text/plain' });
          res.end('Yasak');
          return;
        }
        fs.stat(target, (err, st) => {
          if (err || !st.isFile()) {
            res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
            res.end('Bulunamadı');
            return;
          }
          const type = MIME[path.extname(target).toLowerCase()] || 'application/octet-stream';
          const headers = {
            'Content-Type': type,
            'Content-Length': st.size,
            'Cache-Control': 'no-cache',
            'X-Content-Type-Options': 'nosniff',
          };
          const range = req.headers.range;
          if (range) {
            const m = /^bytes=(\d*)-(\d*)$/.exec(range);
            if (m) {
              let start = m[1] ? parseInt(m[1], 10) : 0;
              let end = m[2] ? parseInt(m[2], 10) : st.size - 1;
              if (isNaN(start) || isNaN(end) || start > end || end >= st.size) {
                res.writeHead(416, { 'Content-Range': `bytes */${st.size}` });
                res.end();
                return;
              }
              res.writeHead(206, { ...headers, 'Content-Length': end - start + 1, 'Accept-Ranges': 'bytes', 'Content-Range': `bytes ${start}-${end}/${st.size}` });
              fs.createReadStream(target, { start, end }).pipe(res);
              return;
            }
          }
          res.writeHead(200, { ...headers, 'Accept-Ranges': 'bytes' });
          if (req.method === 'HEAD') {
            res.end();
            return;
          }
          fs.createReadStream(target).pipe(res);
        });
      } catch (err) {
        console.error('[server] istek hatası', err);
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Sunucu hatası');
      }
    });
    server.once('error', (err) => {
      if (err && err.code === 'EADDRINUSE') {
        server.once('error', reject);
        server.listen(0, '127.0.0.1', () => {
          const addr = server.address();
          resolve({ server, origin: `http://127.0.0.1:${addr.port}` });
        });
      } else {
        reject(err);
      }
    });
    server.listen(FIXED_PORT, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, origin: `http://127.0.0.1:${addr.port}` });
    });
  });
}

let serverOrigin = '';
let splashWindow = null;
let mainWindow = null;
let lastSplashStatus = { phase: 'checking', message: 'Güncelleme denetleniyor…', percent: null };

/* ================================================================ otomatik güncelleme
 * Güncelleme yalnızca uygulama açılırken, oyun penceresi gösterilmeden önce denetlenir.
 * Oyun açıldıktan sonra arka planda güncelleme denetimi/indirmesi yapılmaz; oyuncunun
 * oyunu güncelleme yüzünden kesilmez. Yeni sürüm varsa splash ekranında indirilir,
 * sessizce kurulur ve uygulama yeniden başlatılır.
 */

function updateLog(...args) {
  const text = args
    .map((a) => {
      if (typeof a === 'string') return a;
      if (a instanceof Error) return a.stack || a.message;
      try {
        return JSON.stringify(a);
      } catch {
        return String(a);
      }
    })
    .join(' ');
  const line = `[${new Date().toISOString()}] ${text}\n`;
  try {
    const dir = path.join(app.getPath('userData'), 'logs');
    fs.mkdirSync(dir, { recursive: true });
    fs.appendFileSync(path.join(dir, 'update.log'), line, 'utf8');
  } catch {
    /* günlük yazılamazsa sessizce devam et */
  }
  console.log('[güncelleme]', text);
}

function sendSplash(status) {
  lastSplashStatus = { currentVersion: app.getVersion(), ...lastSplashStatus, ...status };
  const win = splashWindow;
  if (!win || win.isDestroyed()) return;
  if (win.webContents.isDestroyed()) return;
  win.webContents.send('update:status', lastSplashStatus);
}

async function createSplashWindow() {
  splashWindow = new BrowserWindow({
    width: 580,
    height: 340,
    frame: false,
    resizable: false,
    maximizable: false,
    fullscreenable: false,
    center: true,
    show: false,
    backgroundColor: '#050505',
    title: APP_NAME,
    icon: fs.existsSync(ICON_PATH) ? ICON_PATH : undefined,
    webPreferences: {
      preload: path.join(__dirname, 'splash-preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false,
    },
  });
  splashWindow.setMenuBarVisibility(false);
  splashWindow.once('ready-to-show', () => {
    if (splashWindow && !splashWindow.isDestroyed()) {
      splashWindow.show();
      splashWindow.focus();
    }
  });
  splashWindow.on('closed', () => {
    splashWindow = null;
  });
  await splashWindow.loadFile(path.join(__dirname, 'splash.html'));
  if (splashWindow && !splashWindow.isDestroyed()) {
    sendSplash(lastSplashStatus);
    if (!splashWindow.isVisible()) {
      splashWindow.show();
      splashWindow.focus();
    }
  }
}

function configureAutoUpdater() {
  autoUpdater.autoDownload = false;
  autoUpdater.autoInstallOnAppQuit = false;
  autoUpdater.allowPrerelease = false;
  autoUpdater.disableWebInstaller = true;
  autoUpdater.logger = {
    info: (...a) => updateLog('info', ...a),
    warn: (...a) => updateLog('warn', ...a),
    error: (...a) => updateLog('error', ...a),
    debug: (...a) => updateLog('debug', ...a),
  };
  if (UPDATE_URL_OVERRIDE) {
    updateLog('test güncelleme adresi:', UPDATE_URL_OVERRIDE);
    autoUpdater.setFeedURL({ provider: 'generic', url: UPDATE_URL_OVERRIDE });
  }
}

/**
 * Uygulama açılışında güncellemeyi denetler.
 * Dönen değer: { action: 'continue' } ise oyun açılır; { action: 'install' } ise
 * güncelleme kuruluyor ve uygulama kendini yeniden başlatacak (oyun açılmaz).
 */
function checkAndApplyUpdate() {
  return new Promise((resolve) => {
    if (UPDATE_DISABLED) {
      updateLog('güncelleme denetimi devre dışı (KARA_EV_DISABLE_UPDATE=1)');
      resolve({ action: 'continue', reason: 'disabled' });
      return;
    }
    if (!app.isPackaged && !UPDATE_URL_OVERRIDE) {
      resolve({ action: 'continue', reason: 'unpackaged' });
      return;
    }

    configureAutoUpdater();

    let settled = false;
    let sawAvailable = false;
    let checkTimer = null;
    let downloadTimer = null;

    const cleanup = () => {
      if (checkTimer) clearTimeout(checkTimer);
      if (downloadTimer) clearTimeout(downloadTimer);
      autoUpdater.removeListener('checking-for-update', onChecking);
      autoUpdater.removeListener('update-available', onAvailable);
      autoUpdater.removeListener('update-not-available', onNotAvailable);
      autoUpdater.removeListener('download-progress', onProgress);
      autoUpdater.removeListener('update-downloaded', onDownloaded);
      autoUpdater.removeListener('error', onError);
    };

    const finish = (action, extra = {}) => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve({ action, ...extra });
    };

    const failOpen = (message, reason, delay = 1100) => {
      if (settled) return;
      sendSplash({ phase: 'error', message, percent: null });
      setTimeout(() => finish('continue', { reason }), delay);
    };

    function onChecking() {
      updateLog('güncelleme denetleniyor');
      sendSplash({ phase: 'checking', message: 'Güncelleme denetleniyor…', percent: null });
    }

    function onAvailable(info) {
      if (settled) return;
      sawAvailable = true;
      if (checkTimer) clearTimeout(checkTimer);
      updateLog('yeni sürüm bulundu:', info?.version || '?');
      sendSplash({
        phase: 'available',
        message: `Yeni sürüm bulundu: v${info?.version || '?'} · İndiriliyor…`,
        percent: 0,
        version: info?.version || '',
      });
      // büyük indirmelerde oyunun sonsuza kadar beklemesini önle
      downloadTimer = setTimeout(() => {
        updateLog('güncelleme indirme zaman aşımı');
        failOpen('Güncelleme indirilemedi. Oyun açılıyor…', 'download-timeout', 800);
      }, 10 * 60 * 1000);
      autoUpdater.downloadUpdate().catch((err) => {
        updateLog('indirme başlatılamadı:', err?.message || err);
        if (downloadTimer) clearTimeout(downloadTimer);
        failOpen('Güncelleme indirilemedi. Oyun açılıyor…', 'download-error');
      });
    }

    function onNotAvailable(info) {
      if (settled) return;
      if (checkTimer) clearTimeout(checkTimer);
      updateLog('oyun güncel:', info?.version || app.getVersion());
      sendSplash({ phase: 'up-to-date', message: 'Oyun güncel. Başlatılıyor…', percent: 100 });
      setTimeout(() => finish('continue', { reason: 'up-to-date' }), 600);
    }

    function onProgress(progress) {
      if (settled) return;
      const percent = Math.max(0, Math.min(100, Number(progress?.percent) || 0));
      sendSplash({
        phase: 'downloading',
        message: `Güncelleme indiriliyor… %${Math.round(percent)}`,
        percent,
        transferred: Number(progress?.transferred) || 0,
        total: Number(progress?.total) || 0,
      });
    }

    function onDownloaded(info) {
      if (settled) return;
      if (downloadTimer) clearTimeout(downloadTimer);
      updateLog('güncelleme indirildi:', info?.version || '?');
      sendSplash({
        phase: 'installing',
        message: 'Güncelleme indirildi. Kuruluyor…',
        percent: 100,
        version: info?.version || '',
      });
      setTimeout(() => {
        if (settled) return;
        updateLog('güncelleme kuruluyor, uygulama yeniden başlatılacak');
        finish('install', { version: info?.version || '' });
        try {
          // Sessiz kurulum: lisans anahtari bu bilgisayarda kayitli oldugu icin
          // anahtar sayfasi gosterilmeden guncelleme kurulur ve oyun yeniden acilir.
          autoUpdater.quitAndInstall(true, true);
        } catch (err) {
          updateLog('quitAndInstall hatası:', err?.message || err);
        }
      }, 900);
    }

    function onError(err) {
      if (settled) return;
      updateLog('güncelleme hatası:', err?.message || err);
      if (checkTimer) clearTimeout(checkTimer);
      if (downloadTimer) clearTimeout(downloadTimer);
      if (!sawAvailable) {
        failOpen('Güncelleme denetlenemedi. Oyun açılıyor…', 'check-error');
      } else {
        failOpen('Güncelleme kurulamadı. Oyun açılıyor…', 'update-error', 1400);
      }
    }

    autoUpdater.on('checking-for-update', onChecking);
    autoUpdater.on('update-available', onAvailable);
    autoUpdater.on('update-not-available', onNotAvailable);
    autoUpdater.on('download-progress', onProgress);
    autoUpdater.on('update-downloaded', onDownloaded);
    autoUpdater.on('error', onError);

    sendSplash({ phase: 'checking', message: 'Güncelleme denetleniyor…', percent: null });
    checkTimer = setTimeout(() => {
      if (settled) return;
      updateLog('güncelleme denetimi zaman aşımı');
      failOpen('Güncelleme sunucusuna ulaşılamadı. Oyun açılıyor…', 'check-timeout', 900);
    }, 10000);

    try {
      const p = autoUpdater.checkForUpdates();
      if (p && typeof p.catch === 'function') {
        p.catch((err) => onError(err));
      }
    } catch (err) {
      onError(err);
    }
  });
}

/* ================================================================ pencere durumu
 * Özel pencere çubuğu (frame: false) için simge durumu, maximize ve odak bilgisi.
 * Her istek, çağıran içeriğin penceresi üzerinde çalışır; başka pencerelere dokunmaz.
 */
function getWindowState(win) {
  if (!win || win.isDestroyed()) return null;
  return {
    maximized: win.isMaximized(),
    fullscreen: win.isFullScreen(),
    focused: win.isFocused(),
    minimized: win.isMinimized(),
  };
}

function pushWindowState(win) {
  if (!win || win.isDestroyed() || win.webContents.isDestroyed()) return;
  win.webContents.send('desktop:window-state', getWindowState(win));
}

function senderWindow(event) {
  const win = BrowserWindow.fromWebContents(event.sender);
  return win && !win.isDestroyed() ? win : null;
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 960,
    minHeight: 600,
    show: false,
    frame: false,
    thickFrame: true,
    hasShadow: true,
    backgroundColor: '#08080a',
    title: APP_NAME,
    autoHideMenuBar: true,
    icon: fs.existsSync(ICON_PATH) ? ICON_PATH : undefined,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      backgroundThrottling: false,
      spellcheck: false,
      autoplayPolicy: 'no-user-gesture-required',
    },
  });
  mainWindow = win;

  win.setMenuBarVisibility(false);
  win.setTitle(APP_NAME);
  if (typeof win.webContents.setBackgroundThrottling === 'function') win.webContents.setBackgroundThrottling(false);

  // Özel pencere çubuğu: durum değişimlerini (maximize, tam ekran, odak) sayfaya ile.
  for (const evt of ['maximize', 'unmaximize', 'minimize', 'restore', 'enter-full-screen', 'leave-full-screen', 'focus', 'blur']) {
    win.on(evt, () => pushWindowState(win));
  }
  win.webContents.on('did-finish-load', () => pushWindowState(win));

  win.once('ready-to-show', () => {
    if (splashWindow && !splashWindow.isDestroyed()) splashWindow.destroy();
    win.maximize();
    win.show();
    win.focus();
  });

  // F11: tam ekran, F12 (yalnızca paketlenmemişken): geliştirici araçları
  win.webContents.on('before-input-event', (event, input) => {
    if (input.type !== 'keyDown') return;
    if (input.key === 'F11') {
      event.preventDefault();
      win.setFullScreen(!win.isFullScreen());
    } else if (input.key === 'F12' && !app.isPackaged) {
      event.preventDefault();
      win.webContents.toggleDevTools();
    }
  });

  // Dış bağlantılar uygulama içinde değil, sistem tarayıcısında açılır.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url) && !url.startsWith(serverOrigin)) void shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (event, url) => {
    const okLocal = url.startsWith(serverOrigin) || (DEV_URL && url.startsWith(DEV_URL));
    if (!okLocal) {
      event.preventDefault();
      if (/^https?:\/\//i.test(url)) void shell.openExternal(url);
    }
  });

  win.on('closed', () => {
    if (mainWindow === win) mainWindow = null;
    if (process.platform !== 'darwin') app.quit();
  });

  if (DEV_URL) void win.loadURL(DEV_URL);
  else void win.loadURL(`${serverOrigin}/index.html`);
  return win;
}

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    const win = mainWindow && !mainWindow.isDestroyed() ? mainWindow : BrowserWindow.getAllWindows()[0];
    if (win) {
      if (win.isMinimized()) win.restore();
      win.show();
      win.focus();
    }
  });

  app.whenReady().then(async () => {
    Menu.setApplicationMenu(null);

    const allowed = new Set(['fullscreen', 'pointerLock', 'clipboard-sanitized-write', 'media']);
    session.defaultSession.setPermissionRequestHandler((_wc, permission, callback) => {
      callback(allowed.has(permission));
    });
    session.defaultSession.setPermissionCheckHandler((_wc, permission) => allowed.has(permission));

    ipcMain.handle('desktop:quit', () => {
      app.quit();
    });
    ipcMain.handle('desktop:info', () => ({
      name: APP_NAME,
      version: app.getVersion(),
      electron: process.versions.electron,
      chrome: process.versions.chrome,
    }));

    // Özel pencere çubuğu düğmeleri (yalnızca ana pencerenin preload'ında açığa çıkar).
    ipcMain.handle('desktop:window-state', (event) => getWindowState(senderWindow(event)));
    ipcMain.handle('desktop:window-minimize', (event) => {
      const win = senderWindow(event);
      if (win) win.minimize();
    });
    ipcMain.handle('desktop:window-toggle-maximize', (event) => {
      const win = senderWindow(event);
      if (!win || win.isFullScreen()) return;
      if (win.isMaximized()) win.unmaximize();
      else win.maximize();
    });
    ipcMain.handle('desktop:window-close', (event) => {
      const win = senderWindow(event);
      if (win) win.close();
    });
    ipcMain.on('splash:ready', () => {
      sendSplash(lastSplashStatus);
    });

    // 1) Oyun penceresi gösterilmeden önce güncelleme denetimi/indirme/kurulum.
    await createSplashWindow();
    const updateResult = await checkAndApplyUpdate();
    if (updateResult.action === 'install') {
      updateLog('güncelleme kurulumu başlatıldı; oyun açılmayacak');
      return;
    }

    // 2) Güncel sürüm: oyunu başlat.
    sendSplash({ phase: 'starting', message: 'Oyun başlatılıyor…', percent: 100 });

    if (!DEV_URL) {
      try {
        const { server, origin } = await startStaticServer();
        serverOrigin = origin;
        app.on('will-quit', () => server.close());
      } catch (err) {
        console.error('[server] başlatılamadı', err);
      }
    }

    createWindow();

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
  });

  app.on('window-all-closed', () => {
    // Oyun penceresi kapanınca uygulama çıkar; splash penceresi kapanırsa açılış akışı sürer.
    if (mainWindow === null && !splashWindow) app.quit();
  });
}
