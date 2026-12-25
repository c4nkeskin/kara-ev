/**
 * Kara Ev — ana ekran oda turu.
 * Her oda için kamera konumu, odak noktası ve odayı aydınlatan sıcak tepe ışığı.
 * `yaw` (radyan, pozitif) kamerayı odak noktasından sola çevirir; böylece oda
 * ilgi odağı ekranın sağında kalır, sol taraf logoya ve menüye karanlık zemin olur.
 * pos/look/light dünya koordinatlarıdır (y = kat * 3.2 + göz hizası).
 */
export const TITLE_SHOTS = [
  // ======================= 1. KAT =======================
  { room: 'library', floor: 1, pos: [5.15, 4.82, 5.0], look: [9.35, 4.55, 8.25], yaw: 0.2, light: [8.75, 7.05, 7.25], lightI: 56 },
  // ======================= ZEMİN KAT =======================
  { room: 'living', floor: 0, pos: [-5.25, 1.62, 5.15], look: [-10.4, 1.1, 7.15], yaw: 0.17, light: [-9.4, 2.5, 6.9], lightI: 52 },
  { room: 'dining', floor: 0, pos: [5.05, 1.62, 4.95], look: [9.45, 0.95, 6.95], yaw: 0.2, light: [9.25, 2.6, 6.8], lightI: 46 },
  { room: 'foyer', floor: 0, pos: [2.85, 1.62, 4.95], look: [-1.65, 1.3, 9.2], yaw: 0.16, light: [0.6, 2.6, 8.2], lightI: 46 },
  { room: 'study', floor: 0, pos: [-9.25, 1.62, 0.1], look: [-11.25, 0.95, -8.0], yaw: 0.16, light: [-11.0, 2.5, -7.6], lightI: 46 },
  { room: 'bedroom', floor: 0, pos: [-5.45, 1.62, 0.85], look: [-5.75, 1.0, -8.1], yaw: 0.13, light: [-5.6, 2.5, -7.5], lightI: 46 },
  { room: 'kitchen', floor: 0, pos: [2.9, 1.62, -0.4], look: [-0.85, 0.95, -6.55], yaw: 0.17, light: [-0.4, 2.55, -6.6], lightI: 48 },
  { room: 'bathroom', floor: 0, pos: [4.55, 1.62, -2.25], look: [6.55, 0.75, -8.3], yaw: 0.14, light: [6.1, 2.5, -7.8], lightI: 44 },
  { room: 'pantry', floor: 0, pos: [13.15, 1.62, -2.05], look: [9.6, 0.85, -7.8], yaw: 0.16, light: [10.6, 2.5, -7.4], lightI: 44 },
  { room: 'corridor0', floor: 0, pos: [-3.2, 1.62, 2.7], look: [8.0, 1.45, 2.45], yaw: 0.12, light: [1.6, 2.65, 2.65], lightI: 42 },
  // ======================= 1. KAT =======================
  { room: 'master', floor: 1, pos: [-4.9, 4.82, 4.95], look: [-10.5, 4.7, 7.65], yaw: 0.14, light: [-10.0, 7.05, 7.4], lightI: 54 },
  { room: 'landing', floor: 1, pos: [3.25, 4.82, 4.95], look: [-0.75, 4.55, 7.4], yaw: 0.16, light: [0.0, 7.1, 6.9], lightI: 46 },
  { room: 'child', floor: 1, pos: [-10.45, 4.82, -0.85], look: [-10.85, 4.35, -7.6], yaw: 0.1, light: [-10.6, 7.05, -6.7], lightI: 52 },
  { room: 'bath1', floor: 1, pos: [-5.45, 4.82, -0.65], look: [-5.15, 4.3, -8.0], yaw: 0.08, light: [-5.2, 7.05, -7.4], lightI: 48 },
  { room: 'guest', floor: 1, pos: [-0.15, 4.82, -1.45], look: [0.95, 4.35, -8.3], yaw: 0.15, light: [0.8, 7.05, -7.7], lightI: 52 },
  { room: 'archive', floor: 1, pos: [6.55, 4.82, -1.15], look: [5.35, 4.4, -8.2], yaw: 0.12, light: [5.8, 7.05, -7.0], lightI: 48 },
  { room: 'pantry1', floor: 1, pos: [9.7, 4.82, -1.35], look: [11.85, 4.4, -7.6], yaw: 0.14, light: [11.2, 7.05, -7.0], lightI: 46 },
  { room: 'corridor1', floor: 1, pos: [5.0, 4.82, 2.72], look: [-4.0, 4.62, 2.45], yaw: 0.12, light: [0.0, 7.05, 2.65], lightI: 42 },
  // ======================= 2. KAT =======================
  { room: 'servant', floor: 2, pos: [13.25, 8.02, 4.95], look: [9.45, 7.62, 7.15], yaw: 0.16, light: [10.4, 10.25, 6.9], lightI: 52 },
  { room: 'storage', floor: 2, pos: [-4.95, 8.02, 5.1], look: [-10.1, 7.6, 7.45], yaw: 0.15, light: [-9.8, 10.25, 7.0], lightI: 50 },
  { room: 'atticHall', floor: 2, pos: [2.3, 8.02, 5.0], look: [-0.65, 7.62, 7.9], yaw: 0.16, light: [0.0, 10.25, 7.0], lightI: 48 },
  { room: 'chest', floor: 2, pos: [-9.55, 8.02, -1.2], look: [-11.35, 7.62, -7.0], yaw: 0.12, light: [-11.0, 10.25, -6.5], lightI: 48 },
  { room: 'sewing', floor: 2, pos: [-7.35, 8.02, 0.0], look: [-5.0, 7.6, -6.85], yaw: 0.16, light: [-5.6, 10.25, -6.7], lightI: 46 },
  { room: 'attic', floor: 2, pos: [2.3, 8.02, -1.15], look: [-0.35, 7.6, -7.55], yaw: 0.14, light: [0.4, 10.25, -5.4], lightI: 50 },
  { room: 'drying', floor: 2, pos: [6.55, 8.02, -1.15], look: [5.1, 7.65, -7.2], yaw: 0.12, light: [5.9, 10.25, -6.5], lightI: 46 },
  { room: 'coal', floor: 2, pos: [13.15, 8.02, 0.25], look: [10.05, 7.68, -7.0], yaw: 0.16, light: [10.6, 10.25, -6.7], lightI: 46 },
  { room: 'corridor2', floor: 2, pos: [-8.0, 8.02, 2.75], look: [1.5, 7.82, 2.45], yaw: 0.12, light: [-2.6, 10.25, 2.65], lightI: 42 },
];
