/**
 * Ana ekrandaki "Sürüm Notları" alanı ve penceresi için veri.
 * Yeni sürüm çıktığında buradaki `version`, `date`, `highlights` ve `sections`
 * güncellenir; pencere içeriği bu veriden üretilir.
 */
export const APP_VERSION = '1.1.7';

export const RELEASE_NOTES = {
  version: APP_VERSION,
  date: {
    tr: '25 Aralık 2026',
    en: 'December 25, 2026',
  },
  highlights: {
    tr: [
      {
        title: 'Kitaplıklar onarıldı',
        text: 'Evdeki 21 kitaplığın tamamı tek tek fotoğraflandı; kitaplar artık gerçek bölmelere oturuyor, raf tahtalarına gömülmüyor ve önlerinden dışarı taşmıyor.',
      },
      {
        title: 'Yeni, sade pencere çubuğu',
        text: 'Altın çerçeve, ışıma, süslemeler ve slogan kaldırıldı; solda yuvarlatılmış köşeli Kara Ev simgesi ve nötr KARA EV yazısı, sağda sakin pencere düğmeleri var.',
      },
      {
        title: 'Daha akıcı oyun',
        text: 'Çizim çağrıları %60, çizilen üçgenler %71 azaldı; oyun döngüsü ortalama kare süresi yaklaşık yarıya indi.',
      },
    ],
    en: [
      {
        title: 'Bookshelves fixed',
        text: 'All 21 bookshelves in the house were photographed one by one; books now sit in the real compartments, never sink into the boards and never stick out past the shelf fronts.',
      },
      {
        title: 'New, minimal window bar',
        text: 'The gold frame, glow, ornaments and tagline are gone; a rounded Kara Ev emblem and neutral KARA EV wordmark sit on the left with calm window buttons on the right.',
      },
      {
        title: 'Smoother gameplay',
        text: 'Draw calls dropped 60% and rendered triangles 71%; the average frame time is roughly halved.',
      },
    ],
  },
  sections: {
    tr: [
      {
        heading: 'Bu sürümde',
        items: [
          {
            title: 'Kitaplık yerleşimi',
            text: ' Kitap doldurma artık kitaplık modelinin gerçek 6 bölmesine göre hesaplanıyor. Her kitap kendi raf tahtasının üstüne oturuyor, bölme tavanına değmiyor, sırtı rafın ön kenarını geçmiyor ve iç yan panellerin arasında kalıyor. Salon, çalışma odası ve 1. kattaki kütüphanedeki 16 dolu kitaplık ile kiler ve arşivdeki 5 boş rafın tamamı iki açıdan fotoğraflandı; taşma, gömülme ve havada durma kalmadı.',
          },
          {
            title: 'Sade pencere çubuğu',
            text: ' Altın çerçeve, ışıma, tarama dokusu, elmas süsleme, atan kor çizgisi, dikey ayırıcı ve slogan kaldırıldı. Çubuk artık tek parça koyu zemin ve ince bir alt çizgiden oluşuyor. Solda 20 piksellik, yuvarlatılmış köşeli ve ince halkalı Kara Ev simgesi, yanında hafif aralıklı nötr sans-serif “KARA EV” yazısı; sağda 46×42 piksellik sakin gri düğmeler var. Kapat düğmesi üzerine gelince Windows kırmızısına dönüyor.',
          },
          {
            title: 'Oyun performansı',
            text: ' Statik mimari ve mobilya parçaları malzeme bazında tek geometride birleştirildi (çizim çağrısı 1273 → 507, üçgen 1,17 milyon → 344 bin). Her katta yalnızca o kattaki mobilya ve televizyonlar çiziliyor; bloom kapalıyken gereksiz ara geçiş atlanıyor; pencere gizliyken çizim duruyor. Oyun döngüsü ortalama kare süresi 15,6 ms’den 7–8,6 ms’ye, p90 20,8 ms’den 13,9 ms’ye indi; düşük, orta ve yüksek profillerde görünüm aynı kaldı.',
          },
          {
            title: 'Korunanlar',
            text: ' Pencere çubuğunun tüm davranışları (sürükleme, Snap, büyütme/geri alma, F11, odak durumu), oyun, hayalet, jumpscare, televizyonlar, 27 odalı canlı ev turu, TR/EN dil desteği, erişilebilirlik ayarları, kayıtlar, lisans kapısı ve otomatik güncelleme aynen sürüyor. Kitaplıklar kat bazlı görünürlük budamasına dâhil; çizim çağrısı ve üçgen sayısı değişmedi.',
          },
        ],
      },
    ],
    en: [
      {
        heading: 'In this release',
        items: [
          {
            title: 'Bookshelf placement',
            text: ' Book filling is now computed from the shelf model’s six real compartments. Every book rests on its own shelf board, never touches the compartment ceiling, never crosses the front edge and stays between the inner side panels. All 16 filled shelves in the living room, study and first-floor library plus the 5 empty shelves in the pantry and archive were photographed from two angles; no overflow, sinking or floating remains.',
          },
          {
            title: 'Minimal window bar',
            text: ' The gold frame, glow, scan texture, diamond ornament, ember line, divider and tagline are gone. The bar is a single dark surface with a hairline bottom border. On the left, a 20-pixel rounded Kara Ev emblem with a fine ring sits beside a neutral, slightly tracked sans-serif “KARA EV” wordmark; the 46×42 buttons on the right stay calm grey and the close button turns Windows red on hover.',
          },
          {
            title: 'Gameplay performance',
            text: ' Static architecture and furniture parts are merged per material into single geometries (draw calls 1273 → 507, triangles 1.17 million → 344 thousand). Only the current floor’s furniture and TVs are drawn; the extra composite pass is skipped when bloom is off; rendering pauses while the window is hidden. Average frame time fell from 15.6 ms to 7–8.6 ms and p90 from 20.8 ms to 13.9 ms, with identical visuals across low, medium and high profiles.',
          },
          {
            title: 'Preserved',
            text: ' Every window bar behaviour (dragging, Snap, maximise/restore, F11, focus states), gameplay, the ghost, the jumpscare, the TVs, the 27-room live house tour, TR/EN support, accessibility settings, saves, the licence gate and auto-update all carry on unchanged. The bookshelves take part in per-floor visibility culling; draw calls and triangle counts are unchanged.',
          },
        ],
      },
    ],
  },
};

export function getReleaseNotes(lang = 'tr') {
  const l = lang === 'en' ? 'en' : 'tr';
  return {
    version: RELEASE_NOTES.version,
    date: RELEASE_NOTES.date[l],
    highlights: RELEASE_NOTES.highlights[l],
    sections: RELEASE_NOTES.sections[l],
  };
}
