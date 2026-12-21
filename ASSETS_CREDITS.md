# Varlık ve Atıf Bilgileri — Kara Ev (1.0.0)

> Bu oyun **Turan G.** için **Barış K.** tarafından yapılmıştır.

Kara Ev'de üçüncü taraf ses, doku, model veya yazı tipi dosyası **bulunmaz**. Tüm dokular, mobilya ve eşya modelleri, ışıklar, ses efektleri, müzik/ambiyans katmanları ve arayüz simgeleri çalışma anında Three.js ve Web Audio API ile prosedürel olarak üretilir. Arayüzde sistem yazı tipleri kullanılır.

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

- Uygulama simgesi (`build/icon.ico`, `build/icon.png`, `public/icon.png`), kurulum görselleri (`build/installerHeader.bmp`, `build/installerSidebar.bmp`) ve oyun içi arayüz simgeleri bu proje için özgün olarak hazırlanmıştır.
- Jumpscare görseli çalışma anında prosedürel olarak çizilir.
