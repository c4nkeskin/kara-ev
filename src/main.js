import './styles/main.css';
import { Game } from './Game.js';
import { ROOMS } from './world/House.js';

const canvas = document.getElementById('game');
const game = new Game(canvas);

// Hata ayıklama / otomasyon kancası (yalnızca yerel doğrulama için)
window.karaEv = game;
window.__KARA_ROOMS = ROOMS;
