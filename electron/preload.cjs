/**
 * Preload (sandbox): sayfaya yalnızca küçük ve güvenli bir `window.desktop` köprüsü açar.
 * Node entegrasyonu kapalıdır; sayfa herhangi bir Node API'sine erişemez.
 */
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('desktop', {
  isDesktop: true,
  platform: process.platform,
  quit: () => ipcRenderer.invoke('desktop:quit'),
  info: () => ipcRenderer.invoke('desktop:info'),
});
