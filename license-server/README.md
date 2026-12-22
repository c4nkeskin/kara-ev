# Kara Ev lisans aktivasyon servisi

Cloudflare Workers + KV üzerinde çalışır; kurulum sihirbazı ilk sayfadaki lisans anahtarını bu servise sorar ve anahtarı ilk kullanıldığı bilgisayarın `MachineGuid` değerine kilitler.

- Adres: `https://kara-ev-license.shetools.workers.dev`
- KV alanı: `kara-ev-license-keys` (`7dc18aed7dd14342ac00ae6c4b1e5a5e`)
- Anahtar kaydı: `key:KARA-XXXX-XXXX-XXXX` → `-` (kullanılmamış) ya da `{"h":"<MachineGuid>","t":<ms>}`

## Uç noktalar

| Uç nokta | Gövde | Yanıt |
| --- | --- | --- |
| `POST /activate` | `{ "key": "KARA-...", "hwid": "..." }` | `OK`, `USED` (başka PC'de kullanılmış), `INVALID`, `BADREQ` |
| `POST /admin/status` | `{ "key": "KARA-..." }` + `x-admin-token` başlığı | Anahtarın bağlı olup olmadığı, `hwid`, aktivasyon tarihi |
| `POST /admin/reset` | `{ "key": "KARA-..." }` + `x-admin-token` başlığı | `RESET` (anahtar yeniden boşaltılır) |
| `GET /health` | — | `OK` |

Yönetici jetonu proje kökündeki `license-admin.txt` dosyasındadır (git dışı).

## Yönetici komutları (PowerShell)

```powershell
$admin = (Get-Content license-admin.txt -Raw).Trim()
$u = "https://kara-ev-license.shetools.workers.dev"

# Durum sorgusu
'{"key":"KARA-XXXX-XXXX-XXXX"}' | Set-Content "$env:TEMP\req.json" -Encoding ASCII -NoNewline
curl.exe -s -X POST -H "Content-Type: application/json" -H "x-admin-token: $admin" --data-binary "@$env:TEMP\req.json" "$u/admin/status"

# Anahtarı sıfırlama (oyuncu bilgisayar değiştirdiğinde)
curl.exe -s -X POST -H "Content-Type: application/json" -H "x-admin-token: $admin" --data-binary "@$env:TEMP\req.json" "$u/admin/reset"
```

## Yeniden dağıtma / anahtar yükleme

```powershell
$env:CLOUDFLARE_API_TOKEN = "<Cloudflare API token>"
node license-server/deploy.mjs                 # worker.js'i dağıtır
$env:CLOUDFLARE_API_TOKEN = "<Cloudflare API token>"
node license-server/seed.mjs                   # license-keys.txt'deki anahtarları KV'ye yükler
```

Not: `seed.mjs` yalnızca KV'de henüz olmayan anahtarları ekler; var olan anahtarlara (dolayısıyla kullanılmış anahtarların bilgisayar kilidine) dokunmaz. Bir anahtarı sıfırlamak için `POST /admin/reset` kullanılır.
