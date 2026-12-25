# Kara Ev

**Üç kat. Beş kilit. Tek çıkış.**

> Bu oyun **Turan G.** için **Barış K.** tarafından yapılmıştır.

[![Sürüm](https://img.shields.io/github/v/release/c4nkeskin/kara-ev?style=flat-square&label=s%C3%BCr%C3%BCm&color=a51c1c)](https://github.com/c4nkeskin/kara-ev/releases/latest)
[![Platform](https://img.shields.io/badge/platform-Windows%2010%2F11-0078D6?style=flat-square&logo=windows&logoColor=white)](#kurulum)
[![Lisans](https://img.shields.io/badge/lisans-MIT-c9a25a?style=flat-square)](LICENSE)
[![Three.js](https://img.shields.io/badge/Three.js-r187-000000?style=flat-square&logo=three.js&logoColor=white)](https://threejs.org)
[![Electron](https://img.shields.io/badge/Electron-45-47848F?style=flat-square&logo=electron&logoColor=white)](https://www.electronjs.org)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev)

Birinci şahıs 3B korku oyunu: üç katlı, dokuzar odalı eski bir evde beş pirinç anahtarı bul, karanlıkta seni izleyen şeyden kaç ve ön kapıdan çık. Her kattaki televizyonda gerçek bir YouTube oynatıcısı çalışır; kanepene ya da yatağına kurulup kısa bir molanın ardından eve geri dönebilirsin.

**Temel alınan proje:** [Bridge Horror House](https://github.com/bridge-mind/bridge-horror-house) (MIT, Copyright © 2026 BridgeMind) — oyunun ruhu, mekanikleri (el feneri pili, ışığın hayaleti yakması, ikinci anahtardan sonra takip, final kovalamacası, duvarlardan geçen hayalet, prosedürel dokular ve sesler, Three.js + Vite) korunmuş ve genişletilmiştir. Özgün lisans `LICENSE-BRIDGE-HORROR-HOUSE.txt`, bu projenin lisansı `LICENSE` dosyasındadır.

![Kara Ev ana menü](docs/screenshots/title.png)

| | |
| --- | --- |
| ![Koridor](docs/screenshots/corridor.png) | ![Ebeveyn yatak odası](docs/screenshots/master.png) |
| ![Televizyon](docs/screenshots/tv.png) | ![Güncelleme ekranı](docs/screenshots/update-splash.png) |

---

## Videolar

| Resmî fragman (59 sn) | Kurulum rehberi (35 sn) |
| --- | --- |
| [![Kara Ev — Resmî Fragman](docs/videos/fragman-poster.jpg)](https://github.com/c4nkeskin/kara-ev/releases/download/v1.0.1/kara-ev-fragman.mp4) | [![Kara Ev — Kurulum Rehberi](docs/videos/kurulum-poster.jpg)](https://github.com/c4nkeskin/kara-ev/releases/download/v1.0.1/kara-ev-kurulum.mp4) |

- **Resmî fragman (59 sn):** Oyunun kendi motorundan alınan gerçek oynanış görüntüleriyle kurgulanmıştır; 1920×1080, 30 fps, H.264/AAC. [İndir / oynat](https://github.com/c4nkeskin/kara-ev/releases/download/v1.0.1/kara-ev-fragman.mp4)
- **Kurulum rehberi (35 sn):** Gerçek `KaraEv-Setup-1.0.1.exe` kurulumunun (lisans anahtarı → etkinleştirme → kurulum → ilk açılış) ekran kaydıdır; videoda lisans anahtarı maskelenmiştir. [İndir / oynat](https://github.com/c4nkeskin/kara-ev/releases/download/v1.0.1/kara-ev-kurulum.mp4)

Videolar depo boyutunu şişirmemek için sürüm eki olarak yayınlanır; posterler `docs/videos/` altında tutulur.

---

## Özellikler

- **3 kat, 27 oda (her katta 9):**
  - **Zemin kat:** Salon, Giriş Holü, Yemek Odası, Koridor (batı ve doğu kanadı), Çalışma Odası, Yatak Odası, Mutfak, Banyo, Kiler.
  - **1. kat:** Ebeveyn Yatak Odası, Üst Hol, Kütüphane, Koridor, Çocuk Odası, Banyo, Misafir Odası, Arşiv, Kiler.
  - **2. kat:** Eski Eşya Deposu, Tavan Arası Holü, Hizmetçi Odası, Koridor, Sandık Odası, Dikiş Odası, Tavan Arası, Kurutma Odası, Kömürlük.

  İki merdiven boşluğu (batı: zemin → 1. kat, doğu: 1. → 2. kat) katları gerçek, yürünebilir basamaklarla birbirine bağlar; korkuluklar ve merdiven boşluğu çevresindeki bariyerler düşmeyi engeller.
- **İblis 1 esintili arayüz:** Ana ekranın sol üstünde kan kırmızısı, elle çizilmiş "Kara Ev" kelime markası (Amatic SC), tepesinde kırık çatlak ve altında "gerçek psikolojik korku" sloganı; sol altta çerçevesiz büyük harf menü, üzerine gelince beyaz üçgen imleç; en altta küçük koyu kırmızı telif. Ayarlar, Hakkında ve Kontroller bulanık arka plan üzerinde ince çizgili sade listeler; duraklatma ekranı bulanık karartılmış oyun görüntüsünün ortasında çerçevesiz beyaz listedir; ölüm ve kaçış ekranları sade metindir. Masaüstü sürümünde menüde yalnızca masaüstünde görünen "Çıkış" da bulunur.
- **Ana ekranda canlı ev turu:** Menü arka planında evin 27 odasının tamamı (üç kat) belirli süreli geçişlerle gösterilir: her oda yaklaşık 6,5 saniye kalır, sahne yumuşakça kararıp yeni oda açılır; her oda kendi sıcak tepe ışığıyla aydınlanır ve kamera odanın içinde hafifçe süzülür. Tur kütüphaneyle başlar, oyun başlayınca durur, ana menüye dönünce baştan başlar. "Hareketi Azalt" açıkken süzülme kapanır; logo yazısı 6,5 saniyelik döngüde iki kez hafifçe sönüp geri gelir.
- **Gerçek 3B mobilya modelleri:** evin tüm odalarındaki mobilyalar (kanepe, koltuk, yatak, masa, sandalye, kitaplık, dolap, mutfak tezgâhı, buzdolabı, küvet, lavabo, klozet, sandık, kutu, portmanto…) prosedürel küpler yerine Kenney "Furniture Kit" (CC0) paketinden alınan gerçek GLB modelleridir. Modeller eve uyacak biçimde antika/karanlık palete boyanır, ölçeklenir ve çarpışma kutuları ayak izlerine göre hesaplanır. Dede saati, çatı kirişleri, halılar, duvarlar, kapılar ve eşyalar prosedürel kalır.
- **Sessiz başlangıç:** "Yeni Oyun"da oyun henüz başlamaz. İlk anahtarı ya da pili alana kadar ev sessizdir: bütün odaları ve merdivenleri serbestçe gezebilir, notları okuyabilir, televizyonu açıp kanepede izleyebilirsin. Bu sırada sayaç durur, pil azalmaz, hayalet ve gerilim olayları kapalıdır, kayıt yazılmaz ("Kaydet ve Ana Menü" bu aşamada "Menüye Dön" olur). İlk anahtar ya da pili aldığın an "Ev uyandı. Artık başladı." bildirimi gelir; sayaç, pil, kayıt ve asıl korku o andan itibaren devreye girer.
- **Beş anahtar, beş kilit:** anahtarlar zemin kattaki mutfak ve çalışma odasında, 1. kattaki ana yatak odası ve kütüphanede, 2. kattaki sandık odasında saklıdır. İkinci anahtardan sonra evin sakinleri seni izlemeye başlar. Beşinci anahtar elektriği keser ve son kovalamacayı başlatır; ön kapı ancak beş anahtarla açılır.
- **Hayalet (gerçek 3B model):** karanlıkta belirir, seni takip eder, merdivenlerden geçer, duvarların içinden süzülür. İlkel geometriler ya da düz bir yüz resmi yerine, gömülü dokularıyla gerçek bir GLB model kullanılır (`public/models/ghost/ghost-woman.glb`, CC0): uzun kara saçlı, solgun ve yaralı yüzlü, yırtık ağızlı, gri uzun elbiseli, elleri öne uzanmış bir kadın. Modele soğuk mavi kenar ışığı, profile göre renk değiştiren parlayan gözler, ayaklarından yükselen kara duman, doğal olmayan süzülme/yalpalama/sarsıntı ve kovalarken öne atılma hareketleri eklenir; fenerinle (ışıkla) üzerine tutarsan beyaz-sıcak bir ışığa dönüşüp titreyerek dağılır — ama bu pilden yer. Yakalanırsan ölürsün; kaydından devam edebilirsin.
- **Sinematik jumpscare ve yakınlık atmosferi:** Yakalandığın an kısa bir karanlık sessizliğin (kalp düşüşü) ardından hayaletin gerçek modelinden alınmış yakın plan yüzü kırmızı/beyaz flaş, renk kayması (kromatik sapma), yatay yırtılma dilimleri, tarama çizgileri ve kırmızı vinyetle ekrana atılır; 1,5 saniyelik sekansın sonunda ölüm ekranı gelir. Hayalet aynı katta 3,7 m içine girdiğinde ekran kenarları soğuk bir karanlığa gömülüp nabız gibi atar, ara ara hırıltı ve fısıltı duyulur; "Hareketi Azalt" ve "Düşük Flaş" bu efektleri yumuşatır. Evdeki 8 yağlı boya portrenin tamamı da artık aynı modelden türetilmiş üç çeyrek büst kompozisyonlu, eskitilmiş yağlı boya portre görselini gösterir (`public/images/ghost-portrait.png`).
- **Dört hayalet kişiliği:** Her yeni oyunda hayalete bir kişilik atanır ve uyanıştan kısa süre sonra adı bildirilir: **Gözcü** (sabırlı, yavaş ama uzun izler), **Şaklacı** (aynı kattayken kısa aralıklarla çevrene ışınlanır, çabuk dağılır), **Öfkeli** (hızlı, güçlü, ışığa dayanıklı; sık takip başlatır) ve **Aç** (uzun takipler, hızlı yorulur ama inatçıdır). Kişilik takip sıklığını, süresini, hızı, ışıkla dağılma süresini, yeniden belirme gecikmesini ve görünümü değiştirir; kayda yazılır ve "Devam Et" ile geri yüklenir.
- **Rastgele ev olayları:** Ev uyandıktan sonra kişiliğe göre ağırlıklandırılmış, soğuma süreli küçük olaylar tetiklenir: kısa ışık titremeleri, uzaktan kapı gıcırtısı/çarpma, içeriden gelen sesler ve eşyaların hafifçe sallanması. Bu olaylar kovalama, not, televizyon ya da oturma sırasında ve sessiz başlangıçta çalışmaz; ön kapıya dokunulmaz.
- **Her katta bir YouTube televizyonu (toplam 3):** gerçek YouTube IFrame oynatıcısı; zemin katta salon kanepesinin karşısında (Poly Haven Television_01 CRT modeli), 1. katta üst holde kanepenin karşısında (Poly Haven Television_02 CRT modeli), 2. katta hizmetçi odasında yatağın karşısında (düz panel) duran televizyonların ekranında çalışır. Üç televizyon aynı yayını paylaşır; her birinin kendi açma/kapama düğmesi, ışığı ve çarpışması vardır. Aç/kapa, oynat/duraklat, ileri-geri sarma, ses, sessiz, oynatma listesi, 49 videoluk yerleşik katalog (tür filtresi ve arama), YouTube bağlantısı veya 11 haneli video kimliği yapıştırma (oEmbed ile başlık çözümü). Arayüz menzilden (2,6–3,3 m) uzaklaşınca kendiliğinden kapanır; oynatma devam eder, ses mesafeye göre azalır. İnternet yoksa ekranda ve panelde açık bir uyarı çıkar. YouTube ekranı televizyonun gövdesindeki ekran düzlemiyle birebir aynı yerde ve boyuttadır (düz panelde 16:9, CRT modellerde cam açıklığıyla aynı oran); görüntüyü çerçeveye sığdırmak için kamera FOV'u ya da görüntü kaydırması gibi bir hile kullanılmaz. Video, hangi açıdan ve hangi pencere boyutunda bakılırsa bakılsın ekran alanını kenardan kenara kaplar; çerçevenin içinde boşluk ya da kayma olmaz. CRT modellerde 16:9 görüntü cam açıklığının oranına gerilerek ekranı kenardan kenara kaplar; görüntünün tamamı görünür, hiçbir kenarı kırpılmaz, siyah bant ya da boşluk kalmaz ve cam açıklığının tamamı görüntüyle dolar.
- **Rahat izleme modu:** kanepede ya da yatakta oturarak izleme yalnızca o eşyanın kendisine bakıp `E` ile etkileşerek açılır (salon kanepesi, üst hol kanepesi, hizmetçi odası yatağı); arayüzde oturma düğmesi ya da klavye kısayolu yoktur. Düşük HUD, ekranı kaplayan arayüz, hayalet yaklaşınca otomatik kalkış. Otururken de video bağlantısı yapıştırma alanı ve OYNAT / SIRAYA EKLE düğmeleri alt panelde açık kalır. Sol taraftaki dikey yakınlaştırma menüsüyle (`+`, dikey kaydırıcı, `−`, değere tıklayınca sıfırla) ekran 0,8×–2,2× arasında yakınlaştırılabilir; seviye hatırlanır. Yakınlaştırma tamamen televizyona odaklıdır: kamera her seviyede ekranın merkezine kilitlenir ve görüş açısı TV'nin açısal boyuna göre hesaplanır, böylece ekran büyürken ortada kalır ve en yüksek seviyede bile kadraja tamamen sığar. `H` tuşu ya da üst çubuktaki "Menüleri Gizle" düğmesiyle tüm TV menüleri kapatılabilir; ekranın köşesindeki "Menüleri Göster" düğmesi veya `H` ile geri gelir, `E`/`ESC` yine çıkış yapar. Arayüz panelleri ölçülen yüksekliklere göre yerleştiği için farklı pencere boyutlarında birbirinin üstüne binmez.
- **Türkçe ve İngilizce arayüz:** menü, HUD, duraklatma, ayarlar, hakkında, televizyon arayüzü, 11 okunabilir not, ipuçları, hayalet kişilik adları, ölüm ve final ekranları. Varsayılan dil Türkçedir; Ayarlar > Oyun bölümünden İngilizceye geçilebilir ve seçim kalıcıdır.
- **Ayarlar:** ana ses, televizyon sesi, fare hassasiyeti, grafik kalitesi (otomatik / düşük / orta / yüksek), uyarlanabilir çözünürlük, film greni, Y eksenini ters çevirme, dil (Türkçe / English). Değişiklikler anında uygulanır ve bilgisayarda saklanır.
- **Erişilebilirlik:** **Hareketi Azalt** (sarsıntı ve titremeleri kapatır), **Düşük Flaş** (parlama ve ani korku parlaklıklarını yumuşatır), **Büyük Yazı** (menü, HUD ve televizyon yan metinlerini büyütür) ve belirgin klavye odak çerçeveleri. Bu ayarlar da kalıcıdır.
- **Kayıt ve devam:** otomatik kayıt + duraklatma ekranından kaydetme, kayıttan devam, en iyi süre. Veriler `localStorage` içinde tutulur (`karaev.save.v1`, `karaev.best.v1`, `karaev.settings.v1`).
- **Masaüstü uygulaması:** Electron 45 ile Windows için kurulum (NSIS). Kurulumun ilk sayfasında lisans anahtarı istenir; yalnızca geçerli anahtar girildiğinde devam edilebilir ve her anahtar ilk kurulduğu bilgisayara kilitlenir (ayrıntı: "Kurulum" bölümü). Oyun sabit `http://127.0.0.1:17917` adresinden sunulur; böylece ayarlar ve kayıtlar uygulama kapatılıp açıldığında korunur.
- **Özel pencere çubuğu (masaüstü):** Windows’un standart başlık çubuğu yerine Kara Ev’e özel, 42 piksel yüksekliğinde sade koyu bir çubuk kullanılır. Sol tarafta yuvarlatılmış köşeli ve ince halkalı Kara Ev uygulama simgesi (kemerli kapı logosu) ve hafif aralıklı nötr "KARA EV" kelime markası; sağda ince çizgili küçült / ekranı kapla-önceki boyut / kapat düğmeleri vardır. İnce alt çizgi, kapat düğmesinde Windows kırmızısı, pencere odakta değilken sakinleşen renkler; F11 tam ekranda çubuk gizlenir. Çubuk yalnızca masaüstü uygulamasında görünür; sürükleme, çift tıklamayla büyütme/geri alma, Windows Snap ve kenarlardan boyutlandırma native olarak çalışır.
- **Performans:** Statik mimari ve mobilya parçaları malzeme bazında birleştirilir; her katta yalnızca o kattaki mobilya ve televizyonlar çizilir, bloom kapalıyken ara geçiş atlanır, pencere gizliyken çizim duraklar. Çizim çağrısı ~%60, çizilen üçgen ~%71 azalır; düşük / orta / yüksek profillerin tümünde aynı görünüm korunur.
- **Sürüm notları alanı:** Ana ekranın sağ alt köşesinde son sürümün öne çıkanlarını gösteren çerçevesiz bir alan bulunur; sürüm etiketi ve "Tüm sürüm notları" bağlantısıyla sürüm/tarih ve "Yeni / Düzeltmeler" bölümlerini içeren tam not penceresini açar. İçerik TR/EN olarak hazırlanır, ESC ile kapanır ve bir pencere açıkken arka planda gizlenir.
- **Otomatik güncelleme:** oyun her açılışta, oyun penceresi gösterilmeden önce yeni sürümü denetler. Güncelleme varsa açılış ekranında indirilir, sessizce kurulur ve oyun yeniden başlatılır; yoksa ya da sunucuya ulaşılamıyorsa oyun normal açılır. Oyun açıldıktan sonra arka planda güncelleme denetlenmez; aktif oynanış sırasında hiçbir kesinti yaşanmaz (ayrıntı: "Otomatik güncelleme" bölümü).
- **Gerçek kayıtlı sesler:** ayak sesleri, gıcırtılar, kapı, çarpma, fısıltı, çığlık, hırıltı, gök gürültüsü, kalp atışı, kovalama müziği, rüzgâr/yağmur/ev ambiyansı ve TV paraziti dâhil 27 ses, `public/audio/` altındaki gerçek kayıtlardan (Freesound, CC0 1.0) yüklenir; Web Audio API ile konumsal pan, mesafeye göre azalma, yankı (convolver), döngüler ve üst üste bindirme uygulanır. Ayrıntılı kaynak listesi `public/audio/CREDITS.txt` ve `ASSETS_CREDITS.md` dosyasındadır.
- **Prosedürel dokular, gerçek mobilya ve hayalet modelleri:** duvar kâğıtları, ahşap/porselen dokuları, halılar, fener ışığı deseni, ışıklar ve arayüz simgeleri çalışma anında üretilir; evdeki 8 portre ise hayaletin gerçek 3B modelinden türetilen eskitilmiş görseli (`public/images/ghost-portrait.png`) kullanır. Mobilyalar `public/models/furniture/` ve `public/models/polyhaven/` altındaki GLB/glTF modelleridir (Kenney Furniture Kit ve Poly Haven, CC0); hayalet `public/models/ghost/ghost-woman.glb` (Mint, CC0) modelidir.

---

## Kurulum

### Oyuncu için

1. [Son sürüm](https://github.com/c4nkeskin/kara-ev/releases/latest) sayfasından `KaraEv-Setup-<sürüm>.exe` dosyasını indir.
2. Kurulumu çalıştır. İlk sayfada **Lisans Anahtarı** istenir; geçerli bir anahtar girilmeden "İleri" ile devam edilemez.
3. Anahtar internet üzerinden Cloudflare aktivasyon servisinde doğrulanır ve ilk kurulduğu bilgisayara kilitlenir. Aynı anahtar aynı bilgisayarda tekrar kurulumda çalışır; başka bir bilgisayarda "Bu lisans anahtarı başka bir bilgisayarda kullanılmış" mesajıyla reddedilir.
4. Kurulum tamamlanınca oyun masaüstü ve başlat menüsü kısayollarıyla açılır. Televizyonun YouTube videolarını oynatabilmesi için internet gerekir; internet yoksa oyunun geri kalanı tamamen çalışır ve televizyon açık bir uyarı gösterir.

**Sessiz kurulum:** yalnızca `/KEY=KARA-XXXX-XXXX-XXXX` parametresiyle çalışır:

```powershell
KaraEv-Setup-1.1.7.exe /S /KEY=KARA-XXXX-XXXX-XXXX
```

Parametresiz, hatalı ya da başka bilgisayara bağlı anahtarda kurulum `2` çıkış koduyla sonlanır ve hiçbir dosya kurulmaz. Bu bilgisayarda daha önce etkinleştirilmiş kayıtlı bir anahtar varsa `/S` tek başına yeniden kurulum ve otomatik güncelleme için yeterlidir.

### Lisans aktivasyonu (geliştirici)

- Anahtarlar `KARA-XXXX-XXXX-XXXX` biçimindedir (0/O/1/I içermeyen 32 karakterlik alfabe). 1000 adet anahtar `license-keys.txt` dosyasında tutulur; bu dosya **git dışıdır** ve dağıtıma dâhil edilmez.
- Aktivasyon servisi Cloudflare Workers + KV üzerinde çalışır: `https://kara-ev-license.shetools.workers.dev` (kaynak: `license-server/`).
- Uç noktalar: `POST /activate` (`{ key, hwid }` → `OK` / `USED` / `INVALID` / `BADREQ`), `POST /admin/status`, `POST /admin/reset` (`x-admin-token` gerekir; yönetici jetonu `license-admin.txt` içinde, git dışı), `GET /health`.
- Anahtar, bilgisayarın kalıcı kimliğine (Windows `MachineGuid`) bağlanır. Bilgisayar değiştiren oyuncu için `POST /admin/reset` anahtarı yeniden boşaltır.
- Yeniden dağıtım için: `CLOUDFLARE_API_TOKEN` ortam değişkeniyle `node license-server/seed.mjs` eksik anahtarları KV'ye ekler (mevcut bağları bozmaz), `node license-server/deploy.mjs` Worker'ı günceller.

---

## Otomatik güncelleme

```text
Uygulama açılır
   └─ Açılış ekranı: "Güncelleme denetleniyor…"
        ├─ Güncel / çevrimdışı  →  oyun açılır
        └─ Yeni sürüm var       →  indirilir (% ilerleme) →  sessizce kurulur →  yeni sürüm açılır
```

- Denetim yalnızca uygulama açılırken, **oyun penceresi gösterilmeden önce** yapılır (`electron/main.cjs` + `electron/splash.html`). Oyun açıldıktan sonra güncelleme denetimi, indirmesi ya da kurulumu yapılmaz; oynanış sırasında gelen bir sürüm oyuncuyu kesmez.
- Güncelleme kaynağı GitHub Releases'tir (`electron-builder` `publish` ayarı: `c4nkeskin/kara-ev`). Her sürümde `KaraEv-Setup-<sürüm>.exe`, `.blockmap`, `latest.yml` ve `SHA256SUMS.txt` yayınlanır.
- Güncelleme, bu bilgisayarda kayıtlı lisans anahtarıyla (`HKCU\Software\KaraEv\LicenseKey`) `--updated /S --force-run` parametreleriyle sessizce kurulur; lisans sayfası atlanır ve oyun yeniden açılır. İlk kurulumdaki lisans kapısı ve tek bilgisayar kilidi aynen devam eder.
- Çevrimdışıysa, sunucu yanıt vermezse ya da indirme başarısız olursa oyun kısa bir bilgilendirmenin ardından normal açılır.
- Günlük: `%APPDATA%\Kara Ev\logs\update.log`. Test için `KARA_EV_UPDATE_URL=http://127.0.0.1:<port>` yerel bir generic sunucuya yönlendirir; `KARA_EV_DISABLE_UPDATE=1` denetimi kapatır.
- Yeni sürüm yayınlamak için: sürümü `package.json` içinde artır, `npm run desktop:publish` çalıştır (GitHub token'ı `GH_TOKEN` ortam değişkeninde) ya da derlenen `release/` dosyalarını GitHub Releases'e yükle.

---

## Kontroller

| Tuş | İşlev |
| --- | --- |
| `W` `A` `S` `D` | Yürü |
| Fare | Etrafa bak |
| `Shift` | Koş |
| `E` | Etkileşim (kapı, not, anahtar, pil, televizyon, kanepe/yatakta TV izleme, kanepeden/yataktan kalkma) |
| `F` | El feneri |
| `ESC` | Duraklat / duraklatılmışken tekrar basınca devam et · televizyon arayüzünü kapat |
| `F11` (masaüstü) | Tam ekran |

**Televizyon açıkken:** `Boşluk` oynat/duraklat, `←` `→` 10 saniye geri/ileri, `↑` `↓` ses, `M` sessiz, `H` tüm menüleri gizle/göster, `E` veya `ESC` arayüzü kapat / kanepeden-yataktan kalk (televizyon açık kalır, ses devam eder), `WASD` televizyondan uzaklaş. Kanepede ya da yatakta izlemek için o kanepenin/yatağın kendisine bakıp `E` tuşuna bas.

---

## Geliştirici komutları

Gereksinimler: Node.js 20+ ve Windows (masaüstü paketi için).

```bash
npm install            # bağımlılıklar
npm run dev            # geliştirme sunucusu (Vite)
npm run build          # dist/ üretir
npm run preview        # dist/ önizlemesi (http://localhost:4173)
npm run desktop        # derle + Electron ile aç
npm run desktop:dir    # release/win-unpacked paketi
npm run desktop:all    # lisans kapılı kurulum paketi (release/)
npm run desktop:publish # kurulum paketi + GitHub Releases yayını (GH_TOKEN gerekir)
```

Masaüstü sarmalayıcı `electron/main.cjs` (ana süreç, sabit portlu yerel sunucu, tek örnek kilidi, izinler, otomatik güncelleme), `electron/preload.cjs` (`window.desktop`: `isDesktop`, `platform`, `info()`, `quit()`), `electron/splash-preload.cjs` ve `electron/splash.html` (açılış/güncelleme ekranı) dosyalarından oluşur. `contextIsolation` açık, `nodeIntegration` kapalı ve `sandbox` etkindir.

### Proje yapısı

```text
index.html              DOM iskeleti (menüler, HUD, TV arayüzü; çift dilli bağlar)
src/main.js             giriş noktası
src/Game.js             oyun denetleyicisi, ayarlar, girişler, kayıt, final
src/world/House.js      üç katlı ev, odalar, mobilya yerleşimi, kapılar, eşyalar, çarpışma
src/world/FurnitureModels.js  GLB mobilya yükleyici, ölçek/merkezleme, antika palet
src/player/Player.js    birinci şahıs hareket, yürünebilir merdivenler, fener
src/systems/Ghost.js    hayalet: GLB modeli, yapay zekâ (takip, kovalama, kat geçişi, kişilik davranışı)
src/systems/ScareDirector.js  gerilim, ani korkular, kişiliğe göre takip ve rastgele ev olayları
src/systems/TVSystem.js televizyon: YouTube IFrame, katalog, ses, çevrimdışı
src/systems/AudioEngine.js gerçek kayıtlı sesler, Web Audio konumsal ses
src/ui/HUD.js           HUD, not okuyucu, bildirimler, ekranlar
src/data/content.js     Türkçe/İngilizce metinler, notlar, sabitler
src/data/titleShots.js  ana ekran oda turu: her oda için kamera, bakış ve ışık planı
src/data/ghostProfiles.js  dört hayalet kişiliği ve ağırlıkları
src/data/tvCatalog.js   doğrulanmış 49 videoluk katalog
src/core/Settings.js    kalıcı ayarlar ve kalite profilleri
src/core/SaveSystem.js  kayıt ve en iyi süre
src/styles/main.css     stiller (CSS3D ekran, TV arayüzü, menüler)
electron/main.cjs       Electron ana süreç (sunucu, pencere, otomatik güncelleme)
electron/preload.cjs    güvenli window.desktop köprüsü
electron/splash.html    açılış / güncelleme ekranı
electron/splash-preload.cjs  splash köprüsü
build/                  uygulama simgeleri, kurulum görselleri ve kurulum betiği (installer.nsh)
license-server/         Cloudflare Worker lisans aktivasyon servisi (worker.js, deploy.mjs, seed.mjs)
docs/screenshots/       README ekran görüntüleri
public/icon.png         sekme simgesi
public/fonts/           Amatic SC (SIL OFL 1.1) logo yazı tipi + OFL-AmaticSC.txt
public/models/furniture/  Kenney Furniture Kit (CC0) GLB mobilya modelleri + lisans metni
public/models/polyhaven/  Poly Haven (CC0) mobilya/eşya glTF modelleri + lisans metni
public/models/ghost/     hayalet GLB modeli (Mint, CC0): ghost-woman.glb
public/images/           hayalet modelinden türetilen jumpscare yüzü ve portre görseli
public/audio/           Freesound (CC0) ses kayıtları + CREDITS.txt
```

Git dışı tutulan yerel dosyalar: `license-keys.txt` (1000 lisans anahtarı), `license-admin.txt` (aktivasyon yönetici jetonu), `release/`, `release-test/`, `shots/` (test ekran görüntüleri), `dist/`, `node_modules/`.

---

## Test ve doğrulama

Bu sürüm yayınlanmadan önce aşağıdaki otomatik sınamalar çalıştırılmıştır (betikler ve ekran görüntüleri bu bilgisayarda `shots/` klasöründe, depo dışında tutulur):

- **Yerleşim ve çarpışma denetimi:** 3 kattaki tüm eşyalar (5 anahtar, piller, 11 not) serbest bir hücreden 2,45 m içinde ve görüş hattında erişilebilir; 27 odanın tamamı gezilebilir; kapılar listelenir.
- **Oynanış sınaması:** not açma/kapama, pil toplama, kapı açma, beş anahtarın tamamının alınması, ikinci anahtardan sonra takip, ışıkla yakma, hayaletin 0 → 1 → 2 kat takibi, yakalanma ve kayıttan devam, duraklatma, kaydetme, menüden devam, ayarların anında uygulanması, beşinci anahtar sonrası elektrik kesintisi ve kovalama, ön kapının açılması, kaçış/final ekranı, yeni oyun.
- **Sessiz başlangıç sınaması:** ilk anahtar/pil alınana kadar sayaç, pil, hayalet ve kayıt kapalı; HUD ve duraklatma metinleri duruma uygun; ilk eşyadan sonra oyun uyanıyor.
- **Pencere görünürlük sınaması:** üç kattaki 24 pencerenin tamamı içeriden tek tek fotoğraflandı; önünü kapatan mobilyaların konumları düzeltildi, her pencerenin camı ve çerçevesi tamamen görünür durumda.
- **Televizyon sınaması:** 49 katalog videosunun gerçek gömülü oynatıcıda açılması, katalog araması, bağlantı yapıştırma, geçersiz bağlantı uyarısı, ses kaydırıcısı, kanepede izleme, Boşluk/ESC davranışı, uzaklaşınca katmanın gizlenmesi ve sesin azalması, hayalet yaklaşınca otomatik kalkış, canlı bağlantı kopması, engelli API ve "Tekrar Dene" / otomatik toparlanma.
- **Üç televizyon sınaması:** üç kattaki televizyonun da `E` ile açılması, kendi konumunda görünmesi, kanepede/yatakta izlemenin yalnızca kanepenin/yatağın kendisine `E` ile bakılarak açılması ("Kanepede TV izle" / "Yatakta TV izle" ipucu), panelde oturma düğmesi ya da kısayol bulunmaması, TV ekranının gövdeyle piksel piksel çakışması ve videonun ekranı kenardan kenara kaplaması, ESC ile çıkışta o kattaki durma noktasına dönülmesi, her televizyonun kendi güç/ışık/parıltı durumu, menzil dışına çıkınca arayüzün kapanması, hayaletin otururken kaldırması, güç düğmesiyle yalnızca odaklanılan televizyonun kapanması ve tümü kapalıyken oynatmanın durması.
- **Kapı, eşik ve portre sınaması:** yedi kapının açık kanadının duvar, çerçeve ya da eşyayla çakışmaması; 1. ve 2. kat kapı eşiklerinde dikiş/boşluk/z-fighting olmaması; toplam 8 portrenin duvara sıfır ve çakışmasız durması.
- **TV perde, yakınlaştırma ve arayüz düzeni sınaması:** bekleme perdesinin dört köşesinin ekranın izdüşümüyle birebir çakışması (hata 0 px); dikey yakınlaştırma menüsü, `+`/`−`/kaydırıcı/sıfırlama ve kalıcılık; üç televizyonda da 0,8×–2,2× arasında ekranın kadrajda ortalanması; `H` ile menüleri gizleme; 1600×900, 1366×650, 1280×720 ve 1024×768 boyutlarında panel çakışması olmaması.
- **Merdiven sınaması:** batı (zemin → 1. kat) ve doğu (1. → 2. kat) merdivenleri yukarı ve aşağı yürüyerek tamamlanır; basamaklarda yandan kayma engellenir, korkuluklar koridordan boşluğa girişi keser.
- **Mobilya modeli sınaması:** 43 GLB modelinin tamamı yüklenir; 27 oda ve 40 eşya erişilebilir kalır, sıfır konsol hatası.
- **Lisans kapısı sınaması (gerçek kurulum paketi):** GUI'de boş/geçersiz/başka bilgisayara bağlı anahtar sayfada kalır; geçerli anahtar ilerler. Sessiz kurulumda anahtarsız ve hatalı anahtar `2` çıkış koduyla hiçbir şey kurmaz; geçerli anahtar kurar; aynı anahtar aynı bilgisayarda tekrar kurulumda çalışır; kayıtlı anahtarla `/S` yeniden kurulum çalışır.
- **Otomatik güncelleme sınaması (gerçek kurulumlu uygulama + yerel sürüm sunucusu):** güncel sürümde açılış ekranı gösterilip oyun açılır; çevrimdışıyken denetim hatası oyunu engellemez; yeni sürüm yayınlandığında açılış ekranında indirilir, sessizce kurulur, `KaraEv-Setup-<yeni sürüm>.exe` lisans sayfası atlanarak kurulur ve yeni sürüm açılır; oyun açıldıktan sonra yayınlanan sürüm oynanışı kesmez, mevcut sürüm çalışmaya devam eder.
- **Hayalet kişiliği ve olay sınaması:** dört kişiliğin hız/dayanıklılık/görünüm değerleri, Şaklacı ışınlanması, kişiliğe göre ağırlıklı olay dağılımı, olayların sessiz başlangıç/kovalama/not/televizyon sırasında kapalı kalması, ön kapıya dokunulmaması, kişiliğin kayıtla geri yüklenmesi ve final kovalamacasında kişilik değerlerinin kullanılması.
- **Dil ve erişilebilirlik sınaması:** varsayılan Türkçe arayüz; İngilizceye geçişte statik metinler, ayarlar, TV arayüzü, notlar, HUD ve hayalet adlarının anında değişmesi; oyun içinde tekrar Türkçeye dönüş; Hareketi Azalt / Düşük Flaş / Büyük Yazı / film greni anahtarlarının gövde sınıflarına ve HUD davranışına anında yansıması.
- **Yerleşim düzeltme sınaması:** salon kanepesi–sehpa aralığının 1,10 m olması ve kanepeden kalkışın yürünebilir olması; zemin kat ve 1. kat küvetlerinin duvar yüzeyinin içinde kalması; tüm eşya, kapı ve merdiven geçiş sınamalarının korunması.
- **Arayüz, ana ekran turu ve duraklatma sınaması:** İblis 1 esintili ana ekran, ayarlar, hakkında, kontroller, duraklatma, ölüm ve kaçış ekranlarının düzeni; 27 odanın tamamının turda aydınlanıp görünmesi, ~6,5 saniyelik bekleme ve yumuşak kararma/açılma geçişi, turun kütüphaneyle başlaması ve menüye dönüşte yeniden başlaması; ESC ile duraklatıp tekrar ESC ile devam etme, duraklatmadan açılan ayarların ESC ile kapanması ve sonraki ESC'nin oyuna dönmesi.
- **Hayalet modeli, jumpscare ve portre sınaması:** gerçek GLB hayaletin gömülü dokularıyla yüklenmesi ve 1,86 m'ye normalize edilmesi; dört kişilikte ölçek, göz rengi/parıltısı, saydamlık ve kenar ışığının uygulanması; el feneriyle yakma, beyaz-sıcak dağılma ve kovalama sırasında yeniden belirme; 0 → 1 → 2. kat takibi, Şaklacı ışınlanması, doğal yakalanma, 1,5 saniyelik jumpscare sekansı (sessizlik → atılma → yırtılma/flaş → ölüm ekranı) ve sonrasında menüye/tekrar denemeye temiz dönüş; 8 portrenin tamamının yeni hayaletin görselini göstermesi; yakınlık atmosferi (kenar karartma, hırıltı/fısıltı), Hareketi Azalt ve Düşük Flaş davranışı; sıfır konsol hatası.
- **Özel pencere çubuğu sınaması (gerçek Electron + Windows girdisi):** Başlık çubuğundan sürükleme, çift tıklamayla büyütme/geri alma, ekranın üst kenarına sürükleyip yapıştırma (Snap), sağ ve alt kenardan yeniden boyutlandırma, en küçük pencere boyutu (960×600); küçült / büyüt-geri al / kapat düğmelerinin gerçek fare tıklamasıyla çalışması, simge durumundan geri yükleme ve kapatınca temiz çıkış; F11 tam ekran giriş/çıkışında çubuğun gizlenip geri gelmesi ve yerleşimin eski hâline dönmesi; TR ↔ EN dil değişiminde düğme ipuçlarının güncellenmesi; çubukta sürüm etiketi bulunmaması; oyun içi HUD, duraklatma ve televizyon yerleşimlerinin çubuğun altında kalması; tarayıcı modunda çubuğun tamamen gizli ve yerleşimin değişmemiş olması; sıfır konsol hatası.
- **Kitaplık sınaması:** Evdeki 21 kitaplığın tamamı (16 dolu, 5 boş) iki açıdan önce/sonra fotoğraflandı; kitapların raf bölmelerine oturduğu, tahtaya gömülmediği, üst bölmeye taşmadığı ve rafın önünden dışarı çıkmadığı doğrulandı. Çizim çağrısı 507, üçgen 344.819, sıfır konsol hatası.
- **Sürüm notları alanı sınaması:** Ana ekranda sağ altta sürüm etiketi, üç öne çıkan başlık ve "Tüm sürüm notları" bağlantısının görünmesi; tıklayınca tam not penceresinin açılması, ESC ve "Kapat" ile kapanması, odaklanmanın bağlantıya dönmesi; TR ↔ EN dil geçişinde başlık, tarih ve içeriğin güncellenmesi; büyük metin ve 960×600 küçük pencerede taşma olmaması, pencerenin kaydırılabilir kalması; ayarlar penceresi açıkken alanın arka planda gizlenmesi; sıfır konsol hatası.
- **Masaüstü sınaması (gerçek Electron paketi):** `http://127.0.0.1:17917` kaynağı, `window.desktop` API'si, izolasyon ayarları, not okuma, ayar değiştirme, YouTube oynatma, kanepede izleme, ESC ile çıkış, F11 tam ekran, kaydetme ve yeniden başlatma sonrası ayar/kayıt kalıcılığı; oturumlarda sıfır konsol hatası.

---

## Lisans ve atıflar

- **Kara Ev** — Copyright © 2026 Barış K. (Turan G. için). MIT Lisansı (`LICENSE`).
- **Bridge Horror House** — Copyright © 2026 BridgeMind. MIT Lisansı (`LICENSE-BRIDGE-HORROR-HOUSE.txt`). Kara Ev bu proje temel alınarak geliştirilmiş ve genişletilmiştir.
- **Kenney — Furniture Kit** — CC0 1.0 (kamu malı) — https://kenney.nl/assets/furniture-kit — mobilya GLB modelleri (`public/models/furniture/`, lisans metni `LICENSE-Kenney-Furniture-Kit.txt`).
- **Poly Haven** — CC0 1.0 (kamu malı) — https://polyhaven.com/models — mobilya/eşya glTF modelleri (`public/models/polyhaven/`, lisans metni `LICENSE-PolyHaven-CC0.txt`).
- **Mint — Zombie Woman Character** — CC0 1.0 (kamu malı) — https://mint.gg/free-3d-models/zombie-woman-character — hayalet GLB modeli (`public/models/ghost/ghost-woman.glb`) ve ondan türetilen jumpscare yüzü / portre görselleri (`public/images/ghost-face.png`, `public/images/ghost-portrait.png`).
- **Freesound** — CC0 1.0 kayıtları (`public/audio/CREDITS.txt`, `ASSETS_CREDITS.md`).
- **Amatic SC** — Copyright 2015 The Amatic SC Project Authors — SIL Open Font License 1.1 (`public/fonts/OFL-AmaticSC.txt`); menü logo yazı tipi.
- **Three.js**, **Electron**, **electron-builder**, **electron-updater**, **Vite** — MIT Lisansı.
- Televizyondaki videolar YouTube üzerinden, kendi sahiplerinin kanallarından oynatılır; uygulama videoları barındırmaz veya yeniden dağıtmaz.

Ayrıntılı varlık kaynakları için `ASSETS_CREDITS.md`, sürüm geçmişi için `CHANGELOG.md` dosyalarına bakın.
