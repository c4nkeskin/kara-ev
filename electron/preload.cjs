/**
 * Preload (sandbox): sayfaya yalnızca küçük ve güvenli bir `window.desktop` köprüsü açar.
 * Node entegrasyonu kapalıdır; sayfa herhangi bir Node API'sine erişemez.
 */
const { contextBridge, ipcRenderer } = require('electron');

function subscribe(channel, callback) {
  if (typeof callback !== 'function') return () => {};
  const listener = (_event, payload) => {
    try {
      callback(payload);
    } catch {
      /* sayfa tarafındaki dinleyici hatası uygulamayı etkilemez */
    }
  };
  ipcRenderer.on(channel, listener);
  return () => ipcRenderer.removeListener(channel, listener);
}

contextBridge.exposeInMainWorld('desktop', {
  isDesktop: true,
  platform: process.platform,
  quit: () => ipcRenderer.invoke('desktop:quit'),
  info: () => ipcRenderer.invoke('desktop:info'),
  windowControls: {
    minimize: () => ipcRenderer.invoke('desktop:window-minimize'),
    toggleMaximize: () => ipcRenderer.invoke('desktop:window-toggle-maximize'),
    close: () => ipcRenderer.invoke('desktop:window-close'),
    getState: () => ipcRenderer.invoke('desktop:window-state'),
    onState: (callback) => subscribe('desktop:window-state', callback),
  },
});
