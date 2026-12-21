import './styles/main.css';
import { Game } from './Game.js';
import { ROOMS } from './world/House.js';
import { preloadFurniture } from './world/FurnitureModels.js';

// Gerçek mobilya modelleri (Kenney Furniture Kit, CC0) ev kurulmadan önce yüklenir.
await preloadFurniture();

const canvas = document.getElementById('game');
const game = new Game(canvas);

// Hata ayıklama / otomasyon kancası (yalnızca yerel doğrulama için)
window.karaEv = game;
window.__KARA_ROOMS = ROOMS;
