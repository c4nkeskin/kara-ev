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
const path = require('node:path');
const fs = require('node:fs');
const http = require('node:http');

const APP_NAME = 'Kara Ev';
const APP_ID = 'com.barisk.karaev';
const FIXED_PORT = 17917;
const DIST_DIR = path.join(__dirname, '..', 'dist');
const DEV_URL = process.env.VITE_DEV_SERVER_URL || '';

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

function createWindow() {
  const iconPath = path.join(__dirname, '..', 'build', 'icon.ico');
  const win = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 960,
    minHeight: 600,
    show: false,
    backgroundColor: '#050505',
    title: APP_NAME,
    autoHideMenuBar: true,
    icon: fs.existsSync(iconPath) ? iconPath : undefined,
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

  Menu.setApplicationMenu(null);
  win.setMenuBarVisibility(false);
  win.setTitle(APP_NAME);
  if (typeof win.webContents.setBackgroundThrottling === 'function') win.webContents.setBackgroundThrottling(false);

  win.once('ready-to-show', () => {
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
    const win = BrowserWindow.getAllWindows()[0];
    if (win) {
      if (win.isMinimized()) win.restore();
      win.show();
      win.focus();
    }
  });

  app.whenReady().then(async () => {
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
    if (process.platform !== 'darwin') app.quit();
  });
}
