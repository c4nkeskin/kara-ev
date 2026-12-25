# Değişiklik Günlüğü

## 1.1.7 — Kara Ev (25 Aralık 2026)

Kitaplıklardaki kitap yerleşimi düzeltildi: kitaplar artık raf bölmelerine tam oturuyor, taşma ve gömülme kalmadı.

### Düzeltmeler

- **Kitaplıklar:** `_fillBookshelf` kitapları sabit 5 eşit satır varsayımı yerine `wooden_bookshelf_worn` modelinin gerçek 6 bölmesine göre yerleştiriyor. Tahta üstleri (0.108 / 0.392 / 0.672 / 0.961 / 1.277 / 1.663) ve bölme tavanları (0.348 / 0.628 / 0.917 / 1.233 / 1.619 / 2.019) model ölçülerinden türetildi; kitap tabanı raf tahtasına oturuyor, yükseklik bölmenin %60–93’ü, sırt rafın ön kenarının en fazla 3,5 cm gerisinde ve genişlik iç yan panellerin arasında kalıyor. Böylece kitaplar tahtalara gömülmüyor, üst bölmeye taşmıyor ve rafın önünden dışarı çıkmıyor.
- **Görsel doğrulama:** 16 dolu + 5 boş olmak üzere 21 kitaplığın tamamı (salon, çalışma odası, 1. kat kütüphanesi, kiler, arşiv) iki açıdan önce/sonra fotoğraflandı; toplam 47 öncesi + 47 sonrası kare incelendi.
- **Performans ve kararlılık:** Kitaplık instanced mesh’leri kat bazlı görünürlük budamasına eklendi. Çizim çağrısı 507, üçgen 344.819, mesh 1167, gölge caster 688 olarak değişmedi; düşük/orta/yüksek profillerde sıfır konsol hatası. `Math.random` çağrı sırası korunduğu için ana ekran turu ve determinizm aynı.
- **Devam eden yenilikler:** 1.1.6 sürümündeki sade pencere çubuğu ve oyun performansı iyileştirmeleri bu sürümde de geçerli.
- **Sürüm notları:** Uygulama içi sürüm notları 1.1.7 için TR/EN güncellendi.

### Otomatik güncelleme

1.1.6 kullananlar oyunu açtığında 1.1.7 otomatik olarak indirilip kurulur; güncellemede lisans sayfası atlanır ve kayıtlı anahtar ile kayıtlar korunur.

### Kurulum

1. Aşağıdan `KaraEv-Setup-1.1.7.exe` dosyasını indir.
2. Kurulumun ilk sayfasında lisans anahtarını gir; internet üzerinden doğrulanır ve bu bilgisayara kilitlenir.
3. Kurulum tamamlanınca oyun açılır.

**Sessiz kurulum:** `KaraEv-Setup-1.1.7.exe /S /KEY=KARA-XXXX-XXXX-XXXX`

## 1.1.6 — Kara Ev (25 Aralık 2026)

Pencere çubuğu sade ve modern bir görünüme kavuştu; oyunun çizim yükü belirgin şekilde azaltıldı, kare süresi ve açılış hızı iyileştirildi.

### Yeni ve iyileştirmeler

- **Sade pencere çubuğu:** Altın çerçeve, ışıma, tarama dokusu, elmas süsleme, atan kor çizgisi, dikey ayırıcı ve slogan kaldırıldı. Çubuk artık tek parça koyu zemin ve ince bir alt çizgiden oluşuyor. Solda 20 piksellik, yuvarlatılmış köşeli ve ince halkalı Kara Ev simgesi ile hafif aralıklı nötr sans-serif "KARA EV" yazısı; sağda 46×42 piksellik sakin gri düğmeler var. Kapat düğmesi üzerine gelince Windows kırmızısına dönüyor.
- **Korunan çubuk davranışları:** Klavye odak halkası, pencere odaklanmadığında sönükleşme, ekranı kapladığında "önceki boyut" ikonu, sürükleme, Windows Snap, çift tıklamayla büyütme/geri alma, F11 tam ekranda gizlenme, TR/EN ipuçları ve çubuğun altındaki yerleşim aynen sürüyor.
- **Çizim yükü:** Statik mimari ve mobilya parçaları malzeme bazında tek geometride birleştirildi; GLTF mobilyaların iç parçaları da tek mesh'e indirildi. Kare başına çizim çağrısı 1273 → 507, çizilen üçgen 1,17 milyon → 344 bin, sahne mesh'i 2110 → 1167, gölge caster'ı 1395 → 688 oldu.
- **Kat bazlı budama:** Her katta yalnızca o kattaki mobilya ve televizyonlar çiziliyor (basamaklarda iki kat); duvarlar, ışıklar ve ışık sayısı değişmediği için kat geçişinde ek shader derlemesi ya da takılma yok.
- **Render ve döngü:** Bloom kapalıyken gereksiz kompozitör geçişi atlanıyor, pencere gizliyken çizim duraklatılıyor (gölge haritası güncellemesi dâhil). Oyuncu ve kamera kodunda her karede oluşturulan geçici vektörler kaldırıldı; etkileşim, çarpışma ve bakış hedefleri önbelleğe alındı; HUD yalnızca görünür değer değişince güncelleniyor.
- **Ölçümler:** Oyun döngüsü ortalama kare süresi 15,6 ms → 7–8,6 ms, p90 20,8 ms → 13,9 ms; tek kare render medyanı (gl.finish) ~38–41 ms → ~3,6–6,5 ms; açılış süresi ~2,5 sn → 1,7–2,2 sn. Düşük, orta ve yüksek profillerin tümünde sıfır konsol hatası.
- **Görsel eşdeğerlik:** Tohumlanmış deterministik yakalamada sekiz oynanış sahnesi taban sürümle aynı parlaklıkta ve ortalama ≤0,2/255 farkla doğrulandı.
- **Sürüm notları:** Uygulama içi sürüm notları 1.1.6 için TR/EN güncellendi.

### Otomatik güncelleme

1.1.5 kullananlar oyunu açtığında 1.1.6 otomatik olarak indirilip kurulur; güncellemede lisans sayfası atlanır ve kayıtlı anahtar ile kayıtlar korunur.

### Kurulum

1. Aşağıdan `KaraEv-Setup-1.1.6.exe` dosyasını indir.
2. Kurulumun ilk sayfasında lisans anahtarını gir; internet üzerinden doğrulanır ve bu bilgisayara kilitlenir.
3. Kurulum tamamlanınca oyun açılır.

**Sessiz kurulum:** `KaraEv-Setup-1.1.6.exe /S /KEY=KARA-XXXX-XXXX-XXXX`

## 1.1.5 — Kara Ev (25 Aralık 2026)

Özel pencere çubuğu sadeleştirildi: çubukta yazan sürüm etiketi kaldırıldı; sürüm numarası artık yalnızca ana ekranın sağ altındaki sürüm notları alanında görünüyor.

### Düzeltmeler ve iyileştirmeler

- **Pencere çubuğundan sürüm etiketi kaldırıldı:** Soldaki sloganın yanında duran “v1.1.x” etiketi ve ilgili stiller kaldırıldı. Çubukta yalnızca logo, KARA EV yazısı, slogan, ortada elmas süsleme ve sağda pencere düğmeleri kaldı.
- **Sürüm notları penceresinin arka planı:** Ayarlar, hakkında, kontroller veya sürüm notları penceresi açıkken sağ alttaki not alanı gizleniyor; küçük pencerelerde metinler üst üste binmiyor. Pencere kapanınca alan geri geliyor.
- **Sürüm notları:** Uygulama içi sürüm notları 1.1.5 için güncellendi.
- **Korunanlar:** Özel pencere çubuğunun tüm davranışları (sürükleme, Snap, büyütme/geri alma, F11, odak durumu), oyun, TR/EN dil desteği, erişilebilirlik ayarları, kayıtlar, lisans kapısı ve otomatik güncelleme aynen sürüyor. Logo ve uygulama simgesi değiştirilmedi.

### Otomatik güncelleme

1.1.4 kullananlar oyunu açtığında 1.1.5 otomatik olarak indirilip kurulur; güncellemede lisans sayfası atlanır ve kayıtlı anahtar ile kayıtlar korunur.

### Kurulum

1. Aşağıdan `KaraEv-Setup-1.1.5.exe` dosyasını indir.
2. Kurulumun ilk sayfasında lisans anahtarını gir; internet üzerinden doğrulanır ve bu bilgisayara kilitlenir.
3. Kurulum tamamlanınca oyun açılır.

**Sessiz kurulum:** `KaraEv-Setup-1.1.5.exe /S /KEY=KARA-XXXX-XXXX-XXXX`

## 1.1.4 — Kara Ev (25 Aralık 2026)

Masaüstü uygulamasına Kara Ev'e yakışan özel bir pencere çubuğu geldi: Windows'un standart başlık çubuğu kaldırıldı; yerine oyunun karanlık, kan kırmızısı arayüzüyle bütünleşen 42 piksellik özel çubuk tasarlandı.

### Yeni

- **Özel pencere çubuğu:** Masaüstü penceresi artık çerçevesiz (`frame: false`) açılıyor. En üstte 42 piksel yüksekliğinde, koyu dumanlı/cam dokulu çubuk duruyor; alt kenarında yavaşça nabız gibi atan ince kan kırmızısı bir çizgi var. Sol tarafta Kara Ev uygulama simgesi (kemerli kapı logosu) ince altın çerçeve içinde, yanında kan kırmızısı "KARA EV" kelime markası, "gerçek psikolojik korku" sloganı ve sürüm etiketi; ortada ince çizgilerle elmas süsleme; sağda ince çizgili küçült / ekranı kapla-önceki boyut / kapat düğmeleri bulunuyor.
- **Düğme ve durum davranışları:** Kapat düğmesi üzerine gelince kan kırmızısı degrade, beyaz ikon ve kırmızı ışımayla parlıyor; diğer düğmeler sıcak parşömen tonuna dönüp alt kırmızı çizgiyi gösteriyor. Klavye odak halkaları korunuyor. Pencere odakta değilken çubuk ve simgeler sakinleşip soluklaşıyor. Ekranı kapla düğmesi büyütüldüğünde "önceki boyut" ikonuna dönüşüyor; ipucu ve erişilebilirlik etiketleri TR/EN olarak güncelleniyor.
- **Logo pencere çubuğunda:** Çubuğun solundaki göz simgesi kaldırıldı; yerine ince altın kenarlıklı Kara Ev logosu (kemerli kapı) yerleştirildi.
- **Sürüm notları alanı:** Ana ekranın sağ alt köşesine son sürümün öne çıkanlarını gösteren sakin, çerçevesiz bir alan eklendi. Başlıkta sürüm etiketi ve "Tüm sürüm notları" bağlantısı bulunuyor; bağlantı, sürüm/tarih ve "Yeni / Düzeltmeler" bölümleriyle tam not penceresini açıyor. İçerik TR/EN olarak güncelleniyor, ESC ile kapanıyor; bir pencere açıkken alan arka planda karışıklık yapmıyor.
- **Yalnızca masaüstünde:** Çubuk yalnızca Electron uygulamasında görünür; web/tarayıcı sürümünde tamamen gizli kalır ve yerleşim değişmez. Tam ekranda (F11) çubuk gizlenir, çıkınca geri gelir.
- **Çubuğun gölge, yapıştırma ve boyutlandırması:** Pencere gölgesi, Windows Snap (ekran kenarına yapıştırma), başlık çubuğundan sürükleme, çift tıklamayla büyütme/geri alma ve kenarlardan yeniden boyutlandırma native olarak çalışmaya devam ediyor.

### Düzeltmeler ve iyileştirmeler

- **Yerleşim uyumu:** Başlık ekranı logosu, duraklatma ekranı, ayarlar/hakkında/kontroller pencereleri, not kâğıdı, ölüm ve kaçış ekranları, HUD'un üst bilgileri (kat etiketi, hedef, ipucu, anahtarlar) ve televizyon üst çubuğu ile "Menüleri Göster" düğmesi çubuğun altına kaydırıldı; nişangâh 3B merkezde kalıyor.
- **Küçük pencere düzeltmesi:** 960×600 en küçük pencere boyutunda ayarlar penceresi çubuğun altında taşmadan kaydırılabilir kalıyor.
- **Korunanlar:** Oyun davranışı, hayalet, jumpscare, televizyonlar, 27 odalı canlı ev turu, TR/EN dil desteği, erişilebilirlik ayarları, kayıtlar, lisans kapısı ve otomatik güncelleme aynen sürüyor. Uygulama simgesi ve logo değiştirilmedi.

### Otomatik güncelleme

1.1.3 kullananlar oyunu açtığında 1.1.4 otomatik olarak indirilip kurulur; güncellemede lisans sayfası atlanır ve kayıtlı anahtar ile kayıtlar korunur.

### Kurulum

1. Aşağıdan `KaraEv-Setup-1.1.4.exe` dosyasını indir.
2. Kurulumun ilk sayfasında lisans anahtarını gir; internet üzerinden doğrulanır ve bu bilgisayara kilitlenir.
3. Kurulum tamamlanınca oyun açılır.

**Sessiz kurulum:** `KaraEv-Setup-1.1.4.exe /S /KEY=KARA-XXXX-XXXX-XXXX`

## 1.1.3 — Kara Ev (25 Aralık 2026)

Portre görseli yenilendi: evdeki 8 yağlı boya portre artık vesikalık gibi duran cepheden tam boy görsel yerine, hayaletin üç çeyrek açıdan göğüs plan (büst), eski ustalar tarzı ışık-gölge kompozisyonlu yağlı boya portresini gösteriyor.

### Düzeltmeler

- **Portre görseli (`public/images/ghost-portrait.png`) yeniden üretildi:** Hayalet artık karanlık, sıcak-kahve arka plan önünde üç çeyrek dönük, sol yanından gelen soğuk ışıkla aydınlanan, saçları omuzlarına düşen ve gözleri hafifçe parlayan bir büst olarak resmediliyor. Tuval dokusu, ince vernik çatlakları, eski vernik sarılığı ve yıpranmış kenarlar korunuyor; görsel aynı gerçek 3B hayalet modelinden, daha sinematik bir kamera açısı ve ışıklandırmayla üretildi.
- **Değişmeyenler:** Hayalet modeli, jumpscare, yakınlık atmosferi ve 1.1.2'nin tüm davranışları aynen korunur. Logo, uygulama simgesi ve kurulum görselleri değiştirilmemiştir.

### Otomatik güncelleme

1.1.2 kullananlar oyunu açtığında 1.1.3 otomatik olarak indirilip kurulur; güncellemede lisans sayfası atlanır ve kayıtlı anahtar ile kayıtlar korunur.

### Kurulum

1. Aşağıdan `KaraEv-Setup-1.1.3.exe` dosyasını indir.
2. Kurulumun ilk sayfasında lisans anahtarını gir; internet üzerinden doğrulanır ve bu bilgisayara kilitlenir.
3. Kurulum tamamlanınca oyun açılır.

**Sessiz kurulum:** `KaraEv-Setup-1.1.3.exe /S /KEY=KARA-XXXX-XXXX-XXXX`

## 1.1.2 — Kara Ev (25 Aralık 2026)

Hayaletin tamamen yenilenmesi: ilkel geometriler ve düz yüz yerine gerçek, dokulu bir 3B model; sinematik jumpscare, yakınlık atmosferi ve evdeki 8 portrenin yeni hayaletin görseliyle güncellenmesi.

### Yeni

- **Gerçek 3B hayalet modeli:** Hayalet artık gerçek bir 3B model (`public/models/ghost/ghost-woman.glb`, Mint, CC0) — uzun kara saçlı, solgun ve yaralı yüzlü, yırtık ağızlı, gri uzun elbiseli, elleri öne uzanmış bir kadın. El yapımı silindir/küre/düzlem yüz kaldırıldı. Model 1,86 m'ye ölçeklenip zemine oturtulur; gömülü dokuları (difüz, ORM, normal) yüklenir, metalik/pürüzlülük ayarlanır, soğuk mavi kenar ışığı (shader) eklenir; gözler profile göre renk değiştirir ve parlar; ayaklarından kara duman yükselir. Tüm dört kişilik (Gözcü, Şaklacı, Öfkeli, Aç), merdiven geçişi, ışınlanma, fenerle yakma/dağılma ve yeniden belirme davranışları aynen korunur.
- **Evdeki 8 portre yeni hayaleti gösterir:** Salon, yemek odası, ebeveyn odası, çocuk odası, üst hol, hizmetçi odası, tavan arası holü ve karanlık odadaki tüm yağlı boya portreler artık aynı modelden türetilmiş, çatlak vernikli eskitilmiş tablo görselini (`public/images/ghost-portrait.png`) kullanır.
- **Sinematik jumpscare:** Yakalandığın an 0,16 saniyelik karanlık sessizliğin (kalp düşüşü) ardından hayaletin modelinden alınmış yakın plan yüzü ekrana ani bir atılmayla gelir; kırmızı/beyaz flaş, renk kayması, yatay yırtılma dilimleri, tarama çizgileri ve kırmızı vinyet eşliğinde 1,5 saniyelik sekansın sonunda ölüm ekranı açılır. "Düşük Flaş" flaş/yırtılmayı yumuşatır, "Hareketi Azalt" animasyonları kapatır.
- **Yakınlık atmosferi:** Hayalet aynı katta 3,7 metre içine girdiğinde ekran kenarları soğuk bir karanlığa gömülür ve nabız gibi atar; ara ara hırıltı ve yönlü fısıltı duyulur. Yakalanma, kaçış, duraklatma, menüye dönüş ve yeniden başlatmada bu etki temizlenir.

### Düzeltmeler ve iyileştirmeler

- **Yanma görünümü:** Fenerle aydınlatılan hayalet artık patlamış beyaz bir kütle yerine yarı saydam, titrek, beyaz-sıcak bir siluete dönüşür; göz ışığı yüzü aşırı patlatmaz.
- **Prosedürel yüz kaldırıldı:** Jumpscare ve portreler için kullanılan eski prosedürel yüz çizimi kaldırıldı; görseller gerçek modelden türetilir.
- **Korunanlar:** v1.1.0/v1.1.1'in tüm davranışları (İblis 1 esintili arayüz, 27 odalı canlı ev turu, ESC ile duraklatma aç/kapa, hayalet kişilikleri, rastgele ev olayları, TR/EN dil desteği, erişilebilirlik ayarları, TV davranışları, lisans kapısı, kayıtlar, otomatik güncelleme) değişmeden sürer. İnceleme modu (`F9`) kaldırılmış olarak kalır. Logo, uygulama simgesi ve kurulum görselleri değiştirilmemiştir.

### Otomatik güncelleme

1.1.1 kullananlar oyunu açtığında 1.1.2 otomatik olarak indirilip kurulur; güncellemede lisans sayfası atlanır ve kayıtlı anahtar ile kayıtlar korunur.

### Kurulum

1. Aşağıdan `KaraEv-Setup-1.1.2.exe` dosyasını indir.
2. Kurulumun ilk sayfasında lisans anahtarını gir; internet üzerinden doğrulanır ve bu bilgisayara kilitlenir.
3. Kurulum tamamlanınca oyun açılır.

**Sessiz kurulum:** `KaraEv-Setup-1.1.2.exe /S /KEY=KARA-XXXX-XXXX-XXXX`

## 1.1.1 — Kara Ev (25 Aralık 2026)

Ana ekran ve arayüz baştan tasarlandı: İblis 1 esintili menü, tüm odaları dolaşan canlı arka plan ve ESC ile duraklatma aç/kapa.

### Yeni

- **İblis 1 esintili arayüz:** Ana ekranda sol üstte kan kırmızısı, elle çizilmiş Amatic SC "Kara Ev" kelime markası, tepesinde kırık çatlak ve altında kırmızı serif "gerçek psikolojik korku" sloganı; sol altta çerçevesiz büyük harf menü (üzerine gelince beyaz üçgen imleç), en altta küçük koyu kırmızı telif satırı. Ayarlar, Hakkında ve Kontroller kutulu pencereler yerine bulanık arka plan üzerinde ince çizgili sade listeler; duraklatma ekranı bulanık karartılmış oyun görüntüsü ortasında çerçevesiz beyaz listedir. Ölüm ve kaçış ekranları sade metne dönüştü. Masaüstü sürümünde menüye yalnızca masaüstünde görünen "Çıkış" eklendi.
- **Ana ekranda canlı ev turu:** Menü arka planında evin 27 odasının tamamı (üç kat) belirli süreli yumuşak karartma/açılma geçişleriyle gösterilir; her oda kendi sıcak tepe ışığıyla aydınlanır, kamera odanın içinde hafifçe süzülür. Tur kütüphaneyle başlar; oyun başlayınca durur, ana menüye dönünce baştan başlar. "Hareketi Azalt" açıkken süzülme titremeleri kapanır.
- **Kara Ev logosu hafifçe sönüp geri gelir:** Kelime markasındaki kan kırmızısı yazı 6,5 saniyelik döngüde iki kez kısa süreliğine sönükleşir.

### Düzeltmeler

- **ESC ile duraklatma aç/kapa:** Oyun içinde ESC artık yalnızca duraklatmakla kalmaz; duraklatılmışken tekrar ESC'ye basınca oyun devam eder. Duraklatma menüsünden Ayarlar açıksa ESC önce ayarları kapatır, bir sonraki basış oyuna döner. "Devam Et" düğmesi ve duraklatma ekranına tıklama davranışı aynen korunur.
- **Önceki sürümün tamamı korunur:** Hayalet kişilikleri, rastgele ev olayları, Türkçe/İngilizce dil desteği, erişilebilirlik ayarları, TV davranışları, yerleşim düzeltmeleri, sessiz başlangıç, lisans kapısı, otomatik güncelleme, kayıtlar ve 5 anahtar / 8 pil / 11 not yapısı değişmeden devam eder. İnceleme modu (`F9`) kaldırılmış olarak kalır. Logo, uygulama simgesi ve kurulum görselleri değiştirilmemiştir.

### Otomatik güncelleme

1.1.0 kullananlar oyunu açtığında 1.1.1 otomatik olarak indirilip kurulur; güncellemede lisans sayfası atlanır ve kayıtlı anahtar ile kayıtlar korunur.

### Kurulum

1. Aşağıdan `KaraEv-Setup-1.1.1.exe` dosyasını indir.
2. Kurulumun ilk sayfasında lisans anahtarını gir; internet üzerinden doğrulanır ve bu bilgisayara kilitlenir.
3. Kurulum tamamlanınca oyun açılır.

**Sessiz kurulum:** `KaraEv-Setup-1.1.1.exe /S /KEY=KARA-XXXX-XXXX-XXXX`

## 1.1.0 — Kara Ev (24 Aralık 2026)

İnceleme modu düzeltmesinden sonraki ilk büyük içerik güncellemesi: eve kişilik sahibi bir hayalet, rastgele ev olayları, İngilizce dil desteği, erişilebilirlik ayarları, atmosfer iyileştirmeleri ve iki yerleşim düzeltmesi.

### Yeni

- **Hayalet kişilikleri:** Her yeni oyunda hayalete dört kişilikten biri atanır ve uyanıştan kısa süre sonra adı bildirilir: **Gözcü** (sabırlı, yavaş ama uzun süre izler), **Şaklacı** (aynı kattayken kısa aralıklarla çevrene ışınlanır, çabuk dağılır), **Öfkeli** (hızlı, güçlü, ışığa daha dayanıklı; kısa sürede ve sık sık takip başlatır), **Aç** (uzun takipler, hızlı yorulur ama inatçıdır). Kişilik; takip sıklığı, takip süresi, hız, ışıkla dağılma süresi, yeniden belirme gecikmesi ve görünümü (boy, saydamlık, göz rengi, titreme) etkiler. Kayıt dosyasına yazılır ve "Devam Et" ile aynı kişilik geri yüklenir.
- **Rastgele ev olayları:** Ev uyandıktan sonra hayaletin kişiliğine göre ağırlıklandırılmış, soğuma süreli küçük olaylar tetiklenir: uzakta bir kapı gıcırtısı/çarpma, ışıkların kısa süreli titremesi, evin içinden gelen sesler ve eşyaların hafifçe sallanması. Bu olaylar yalnızca oyun oynanırken, kovalama yokken, not veya televizyon açık değilken ve oyuncu oturmuyorken çalışır; ön kapıya asla dokunulmaz.
- **İngilizce dil desteği:** Ayarlar > Oyun bölümündeki dil seçimiyle (Türkçe / English) menüler, HUD, duraklatma, ölüm/final ekranları, ayarlar, televizyon arayüzü, 11 not, ipuçları ve hayalet kişilik adları anında İngilizceye çevrilir; seçim kalıcıdır. Varsayılan dil Türkçe kalır; "Bu oyun Turan G. için Barış K. tarafından yapılmıştır." atfı ve Bridge Horror House MIT atfı her iki dilde korunur.
- **Erişilebilirlik ayarları:** Ayarlar > Erişilebilirlik bölümünde **Hareketi Azalt** (sarsıntıları ve titremeleri kapatır), **Düşük Flaş** (parlama ve ani korku parlaklıklarını yumuşatır) ve **Büyük Yazı** (menü, HUD ve televizyon yan metinlerini büyütür). Ayarlar kalıcıdır; klavye odağı artık tüm menü ve düğmelerde belirgin bir çerçeveyle görünür.

### Düzeltmeler ve iyileştirmeler

- **Salon kanepesi ve sehpa aralığı:** Kanepe biraz geriye çekildi, sehpa daraltıldı; kanepenin arkasına/yanına geçiş ve kanepeden kalkış artık rahatça yürünebiliyor. Kanepede oturma noktası ve televizyon görüşü yeni konuma göre güncellendi.
- **Küvetler duvardan taşmıyor:** Zemin kattaki ve 1. kattaki küvetlerin bir kısmı duvarın içine giriyordu; ikisi de duvar yüzeyinin içinde kalacak şekilde düzeltildi.
- **Atmosfer:** Toz zerreleri artık daha belirgin süzülüyor ve ışıkta nefes alır gibi soluklanıyor; pencerelere vuran dış ışık hafifçe dalgalanıyor; ev uyandıktan sonra ara sıra uzaktan gelen çok kısık gıcırtı/çarpma/fısıltı sesleri eklendi.
- **Düşük riskli, oynanışı değiştirmeyen değişiklikler:** Önceki sürümdeki tüm TV davranışları, yerleşim düzeltmeleri, sessiz başlangıç, lisans kapısı, otomatik güncelleme, kayıtlar ve 5 anahtar / 8 pil / 11 not yapısı aynen korunur. İnceleme modu (`F9`) kaldırılmış olarak kalır.

### Otomatik güncelleme

1.0.4 kullananlar oyunu açtığında 1.1.0 otomatik olarak indirilip kurulur; güncellemede lisans sayfası atlanır ve kayıtlı anahtar ile kayıtlar korunur.

### Kurulum

1. Aşağıdan `KaraEv-Setup-1.1.0.exe` dosyasını indir.
2. Kurulumun ilk sayfasında lisans anahtarını gir; internet üzerinden doğrulanır ve bu bilgisayara kilitlenir.
3. Kurulum tamamlanınca oyun açılır.

**Sessiz kurulum:** `KaraEv-Setup-1.1.0.exe /S /KEY=KARA-XXXX-XXXX-XXXX`

## 1.0.4 — Kara Ev (24 Aralık 2026)

İlk 1.0.3 güncellemesinde açık kalan inceleme modu düzeltmesi.

### Düzeltmeler

- **İnceleme modu tamamen kaldırıldı:** 1.0.3'ün ilk yayınında kalan ve açık bırakıldığında sonraki açılışlarda da açık gelen `F9` inceleme modu koddan ve arayüzden tamamen çıkarıldı. Bu sürüm, hatalı 1.0.3 kurulu olan bilgisayarlara da otomatik güncelleme olarak gelir. Açılışta eski `karaev.inspect.v1` ayarı ve `inspect` gövde sınıfı temizlenir; ev normal karanlık atmosferiyle açılır.

## 1.0.3 — Kara Ev (24 Aralık 2026)

27 oda Poly Haven mobilyalarıyla yeniden düzenlendi; CRT televizyonlar ve yerleşim düzeltmeleri eklendi.

### Yeni

- **27 odanın tamamı yeniden tasarlandı:** Poly Haven (CC0) modelleriyle tüm odalar (mutfak, kütüphane, hizmetçi odası, çamaşır odası, kömürlük, tavan arası, sandık odası, banyolar, kiler, arşiv, çocuk odası, misafir odası, ebeveyn yatak odası vb.) baştan düzenlendi; kapılar panel/kalıp detaylı gerçek kanatlar ve ahşap kasa/pervazlarla yenilendi.
- **Televizyonlar odaya uygun modellerle yenilendi:** Salon TV'si Poly Haven `Television_01` ahşap kasalı CRT, üst hol TV'si `Television_02` beyaz/gri CRT modeli oldu; hizmetçi odasındaki düz panel TV değişmeden kaldı. Her CRT TV kendi ahşap sehpası, cam açıklığının tamamını kaplayan koyu ekran tabanı, ekranı kenardan kenara dolduran YouTube yüzeyi (16:9 görüntü açıklığın oranına gerilir; görüntünün tamamı görünür, siyah bant ve kırpma olmaz), ışık/parıltı ve sehpa çarpışma kutusuyla yerleştirildi; ekranlar modelin cam açıklığına kenardan kenara hizalandı, üst hol TV'si duvara taşmadan konumlandırıldı ve kanepede/ayakta izleme açıları güncellendi.

### Düzeltmeler

- **Eşya yerleşim hataları:** Mutfakta tezgâhın içine gömülen süpürge batı duvarına taşındı; koridordaki aynı duvarda yan yana duran iki özdeş duvar saati telefonundan ikincisi çerçeveli tabloyla değiştirildi; birinci kat koridorundaki çekmece dolabı doğu merdiven boşluğundan çıkarılıp güney duvarına yerleştirildi; banyo ve dikiş odası kapılarının önünde duran saksılar odaların güneybatı köşesine alındı.

## 1.0.2 — Kara Ev (23 Aralık 2026)

Sessiz başlangıçta TV odaları artık görünür lambalarla aydınlanır.

### Düzeltmeler

- **Sessiz başlangıç oda ışığı:** Oyun başlamadan, evde serbestçe dolaşılırken yalnızca televizyon bulunan üç oda (Salon, Üst Hol, Hizmetçi Odası) sıcak bir ışıkla seçilebilir; ortam aşırı parlamaz ve komşu odalara ışık taşmaz. Işık görünür bir kaynaktan gelir: Salon ve Hizmetçi Odası'na evin diğer odalarındaki gibi tavandan sarkan kablolu, duylu ve ampullü lambalar eklendi; Üst Hol'deki mevcut tavan ampulü sessiz başlangıçta parlatılır. Ampuller sessiz başlangıçta daha belirgin bir aydınlık verir. İlk anahtar ya da pil alınıp oyun gerçekten başladığında, kayıttan devamda ve menüye dönüşte bu ışıklar anında kapanır ve ev normal karanlığına döner.

## 1.0.1 — Kara Ev (22 Aralık 2026)

İlk herkese açık GitHub sürümü. 1.0.0 sonrasındaki tüm geliştirmeleri, lisans kapısını ve otomatik güncellemeyi içerir.

### Yeni

- **Otomatik güncelleme:** Oyun her açılışta, oyun penceresi gösterilmeden önce yeni sürümü denetler (`electron/main.cjs`, `electron/splash.html`, `electron/splash-preload.cjs`). Açılış ekranında "Güncelleme denetleniyor…" durumu gösterilir; yeni sürüm varsa ilerleme yüzdesiyle indirilir, sessizce kurulur (`--updated /S --force-run`) ve yeni sürüm açılır. Güncel sürümde, çevrimdışıyken ya da indirme başarısız olduğunda oyun normal açılır. Oyun açıldıktan sonra arka planda güncelleme denetlenmez; aktif oynanış sırasında gelen bir sürüm oyuncuyu kesmez. Lisans sayfası güncelleme kurulumunda atlanır, kayıtlı anahtar korunur. Sürümler GitHub Releases üzerinden yayınlanır (`electron-updater`, `latest.yml`, `.blockmap`).
- **Herkese açık GitHub deposu:** Profesyonel README (rozetler, ekran görüntüleri, özellikler, kurulum, lisans aktivasyonu, otomatik güncelleme, kontroller, geliştirici komutları, testler, lisans ve atıflar), `docs/screenshots/` ekran görüntüleri, sürüm etiketi ve GitHub Releases paketleri (`KaraEv-Setup-1.0.1.exe`, `.blockmap`, `latest.yml`, `SHA256SUMS.txt`). Lisans anahtarları (`license-keys.txt`) ve yönetici jetonu (`license-admin.txt`) depo dışında tutulur.
- **Tanıtım videoları ve posterler:** 1080p resmî fragman (gerçek oynanış görüntülerinden kurgu, Türkçe seslendirme, 59 sn) ve kurulum rehberi (gerçek kurulum paketinin ekran kaydı: lisans sayfası → etkinleştirme → kurulum → ilk açılış; lisans anahtarı videoda maskelenmiştir, 35 sn) sürüm eki olarak yayınlanır (`kara-ev-fragman.mp4`, `kara-ev-kurulum.mp4`). Posterler `docs/videos/` altında tutulur ve README "Videolar" bölümünde bağlantılıdır. `docs/screenshots/corridor.png` ve `docs/screenshots/master.png` yeni gerçek oynanış kareleriyle güncellendi.

### Düzeltmeler

- Electron ana süreçte tek örnek kilidi ikinci açılışta mevcut oyun penceresini öne getirir; açılış/güncelleme ekranı oyun penceresi hazır olunca kapanır. Güncelleme denetimi 10 saniye zaman aşımıyla oyunu asla kilitlemez.
- Hakkında ekranı güncel içerikle (27 oda, sessiz başlangıç, CC0 mobilya/ses varlıkları, otomatik güncelleme) yenilendi.

### Testler

- Lisans kapısı: GUI'de boş/geçersiz/başka bilgisayara bağlı anahtar reddi; sessiz kurulumda anahtarsız/hatalı anahtar `2` çıkış koduyla kurulum yapmaz; geçerli anahtar, aynı anahtar aynı bilgisayarda tekrar kurulum ve kayıtlı anahtarla `/S` yeniden kurulum başarılıdır.
- Otomatik güncelleme (gerçek kurulumlu uygulama + yerel sürüm sunucusu): güncel sürümde açılış ekranı ve oyunun açılması; çevrimdışıyken denetim hatasının oyunu engellememesi; yeni sürümde indirme, sessiz kurulum, lisans sayfasının atlanması ve yeni sürümün açılması; oyun açıldıktan sonra yayınlanan sürümün oynanışı kesmemesi.

## 1.0.0 sonrası geliştirmeler (1.0.1 içinde)

### 22 Aralık 2026 düzeltmeleri

- **Yeni oyun logosu ve kurulum görselleri:** Proje sahibinin ChatGPT ile oluşturduğu logo uygulama simgesine (`build/icon.ico`, `build/icon.png`, `public/icon.png`) işlendi. Kurulum sihirbazının üst şeridi (`build/installerHeader.bmp`) ve yan paneli (`build/installerSidebar.bmp`) ayrıca yeni ChatGPT görsellerinden kendi oranlarına kırpılıp ölçeklenerek güncellendi. Logo oyun içi arayüze eklenmedi; yalnızca simge ve kurulum görsellerinde kullanılır.
- **Kurulum için lisans anahtarı zorunluluğu ve tek bilgisayar kilidi:** Kurulum sihirbazının ilk sayfası "Lisans Anahtarı" olarak değiştirildi; geçerli bir anahtar girilmeden "İleri" ile devam edilemez, boş/yanlış/başka bilgisayara bağlı anahtarda sayfada kalınır ve hata mesajı gösterilir. 1000 adet anahtar `license-keys.txt` dosyasında tutulur ve Cloudflare Workers + KV üzerindeki `https://kara-ev-license.shetools.workers.dev` aktivasyon servisine yüklenir (`license-server/worker.js`, `deploy.mjs`, `seed.mjs`); anahtar listesi artık kurulum paketine gömülmez. Kurulumda ilk kez geçerli bir anahtar kullanıldığında anahtar o bilgisayarın `MachineGuid` kimliğine kilitlenir; aynı bilgisayarda tekrar kurulumda çalışır, başka bir bilgisayarda "Bu lisans anahtarı başka bir bilgisayarda kullanılmış" mesajıyla reddedilir (`build/installer.nsh`, internet gerekir). Bilgisayar değiştiren oyuncu için yönetici jetonuyla (`license-admin.txt`, git dışı) `POST /admin/reset` uç noktası vardır. Sessiz kurulum yalnızca `/KEY=KARA-XXXX-XXXX-XXXX` parametresiyle çalışır; parametresiz, hatalı ya da başka bilgisayara bağlı anahtarda hata koduyla (2) çıkar, hiçbir dosya kurmaz. Anahtar zorunluluğu nedeniyle taşınabilir paket kaldırıldı; `release/` altında yalnızca kurulum paketi ve `SHA256SUMS.txt` bulunur.

- **Pencerelerin önü açıldı:** Üç kattaki 24 pencerenin tamamı içeriden fotoğraflandı. Önünü kapatan mobilyalar düzeltildi: çalışma odasındaki batı kitaplığı, 1. kattaki çocuk odası rafı ve kütüphane doğu kitaplıkları, 2. kattaki kömürlük dolabı kaydırıldı; salon batı ve mutfak kuzey pencereleri tezgâh/kanepenin üstüne alındı; salon güney, kiler kuzey, kütüphane doğu ve depo güney pencereleri boş duvar bölümlerine taşındı. Her pencerenin camı ve çerçevesi artık tamamen görünür.
- **Yakınlaştırma tamamen televizyona odaklı:** Oturma/yatma modunda kamera, TV ekranının merkezine kilitlenir; FOV doğrudan TV'nin açısal boyundan hesaplanır. Zoom yaparken ekran hep ortada kalır, 0,8×–2,2× aralığında üç televizyonda da kadraja tamamen sığar.
- **TV menülerini gizleme (`H`):** Otururken/yatarken ya da ayaktayken `H` tuşu veya üst çubuktaki "Menüleri Gizle" düğmesiyle tüm TV menüleri (üst çubuk, paneller, mesaj, yakınlaştırma) gizlenir; köşedeki "Menüleri Göster" düğmesi ya da `H` ile geri gelir, `E`/`ESC` ile çıkış çalışmaya devam eder.
- **Kapılar duvarları kesmiyor:** Açılan kapı kanatları komşu duvarın içine giriyordu. Kapılara menteşe tarafı seçeneği eklendi; çalışma odası ve çocuk odası kapıları doğu menteşesine alınıp kuzeye doğru açılıyor, çarpışma kutuları da bu yöne göre güncellendi. Yedi kapının tamamı açıkken duvar/çerçeve/eşya çakışması olmadığı doğrulandı.
- **Portre sayısı 8'e indirildi:** 15 portreden her katta görünür, duvara sıfır ve pencere/kapı/mobilya ile çakışmayan 8 tanesi bırakıldı (zemin katta 2, 1. katta 3, 2. katta 3).
- **1. ve 2. kat kapı eşiklerindeki görüntü bozulmaları giderildi:** Kat döşemeleri dikdörtgen parçalara bölünmek yerine merdiven boşluğu delikli tek parça olarak üretiliyor; parça sınırları kapı eşiklerinden geçip dikiş/boşluk oluşturmuyor. Duvar üstleri üst kat döşemesinin içine 1 cm gömülerek eşik ile döşeme arasındaki z-fighting kaldırıldı.
- **Oturma yalnızca eşyadan:** `C` kısayolu ve TV panelindeki "Kanepede İzle" düğmesi kaldırıldı. Salon kanepesi, üst hol kanepesi ve hizmetçi odası yatağına bakıp `E` demek ilgili televizyonu açar ve doğrudan oturma moduna geçirir; `E`/`ESC` ile kalkılır. Kanepe ve yatak modelleri ince panellerden oluştuğu için etkileşim görünmez bir sınır kutusuyla güvenilir hale getirildi.
- **Televizyon görüntüsü ekranı fiziksel olarak tam kaplıyor:** Kamerayı oynatıcıya sığdıran FOV / görüntü kaydırma hilesi kaldırıldı. YouTube yüzeyi artık TV gövdesindeki 16:9 ekran düzlemiyle aynı yerde ve boyuttadır; WebGL gövde gerçek bir çerçeve olarak ekranın dışında kalır. Video; önden, yandan, oturarak ve ayakta bakışta kenardan kenara ekranı kaplar.
- **Yandan ilk açılışta bozuk perde giderildi:** Bekleme/çevrimdışı perdesi daha önce ekranın dört köşesinin dış sınır kutusuna geriliyor, yandan bakışta dörtgen bir kutuya sıkışıp "dikey şerit" gibi görünüyordu. Perde artık ekranın dört köşesinin izdüşümüne perspektif doğru bir homografi (`matrix3d`) ile oturtuluyor; dört köşe de ekranla birebir çakışıyor (ölçülen hata 0 px).
- **Salon kanepesi biraz geri çekildi:** Zemin kattaki kanepenin sehpayla arasındaki geçişi rahatlasın diye kanepe, oturma noktası ve etkileşim/çarpışma kutusuyla birlikte batıya 20 cm çekildi.
- **Kanepe/yatakta dikey yakınlaştırma menüsü:** Oturma modunda sol tarafta dikey bir yakınlaştırma menüsü açılır (`+`, dikey kaydırıcı, `−`, değer/sıfırla). 0,8×–2,2× arasında ekranı kendinize yakınlaştırabilirsiniz; seviye `karaev.tvzoom.v1` olarak saklanır, `1,0×` varsayılana döner. Değer yalnızca otururken kameranın görüş açısına uygulanır, kalkınca normal FOV'a dönülür.
- **Televizyon arayüzü panelleri artık çakışmıyor:** Üst çubuk, mesaj kutusu, sağ panel (liste/katalog), alt panel ve yakınlaştırma menüsünün gerçek yükseklikleri ölçülerek aralarında boşluk bırakılacak şekilde yerleştiriliyor; mesaj kutusu iki yan panelin arasında kalan alana sığdırılıyor. 1024×768'den 1600×900'e kadar farklı pencere boyutlarında ve yan panel açık/kapalıyken çakışma yok.

### Yeni

- **Gerçek, yürünebilir merdivenler:** Batı (zemin → 1. kat) ve doğu (1. → 2. kat) merdivenleri artık ışınlanma değil, sürekli eğimli basamaklarla yürünür. Giriş konum tabanlıdır (merdiven ağzına basınca başlar); yanlardan kayma sınırlanır, her iki kattaki korkuluk ve bariyerler koridordan boşluğa düşmeyi engeller, varışta kat otomatik değişir. Merdiven ortasında kayıt yapılırsa oyuncu alt sahanlığa yazılır.
- **Her katta bir televizyon (toplam 3):** Salon (zemin kat), üst hol (1. kat, kanepenin karşısında) ve hizmetçi odası (2. kat, yatağın karşısında). Tek YouTube oynatıcısı görünen televizyona taşınır; her televizyonun kendi güç durumu, ışığı, parıltısı, çarpışması ve oturma noktası vardır. Arayüz 2,6–3,3 m menzil dışına çıkınca kapanır, oynatma devam eder. Kanepede/yatakta izleme yalnızca o eşyanın kendisine bakıp `E` ile açılır; hayalet aynı katta yaklaşınca oyuncu kanepeden/yataktan kalkar.
- **Gerçek 3B mobilya modelleri:** Prosedürel küp mobilyalar, Kenney "Furniture Kit" (CC0) paketinden alınan 43 GLB modeliyle değiştirildi (kanepe, koltuk, yataklar, masa ve sandalyeler, kitaplıklar, gardırop/dolaplar, mutfak dolapları, evye, ocak, buzdolabı, küvet, lavabo, klozet, sandıklar, karton kutular, portmanto, oyuncak ayı, ayna vb.). `src/world/FurnitureModels.js` modelleri yükler, gömülü "unlit" renkleri evin antika/karanlık ışık alan paletine çevirir, tabanı zemine oturtup ayak izini ortalar; `House._model()` istenen ölçüye ölçekler, döndürür ve çarpışma kutusunu ayak izinden üretir. Dede saati, çatı kirişleri, halılar, duvarlar, kapılar ve eşyalar prosedürel kalır; mutfak sandalyesi (`props.kitchenChair`) korku sahnesinde yine sürüklenir.

- **Gerçek kayıtlı sesler:** Oyunun tüm ses efektleri ve ambiyans katmanları sentezlenmiş tonlar yerine gerçek kayıtlara (Freesound, CC0 1.0) geçirildi: rüzgâr, yağmur, karanlık ev ambiyansı, iki farklı ahşap ayak sesi, döşeme/kapı gıcırtıları, kapı çarpması, darbe, fısıltılar, jumpscare çığlığı, hayalet çığlığı/hırıltısı, kalp atışı döngüsü, sandalye sürükleme, anahtar/pil/fener/kilit sesleri, yanma tıslama, kovalama müziği, gerilim vurgusu, nefes, gök gürültüsü ve TV paraziti (27 dosya). `src/systems/AudioEngine.js` bu dosyaları Web Audio API ile çözer; konumsal pan, mesafeye göre azalma, yankı, döngüler ve katmanlama korunmuştur. Kaynak listesi `public/audio/CREDITS.txt` dosyasındadır.

### Düzeltmeler ve iyileştirmeler

- Televizyon arayüzü ilk açılışta ekranı yanlış yere koyuyor ve video panellerin altında kalıyordu (CSS3D katmanı pencere boyutunu ancak bir `resize` olayında öğreniyordu). Katman artık açılışta da pencerenin gerçek boyutuyla başlatılır; ayrıca arayüz açıkken kamera görüş açısı (FOV) ve görüntü kaydırması, YouTube ekranını üst çubuk / alt panel / yan panel arasındaki boş alana 16:9 oranıyla tam sığdıracak şekilde her karede uyarlanır. Ekran hangi pencere boyutunda olursa olsun kırpılmaz, panellerin altında kalmaz.
- Kanepede/yatakta izlerken video bağlantısı yapıştırma alanı ("YouTube bağlantısı veya video kimliği…", OYNAT, SIRAYA EKLE) gizleniyordu; artık otururken de görünür ve kullanılabilir (yalnızca biraz sıkışır).
- 15 portrenin yerleşimi gözden geçirildi: duvar içinde kalan (üst holdeki doğu duvarı, çalışma odasında havada asılı duran), kapı boşluğuna veya pencereye denk gelen ve bölme duvarıyla çakışan portreler duvarların iç yüzüne, pencere/kapı/mobilya ile çakışmayacak konumlara taşındı; her biri oyun içinde tek tek fotoğraflanarak doğrulandı.
- Üst holdeki televizyonun gövdesi ve CSS3D ekranı duvarın içinde kalıyordu; televizyon odaya doğru çekildi (`z = 9.70`).
- Salon, yemek odası, kütüphane, çalışma odası, yatak odaları, hizmetçi odası, banyolar ve kilerlerdeki mobilya yerleşimleri yeni modellerin ayak izlerine göre düzenlendi; kitaplar, mumlar, notlar, piller ve anahtarlar yeni yüzeylerin üzerine oturtuldu.
- Ebeveyn odası makyaj masası, banyo lavaboları ve hizmetçi odası şifonyeri için duvar aynaları eklendi; koridorlara portmanto ve konsollar yerleştirildi.
- Electron masaüstü yerel sunucusu `.glb`, `.gltf` ve `.txt` için doğru MIME türlerini döndürür.

### Belgeler

- README, ASSETS_CREDITS ve CHANGELOG üç televizyon, yürünebilir merdivenler, Kenney CC0 mobilya modelleri ve Freesound CC0 ses kayıtlarıyla güncellendi; "sıfır varlık dosyası" ifadesi düzeltildi.

## 1.0.0 — Kara Ev (21 Aralık 2026)

Bridge Horror House (MIT, BridgeMind) temel alınarak hazırlanan ilk Kara Ev sürümü. Bu sürüm **yayınlanmamıştır**; kurulum ve taşınabilir paketler yalnızca bu bilgisayardaki `release/` klasöründedir.

### Yeni

- **Sessiz başlangıç:** Yeni oyunda ilk anahtar ya da pil alınana kadar oyun başlamaz; ev serbestçe gezilir, televizyon izlenir, notlar okunur. Sayaç durur, pil azalmaz, hayalet/gerilim kapalıdır, kayıt yazılmaz. İlk anahtar ya da pil alındığında "Ev uyandı. Artık başladı." bildirimiyle asıl oyun başlar. HUD'da sakin hedef ve "İlk anahtarı ya da pili aldığında gece başlar." ipucu görünür; duraklatma ekranındaki kayıt düğmesi bu aşamada "Menüye Dön" olur.
- **Üç katlı, 27 odalı ev (her katta 9 oda):** zemin kat (Salon, Giriş Holü, Yemek Odası, Koridor, Çalışma Odası, Yatak Odası, Mutfak, Banyo, Kiler), 1. kat (Ebeveyn Yatak Odası, Üst Hol, Kütüphane, Koridor, Çocuk Odası, Banyo, Misafir Odası, Arşiv, Kiler), 2. kat (Eski Eşya Deposu, Tavan Arası Holü, Hizmetçi Odası, Koridor, Sandık Odası, Dikiş Odası, Tavan Arası, Kurutma Odası, Kömürlük); iki merdiven boşluğu, yeni mobilyalar.
- **Beş anahtar / beş kilit:** mutfak, çalışma odası, ana yatak odası, kütüphane ve sandık odasına dağıtılmış anahtarlar. İkinci anahtardan sonra takip, beşinci anahtardan sonra elektrik kesintisi ve final kovalamacası.
- **Salondaki YouTube televizyonu:** gerçek YouTube IFrame oynatıcısı, sehpa üzerinde kanepenin karşısında; aç/kapa, oynat/duraklat, ileri/geri sarma, ses, sessiz, oynatma listesi, 49 videoluk doğrulanmış katalog (tür ve arama), bağlantı/kimlik yapıştırma ve oEmbed ile başlık bulma.
- **Kanepede izleme modu (`C`):** rahat kamera açısı, düşük HUD, arayüzü ekrana göre yerleştirme; hayalet yaklaşınca otomatik kalkış.
- **Konumsal televizyon sesi:** uzaklaştıkça azalan ses, duvar arkasında ek kısılma; arayüz 2,6 metreden uzakta kendiliğinden kapanır, oynatma devam eder.
- **Çevrimdışı uyarısı:** internet yokken veya YouTube'a erişilemezken ekranda "İNTERNET YOK · SİNYAL BEKLENİYOR" perdesi, panelde açıklayıcı mesaj ve "Tekrar Dene" düğmesi; bağlantı gelince otomatik toparlanma.
- **Türkçe arayüz ve içerik:** menü, HUD, duraklatma, ayarlar, hakkında, 11 not, ipuçları, ölüm ve final ekranları; "Bu oyun Turan G. için Barış K. tarafından yapılmıştır." atfı.
- **Ayarlar:** ana ses, televizyon sesi, fare hassasiyeti, 4 grafik profili (otomatik, düşük, orta, yüksek), uyarlanabilir çözünürlük, film greni, Y ekseni ters çevirme; anında uygulama ve kalıcı saklama.
- **Kayıt sistemi:** otomatik kayıt, duraklatma ekranından kaydetme, kayıttan devam, en iyi süre; `localStorage` tabanlı.
- **Bölüm girişi, duraklatma, final ve ölüm ekranları**, yeniden başlatma ve yeni oyun akışları.
- **Elektron masaüstü uygulaması:** sabit `http://127.0.0.1:17917` kaynağı, tek örnek kilidi, `window.desktop` API'si, F11 tam ekran, NSIS kurulum ve taşınabilir paket; `SHA256SUMS.txt`.

### İyileştirmeler

- Küçük piller ve sallanan anahtarlar için görünmez nişan kutuları: fenerle bulma ve `E` ile alma daha güvenilir.
- Televizyon kapatılınca ilerleme çubuğu ve "OYNATILIYOR" göstergesi anında sıfırlanır; oynatıcıdan gecikmeli gelen durum değişimleri bekleme perdesini ezmez.
- Televizyon arayüzünden `ESC` ile çıkışta işaretçi kilidi gecikmeli istenir; oyunun istemeden duraklaması önlendi.
- Bekleme/çevrimdışı perdesi hem CSS3D düzleminde hem arayüz katmanında ekranın üzerine izdüşürülür; her ortamda oynatıcıyı güvenilir biçimde örter.
- Dördüncü anahtarda bildirim metni sadeleştirildi ("Tek anahtar kaldı. Merdivenlerin sesini dinle.").

### Teknik

- Three.js 0.187: `PCFShadowMap`, `THREE.Clock` yerine `performance.now()` tabanlı zamanlama.
- Üretim derlemesi Vite 8 ile; CSS3D televizyon ekranı ayrı bir CSS3D sahnesinde.
- Katalogdaki oynatılamayan (gömülmeye kapalı) videolar gerçek IFrame denemesiyle değiştirildi; 49 girdinin tamamı oynatılabilir.

### Bilinen sınırlar

- Televizyon oynatımı internet ve YouTube erişimi gerektirir.
- Paketler kod imzasızdır (sertifika yapılandırılmadı); Windows ilk çalıştırmada SmartScreen uyarısı gösterebilir.
- Bu sürüm yalnızca bu bilgisayarda derlenmiştir; hiçbir uzak depoya gönderilmemiş veya yayınlanmamıştır.
