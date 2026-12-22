# Kara Ev

**Üç kat. Beş kilit. Tek çıkış.**

> Bu oyun **Turan G.** için **Barış K.** tarafından yapılmıştır.

Birinci şahıs 3B korku oyunu: üç katlı, dokuzar odalı eski bir evde beş pirinç anahtarı bul, karanlıkta seni izleyen şeyden kaç ve ön kapıdan çık. Her kattaki televizyonda gerçek bir YouTube oynatıcısı çalışır; kanepene ya da yatağına kurulup kısa bir molanın ardından eve geri dönebilirsin.

**Temel alınan proje:** [Bridge Horror House](https://github.com/bridge-mind/bridge-horror-house) (MIT, Copyright © 2026 BridgeMind) — oyunun ruhu, mekanikleri (el feneri pili, ışığın hayaleti yakması, ikinci anahtardan sonra takip, final kovalamacası, duvarlardan geçen hayalet, prosedürel dokular ve sesler, Three.js + Vite) korunmuş ve genişletilmiştir. Özgün lisans `LICENSE-BRIDGE-HORROR-HOUSE.txt` dosyasında, bu projenin lisansı `LICENSE` dosyasındadır.

---

## Özellikler

- **3 kat, 27 oda (her katta 9):**
  - Zemin kat: Salon, Giriş Holü, Yemek Odası, Koridor (batı ve doğu kanadı), Çalışma Odası, Yatak Odası, Mutfak, Banyo, Kiler.
  - 1. kat: Ebeveyn Yatak Odası, Üst Hol, Kütüphane, Koridor, Çocuk Odası, Banyo, Misafir Odası, Arşiv, Kiler.
  - 2. kat: Eski Eşya Deposu, Tavan Arası Holü, Hizmetçi Odası, Koridor, Sandık Odası, Dikiş Odası, Tavan Arası, Kurutma Odası, Kömürlük.

  İki merdiven boşluğu (batı: zemin → 1. kat, doğu: 1. → 2. kat) katları gerçek, yürünebilir basamaklarla birbirine bağlar; korkuluklar ve merdiven boşluğu çevresindeki bariyerler düşmeyi engeller.
- **Gerçek 3B mobilya modelleri:** evin tüm odalarındaki mobilyalar (kanepe, koltuk, yatak, masa, sandalye, kitaplık, dolap, mutfak tezgâhı, buzdolabı, küvet, lavabo, klozet, sandık, kutu, portmanto…) prosedürel küpler yerine Kenney "Furniture Kit" (CC0) paketinden alınan gerçek GLB modelleridir. Modeller eve uyacak biçimde antika/karanlık palete boyanır, ölçeklenir ve çarpışma kutuları ayak izlerine göre hesaplanır. Dede saati, çatı kirişleri, halılar, duvarlar, kapılar ve eşyalar prosedürel kalır.
- **Sessiz başlangıç:** "Yeni Oyun"da oyun henüz başlamaz. İlk anahtarı ya da pili alana kadar ev sessizdir: bütün odaları ve merdivenleri serbestçe gezebilir, notları okuyabilir, televizyonu açıp kanepede izleyebilirsin. Bu sırada sayaç durur, pil azalmaz, hayalet ve gerilim olayları kapalıdır, kayıt yazılmaz ("Kaydet ve Ana Menü" bu aşamada "Menüye Dön" olur). İlk anahtar ya da pili aldığın an "Ev uyandı. Artık başladı." bildirimi gelir; sayaç, pil, kayıt ve asıl korku o andan itibaren devreye girer.
- **Beş anahtar, beş kilit:** anahtarlar zemin kattaki mutfak ve çalışma odasında, 1. kattaki ana yatak odası ve kütüphanede, 2. kattaki sandık odasında saklıdır. İkinci anahtardan sonra evin sakinleri seni izlemeye başlar. Beşinci anahtar elektriği keser ve son kovalamacayı başlatır; ön kapı ancak beş anahtarla açılır.
- **Hayalet:** karanlıkta belirir, seni takip eder, merdivenlerden geçer, duvarların içinden süzülür. Fenerinle (ışıkla) üzerine tutarsan dağılır — ama bu pilden yer. Yakalanırsan ölürsün; kaydından devam edebilirsin.
- **Her katta bir YouTube televizyonu (toplam 3):** gerçek YouTube IFrame oynatıcısı; zemin katta salon kanepesinin karşısında, 1. katta üst holde kanepenin karşısında, 2. katta hizmetçi odasında yatağın karşısında duran televizyonların ekranında çalışır. Üç televizyon aynı yayını paylaşır; her birinin kendi açma/kapama düğmesi, ışığı ve çarpışması vardır. Aç/kapa, oynat/duraklat, ileri-geri sarma, ses, sessiz, oynatma listesi, 49 videoluk yerleşik katalog (tür filtresi ve arama), YouTube bağlantısı veya 11 haneli video kimliği yapıştırma (oEmbed ile başlık çözümü). Arayüz menzilden (2,6–3,3 m) uzaklaşınca kendiliğinden kapanır; oynatma devam eder, ses mesafeye göre azalır. İnternet yoksa ekranda ve panelde açık bir uyarı çıkar. YouTube ekranı televizyonun gövdesindeki 16:9 ekran düzlemiyle birebir aynı yerde ve boyuttadır; görüntüyü çerçeveye sığdırmak için kamera FOV'u ya da görüntü kaydırması gibi bir hile kullanılmaz. Video, hangi açıdan ve hangi pencere boyutunda bakılırsa bakılsın ekranı kenardan kenara kaplar; çerçevenin içinde boşluk ya da kayma olmaz.
- **Rahat izleme modu:** kanepede ya da yatakta oturarak izleme yalnızca o eşyanın kendisine bakıp `E` ile etkileşerek açılır (salon kanepesi, üst hol kanepesi, hizmetçi odası yatağı); arayüzde oturma düğmesi ya da klavye kısayolu yoktur. Düşük HUD, ekranı kaplayan arayüz, hayalet yaklaşınca otomatik kalkış. Otururken de video bağlantısı yapıştırma alanı ve OYNAT / SIRAYA EKLE düğmeleri alt panelde açık kalır. Sol taraftaki dikey yakınlaştırma menüsüyle (`+`, dikey kaydırıcı, `−`, değere tıklayınca sıfırla) ekran 0,8×–2,2× arasında yakınlaştırılabilir; seviye hatırlanır. Yakınlaştırma tamamen televizyona odaklıdır: kamera her seviyede ekranın merkezine kilitlenir ve görüş açısı TV'nin açısal boyuna göre hesaplanır, böylece ekran büyürken ortada kalır ve en yüksek seviyede bile kadraja tamamen sığar. `H` tuşu ya da üst çubuktaki "Menüleri Gizle" düğmesiyle tüm TV menüleri kapatılabilir; ekranın köşesindeki "Menüleri Göster" düğmesi veya `H` ile geri gelir, `E`/`ESC` yine çıkış yapar. Arayüz panelleri ölçülen yüksekliklere göre yerleştiği için farklı pencere boyutlarında birbirinin üstüne binmez.
- **İnceleme modu (geçici, `F9`):** ev tamamen aydınlanır; hayalet, korku olayları, sayaç, pil tükenmesi ve eşya toplama ipuçları devre dışı kalır, vinyet/gren/pil göstergesi gizlenir. Ayar `localStorage` içinde (`karaev.inspect.v1`) saklanır; `F9` ile normal karanlığa dönülür.
- **Türkçe arayüz:** menü, HUD, duraklatma, ayarlar, hakkında, 11 okunabilir not, ipuçları, ölüm ve final ekranları.
- **Ayarlar:** ana ses, televizyon sesi, fare hassasiyeti, grafik kalitesi (otomatik / düşük / orta / yüksek), uyarlanabilir çözünürlük, film greni, Y eksenini ters çevirme. Değişiklikler anında uygulanır ve bilgisayarda saklanır.
- **Kayıt ve devam:** otomatik kayıt + duraklatma ekranından kaydetme, kayıttan devam, en iyi süre. Veriler `localStorage` içinde tutulur (`karaev.save.v1`, `karaev.best.v1`, `karaev.settings.v1`).
- **Masaüstü uygulaması:** Electron 45 ile Windows için kurulum (NSIS). Kurulumun ilk sayfasında lisans anahtarı istenir; yalnızca geçerli anahtar girildiğinde devam edilebilir ve her anahtar ilk kurulduğu bilgisayara kilitlenir (ayrıntı: "Kurulum" bölümü). Oyun sabit `http://127.0.0.1:17917` adresinden sunulur; böylece ayarlar ve kayıtlar uygulama kapatılıp açıldığında korunur.
- **Gerçek kayıtlı sesler:** ayak sesleri, gıcırtılar, kapı, çarpma, fısıltı, çığlık, hırıltı, gök gürültüsü, kalp atışı, kovalama müziği, rüzgâr/yağmur/ev ambiyansı ve TV paraziti dâhil 27 ses, `public/audio/` altındaki gerçek kayıtlardan (Freesound, CC0 1.0) yüklenir; Web Audio API ile konumsal pan, mesafeye göre azalma, yankı (convolver), döngüler ve üst üste bindirme uygulanır. Ayrıntılı kaynak listesi `public/audio/CREDITS.txt` ve `ASSETS_CREDITS.md` dosyasındadır.
- **Prosedürel dokular, gerçek mobilya modelleri:** duvar kâğıtları, ahşap/porselen dokuları, portreler (8 adet; her biri duvar yüzeyine sıfır, pencere/kapı/mobilya ile çakışmayacak konumda), halılar, ışıklar ve arayüz simgeleri çalışma anında üretilir; mobilyalar ise `public/models/furniture/` altındaki GLB modelleridir (Kenney Furniture Kit, CC0).

---

## Kurulum (oyuncu için)

`release/` klasöründeki dosyalar:

- `KaraEv-Setup-1.0.0.exe` — Windows kurulum sihirbazı (masaüstü ve başlat menüsü kısayolları, kaldırma aracı). Kurulumun ilk sayfası olan "Lisans Anahtarı" sayfasında geçerli bir anahtar girilmeden ilerlenemez; boş, yanlış ya da başka bilgisayarda kullanılmış anahtarda "İleri" çalışmaz ve sayfada kalınır. Anahtar doğrulaması internet üzerinden Cloudflare aktivasyon servisine yapılır; kurulum sırasında internet gerekir. Sessiz kurulum yalnızca `/KEY=KARA-XXXX-XXXX-XXXX` parametresiyle çalışır (`KaraEv-Setup-1.0.0.exe /S /KEY=...`); parametresiz, hatalı ya da başka bilgisayara bağlı anahtarda hata koduyla (2) çıkar ve hiçbir şey kurmaz.
- `SHA256SUMS.txt` — dosyanın SHA-256 özeti.

**Lisans anahtarları (tek bilgisayar kilidi):** 1000 adet anahtar proje kökündeki `license-keys.txt` dosyasındadır (`KARA-XXXX-XXXX-XXXX` biçiminde, 0/O/1/I içermeyen 32 karakterlik alfabeden). Anahtarlar artık kurulum paketine gömülmez; Cloudflare Workers + KV üzerinde çalışan `https://kara-ev-license.shetools.workers.dev` servisinde tutulur (`license-server/` klasörü: `worker.js`, `deploy.mjs`, `seed.mjs`). Kurulum ilk kez geçerli bir anahtarla yapıldığında anahtar, o bilgisayarın kalıcı kimliğine (Windows `MachineGuid`) bağlanır. Aynı anahtar aynı bilgisayarda tekrar kurulumda çalışır; başka bir bilgisayarda "Bu lisans anahtarı başka bir bilgisayarda kullanılmış" mesajıyla reddedilir. Bir oyuncu bilgisayar değiştirirse anahtarı sıfırlamak için (yönetici jetonu `license-admin.txt` içinde, git dışı) `POST /admin/reset` uç noktası kullanılır; durum sorgusu `POST /admin/status` uç noktasındadır (`x-admin-token` başlığı gerekir). `license-keys.txt` ve `license-admin.txt` dosyalarını oyunu dağıtırken paylaşma, sadece kendinde tut.

Kurulumdan sonra televizyonun YouTube videolarını oynatabilmesi için internet bağlantısı gerekir; internet yoksa oyunun geri kalanı tamamen çalışır ve televizyon açık bir uyarı gösterir.

---

## Kontroller

| Tuş | İşlev |
| --- | --- |
| `W` `A` `S` `D` | Yürü |
| Fare | Etrafa bak |
| `Shift` | Koş |
| `E` | Etkileşim (kapı, not, anahtar, pil, televizyon, kanepe/yatakta TV izleme, kanepeden/yataktan kalkma) |
| `F` | El feneri |
| `ESC` | Duraklat / televizyon arayüzünü kapat |
| `F9` | Geçici inceleme modu (tam aydınlık ev) aç/kapat |
| `F11` (masaüstü) | Tam ekran |

**Televizyon açıkken:** `Boşluk` oynat/duraklat, `←` `→` 10 saniye geri/ileri, `↑` `↓` ses, `M` sessiz, `H` tüm menüleri gizle/göster, `E` veya `ESC` arayüzü kapat / kanepeden-yataktan kalk (televizyon açık kalır, ses devam eder), `WASD` televizyondan uzaklaş. Kanepede ya da yatakta izlemek için o kanepenin/yatağın kendisine bakıp `E` tuşuna bas.

---

## Geliştirici komutları

Gereksinimler: Node.js 20+ ve Windows (masaüstü paketi için).

```bash
npm install          # bağımlılıklar
npm run dev          # geliştirme sunucusu (Vite)
npm run build        # dist/ üretir
npm run preview      # dist/ önizlemesi (http://localhost:4173)
npm run desktop      # derle + Electron ile aç
npm run desktop:dir  # release/win-unpacked paketi
npm run desktop:all  # lisans anahtarlı kurulum paketi (release/)
```

Masaüstü sarmalayıcı `electron/main.cjs` (ana süreç, sabit portlu yerel sunucu, tek örnek kilidi, izinler) ve `electron/preload.cjs` (`window.desktop`: `isDesktop`, `platform`, `info()`, `quit()`) dosyalarından oluşur. `contextIsolation` açık, `nodeIntegration` kapalı ve `sandbox` etkindir.

### Proje yapısı

```
index.html              Türkçe DOM iskeleti (menüler, HUD, TV arayüzü)
src/main.js             giriş noktası
src/Game.js             oyun denetleyicisi, ayarlar, girişler, kayıt, final
src/world/House.js      üç katlı ev, odalar, mobilya yerleşimi, kapılar, eşyalar, çarpışma
src/world/FurnitureModels.js  GLB mobilya yükleyici, ölçek/merkezleme, antika palet
src/player/Player.js    birinci şahıs hareket, yürünebilir merdivenler, fener
src/systems/Ghost.js    hayalet yapay zekâsı (takip, kovalama, kat geçişi)
src/systems/ScareDirector.js  gerilim, ani korkular, takip zamanlaması
src/systems/TVSystem.js televizyon: YouTube IFrame, katalog, ses, çevrimdışı
src/ui/HUD.js           HUD, not okuyucu, bildirimler, ekranlar
src/data/content.js     Türkçe metinler, notlar, sabitler
src/data/tvCatalog.js   doğrulanmış 49 videoluk katalog
src/core/Settings.js    kalıcı ayarlar ve kalite profilleri
src/core/SaveSystem.js  kayıt ve en iyi süre
src/styles/main.css     stiller (CSS3D ekran, TV arayüzü, menüler)
electron/               masaüstü ana süreç ve preload
build/                  uygulama simgeleri, kurulum görselleri ve kurulum betiği (installer.nsh)
license-keys.txt        kurulum için 1000 adet lisans anahtarı (dağıtıma dâhil edilmez, aktivasyon servisine yüklenir)
license-admin.txt       aktivasyon servisi yönetici jetonu (git dışı, sadece proje sahibinde)
license-server/         Cloudflare Worker lisans aktivasyon servisi (worker.js, deploy.mjs, seed.mjs)
public/icon.png         sekme simgesi
public/models/furniture/  Kenney Furniture Kit (CC0) GLB mobilya modelleri + lisans metni
shots/                  test ekran görüntüleri ve raporları (git dışı)
```

---

## Test ve doğrulama

Bu sürüm yayınlanmadan önce aşağıdaki otomatik sınamalar çalıştırılmıştır (betikler ve ekran görüntüleri bu bilgisayarda `shots/` klasöründe, depo dışında tutulur):

- **Yerleşim ve çarpışma denetimi:** 3 kattaki tüm eşyalar (5 anahtar, piller, 11 not) serbest bir hücreden 2,45 m içinde ve görüş hattında erişilebilir; 27 odanın tamamı gezilebilir; kapılar listelenir.
- **Oynanış sınaması (gerçek GPU'lu Chrome):** not açma/kapama, pil toplama, kapı açma, beş anahtarın tamamının alınması, ikinci anahtardan sonra takip, ışıkla yakma, hayaletin 0 → 1 → 2 kat takibi, yakalanma ve kayıttan devam, duraklatma, kaydetme, menüden devam, ayarların anında uygulanması, beşinci anahtar sonrası elektrik kesintisi ve kovalama, ön kapının açılması, kaçış/final ekranı, yeni oyun.
- **Pencere görünürlük sınaması:** üç kattaki 24 pencerenin tamamı içeriden tek tek fotoğraflandı; önünü kapatan kitaplık, dolap, sergen ve kanepenin kapatmaması için pencere ve mobilya konumları düzeltildi, her pencerenin camı ve çerçevesi tamamen görünür durumda.
- **Televizyon sınaması:** 49 katalog videosunun gerçek gömülü oynatıcıda açılması, katalog araması, bağlantı yapıştırma, geçersiz bağlantı uyarısı, ses kaydırıcısı, kanepede izleme, Boşluk/ESC davranışı, uzaklaşınca katmanın gizlenmesi ve sesin azalması, hayalet yaklaşınca otomatik kalkış, canlı bağlantı kopması, engelli API ve "Tekrar Dene" / otomatik toparlanma.
- **Üç televizyon sınaması:** üç kattaki televizyonun da `E` ile açılması, kendi konumunda görünmesi, kanepede/yatakta izlemenin yalnızca kanepenin/yatağın kendisine `E` ile bakılarak açılması ("Kanepede TV izle" / "Yatakta TV izle" ipucu), panelde oturma düğmesi ya da `C` kısayolu bulunmaması, TV ekranının gövdeyle piksel piksel çakışması ve videonun ekranı kenardan kenara kaplaması, ESC ile çıkışta o kattaki durma noktasına dönülmesi, her televizyonun kendi güç/ışık/parıltı durumu, menzil dışına çıkınca arayüzün kapanması, hayaletin otururken kaldırması, güç düğmesiyle yalnızca odaklanılan televizyonun kapanması ve tümü kapalıyken oynatmanın durması.
- **Kapı, eşik ve portre sınaması:** yedi kapının açık kanadının duvar, çerçeve ya da eşyayla çakışmaması; 1. ve 2. kat kapı eşiklerinde dikiş/boşluk/z-fighting olmaması (döşemeler tek parça, duvarlar üst döşemenin içine oturur); toplam 8 portrenin duvara sıfır ve çakışmasız durması.
- **TV perde, yakınlaştırma ve arayüz düzeni sınaması:** yandan ilk açılışta bekleme perdesinin dört köşesinin ekranın izdüşümüyle birebir çakışması (hata 0 px); kanepe/yatak modunda dikey yakınlaştırma menüsünün görünmesi, `+`/`−`/kaydırıcı/sıfırlama ve kalıcılık; üç televizyonda da 0,8×–2,2× arasında ekranın kadrajda ortalanması ve tamamen içeride kalması; `H` ve düğmeyle tüm menülerin gizlenip geri açılması, gizliyken `ESC` ile çıkış; 1600×900, 1366×650, 1280×720 ve 1024×768 boyutlarında, yan panel açık/kapalıyken ve mesaj kutusu açıkken hiçbir panelin çakışmaması; salon kanepesinin 20 cm geri çekilmesiyle geçiş koridorunun açılması.
- **Merdiven sınaması:** batı merdiveni (zemin → 1. kat) ve doğu merdiveni (1. → 2. kat) yukarı ve aşağı yürüyerek tamamlanır; basamaklarda yandan kayma engellenir, korkuluk/bariyerler koridordan merdiven boşluğuna girişi keser, üst kattan basamağa yan adımda yükseklik doğru oturur.
- **Mobilya modeli sınaması:** 43 GLB modelinin tamamı yüklenir; 27 oda ve 40 eşya erişilebilir kalır, sıfır konsol hatası; F9 tam aydınlık görüntüleriyle her oda gözden geçirilir.
- **İnceleme modu sınaması:** `F9` ile aydınlatma/efekt geçişi, hayalet ve toplamanın kapanması, ayarın kalıcılığı, `F9` ile normal karanlığa dönüş.
- **Masaüstü sınaması (gerçek Electron paketi):** `http://127.0.0.1:17917` kaynağı, `window.desktop` API'si, izolasyon ayarları, not okuma, ayar değiştirme, YouTube oynatma, kanepede izleme, ESC ile çıkış, F11 tam ekran, kaydetme ve yeniden başlatma sonrası ayar/kayıt kalıcılığı; oturumlarda sıfır konsol hatası.
- **Ekran görüntüleri:** menü, ayarlar, hakkında, tüm odalar, merdivenler, hayalet, TV (dünya görünümü, oturma, çevrimdışı, katalog, bağlantı), final ve duraklatma ekranları.

---

## Lisans ve atıflar

- **Kara Ev** — Copyright © 2026 Barış K. (Turan G. için). MIT Lisansı (`LICENSE`).
- **Bridge Horror House** — Copyright © 2026 BridgeMind. MIT Lisansı (`LICENSE-BRIDGE-HORROR-HOUSE.txt`). Kara Ev bu proje temel alınarak geliştirilmiş ve genişletilmiştir.
- **Kenney — Furniture Kit** — CC0 1.0 (kamu malı) — https://kenney.nl/assets/furniture-kit — mobilya GLB modelleri (`public/models/furniture/`, lisans metni `LICENSE-Kenney-Furniture-Kit.txt`).
- **Three.js** — MIT Lisansı.
- **Electron**, **electron-builder**, **Vite** — MIT Lisansı.
- Televizyondaki videolar YouTube üzerinden, kendi sahiplerinin kanallarından oynatılır; uygulama videoları barındırmaz veya yeniden dağıtmaz.
