/**
 * Splash (güncelleme denetimi / kurulum ekranı) için güvenli köprü.
 * Sayfa yalnızca güncelleme durumunu dinleyebilir; Node API'sine erişemez.
 */
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('splash', {
  onStatus: (callback) => {
    const listener = (_event, status) => {
      try {
        callback(status);
      } catch {
        /* yok say */
      }
    };
    ipcRenderer.on('update:status', listener);
    return () => ipcRenderer.removeListener('update:status', listener);
  },
  ready: () => ipcRenderer.send('splash:ready'),
});
