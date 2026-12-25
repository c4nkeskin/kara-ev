import './styles/main.css';
import { Game } from './Game.js';
import { ROOMS } from './world/House.js';
import { preloadFurniture } from './world/FurnitureModels.js';
import { initTitlebar } from './ui/Titlebar.js';
import { initReleaseNotes } from './ui/ReleaseNotes.js';

// Hatalı 1.0.3 sürümündeki inceleme modundan kalan ayarı ve gövde sınıfını temizle.
try {
  window.localStorage?.removeItem('karaev.inspect.v1');
  document.body.classList.remove('inspect');
} catch {
  /* localStorage kapalıysa önemli değil */
}

// Masaüstü pencere çubuğu, mobilya modelleri beklenirken bile hemen hazır olsun.
initTitlebar();
// Ana ekranın sağ altındaki sürüm notları alanı ve penceresi.
initReleaseNotes();

// Gerçek mobilya modelleri (Kenney Furniture Kit, CC0) ev kurulmadan önce yüklenir.
await preloadFurniture();

const canvas = document.getElementById('game');
const game = new Game(canvas);

// Hata ayıklama / otomasyon kancası (yalnızca yerel doğrulama için)
window.karaEv = game;
window.__KARA_ROOMS = ROOMS;
