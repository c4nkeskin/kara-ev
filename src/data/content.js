/**
 * Kara Ev — hikâye notları ve metinler.
 */

/** Evin içine serpiştirilmiş notlar (id, başlık, metin). */
export const NOTES = [
  {
    id: 'n-f0-foyer',
    title: 'Giriş Holü — Son Gün',
    text:
      'Her pencereyi dışarıdan tahtaladılar.\n\n' +
      'Ön kapıda artık beş kilit var. Anahtarları evin dört bir yanına sakladım — mutfak, çalışma odası, ebeveyn yatak odası, kütüphane, sandık odası… Hangisinin nerede olduğunu ben bile unuttum. Öyle ki O da hepsini bir araya getiremesin.\n\n' +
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
      'Annem televizyonu kapatmamı söylüyor ama salondaki televizyon hiç elektrik almıyor.\n\n' +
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

export const NOTE_BY_ID = Object.fromEntries(NOTES.map((n) => [n.id, n]));

export const TOTAL_KEYS = 5;
export const BATTERY_REFILL = 45;

/** Ekranda gösterilen kısa metinler. */
export const TEXT = {
  objectiveDormant: 'Ev sessiz. Henüz hiçbir şeye dokunmadın.',
  dormantHint: 'İlk anahtarı ya da pili aldığında gece başlar.',
  dormantToast: 'Ev sessiz. Etrafı gez, televizyonu aç. Hazır olduğunda ilk eşyayı al.',
  dormantAwake: 'Ev uyandı. Artık başladı.',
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
};

export const FLOOR_LABELS = ['Zemin Kat', '1. Kat', '2. Kat — Tavan Arası'];
