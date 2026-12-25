# Varlık ve Atıf Bilgileri — Kara Ev (1.1.2)

> Bu oyun **Turan G.** için **Barış K.** tarafından yapılmıştır.

Kara Ev'de evin dokuları (duvar kâğıdı, ahşap, porselen, halı, kapı ve eşya yüzeyleri) ile arayüz simgeleri çalışma anında Three.js ile prosedürel olarak üretilir; arayüzde sistem yazı tiplerinin yanında logo için Amatic SC (SIL OFL 1.1) yazı tipi kullanılır. **Sesler** gerçek kayıtlardan (Freesound, CC0 1.0), **mobilya modelleri ve hayalet** ise kamu malı (CC0) üçüncü taraf 3B modellerden gelir; hayaletin yakın plan yüzü ve portresi bu gerçek 3B modelden türetilmiş görsellerdir:

## Yazı tipleri

- **Amatic SC** — Copyright 2015 The Amatic SC Project Authors (https://github.com/googlefonts/AmaticSC) — SIL Open Font License 1.1  
  `public/fonts/amatic-sc-700-latin.woff2` ve `public/fonts/amatic-sc-700-latin-ext.woff2` (700 kalınlık, Türkçe karakterler dâhil) ana ekrandaki "Kara Ev" kelime markası için kullanılır. Lisans metni `public/fonts/OFL-AmaticSC.txt` dosyasındadır.

## Poly Haven mobilya ve eşya modelleri (CC0 1.0)

- **Poly Haven** — CC0 1.0 Universal (kamu malı) — https://polyhaven.com/models  
  `public/models/polyhaven/` altında 102 adet dokulu, gerçekçi mobilya/eşya modeli (kanepe, koltuk, yataklar, yemek masası, sandalyeler, vitrin/dolap/komodin/şifonyer, kitaplıklar, aynalar, saatler, şamdanlar, avizeler, tablolar, vazolar, mutfak/banyo eşyaları, sandıklar, fıçılar, televizyonlar vb.) her biri kendi klasöründe `.gltf` + `.bin` + difüz dokusuyla durur. Yalnızca glTF'te kullanılan difüz dokusu indirilmiş, normal/ARM haritaları dosya boyutu için ayıklanmıştır (Television_01 modeli difüz dokusuna ek olarak normal ve ARM haritalarıyla birlikte gelir); malzeme ayarları (metalik/pürüzlülük) glTF içinde korunmuştur. Model listesi ve yapımcı adları `public/models/polyhaven/LICENSE-PolyHaven-CC0.txt`, yükleme/kod tarafı `src/world/FurnitureModels.js` (`PH_FURNITURE_NAMES`, `preloadFurniture`) ve yerleşim `src/world/House.js` içindedir. Modeller kulübe/antika ev atmosferine uysun diye yüklemede hafif sıcak-tozlu tonla çarpılır ve `House._model()` ile ölçeklenir.

## Ses kayıtları

- **Freesound.org kayıtları — CC0 1.0 Universal (kamu malı)** — https://freesound.org  
  `public/audio/` altındaki 27 MP3 dosyası (rüzgâr, yağmur, karanlık ev ambiyansı, ayak sesleri, döşeme ve kapı gıcırtıları, kapı çarpması, darbe, fısıltılar, jumpscare çığlığı, hayalet hırıltısı/çığlığı, kalp atışı, sandalye sürükleme, anahtar/pil/fener/kilit sesleri, yanma tıslama, kovalama müziği, gerilim vurgusu, nefes, gök gürültüsü, TV paraziti) bu siteden CC0 lisansıyla indirilmiştir. Dosyalar oyun içi denge için ses seviyesi bakımından ayarlanıp 160 kbps / 44.1 kHz MP3'e dönüştürülmüştür. Her dosyanın kayıt bağlantısı, yapımcısı ve lisansı `public/audio/CREDITS.txt` dosyasında tek tek listelenmiştir. Ses motoru (`src/systems/AudioEngine.js`) bu dosyaları Web Audio API ile çözer; konumsal pan, mesafeye göre azalma, yankı, döngü ve üst üste bindirme uygular.

## Mobilya modelleri

- **Kenney — Furniture Kit 2.0** — CC0 1.0 Universal (kamu malı) — https://kenney.nl/assets/furniture-kit  
  `public/models/furniture/` altındaki 43 GLB dosyası (kanepe, koltuk, yatak, masa, sandalye, kitaplık, dolap, mutfak dolapları, buzdolabı, küvet, lavabo, klozet, sandık, karton kutu, portmanto vb.) bu paketten alınmıştır; lisans metni `public/models/furniture/LICENSE-Kenney-Furniture-Kit.txt` dosyasındadır. Modellerin gömülü düz renkleri `src/world/FurnitureModels.js` içinde evin antika/karanlık paletine eşlenir, tabanları zemine oturacak ve ayak izleri ortalanacak şekilde normalize edilip `House._model()` ile ölçeklenir. Paketin geri kalanı (kullanılmayan modeller, önizleme görselleri) uygulamaya dahil edilmemiştir.

## Hayalet modeli (CC0 1.0)

- **Mint — "Zombie Woman Character"** — CC0 1.0 Universal (kamu malı) — https://mint.gg/free-3d-models/zombie-woman-character  
  `public/models/ghost/ghost-woman.glb` (1,9 MB; 19.638 üçgen; gömülü 2048×2048 difüz, ORM ve normal JPEG dokuları) oyunun hayaleti için kullanılan gerçek, dokulu 3B modeldir: uzun kara saçlı, solgun yüzlü, yırtık/açık ağızlı, gri uzun elbiseli kadın; iki eli öne uzanmış hâlde gelir. Model `src/systems/Ghost.js` içinde `GLTFLoader` ile yüklenir; boyu 1,86 m'ye normalize edilir, tabanı zemine oturtulur, metalik/pürüzlülük ayarlanır, soğuk kenar ışığı (shader) ve profile göre renk değiştiren göz parıltıları eklenir; gölge/ışın temelli yakma, titreme, süzülme, salınım ve yalpa hareketleriyle canlandırılır.  
  Aynı modelden türetilen iki görsel depoda tutulur: `public/images/ghost-face.png` (jumpscare için şeffaf yakın plan yüz) ve `public/images/ghost-portrait.png` (evdeki 8 yağlı boya portrede kullanılan, üç çeyrek büst kompozisyonlu, yaşlandırılmış/çatlak vernikli tablo görseli). Bu görsellerin üretiminde kullanılan geçici render/yaşlandırma betikleri depoya dâhil değildir; görseller modelin kendi dokulu geometrisinden oluşturulmuştur. Kod tarafı: `src/systems/Ghost.js`, `src/world/Textures.js` (`ghostFaceDataURL`, `portrait`), `src/world/House.js` (`_portrait`).

## Temel alınan proje

- **Bridge Horror House** — Copyright © 2026 BridgeMind — MIT Lisansı  
  https://github.com/bridge-mind/bridge-horror-house  
  Oyunun ruhu ve mekanikleri bu projeden gelir; üç katlı eve genişletilmiş, Türkçe arayüz, yeni sistemler ve televizyon eklenmiştir. Lisans metni `LICENSE-BRIDGE-HORROR-HOUSE.txt` dosyasındadır.

## Kullanılan yazılımlar

- **Three.js** — MIT Lisansı — https://threejs.org/
- **Electron** — MIT Lisansı — https://www.electronjs.org/
- **electron-builder** — MIT Lisansı — https://www.electron.build/
- **Vite** — MIT Lisansı — https://vite.dev/

## Televizyon içeriği

- **YouTube IFrame Player API** — https://developers.google.com/youtube/iframe_api_reference  
  Videolar YouTube'dan, kendi yayıncılarının kanallarından oynatılır. Uygulama hiçbir video dosyası barındırmaz veya dağıtmaz. Katalogdaki başlıklar ve kanal adları YouTube'un oEmbed servisinden alınmıştır; ilgili marka ve içerik hakları sahiplerine aittir.

## Simgeler ve görseller

- Oyun logosu (`build/logo-1024.png`, `build/icon.ico`, `build/icon.png`, `public/icon.png`) ve kurulum görselleri (`build/installerHeader.bmp`, `build/installerSidebar.bmp`) proje sahibi tarafından ChatGPT görsel aracıyla oluşturulmuştur; uygulama simgesi logodan türetilmiştir, kurulum görselleri ayrı görsellerden kendi oranlarına kırpılıp ölçeklenmiştir.
- Oyun içi arayüz simgeleri bu proje için özgün olarak hazırlanmıştır.
- Jumpscare görseli, hayaletin gerçek 3B modelinden render edilen `public/images/ghost-face.png` dosyasıdır (bkz. "Hayalet modeli"); logo, uygulama simgesi ve kurulum görselleri değiştirilmemiştir.
