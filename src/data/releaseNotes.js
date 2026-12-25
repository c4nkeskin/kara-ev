/**
 * Ana ekrandaki "Sürüm Notları" alanı ve penceresi için veri.
 * Yeni sürüm çıktığında buradaki `version`, `date`, `highlights` ve `sections`
 * güncellenir; pencere içeriği bu veriden üretilir.
 */
export const APP_VERSION = '1.1.4';

export const RELEASE_NOTES = {
  version: APP_VERSION,
  date: {
    tr: '25 Aralık 2026',
    en: 'December 25, 2026',
  },
  highlights: {
    tr: [
      {
        title: 'Özel pencere çubuğu',
        text: 'Standart Windows başlığı yerine Kara Ev’e özel, kan kırmızısı ışıltılı çubuk.',
      },
      {
        title: 'Logo pencere çubuğunda',
        text: 'Kemerli kapı simgesi artık uygulamanın sol üst köşesinde, KARA EV yazısının yanında.',
      },
      {
        title: 'Kusursuz yerleşim',
        text: 'Menüler, HUD ve televizyon arayüzü pencere çubuğunun altına uyum sağladı.',
      },
    ],
    en: [
      {
        title: 'Custom window bar',
        text: 'A bespoke blood-red glowing bar replaces the standard Windows title bar.',
      },
      {
        title: 'Logo in the window bar',
        text: 'The arched-door emblem now sits at the top left of the app, beside KARA EV.',
      },
      {
        title: 'Seamless layout',
        text: 'Menus, HUD and the TV interface now fit neatly below the window bar.',
      },
    ],
  },
  sections: {
    tr: [
      {
        heading: 'Yeni',
        items: [
          {
            title: 'Özel pencere çubuğu',
            text: ' Masaüstü penceresi artık çerçevesiz açılıyor. En üstte koyu dumanlı 42 piksellik çubuk, alt kenarında nabız gibi atan ince kan kırmızısı çizgi, solda altın çerçeveli uygulama simgesi ve KARA EV yazısı, ortada elmas süsleme, sağda ince çizgili küçült / ekranı kapla / kapat düğmeleri var.',
          },
          {
            title: 'Düğme ve durum davranışları',
            text: ' Kapat düğmesi kırmızı ışımayla parlıyor, diğer düğmeler parşömen tonuna dönüyor; pencere odakta değilken çubuk sakinleşiyor. Ekranı kapla düğmesi büyütüldüğünde “önceki boyut” ikonuna dönüşüyor; ipuçları TR/EN güncelleniyor.',
          },
          {
            title: 'Yalnızca masaüstünde',
            text: ' Çubuk yalnızca Electron uygulamasında görünür; tarayıcıda tamamen gizlidir. F11 tam ekranda gizlenir, çıkınca geri gelir.',
          },
          {
            title: 'Native pencere davranışı',
            text: ' Gölge, Windows Snap, başlıktan sürükleme, çift tıklamayla büyütme/geri alma ve kenarlardan yeniden boyutlandırma çalışmaya devam ediyor.',
          },
          {
            title: 'Sürüm notları alanı',
            text: ' Ana ekranın sağ alt köşesinde son sürümün öne çıkanları ve tüm sürüm notlarını açan sade bir alan bulunuyor.',
          },
        ],
      },
      {
        heading: 'Düzeltmeler',
        items: [
          {
            title: 'Yerleşim uyumu',
            text: ' Başlık logosu, duraklatma ekranı, pencereler, not kâğıdı, ölüm ve final ekranları, HUD’un üst bilgileri ve televizyon arayüzü çubuğun altına kaydırıldı; nişangâh 3B merkezde kalıyor.',
          },
          {
            title: 'Küçük pencere',
            text: ' 960×600 en küçük pencere boyutunda ayarlar penceresi taşmadan kaydırılabiliyor.',
          },
          {
            title: 'Korunanlar',
            text: ' Oyun davranışı, hayalet, jumpscare, televizyonlar, 27 odalı canlı ev turu, TR/EN dil desteği, erişilebilirlik ayarları, kayıtlar, lisans kapısı ve otomatik güncelleme aynen sürüyor.',
          },
        ],
      },
    ],
    en: [
      {
        heading: 'New',
        items: [
          {
            title: 'Custom window bar',
            text: ' The desktop window now opens frameless. At the very top is a 42-pixel dark smoky bar with a slowly pulsing blood-red line along its lower edge, the gold-framed app emblem and KARA EV wordmark on the left, a diamond ornament in the centre, and fine-line minimise / maximise / close buttons on the right.',
          },
          {
            title: 'Button and state behaviour',
            text: ' The close button glows red on hover while the others shift to warm parchment; the bar calms down when the window loses focus. The maximise button turns into a “restore” icon when maximised, and tooltips update in TR/EN.',
          },
          {
            title: 'Desktop only',
            text: ' The bar appears only in the Electron app and is completely hidden in the browser. It hides in F11 fullscreen and returns when you exit.',
          },
          {
            title: 'Native window behaviour',
            text: ' Shadows, Windows Snap, dragging by the bar, double-click maximise/restore and edge resizing all keep working natively.',
          },
          {
            title: 'Release notes panel',
            text: ' A quiet panel in the bottom-right corner of the title screen shows the latest highlights and opens the full release notes.',
          },
        ],
      },
      {
        heading: 'Fixes',
        items: [
          {
            title: 'Layout harmony',
            text: ' The title logo, pause screen, modals, note paper, death and ending screens, top HUD labels and the TV interface moved below the bar; the crosshair stays centred in 3D.',
          },
          {
            title: 'Small window',
            text: ' At the minimum 960×600 window size the settings panel now scrolls without being clipped.',
          },
          {
            title: 'Preserved',
            text: ' Gameplay, the ghost, the jumpscare, the TVs, the 27-room live house tour, TR/EN language support, accessibility settings, saves, the licence gate and auto-update all carry on unchanged.',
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
