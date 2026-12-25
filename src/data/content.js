/**
 * Kara Ev — hikâye notları, metinler ve arayüz çevirileri (tr / en).
 * Varsayılan dil Türkçe'dir; dil değişince TEXT/Proxy ve getNotes() anında yeni dili döndürür.
 */

export const TOTAL_KEYS = 5;
export const BATTERY_REFILL = 45;

const NOTES_TR = [
  {
    id: 'n-f0-foyer',
    title: 'Giriş Holü — Son Gün',
    text:
      'Her pencereyi dışarıdan tahtaladılar.\n\n' +
      'Ön kapıda artık beş kilit var. Anahtarları evin dört bir yanına sakladım — mutfak, çalışma odası, ebeveyn yatak odası, kütüphane, sandık odası? Hangisinin nerede olduğunu ben bile unuttum. Öyle ki O da hepsini bir araya getiremesin.\n\n' +
      'Okuyan sen isen: koşarken onu duyurma.',
  },
  {
    id: 'n-f0-study',
    title: 'Çalışma Odası — 41. Gece',
    text:
      'Işıktan nefret ediyor. Huzmeni üzerinde tut — TUT, gözünü kırpma — ve duman gibi dağılıyor.\n\n' +
      'Ama ışık pil yiyor. Ve ondan bir şey aldıkça daha da öfkeleniyor. Son anahtar onu tamamen uyandırıyor.\n\n' +
      'Tanrım beni affet, bu gece deneyeceğim.',
  },
  {
    id: 'n-f0-bedroom',
    title: 'Yatak Odası — Sabaha Karşı',
    text:
      'Üçüncü katta ayak sesleri var. Merdivenler her gece biraz daha uzuyor sanki.\n\n' +
      'Eğer yukarı çıkacaksan yanına yedek pil al. İkinci kattaki tavan arasının kapısı arkandan kapanırsa panik yapma; sandık odasındaki sandığın içinde bir şey bıraktım.',
  },
  {
    id: 'n-f1-child',
    title: 'Çocuk Odası — Defter Sayfası',
    text:
      'Annem televizyonu kapatmamış söylüyor ama salondaki televizyon hiç elektrik almıyor.\n\n' +
      'Gece kanepenin üstünde oturup izliyorum. Bazen ekranda başka bir ev görünüyor. Sonra aşağıda birinin yürüdüğünü duyuyorum.',
  },
  {
    id: 'n-f1-guest',
    title: 'Misafir Odası — Karalama',
    text:
      'Beş anahtar. Beş kilit. Kapı açılınca bütün ışıklar sönecek.\n\n' +
      'O an geldiğinde kanepeye oturmayı aklından bile geçirme. Koş. Merdivenlerden in. Ön kapıya.',
  },
  {
    id: 'n-f1-master',
    title: 'Ebeveyn Yatak Odası — Mektup',
    text:
      'Kütüphanedeki anahtarı okuma masasının üstüne bıraktım. O gelmeden önce almaya çalış.\n\n' +
      'Işığını üzerine tut; pili biterse cebindeki yedeklere uzan. Ve unutma: bir kez dağılsa bile geri döner.',
  },
  {
    id: 'n-f1-library',
    title: 'Kütüphane — Not',
    text:
      'Televizyon hâlâ çalışıyor. Kablosu yok, fişi takılı değil.\n\n' +
      'Kanepenin üstüne kurul, bir film aç ve nefes al. Ama ekranın karşısında ne kadar kaldığını unutma — bu ev boşlukları sever.',
  },
  {
    id: 'n-f2-storage',
    title: 'Eski Eşya Deposu — Sandık',
    text:
      'Üçüncü kat. Buraya geldiysen son anahtar çok yakın olmalı.\n\n' +
      'Sandık odasındaki büyük sandığın üstüne bak. Anahtarı oraya koydum. Yanında bir de pil var.',
  },
  {
    id: 'n-f2-servant',
    title: 'Hizmetçi Odası — İtiraf',
    text:
      'Yıllarca bu evde çalıştım. Onun üst kattan hiç inmediğini sanırdım.\n\n' +
      'Meğer her gece merdivenlerden inmiş, salonda durmuş ve bizi dinlemiş. Televizyonun sesi onu uzak tutuyordu. Belki hâlâ uzak tutuyordur.',
  },
  {
    id: 'n-f2-sandik',
    title: 'Sandık Odası — Son Satırlar',
    text:
      'Anahtar sende artık. Beşincisi. Onu uyandırdın.\n\n' +
      'Işıklar sönecek. O gelecek. Merdivenleri hatırla: koridordaki batı merdiveni seni birinci kata, doğu merdiveni ikinci kata çıkarır. Aşağısı için de aynı merdivenler.\n\n' +
      'Ön kapıya. Koş.',
  },
  {
    id: 'n-f2-attic',
    title: 'Tavan Arası — Tebeşir Yazısı',
    text:
      'Burada bir zamanlar bir aile yaşardı.\n\n' +
      'Şimdi evin yalnızca iki sakini var: O ve seni içeride tutmak isteyen karanlık.\n\n' +
      'Beş anahtarı topla, kapıyı aç, arkana bakma. Işık sende.',
  },
];

const NOTES_EN = [
  {
    id: 'n-f0-foyer',
    title: 'Entrance Hall — The Last Day',
    text:
      'They boarded up every window from the outside.\n\n' +
      'There are five locks on the front door now. I hid the keys all over the house — the kitchen, the study, the master bedroom, the library, the chest room? I forget where each one is myself. So that even He cannot gather them all.\n\n' +
      'If you are the one reading this: do not let it hear you run.',
  },
  {
    id: 'n-f0-study',
    title: 'Study — Night 41',
    text:
      'It hates the light. Keep your beam on it — HOLD IT, do not blink — and it scatters like smoke.\n\n' +
      'But light burns batteries. And every time you take something from it, it grows angrier. The last key wakes it completely.\n\n' +
      'God forgive me, I will try tonight.',
  },
  {
    id: 'n-f0-bedroom',
    title: 'Bedroom — Toward Dawn',
    text:
      'There are footsteps on the third floor. The stairs seem a little longer every night.\n\n' +
      'If you are going up, bring spare batteries. And if the attic door on the second floor closes behind you, do not panic; I left something inside the chest in the chest room.',
  },
  {
    id: 'n-f1-child',
    title: 'Child\'s Room — Notebook Page',
    text:
      'Mom says she turned off the TV, but the television in the living room has never been plugged in.\n\n' +
      'At night I sit on the couch and watch it. Sometimes another house appears on the screen. Then I hear someone walking downstairs.',
  },
  {
    id: 'n-f1-guest',
    title: 'Guest Room — Scribble',
    text:
      'Five keys. Five locks. When the door opens, every light will go out.\n\n' +
      'When that moment comes, do not even think about sitting on the couch. Run. Down the stairs. To the front door.',
  },
  {
    id: 'n-f1-master',
    title: 'Master Bedroom — Letter',
    text:
      'I left the library key on top of the reading desk. Try to take it before He arrives.\n\n' +
      'Hold your light on it; if the battery runs out, reach for the spares in your pocket. And remember: even if it scatters once, it comes back.',
  },
  {
    id: 'n-f1-library',
    title: 'Library — Note',
    text:
      'The television still works. No cord, no plug.\n\n' +
      'Sit on the couch, put on a film and breathe. But do not forget how long you stay in front of that screen — this house loves empty moments.',
  },
  {
    id: 'n-f2-storage',
    title: 'Old Storage — Chest',
    text:
      'Third floor. If you made it here, the last key must be close.\n\n' +
      'Look on top of the big chest in the chest room. I put the key there. There is a battery beside it too.',
  },
  {
    id: 'n-f2-servant',
    title: 'Servant\'s Room — Confession',
    text:
      'I worked in this house for years. I thought He never came down from the top floor.\n\n' +
      'Turns out He came down the stairs every night, stood in the living room and listened to us. The sound of the television kept Him away. Perhaps it still does.',
  },
  {
    id: 'n-f2-sandik',
    title: 'Chest Room — Last Lines',
    text:
      'You have the key now. The fifth one. You woke Him.\n\n' +
      'The lights will go out. He will come. Remember the stairs: the west staircase in the corridor takes you to the first floor, the east staircase to the second. The same stairs take you down.\n\n' +
      'To the front door. Run.',
  },
  {
    id: 'n-f2-attic',
    title: 'Attic — Chalk Writing',
    text:
      'A family once lived here.\n\n' +
      'Now the house has only two residents: Him, and the dark that wants to keep you inside.\n\n' +
      'Gather the five keys, open the door, do not look back. The light is yours.',
  },
];

const FLOORS_TR = ['Zemin Kat', '1. Kat', '2. Kat — Tavan Arası'];
const FLOORS_EN = ['Ground Floor', '1st Floor', '2nd Floor — Attic'];

const UI_TR = {
  /* ---- oyun içi kısa metinler (TEXT) ---- */
  objectiveDormant: 'Ev sessiz. Henüz hiçbir şeye dokunmadın.',
  dormantHint: 'İlk anahtarı ya da pili aldığında gece başlar.',
  dormantToast: 'Ev sessiz. Etrafı gez, televizyonu aç. Hazır olduğunda ilk eşyayı al.',
  dormantAwake: 'Ev uyandı. Artık başladın.',
  objectiveStart: 'Beş pirinç anahtarı bul',
  objectiveFrontDoor: 'ÖN KAPIYA KOŞ',
  keyLocked: (have) => `Sıkı kilitli. Beş anahtar deliği var. Elinde ${have} anahtar var.`,
  keyTaken: (remain) => (remain > 0 ? `Pirinç bir anahtar. ${remain} anahtar kaldı.` : 'Son anahtar. Bir şey uyandı.'),
  keyTwo: 'İki anahtar gitti. Artık seni izlediğini hissedebiliyorsun.',
  keyFour: 'Tek anahtar kaldı. Merdivenlerin sesini dinle.',
  batteryTaken: 'Taze piller. Işık senin silahın.',
  banishStalk: 'Dağıldı. Karanlık yeniden sessizleşti.',
  banishChase: 'Huzmenin içinde dağıldı — ama yeniden toplanacak. KOŞ.',
  stalkWarning: 'Burada. Işığınla yak.',
  finaleToast: 'Son anahtar. Bir şey uyandı.',
  tvTooFar: 'Televizyona çok uzaksın.',
  tvAway: 'Televizyondan uzaklaştın.',
  tvGhost: 'Bir şey yaklaşıyor — kalkmalısın!',
  tvHint: 'Televizyonu aç / izle',
  door: 'Kapıyı aç',
  tookNote: 'Not alındı',
  paused: 'DURAKLATILDI',
  saveFailed: 'Kayıt yazılamadı.',
  saveOk: 'Oyun kaydedildi.',
  resumed: 'Kaldığın yerden devam ediyorsun.',
  frontDoorOpen: 'Kapı açıldı. Koş!',
  promptKey: 'Anahtarı al',
  promptBattery: 'Pilleri al',
  promptNote: 'Oku',
  promptFrontDoor: 'Ön kapıyı aç',
  promptFrontDoorLocked: 'Ön kapı',
  promptSeatBed: 'Yatakta TV izle',
  promptSeatSofa: 'Kanepede TV izle',
  pauseSave: 'Kaydet ve Ana Menü',
  pauseSaveDormant: 'Menüye Dön',
  pauseQuit: 'Kaydetmeden Çık',
  pauseSub: 'Karanlık seni bekliyor.',
  pauseSubDormant: 'Ev hâlâ sessiz.',
  sitLeaveSofa: 'Kanepeden kalktın.',
  sitLeaveBed: 'Yataktan kalktın.',
  sitHintSofa: 'Kanepeden kalk',
  sitHintBed: 'Yataktan kalk',
  winBanish: (n) => `<br/>Onu el fenerinle ${n} kez geri püskürttün.`,
  winBestNew: 'Yeni en iyi süre!',
  winBest: 'En iyi süre:',
  winBody: (banishLine, time, bestLine) =>
    `Beş anahtarı da buldun ve karanlıktan çıktın.${banishLine}<br/>Evde geçen süre: ${time}${bestLine}`,
  keysAria: (count, total) => `${count} / ${total} anahtar`,
  noteFallback: 'Not',
  languageName: 'Türkçe',

  /* ---- hayalet profilleri ---- */
  'ghost.watcher.name': 'Bekçi',
  'ghost.watcher.desc': 'Sabırla izleyen, ağır ve sessiz. Ne acele eder ne de seni unutur.',
  'ghost.prankster.name': 'Şaklacı',
  'ghost.prankster.desc': 'Hızlı, oynak; birdenbire kaybolup başka yerde belirir. Kapılar ve ışıklarla oynar.',
  'ghost.wrath.name': 'Öfkeli',
  'ghost.wrath.desc': 'En büyük, en hızlı ve en inatçı. Işığa dayanır, uzun süre dağılmış kalır.',
  'ghost.hungry.name': 'Aç',
  'ghost.hungry.desc': 'Kısa ama sık takipler. Seslerin ve fısıltıların peşinden seni bulur.',
  profileReveal: (name) => `Evin sakini uyandı: ${name}.`,

  /* ---- katlar ---- */
  floors: FLOORS_TR,

  /* ---- başlık ekranı ---- */
  'ui.title.kicker': 'BİR KORKU OYUNU',
  'ui.title.sub': 'gerçek psikolojik korku',
  'ui.titlebar.region': 'Pencere çubuğu',
  'ui.titlebar.controls': 'Pencere kontrolleri',
  'ui.titlebar.minimize': 'Küçült',
  'ui.titlebar.maximize': 'Ekranı Kapla',
  'ui.titlebar.restore': 'Önceki Boyut',
  'ui.titlebar.close': 'Kapat',
  'ui.notes.kicker': 'SÜRÜM NOTLARI',
  'ui.notes.more': 'Tüm sürüm notları',
  'ui.notes.title': 'Sürüm Notları',
  'ui.notes.close': 'Kapat',
  'ui.btn.continue': 'Devam Et',
  'ui.btn.start': 'Yeni Oyun',
  'ui.btn.controls': 'Kontroller',
  'ui.btn.settings': 'Ayarlar',
  'ui.btn.about': 'Hakkında',
  'ui.btn.quit': 'Çıkış',
  'ui.controls.kicker': 'KONTROLLER',
  'ui.controls.title': 'Kontroller',
  'ui.controls.move': 'Yürü',
  'ui.controls.look': 'Bak',
  'ui.controls.run': 'Koş',
  'ui.controls.interact': 'Etkileşim',
  'ui.controls.flashlight': 'El Feneri',
  'ui.controls.pause': 'Duraklat',
  'ui.controls.sit': 'Kanepenin / Yatağın Üstünde Otur veya Kalk',
  'ui.controls.hideUi': 'Televizyon Menülerini Gizle',
  'ui.controls.close': 'Kapat',
  'ui.title.story':
    'Beş pirinç anahtarı bul, üç katı araştır ve ön kapıyı aç. Sana doğru geldiğinde huzmeni üzerinde tut — ışık onu yakar, ama pillerini de yer.<br />' +
    'Salondaki televizyon hâlâ çalışıyor. Kanepenin üstündesin; istersen kısa bir mola ver.',
  'ui.title.warn': 'KULAKLIK ÖNERİLİR — ANİ YÜKSEK SES VE TİTREYEN GÖRÜNTÜLER İÇERİR',
  'ui.title.credit':
    'Bu oyun Turan G. için Barış K. tarafından yapılmıştır.<br />' +
    '<span>Bridge Horror House (MIT, BridgeMind) temel alınmış, genişletilmiştir.</span>',

  /* ---- HUD ---- */
  'ui.canvas.aria': 'Oyun görüntüsü',
  'ui.hud.battery': 'EL FENERİ',
  'ui.hud.closeNote': 'Kapat',
  'ui.hud.floorDefault': 'Zemin Kat',

  /* ---- duraklatma ---- */
  'ui.pause.title': 'DURAKLATILDI',
  'ui.pause.sub': 'Karanlık seni bekliyor.',
  'ui.pause.resume': 'Devam Et',
  'ui.pause.save': 'Kaydet ve Ana Menü',
  'ui.pause.settings': 'Ayarlar',
  'ui.pause.quit': 'Kaydetmeden Çık',
  'ui.pause.hint': 'Devam etmek için tıkla ya da <kbd>ESC</kbd>',

  /* ---- ölüm ---- */
  'ui.death.title': 'Seni Buldu',
  'ui.death.body':
    'Ev, yakaladığını içeride tutar.<br />' +
    'Unutma: ışık onu yakar. Huzmeyi üzerinde tut — ve pillerine dikkat et.',
  'ui.death.retry': 'Tekrar Dene',
  'ui.death.continue': 'Kayıttan Devam Et',
  'ui.death.menu': 'Ana Menü',

  /* ---- kaçış ---- */
  'ui.win.title': 'Kaçtın',
  'ui.win.again': 'Tekrar Gir',
  'ui.win.menu': 'Ana Menü',
  'ui.win.credit':
    'Bu oyun Turan G. için Barış K. tarafından yapılmıştır.<br />' +
    'Bridge Horror House (MIT, BridgeMind) temel alınmış, genişletilmiştir.',

  /* ---- ayarlar ---- */
  'ui.settings.kicker': 'AYARLAR',
  'ui.settings.title': 'Karanlığı Kendine Göre Ayarla',
  'ui.settings.master': 'Ana Ses',
  'ui.settings.tv': 'Televizyon Sesi',
  'ui.settings.sens': 'Fare Hassasiyeti',
  'ui.settings.quality': 'Grafik Kalitesi',
  'ui.settings.quality.auto': 'Otomatik (Önerilen)',
  'ui.settings.quality.low': 'Düşük',
  'ui.settings.quality.medium': 'Orta',
  'ui.settings.quality.high': 'Yüksek',
  'ui.settings.adaptive': 'Uyarlanabilir Çözünürlük',
  'ui.settings.grain': 'Film Greni',
  'ui.settings.invert': 'Fare Ters Çevir (Y ekseni)',
  'ui.settings.language': 'Dil',
  'ui.settings.reducedMotion': 'Hareketi Azalt (sarsıntı ve titremeleri kapat)',
  'ui.settings.lowFlash': 'Parlamayı Azalt (ani ışık patlamalarını yumuşat)',
  'ui.settings.largeText': 'Büyük Metin',
  'ui.settings.fullscreen': 'Tam Ekran',
  'ui.settings.close': 'Kapat',
  'ui.settings.note': 'Ayarlar anında uygulanır ve bu bilgisayarda saklanır.',
  'ui.settings.section.game': 'Oyun',
  'ui.settings.section.access': 'Erişilebilirlik',

  /* ---- hakkında ---- */
  'ui.about.kicker': 'HAKKINDA',
  'ui.about.lead': 'Üç kat. Beş kilit. Tek çıkış.',
  'ui.about.body':
    'Kara Ev, açık kaynaklı <strong>Bridge Horror House</strong> (MIT, BridgeMind) oyununun ruhu korunarak genişletilmiş bir sürümüdür: üç katlı, 27 odalı daha geniş bir ev, yürünebilir merdivenler, yeni notlar, sessiz başlangıç, kayıt sistemi ve her katta kanepeden ya da yataktan rahatça izlenebilen, YouTube destekli bir televizyon.',
  'ui.about.li.base':
    '<strong>Temel alınan oyun:</strong> Bridge Horror House — Copyright (c) 2026 BridgeMind — MIT Lisansı (LICENSE-BRIDGE-HORROR-HOUSE.txt).',
  'ui.about.li.dev': '<strong>Geliştirme:</strong> Barış K. — Turan G. için.',
  'ui.about.li.tech':
    '<strong>Teknoloji:</strong> Three.js, Vite, Electron. Dokular ve ışıklar çalışma anında üretilir; mobilyalar Kenney Furniture Kit (CC0) ve Poly Haven (CC0) GLB modelleri, sesler Freesound (CC0) kayıtlarıdır.',
  'ui.about.li.tv':
    '<strong>Televizyon:</strong> YouTube IFrame Player API. Videolar YouTube üzerinden oynatılır; internet bağlantısı gerekir.',
  'ui.about.li.update':
    '<strong>Güncelleme:</strong> Oyun açılırken yeni sürüm denetlenir; güncelleme varsa oyun başlamadan önce indirilip kurulur, oynanış sırasında kesinti olmaz.',
  'ui.about.close': 'Kapat',

  /* ---- televizyon arayüzü ---- */
  'ui.tv.badge': 'KARA EV · TELEVİZYON',
  'ui.tv.nowDefault': 'Kara Ev Televizyonu',
  'ui.tv.net.online': 'Çevrimiçi',
  'ui.tv.net.offline': 'Çevrimdışı',
  'ui.tv.exitHint':
    '<kbd>E</kbd> / <kbd>ESC</kbd> Kapat <i></i> <kbd>WASD</kbd> Yürü',
  'ui.tv.exitHintSofa':
    '<kbd>E</kbd> / <kbd>ESC</kbd> Kanepeden Kalk <i></i> <kbd>BOŞLUK</kbd> Oynat/Duraklat <i></i> <kbd>H</kbd> Menüleri Gizle',
  'ui.tv.exitHintBed':
    '<kbd>E</kbd> / <kbd>ESC</kbd> Yataktan Kalk <i></i> <kbd>BOŞLUK</kbd> Oynat/Duraklat <i></i> <kbd>H</kbd> Menüleri Gizle',
  'ui.tv.hideUiTitle': 'Tüm menüleri gizle (H)',
  'ui.tv.hideUi': 'Menüleri Gizle',
  'ui.tv.showUiTitle': 'Menüleri göster (H)',
  'ui.tv.showUi': 'Menüleri Göster <kbd>H</kbd>',
  'ui.tv.prev': 'Önceki video',
  'ui.tv.back': '10 saniye geri',
  'ui.tv.playPauseTitle': 'Oynat / Duraklat (Boşluk)',
  'ui.tv.playPauseAria': 'Oynat veya duraklat',
  'ui.tv.fwd': '10 saniye ileri',
  'ui.tv.next': 'Sonraki video',
  'ui.tv.muteTitle': 'Sessiz (M)',
  'ui.tv.muteAria': 'Sesi aç veya kapat',
  'ui.tv.volumeAria': 'Televizyon sesi',
  'ui.tv.sideTitle': 'Liste / Katalog',
  'ui.tv.sideAria': 'Liste veya katalog panelini aç/kapat',
  'ui.tv.powerTitle': 'Televizyonu kapat',
  'ui.tv.powerAria': 'Televizyonu kapat',
  'ui.tv.urlPlaceholder': 'YouTube bağlantısı veya 11 haneli video kimliği yapıştır…',
  'ui.tv.urlAria': 'YouTube bağlantısı veya video kimliği',
  'ui.tv.playUrlTitle': 'Bağlantıdaki videoyu oynat',
  'ui.tv.playUrl': 'Oynat',
  'ui.tv.addQueueTitle': 'Videoyu oynatma listesine ekle',
  'ui.tv.addQueue': 'Sıraya Ekle',
  'ui.tv.zoomAria': 'Yakınlaştırma',
  'ui.tv.zoomTitle': 'YAKINLAŞTIRMA',
  'ui.tv.zoomIn': 'Yakınlaştır',
  'ui.tv.zoomOut': 'Uzaklaştır',
  'ui.tv.zoomLevelAria': 'Yakınlaştırma seviyesi',
  'ui.tv.zoomResetTitle': 'Sıfırla (1,0×)',
  'ui.tv.tabQueue': 'Oynatma Listesi',
  'ui.tv.tabCatalog': 'Katalog',
  'ui.tv.catalogNote':
    'Hazır video kataloğu — API anahtarı gerekmez. Listeden seç, oynat ya da sıraya ekle. Aradığını bulamazsan aşağıdaki kutuya herhangi bir YouTube bağlantısı veya kimliği yapıştırabilirsin.',
  'ui.tv.searchPlaceholder': 'Katalogda ara: film, müzik, doğa, lofi…',
  'ui.tv.searchAria': 'Katalogda ara',
  'ui.tv.genreAll': 'Tümü',

  /* ---- TV dinamik metinleri ---- */
  'tv.fallback.signal': 'SİNYAL BEKLENİYOR',
  'tv.fallback.connecting': 'YOUTUBE BAĞLANIYOR…',
  'tv.fallback.noNet': 'İNTERNET YOK · SİNYAL BEKLENİYOR',
  'tv.fallback.ended': 'VİDEO BİTTİ',
  'tv.fallback.noSignal': 'SİNYAL YOK',
  'tv.status.waiting': 'BEKLEMEDE',
  'tv.status.playing': 'OYNATILIYOR',
  'tv.status.buffering': 'YÜKLENİYOR',
  'tv.status.paused': 'DURAKLATILDI',
  'tv.status.cued': 'HAZIR — OYNAT’A BAS',
  'tv.status.ended': 'BİTTİ',
  'tv.status.connecting': 'BAĞLANIYOR',
  'tv.status.offline': 'ÇEVRİMDIŞI',
  'tv.status.off': 'KAPALI',
  'tv.offline.title': 'YouTube’a bağlanılamadı',
  'tv.offline.body':
    'Televizyon açık ama internet bağlantısı ya da YouTube erişimi yok. Bağlantını kontrol edip tekrar dene.',
  'tv.retry': 'Tekrar Dene',
  'tv.nextVideo': 'Sonraki Video',
  'tv.retryConn': 'Bağlantı Dene',
  'tv.err.title': 'Video oynatılamadı',
  'tv.err.unknown': 'Bilinmeyen bir oynatma hatası oluştu.',
  'tv.err.invalid': 'Bağlantı geçersiz görünüyor. Video kimliğini kontrol et.',
  'tv.err.html5': 'Video HTML5 oynatıcıda oynatılamıyor.',
  'tv.err.removed': 'Video kaldırılmış ya da gizli.',
  'tv.err.embedTitle': 'Bu video gömülmeye kapalı',
  'tv.err.embedBody':
    'Video sahibi, videonun YouTube dışındaki sitelerde (embed) oynatılmasına izin vermiyor. Başka bir video dene.',
  'tv.msg.emptyList': 'Liste boş kalamaz; varsayılan videolar geri yüklendi.',
  'tv.msg.pasteUrl': 'Bir YouTube bağlantısı ya da video kimliği yapıştır.',
  'tv.msg.badUrl':
    'Bağlantı anlaşılamadı. youtube.com/watch?v=… , youtu.be/… veya 11 haneli kimlik gir.',
  'tv.msg.playingFromList': (title) => `Listeden oynatılıyor: ${title}`,
  'tv.msg.fetching': 'Video bilgisi alınıyor…',
  'tv.sub.added': 'Bağlantıdan eklendi',
  'tv.msg.playing': (title) => `Oynatılıyor: ${title}`,
  'tv.msg.addQueueEmpty': 'Sıraya eklemek için bir YouTube bağlantısı ya da kimliği gir.',
  'tv.msg.alreadyInQueue': 'Bu video zaten oynatma listesinde.',
  'tv.msg.addedToQueue': (title, n) => `Sıraya eklendi: ${title} (${n} video)`,
  'tv.msg.addedSimple': (title) => `Sıraya eklendi: ${title}`,
  'tv.catalog.empty':
    'Katalogda eşleşen video yok. Başka bir kelime dene ya da aşağıdaki kutuya bir YouTube bağlantısı yapıştır.',
  'tv.catalog.play': 'Oynat',
  'tv.catalog.playAria': 'Videoyu oynat',
  'tv.catalog.add': 'Sıraya ekle',
  'tv.queue.remove': 'Listeden çıkar',
  'tv.play.pauseTitle': 'Duraklat (Boşluk)',
  'tv.play.playTitle': 'Oynat (Boşluk)',
  'tv.mute.unmute': 'Sesi aç (M)',
  'tv.mute.mute': 'Sessiz (M)',
  'tv.prompt.play': 'Televizyonda oynatmak için aşağıdaki düğmeye bas.',
  'tv.prompt.playButton': '▶ Oynat',
  'tv.ytVideo': (id) => `YouTube videosu (${id})`,
};

const UI_EN = {
  objectiveDormant: 'The house is quiet. You have not touched anything yet.',
  dormantHint: 'The night begins when you take your first key or battery.',
  dormantToast: 'The house is quiet. Look around, turn on the television. Take the first item when you are ready.',
  dormantAwake: 'The house has woken. It begins now.',
  objectiveStart: 'Find the five brass keys',
  objectiveFrontDoor: 'RUN TO THE FRONT DOOR',
  keyLocked: (have) => `Locked tight. Five keyholes. You have ${have} key${have === 1 ? '' : 's'} on you.`,
  keyTaken: (remain) => (remain > 0 ? `A brass key. ${remain} key${remain === 1 ? '' : 's'} left.` : 'The last key. Something has woken.'),
  keyTwo: 'Two keys gone. You can feel it watching you now.',
  keyFour: 'One key left. Listen to the stairs.',
  batteryTaken: 'Fresh batteries. Light is your weapon.',
  banishStalk: 'It scattered. The dark fell quiet again.',
  banishChase: 'It scattered in your beam — but it will gather again. RUN.',
  stalkWarning: 'It is here. Burn it with your light.',
  finaleToast: 'The last key. Something has woken.',
  tvTooFar: 'You are too far from the television.',
  tvAway: 'You moved away from the television.',
  tvGhost: 'Something is coming closer — you should get up!',
  tvHint: 'Turn on / watch the television',
  door: 'Open the door',
  tookNote: 'Note taken',
  paused: 'PAUSED',
  saveFailed: 'Could not save.',
  saveOk: 'Game saved.',
  resumed: 'Resuming where you left off.',
  frontDoorOpen: 'The door is open. Run!',
  promptKey: 'Take the key',
  promptBattery: 'Take the batteries',
  promptNote: 'Read',
  promptFrontDoor: 'Open the front door',
  promptFrontDoorLocked: 'Front door',
  promptSeatBed: 'Watch TV from bed',
  promptSeatSofa: 'Watch TV from the couch',
  pauseSave: 'Save and Main Menu',
  pauseSaveDormant: 'Back to Menu',
  pauseQuit: 'Quit Without Saving',
  pauseSub: 'The dark is waiting for you.',
  pauseSubDormant: 'The house is still quiet.',
  sitLeaveSofa: 'You got up from the couch.',
  sitLeaveBed: 'You got up from the bed.',
  sitHintSofa: 'Get up from the couch',
  sitHintBed: 'Get up from the bed',
  winBanish: (n) => `<br/>You drove it back with your flashlight ${n} time${n === 1 ? '' : 's'}.`,
  winBestNew: 'New best time!',
  winBest: 'Best time:',
  winBody: (banishLine, time, bestLine) =>
    `You found all five keys and made it out of the dark.${banishLine}<br/>Time in the house: ${time}${bestLine}`,
  keysAria: (count, total) => `${count} / ${total} keys`,
  noteFallback: 'Note',
  languageName: 'English',

  'ghost.watcher.name': 'The Watcher',
  'ghost.watcher.desc': 'Patient, heavy and quiet. It never hurries, and it never forgets you.',
  'ghost.prankster.name': 'The Prankster',
  'ghost.prankster.desc': 'Fast and erratic; it vanishes and reappears elsewhere. It loves doors and lights.',
  'ghost.wrath.name': 'The Wrathful',
  'ghost.wrath.desc': 'The largest, fastest and most stubborn. It resists light and takes longer to reform.',
  'ghost.hungry.name': 'The Hungry',
  'ghost.hungry.desc': 'Short, frequent stalks. It finds you through sounds and whispers.',
  profileReveal: (name) => `The house's resident has woken: ${name}.`,

  floors: FLOORS_EN,

  'ui.title.kicker': 'A HORROR GAME',
  'ui.title.sub': 'real psychological horror',
  'ui.titlebar.region': 'Window bar',
  'ui.titlebar.controls': 'Window controls',
  'ui.titlebar.minimize': 'Minimize',
  'ui.titlebar.maximize': 'Maximize',
  'ui.titlebar.restore': 'Restore',
  'ui.titlebar.close': 'Close',
  'ui.notes.kicker': 'RELEASE NOTES',
  'ui.notes.more': 'All release notes',
  'ui.notes.title': 'Release Notes',
  'ui.notes.close': 'Close',
  'ui.btn.continue': 'Continue',
  'ui.btn.start': 'New Game',
  'ui.btn.controls': 'Controls',
  'ui.btn.settings': 'Settings',
  'ui.btn.about': 'About',
  'ui.btn.quit': 'Quit Game',
  'ui.controls.kicker': 'CONTROLS',
  'ui.controls.title': 'Controls',
  'ui.controls.move': 'Move',
  'ui.controls.look': 'Look',
  'ui.controls.run': 'Run',
  'ui.controls.interact': 'Interact',
  'ui.controls.flashlight': 'Flashlight',
  'ui.controls.pause': 'Pause',
  'ui.controls.sit': 'Sit or Stand on the Couch / Bed',
  'ui.controls.hideUi': 'Hide Television Menus',
  'ui.controls.close': 'Close',
  'ui.title.story':
    'Find five brass keys, search three floors and open the front door. When it comes toward you, hold your beam on it — light burns it, but it drains your batteries too.<br />' +
    'The television in the living room still works. You are on the couch; take a short break if you like.',
  'ui.title.warn': 'HEADPHONES RECOMMENDED — CONTAINS SUDDEN LOUD SOUNDS AND FLASHING IMAGES',
  'ui.title.credit':
    'This game was made by Barış K. for Turan G.<br />' +
    '<span>Based on Bridge Horror House (MIT, BridgeMind) and expanded.</span>',

  'ui.canvas.aria': 'Game view',
  'ui.hud.battery': 'FLASHLIGHT',
  'ui.hud.closeNote': 'Close',
  'ui.hud.floorDefault': 'Ground Floor',

  'ui.pause.title': 'PAUSED',
  'ui.pause.sub': 'The dark is waiting for you.',
  'ui.pause.resume': 'Resume',
  'ui.pause.save': 'Save and Main Menu',
  'ui.pause.settings': 'Settings',
  'ui.pause.quit': 'Quit Without Saving',
  'ui.pause.hint': 'Click to resume or press <kbd>ESC</kbd>',

  'ui.death.title': 'It Found You',
  'ui.death.body':
    'The house keeps what it catches.<br />' +
    'Remember: light burns it. Keep the beam on it — and watch your batteries.',
  'ui.death.retry': 'Try Again',
  'ui.death.continue': 'Continue from Save',
  'ui.death.menu': 'Main Menu',

  'ui.win.title': 'You Escaped',
  'ui.win.again': 'Go Back In',
  'ui.win.menu': 'Main Menu',
  'ui.win.credit':
    'This game was made by Barış K. for Turan G.<br />' +
    'Based on Bridge Horror House (MIT, BridgeMind) and expanded.',

  'ui.settings.kicker': 'SETTINGS',
  'ui.settings.title': 'Tune the Dark to Your Liking',
  'ui.settings.master': 'Master Volume',
  'ui.settings.tv': 'TV Volume',
  'ui.settings.sens': 'Mouse Sensitivity',
  'ui.settings.quality': 'Graphics Quality',
  'ui.settings.quality.auto': 'Automatic (Recommended)',
  'ui.settings.quality.low': 'Low',
  'ui.settings.quality.medium': 'Medium',
  'ui.settings.quality.high': 'High',
  'ui.settings.adaptive': 'Adaptive Resolution',
  'ui.settings.grain': 'Film Grain',
  'ui.settings.invert': 'Invert Mouse (Y axis)',
  'ui.settings.language': 'Language',
  'ui.settings.reducedMotion': 'Reduce Motion (turn off shakes and jitter)',
  'ui.settings.lowFlash': 'Reduce Flashes (soften sudden light bursts)',
  'ui.settings.largeText': 'Large Text',
  'ui.settings.fullscreen': 'Fullscreen',
  'ui.settings.close': 'Close',
  'ui.settings.note': 'Settings apply instantly and are stored on this computer.',
  'ui.settings.section.game': 'Game',
  'ui.settings.section.access': 'Accessibility',

  'ui.about.kicker': 'ABOUT',
  'ui.about.lead': 'Three floors. Five locks. One way out.',
  'ui.about.body':
    'Kara Ev is an expanded version that keeps the spirit of the open-source <strong>Bridge Horror House</strong> (MIT, BridgeMind): a larger three-floor, 27-room house, walkable stairs, new notes, a quiet beginning, a save system and a YouTube-powered television you can comfortably watch from the couch or bed on every floor.',
  'ui.about.li.base':
    '<strong>Based on:</strong> Bridge Horror House — Copyright (c) 2026 BridgeMind — MIT License (LICENSE-BRIDGE-HORROR-HOUSE.txt).',
  'ui.about.li.dev': '<strong>Development:</strong> Barış K. — for Turan G.',
  'ui.about.li.tech':
    '<strong>Technology:</strong> Three.js, Vite, Electron. Textures and lights are generated at runtime; furniture uses Kenney Furniture Kit (CC0) and Poly Haven (CC0) GLB models, sounds are Freesound (CC0) recordings.',
  'ui.about.li.tv':
    '<strong>Television:</strong> YouTube IFrame Player API. Videos play through YouTube; an internet connection is required.',
  'ui.about.li.update':
    '<strong>Updates:</strong> A new version is checked when the game opens; if an update exists it is downloaded and installed before play starts, so gameplay is never interrupted.',
  'ui.about.close': 'Close',

  'ui.tv.badge': 'KARA EV · TELEVISION',
  'ui.tv.nowDefault': 'Kara Ev Television',
  'ui.tv.net.online': 'Online',
  'ui.tv.net.offline': 'Offline',
  'ui.tv.exitHint':
    '<kbd>E</kbd> / <kbd>ESC</kbd> Close <i></i> <kbd>WASD</kbd> Move',
  'ui.tv.exitHintSofa':
    '<kbd>E</kbd> / <kbd>ESC</kbd> Get Up from Couch <i></i> <kbd>SPACE</kbd> Play/Pause <i></i> <kbd>H</kbd> Hide Menus',
  'ui.tv.exitHintBed':
    '<kbd>E</kbd> / <kbd>ESC</kbd> Get Up from Bed <i></i> <kbd>SPACE</kbd> Play/Pause <i></i> <kbd>H</kbd> Hide Menus',
  'ui.tv.hideUiTitle': 'Hide all menus (H)',
  'ui.tv.hideUi': 'Hide Menus',
  'ui.tv.showUiTitle': 'Show menus (H)',
  'ui.tv.showUi': 'Show Menus <kbd>H</kbd>',
  'ui.tv.prev': 'Previous video',
  'ui.tv.back': 'Back 10 seconds',
  'ui.tv.playPauseTitle': 'Play / Pause (Space)',
  'ui.tv.playPauseAria': 'Play or pause',
  'ui.tv.fwd': 'Forward 10 seconds',
  'ui.tv.next': 'Next video',
  'ui.tv.muteTitle': 'Mute (M)',
  'ui.tv.muteAria': 'Mute or unmute',
  'ui.tv.volumeAria': 'Television volume',
  'ui.tv.sideTitle': 'Queue / Catalog',
  'ui.tv.sideAria': 'Open or close the queue or catalog panel',
  'ui.tv.powerTitle': 'Turn off the television',
  'ui.tv.powerAria': 'Turn off the television',
  'ui.tv.urlPlaceholder': 'Paste a YouTube link or 11-character video ID…',
  'ui.tv.urlAria': 'YouTube link or video ID',
  'ui.tv.playUrlTitle': 'Play the video from the link',
  'ui.tv.playUrl': 'Play',
  'ui.tv.addQueueTitle': 'Add the video to the queue',
  'ui.tv.addQueue': 'Add to Queue',
  'ui.tv.zoomAria': 'Zoom',
  'ui.tv.zoomTitle': 'ZOOM',
  'ui.tv.zoomIn': 'Zoom in',
  'ui.tv.zoomOut': 'Zoom out',
  'ui.tv.zoomLevelAria': 'Zoom level',
  'ui.tv.zoomResetTitle': 'Reset (1.0×)',
  'ui.tv.tabQueue': 'Queue',
  'ui.tv.tabCatalog': 'Catalog',
  'ui.tv.catalogNote':
    'Built-in video catalog — no API key needed. Pick from the list, play or add to the queue. If you cannot find what you want, paste any YouTube link or ID into the box below.',
  'ui.tv.searchPlaceholder': 'Search catalog: film, music, nature, lofi…',
  'ui.tv.searchAria': 'Search catalog',
  'ui.tv.genreAll': 'All',

  'tv.fallback.signal': 'WAITING FOR SIGNAL',
  'tv.fallback.connecting': 'CONNECTING TO YOUTUBE…',
  'tv.fallback.noNet': 'NO INTERNET · WAITING FOR SIGNAL',
  'tv.fallback.ended': 'VIDEO ENDED',
  'tv.fallback.noSignal': 'NO SIGNAL',
  'tv.status.waiting': 'STANDBY',
  'tv.status.playing': 'PLAYING',
  'tv.status.buffering': 'LOADING',
  'tv.status.paused': 'PAUSED',
  'tv.status.cued': 'READY — PRESS PLAY',
  'tv.status.ended': 'ENDED',
  'tv.status.connecting': 'CONNECTING',
  'tv.status.offline': 'OFFLINE',
  'tv.status.off': 'OFF',
  'tv.offline.title': 'Could not connect to YouTube',
  'tv.offline.body':
    'The television is on, but there is no internet connection or YouTube access. Check your connection and try again.',
  'tv.retry': 'Try Again',
  'tv.nextVideo': 'Next Video',
  'tv.retryConn': 'Test Connection',
  'tv.err.title': 'Could not play video',
  'tv.err.unknown': 'An unknown playback error occurred.',
  'tv.err.invalid': 'The link looks invalid. Check the video ID.',
  'tv.err.html5': 'The video cannot play in an HTML5 player.',
  'tv.err.removed': 'The video has been removed or made private.',
  'tv.err.embedTitle': 'This video cannot be embedded',
  'tv.err.embedBody':
    'The owner does not allow this video to be played on sites outside YouTube (embed). Try another video.',
  'tv.msg.emptyList': 'The queue cannot be empty; default videos were restored.',
  'tv.msg.pasteUrl': 'Paste a YouTube link or video ID.',
  'tv.msg.badUrl':
    'Could not parse the link. Enter youtube.com/watch?v=… , youtu.be/… or an 11-character ID.',
  'tv.msg.playingFromList': (title) => `Playing from queue: ${title}`,
  'tv.msg.fetching': 'Fetching video info…',
  'tv.sub.added': 'Added from link',
  'tv.msg.playing': (title) => `Playing: ${title}`,
  'tv.msg.addQueueEmpty': 'Enter a YouTube link or ID to add to the queue.',
  'tv.msg.alreadyInQueue': 'This video is already in the queue.',
  'tv.msg.addedToQueue': (title, n) => `Added to queue: ${title} (${n} video${n === 1 ? '' : 's'})`,
  'tv.msg.addedSimple': (title) => `Added to queue: ${title}`,
  'tv.catalog.empty':
    'No matching videos in the catalog. Try another word or paste a YouTube link into the box below.',
  'tv.catalog.play': 'Play',
  'tv.catalog.playAria': 'Play video',
  'tv.catalog.add': 'Add to queue',
  'tv.queue.remove': 'Remove from queue',
  'tv.play.pauseTitle': 'Pause (Space)',
  'tv.play.playTitle': 'Play (Space)',
  'tv.mute.unmute': 'Unmute (M)',
  'tv.mute.mute': 'Mute (M)',
  'tv.prompt.play': 'Press the button below to play it on the television.',
  'tv.prompt.playButton': '▶ Play',
  'tv.ytVideo': (id) => `YouTube video (${id})`,
};

const LANGS = {
  tr: { notes: NOTES_TR, ui: UI_TR },
  en: { notes: NOTES_EN, ui: UI_EN },
};

let currentLang = 'tr';

export function getLanguage() {
  return currentLang;
}

export function setLanguage(lang) {
  currentLang = lang === 'en' ? 'en' : 'tr';
  return currentLang;
}

/** Belirtilen dilde (varsayılan: etkin dil) metin/çeviri işlevi döndürür. */
export function tfFor(lang, key, ...args) {
  const table = LANGS[lang]?.ui || UI_TR;
  let v = table[key];
  if (v === undefined) v = UI_TR[key];
  if (typeof v === 'function') return v(...args);
  return v;
}

export function tf(key, ...args) {
  return tfFor(currentLang, key, ...args);
}

/**
 * Geriye dönük TEXT.foo kullanımı: etkin dile göre her erişimde güncel değeri döndürür.
 * (Eski kod TEXT.keyTaken(3) gibi çağırmaya devam eder; dil değişince sonuç da değişir.)
 */
export const TEXT = new Proxy(
  {},
  {
    get(_, key) {
      if (typeof key !== 'string') return undefined;
      const raw = currentLang === 'en' ? UI_EN[key] : UI_TR[key];
      if (typeof raw === 'function') return (...args) => tfFor(currentLang, key, ...args);
      return tf(key);
    },
    has(_, key) {
      return typeof key === 'string' && (key in UI_TR || key in UI_EN);
    },
  },
);

export function getNotes(lang = currentLang) {
  return (LANGS[lang] || LANGS.tr).notes;
}

export function getNote(id, lang = currentLang) {
  return getNotes(lang).find((n) => n.id === id) || null;
}

export function getFloorLabels(lang = currentLang) {
  return (LANGS[lang] || LANGS.tr).ui.floors;
}

/** Statik HTML öğelerindeki data-i18n* özniteliklerini etkin dile göre günceller. */
export function applyStaticI18n(root = document) {
  if (!root || typeof root.querySelectorAll !== 'function') return;
  const lang = currentLang;
  if (document.documentElement) document.documentElement.lang = lang;
  root.querySelectorAll('[data-i18n]').forEach((el) => {
    const v = tfFor(lang, el.dataset.i18n);
    if (typeof v === 'string') el.textContent = v;
  });
  root.querySelectorAll('[data-i18n-html]').forEach((el) => {
    const v = tfFor(lang, el.dataset.i18nHtml);
    if (typeof v === 'string') el.innerHTML = v;
  });
  root.querySelectorAll('[data-i18n-title]').forEach((el) => {
    const v = tfFor(lang, el.dataset.i18nTitle);
    if (typeof v === 'string') el.title = v;
  });
  root.querySelectorAll('[data-i18n-aria]').forEach((el) => {
    const v = tfFor(lang, el.dataset.i18nAria);
    if (typeof v === 'string') el.setAttribute('aria-label', v);
  });
  root.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    const v = tfFor(lang, el.dataset.i18nPlaceholder);
    if (typeof v === 'string') el.setAttribute('placeholder', v);
  });
}

/* Geriye dönük dışa aktarımlar (Türkçe varsayılan). */
export const NOTES = NOTES_TR;
export const NOTE_BY_ID = Object.fromEntries(NOTES_TR.map((n) => [n.id, n]));
export const FLOOR_LABELS = FLOORS_TR;
