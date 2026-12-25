/**
 * Ana ekrandaki "Sürüm Notları" alanı ve penceresi için veri.
 * Yeni sürüm çıktığında buradaki `version`, `date`, `highlights` ve `sections`
 * güncellenir; pencere içeriği bu veriden üretilir.
 */
export const APP_VERSION = '1.1.6';

export const RELEASE_NOTES = {
  version: APP_VERSION,
  date: {
    tr: '25 Aralık 2026',
    en: 'December 25, 2026',
  },
  highlights: {
    tr: [
      {
        title: 'Yeni, sade pencere çubuğu',
        text: 'Altın çerçeve, ışıma, süslemeler ve slogan kaldırıldı; solda yuvarlatılmış köşeli Kara Ev simgesi ve nötr KARA EV yazısı, sağda sakin pencere düğmeleri var.',
      },
      {
        title: 'Daha akıcı oyun',
        text: 'Çizim çağrıları %60, çizilen üçgenler %71 azaldı; oyun döngüsü ortalama kare süresi yaklaşık yarıya indi.',
      },
      {
        title: 'Daha hızlı açılış',
        text: 'Statik geometri birleştirme ve önbelleklerle oyun yaklaşık 0,4 saniye daha hızlı açılıyor.',
      },
    ],
    en: [
      {
        title: 'New, minimal window bar',
        text: 'The gold frame, glow, ornaments and tagline are gone; a rounded Kara Ev emblem and neutral KARA EV wordmark sit on the left with calm window buttons on the right.',
      },
      {
        title: 'Smoother gameplay',
        text: 'Draw calls dropped 60% and rendered triangles 71%; the average frame time is roughly halved.',
      },
      {
        title: 'Faster launch',
        text: 'Static geometry batching and caching help the game start about 0.4 seconds sooner.',
      },
    ],
  },
  sections: {
    tr: [
      {
        heading: 'Bu sürümde',
        items: [
          {
            title: 'Sade pencere çubuğu',
            text: ' Pencere çubuğu baştan tasarlandı: altın çerçeve, ışıma, tarama dokusu, elmas süsleme, atan kor çizgisi, dikey ayırıcı ve slogan kaldırıldı. Çubuk artık tek parça koyu zemin ve ince bir alt çizgiden oluşuyor.',
          },
          {
            title: 'Logo ve düğmeler',
            text: ' Solda 20 piksellik, yuvarlatılmış köşeli ve ince halkalı Kara Ev simgesi, yanında hafif aralıklı nötr sans-serif “KARA EV” yazısı var. Sağdaki 46×42 piksellik düğmeler sakin gri; üzerine gelince yumuşak bir açık gri zemin alıyor, kapat düğmesi Windows kırmızısına dönüyor. Klavye odak halkası, pencere odaklanmadığında sönükleşme ve ekranı kapladığında “önceki boyut” ikonu korunuyor.',
          },
          {
            title: 'Oyun performansı',
            text: ' Statik mimari ve mobilya parçaları malzeme bazında tek geometride birleştirildi (çizim çağrısı 1273 → 507, üçgen 1,17 milyon → 344 bin). Her katta yalnızca o kattaki mobilya ve televizyonlar çiziliyor; bloom kapalıyken gereksiz ara geçiş atlanıyor; pencere gizliyken çizim duruyor. Oyun döngüsü ortalama kare süresi 15,6 ms’den 7–8,6 ms’ye, p90 20,8 ms’den 13,9 ms’ye indi; düşük, orta ve yüksek profillerde görünüm aynı kaldı.',
          },
          {
            title: 'Hızlı açılış ve daha az yük',
            text: ' Açılış süresi yaklaşık 2,5 saniyeden 1,7–2,2 saniyeye düştü. Etkileşim, çarpışma ve bakış hedefleri önbelleğe alındı; oyuncu ve kamera kodunda her karede oluşturulan geçici nesneler kaldırıldı; HUD yalnızca görünür değer değiştiğinde güncelleniyor.',
          },
          {
            title: 'Korunanlar',
            text: ' Pencere çubuğunun tüm davranışları (sürükleme, Snap, büyütme/geri alma, F11, odak durumu), oyun, hayalet, jumpscare, televizyonlar, 27 odalı canlı ev turu, TR/EN dil desteği, erişilebilirlik ayarları, kayıtlar, lisans kapısı ve otomatik güncelleme aynen sürüyor.',
          },
        ],
      },
    ],
    en: [
      {
        heading: 'In this release',
        items: [
          {
            title: 'Minimal window bar',
            text: ' The window bar was redesigned from scratch: the gold frame, glow, scan texture, diamond ornament, ember line, divider and tagline are gone. It is now a single dark surface with a hairline bottom border.',
          },
          {
            title: 'Emblem and buttons',
            text: ' On the left, a 20-pixel rounded Kara Ev emblem with a fine ring sits beside a neutral, slightly tracked sans-serif “KARA EV” wordmark. The 46×42 buttons on the right stay calm grey, gain a soft light-grey fill on hover, and the close button turns Windows red. Keyboard focus rings, dimming when the window loses focus and the “restore” icon when maximised all remain.',
          },
          {
            title: 'Gameplay performance',
            text: ' Static architecture and furniture parts are merged per material into single geometries (draw calls 1273 → 507, triangles 1.17 million → 344 thousand). Only the current floor’s furniture and TVs are drawn; the extra composite pass is skipped when bloom is off; rendering pauses while the window is hidden. Average frame time fell from 15.6 ms to 7–8.6 ms and p90 from 20.8 ms to 13.9 ms, with identical visuals across low, medium and high profiles.',
          },
          {
            title: 'Faster launch and lighter load',
            text: ' Start-up time dropped from about 2.5 seconds to 1.7–2.2 seconds. Interaction, collision and look targets are cached; per-frame temporary allocations were removed from player and camera code; the HUD only updates when a visible value changes.',
          },
          {
            title: 'Preserved',
            text: ' Every window bar behaviour (dragging, Snap, maximise/restore, F11, focus states), gameplay, the ghost, the jumpscare, the TVs, the 27-room live house tour, TR/EN support, accessibility settings, saves, the licence gate and auto-update all carry on unchanged.',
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
